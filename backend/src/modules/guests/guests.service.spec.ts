import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { Types, type Model } from "mongoose";
import type { Invitation } from "../invitations/invitation.schema";
import type { GuestGroup } from "./guest-group.schema";
import type { Guest } from "./guest.schema";
import { GuestsService } from "./guests.service";

function createQueryChain<T>(result: T) {
  return {
    select: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue(result),
  };
}

describe("GuestsService (PT-032)", () => {
  const hostId = new Types.ObjectId().toHexString();
  const invitationId = new Types.ObjectId().toHexString();
  const groupId = new Types.ObjectId().toHexString();
  const guestId = new Types.ObjectId().toHexString();

  function makeSubject() {
    const invExists = jest.fn().mockResolvedValue({ _id: new Types.ObjectId(invitationId) });
    const invitations = { exists: invExists } as unknown as Model<Invitation>;

    const groupExists = jest.fn().mockResolvedValue(null);
    const groupCreate = jest.fn();
    const groupFind = jest.fn();
    const groupFindOneAndUpdate = jest.fn();
    const groupFindOneAndDelete = jest.fn();
    const groupInsertMany = jest.fn();
    const groups = {
      exists: groupExists,
      create: groupCreate,
      find: groupFind,
      findOneAndUpdate: groupFindOneAndUpdate,
      findOneAndDelete: groupFindOneAndDelete,
      insertMany: groupInsertMany,
    } as unknown as Model<GuestGroup>;

    const guestFind = jest.fn();
    const guestCreate = jest.fn();
    const guestFindOne = jest.fn();
    const guestFindOneAndUpdate = jest.fn();
    const guestFindOneAndDelete = jest.fn();
    const guestUpdateMany = jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) });
    const guestInsertMany = jest.fn();
    const guests = {
      find: guestFind,
      create: guestCreate,
      findOne: guestFindOne,
      findOneAndUpdate: guestFindOneAndUpdate,
      findOneAndDelete: guestFindOneAndDelete,
      updateMany: guestUpdateMany,
      insertMany: guestInsertMany,
    } as unknown as Model<Guest>;

    return {
      invExists,
      groupExists,
      groupCreate,
      groupFind,
      groupFindOneAndDelete,
      groupInsertMany,
      guestFind,
      guestCreate,
      guestFindOneAndUpdate,
      guestUpdateMany,
      guestInsertMany,
      service: new GuestsService(invitations, groups, guests),
    };
  }

  it("rejects malformed IDs and unowned invitations", async () => {
    const { invExists, service } = makeSubject();
    await expect(service.list(hostId, "bad-id")).rejects.toThrow(BadRequestException);

    invExists.mockResolvedValueOnce(null);
    await expect(service.list(hostId, invitationId)).rejects.toThrow(NotFoundException);
  });

  it("prevents duplicate group names and unassigns guests when deleting a group", async () => {
    const { groupExists, groupFindOneAndDelete, guestUpdateMany, service } = makeSubject();

    groupExists.mockResolvedValueOnce({ _id: new Types.ObjectId(groupId) });
    await expect(service.createGroup(hostId, invitationId, { name: "Family" })).rejects.toThrow(
      ConflictException
    );

    groupFindOneAndDelete.mockReturnValue(createQueryChain({ _id: new Types.ObjectId(groupId) }));
    await expect(service.removeGroup(hostId, invitationId, groupId)).resolves.toEqual({
      deleted: true,
    });
    expect(guestUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({ groupId: new Types.ObjectId(groupId) }),
      { $set: { groupId: null } }
    );
  });

  it("creates a guest with plus-ones converted to maxAttendees and validates group ownership", async () => {
    const { groupExists, guestCreate, service } = makeSubject();

    groupExists.mockResolvedValueOnce(null);
    await expect(
      service.createGuest(hostId, invitationId, {
        fullName: "Sokha",
        groupId,
        plusOnes: 2,
      })
    ).rejects.toThrow(BadRequestException);

    const _id = new Types.ObjectId(guestId);
    const groupObjId = new Types.ObjectId(groupId);
    groupExists.mockResolvedValueOnce({ _id: groupObjId });
    guestCreate.mockResolvedValueOnce({
      _id,
      groupId: groupObjId,
      fullName: "Sokha",
      email: "sokha@example.com",
      phone: "012 345 678",
      maxAttendees: 3,
      source: "manual",
    });

    const created = await service.createGuest(hostId, invitationId, {
      fullName: "Sokha",
      email: "Sokha@example.com",
      phone: "012 345 678",
      groupId,
      plusOnes: 2,
    });

    expect(created).toEqual({
      id: guestId,
      groupId,
      fullName: "Sokha",
      email: "sokha@example.com",
      phone: "012 345 678",
      maxAttendees: 3,
      plusOnes: 2,
      source: "manual",
    });
  });

  it("updates plusOnes and unsets cleared email or phone fields", async () => {
    const { guestFindOneAndUpdate, service } = makeSubject();
    const _id = new Types.ObjectId(guestId);

    guestFindOneAndUpdate.mockReturnValue(
      createQueryChain({
        _id,
        groupId: null,
        fullName: "Dara",
        maxAttendees: 4,
        source: "manual",
      })
    );

    const updated = await service.updateGuest(hostId, invitationId, guestId, {
      email: null,
      phone: null,
      plusOnes: 3,
    });

    const updateArgs = guestFindOneAndUpdate.mock.calls as unknown[][];
    expect(updateArgs[0]?.[1]).toEqual({
      $set: { maxAttendees: 4 },
      $unset: { email: 1, phone: 1 },
    });
    expect(updated.plusOnes).toBe(3);
    expect(updated.email).toBeNull();
  });

  it("imports guests, auto-creates groups, and skips duplicate emails or phones", async () => {
    const { groupFind, groupInsertMany, guestFind, guestInsertMany, service } = makeSubject();
    const existingGroupId = new Types.ObjectId();
    const newGroupId = new Types.ObjectId();

    groupFind.mockReturnValue(createQueryChain([{ _id: existingGroupId, name: "Family" }]));
    guestFind.mockReturnValue(
      createQueryChain([
        { fullName: "Existing", email: "dup@example.com", phone: "012 000 000", groupId: null },
      ])
    );
    groupInsertMany.mockResolvedValueOnce([{ _id: newGroupId, name: "VIP" }]);
    guestInsertMany.mockImplementation((docs: Record<string, unknown>[]) =>
      Promise.resolve(docs.map((doc) => ({ _id: new Types.ObjectId(), ...doc })))
    );

    const result = await service.importGuests(hostId, invitationId, {
      guests: [
        { fullName: "Dup Email", email: "DUP@example.com", plusOnes: 0 },
        { fullName: "Fresh Guest", email: "fresh@example.com", groupName: "VIP", plusOnes: 2 },
        { fullName: "Dup Inside Batch", email: "fresh@example.com", plusOnes: 1 },
      ],
    });

    expect(result.importedCount).toBe(1);
    expect(result.skippedDuplicates).toBe(2);
    expect(result.createdGroupsCount).toBe(1);
    expect(result.guests[0]).toMatchObject({
      fullName: "Fresh Guest",
      groupId: newGroupId.toHexString(),
      plusOnes: 2,
      maxAttendees: 3,
      source: "import",
    });
  });
});
