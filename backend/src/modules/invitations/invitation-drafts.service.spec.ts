import { BadRequestException, ForbiddenException, NotFoundException } from "@nestjs/common";
import { Types, type Model } from "mongoose";
import type { Invitation } from "./invitation.schema";
import { InvitationDraftsService } from "./invitation-drafts.service";
import type { InvitationsService } from "./invitations.service";
import type { OrdersService } from "../orders/orders.service";

function createQueryChain<T>(result: T) {
  return {
    select: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue(result),
  };
}

describe("InvitationDraftsService (PT-027)", () => {
  const hostId = new Types.ObjectId().toHexString();
  const invitationId = new Types.ObjectId().toHexString();
  const baseEvent = {
    eventName: "ពិធីមង្គលការ",
    eventDate: "2028-02-29",
    startTime: "09:00",
    endTime: "12:00",
    venueName: "Diamond Hall",
  };

  function makeSubject(premium = true) {
    const createMock = jest.fn();
    const findMock = jest.fn();
    const findOneMock = jest.fn();
    const findOneAndUpdateMock = jest.fn();
    const updateManyMock = jest.fn().mockResolvedValue({ modifiedCount: 0 });
    const model = {
      create: createMock,
      find: findMock,
      findOne: findOneMock,
      findOneAndUpdate: findOneAndUpdateMock,
      updateMany: updateManyMock,
    } as unknown as Model<Invitation>;

    const creation = {
      selectedTemplate: jest.fn().mockResolvedValue({ id: "tpl-royal" }),
      validateEventWindow: jest.fn((event: { startTime: string; endTime?: string }) => {
        if (event.endTime && event.endTime <= event.startTime) {
          throw new BadRequestException("End time must be after start time");
        }
      }),
    } as unknown as InvitationsService;
    const paidInvitationIdsMock = jest
      .fn()
      .mockResolvedValue(premium ? new Set([invitationId]) : new Set<string>());
    const premiumMock = jest.fn().mockResolvedValue({ premium });
    const orders = {
      paidInvitationIds: paidInvitationIdsMock,
      premium: premiumMock,
    } as unknown as OrdersService;

    return {
      findMock,
      findOneMock,
      findOneAndUpdateMock,
      updateManyMock,
      paidInvitationIdsMock,
      premiumMock,
      service: new InvitationDraftsService(model, creation, orders),
    };
  }

  it("keeps the original template separate from the finalized and working copies", async () => {
    const { service, findOneMock } = makeSubject();
    const template = { layers: [{ text: "Default", fontSize: 24 }] };
    const draftDesign = { layers: [{ text: "Host", fontSize: 80 }] };
    const design = { layers: [{ text: "Previous", fontSize: 40 }] };
    findOneMock.mockReturnValue(
      createQueryChain({
        _id: new Types.ObjectId(invitationId),
        templateSnapshot: { design: template },
        draftDesign,
        design,
        title: "Wedding",
        event: baseEvent,
      })
    );
    const result = await service.getById(hostId, invitationId);
    expect(result).toMatchObject({ templateDesign: template, draftDesign, design });
  });

  it("serves only published designs and never exposes working drafts", async () => {
    const { service, findOneMock } = makeSubject();
    const slug = "3ba7b810-9dad-41d1-80b4-00c04fd430c8";
    const design = { layers: [{ text: "Final" }] };
    findOneMock
      .mockReturnValueOnce(
        createQueryChain({
          title: "Party",
          event: baseEvent,
          design,
          draftDesign: { layers: [{ text: "Private" }] },
          hostId,
          templateSnapshot: { design: { layers: [] } },
        })
      )
      .mockReturnValueOnce(createQueryChain(null));
    const result = await service.publishedCard(slug);
    expect(findOneMock).toHaveBeenCalledWith({ slug, status: "published", deletedAt: null });
    expect(result.design).toEqual(design);
    expect(result.title).toBe(baseEvent.eventName);
    expect(result).not.toHaveProperty("draftDesign");
    expect(result).not.toHaveProperty("hostId");
    expect(result).not.toHaveProperty("templateSnapshot");
    await expect(service.publishedCard(slug)).rejects.toThrow(NotFoundException);
  });

  it("keeps a hidden programme private and returns the pinned cover", async () => {
    const { service, findOneMock } = makeSubject();
    findOneMock.mockReturnValue(
      createQueryChain({
        title: "Private draft label",
        templateSnapshot: { designRevision: 1 },
        event: { ...baseEvent, activities: [{ eventName: "Private dinner" }] },
        appearance: { sections: ["details"] },
      })
    );
    const result = await service.publishedCard("3ba7b810-9dad-41d1-80b4-00c04fd430c8");
    expect(result.designRevision).toBe(1);
    expect(result.title).toBe(baseEvent.eventName);
    expect(result.event.activities).toBeUndefined();
  });

  it("rejects malformed invitation IDs before querying MongoDB", async () => {
    const { findOneMock, service } = makeSubject();
    await expect(service.findOne(hostId, "not-an-id")).rejects.toThrow(BadRequestException);
    await expect(service.publish(hostId, "not-an-id")).rejects.toThrow(BadRequestException);
    await expect(service.unpublish(hostId, "not-an-id")).rejects.toThrow(BadRequestException);
    expect(findOneMock).not.toHaveBeenCalled();
  });

  it("lists paid published invitations and applies the requested status filter", async () => {
    const { findMock, paidInvitationIdsMock, service } = makeSubject();
    const record = {
      _id: new Types.ObjectId(invitationId),
      templateId: "tpl-royal",
      title: "Sokha & Dara",
      status: "published",
      event: baseEvent,
    };
    findMock.mockReturnValue(createQueryChain([record]));

    const listed = await service.list(hostId, "published");
    expect(findMock).toHaveBeenCalledWith(expect.objectContaining({ deletedAt: null }));
    expect(listed).toEqual([
      {
        id: invitationId,
        templateId: "tpl-royal",
        title: "Sokha & Dara",
        status: "published",
        event: baseEvent,
        premium: true,
      },
    ]);
    expect(paidInvitationIdsMock).toHaveBeenCalledWith(hostId, [invitationId]);
  });

  it("returns the saved cover settings and revision in the host list", async () => {
    const { findMock, service } = makeSubject();
    const appearance = { hosts: "First & Second", palette: 1 };
    findMock.mockReturnValue(
      createQueryChain([
        {
          _id: new Types.ObjectId(invitationId),
          templateId: "emerald-silk",
          templateSnapshot: { designRevision: 1 },
          status: "draft",
          event: baseEvent,
          appearance,
        },
      ])
    );
    const [record] = await service.list(hostId);
    expect(record).toMatchObject({ appearance, designRevision: 1 });
    expect(record).not.toHaveProperty("templateSnapshot");
  });

  it("moves a legacy unpaid published invitation back to drafts", async () => {
    const { findMock, updateManyMock, service } = makeSubject(false);
    const record = {
      _id: new Types.ObjectId(invitationId),
      templateId: "tpl-royal",
      title: "Sokha & Dara",
      status: "published",
      event: baseEvent,
    };
    findMock.mockReturnValue(createQueryChain([record]));

    await expect(service.list(hostId, "draft")).resolves.toEqual([
      {
        id: invitationId,
        templateId: "tpl-royal",
        title: "Sokha & Dara",
        status: "draft",
        event: baseEvent,
        premium: false,
      },
    ]);
    expect(updateManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "published",
        _id: { $in: [record._id] },
      }),
      { $set: { status: "draft" }, $unset: { publishedAt: 1 } }
    );
  });

  it("validates event times and enforces ownership when updating an invitation", async () => {
    const { findOneAndUpdateMock, service } = makeSubject();

    await expect(
      service.update(hostId, invitationId, {
        title: "Updated",
        event: { ...baseEvent, endTime: "08:00" },
      })
    ).rejects.toThrow(BadRequestException);
    expect(findOneAndUpdateMock).not.toHaveBeenCalled();

    findOneAndUpdateMock.mockReturnValue(createQueryChain(null));
    await expect(
      service.update(hostId, invitationId, {
        title: "Updated",
        event: baseEvent,
      })
    ).rejects.toThrow(NotFoundException);
  });

  it("publishes a complete invitation and unpublishes back to draft", async () => {
    const { findOneMock, findOneAndUpdateMock, service } = makeSubject();
    const _id = new Types.ObjectId(invitationId);

    const draftDesign = { layers: [{ text: "Latest saved draft" }] };
    findOneMock.mockReturnValue(
      createQueryChain({ title: "Sokha & Dara", event: baseEvent, draftDesign })
    );
    findOneAndUpdateMock
      .mockReturnValueOnce(createQueryChain({ _id, status: "published" }))
      .mockReturnValueOnce(createQueryChain({ _id, status: "draft" }));

    await expect(service.publish(hostId, invitationId)).resolves.toEqual({
      id: invitationId,
      status: "published",
    });

    const calls = findOneAndUpdateMock.mock.calls as unknown[][];
    const publishUpdate = calls[0]?.[1] as {
      $set?: { status?: string; publishedAt?: Date };
    };
    expect(publishUpdate.$set).toMatchObject({ design: draftDesign });
    expect(publishUpdate.$set?.status).toBe("published");
    expect(publishUpdate.$set?.publishedAt).toBeInstanceOf(Date);

    await expect(service.unpublish(hostId, invitationId)).resolves.toEqual({
      id: invitationId,
      status: "draft",
    });
    expect(findOneAndUpdateMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ _id, deletedAt: null }),
      { $set: { status: "draft" }, $unset: { publishedAt: 1 } },
      { new: true }
    );
  });

  it("rejects publishing until the invitation has a paid order", async () => {
    const { findOneMock, findOneAndUpdateMock, service } = makeSubject(false);
    findOneMock.mockReturnValue(createQueryChain({ title: "Sokha & Dara", event: baseEvent }));

    await expect(service.publish(hostId, invitationId)).rejects.toThrow(ForbiddenException);
    expect(findOneAndUpdateMock).not.toHaveBeenCalled();
  });

  it("throws BadRequestException if trying to publish an incomplete invitation", async () => {
    const { findOneMock, findOneAndUpdateMock, service } = makeSubject();
    findOneMock.mockReturnValue(createQueryChain({ title: "   ", event: baseEvent }));

    await expect(service.publish(hostId, invitationId)).rejects.toThrow(BadRequestException);
    expect(findOneAndUpdateMock).not.toHaveBeenCalled();
  });
});
