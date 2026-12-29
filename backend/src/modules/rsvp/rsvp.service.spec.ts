import { BadRequestException, NotFoundException } from "@nestjs/common";
import type { Model } from "mongoose";
import { Types } from "mongoose";
import type { Guest } from "../guests/guest.schema";
import type { Invitation } from "../invitations/invitation.schema";
import { RsvpService } from "./rsvp.service";
import type { RsvpResponse } from "./rsvp-response.schema";

function makeChain<T>(value: T) {
  return {
    select: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue(value),
  };
}

describe("RsvpService", () => {
  const validSlug = "11111111-1111-4111-8111-111111111111";

  it("records guest open timestamps and returns existing RSVP on loadPublicRsvpState", async () => {
    const invitationId = new Types.ObjectId();
    const guestId = new Types.ObjectId();
    const now = new Date("2027-01-05T10:00:00.000Z");

    const invitationsFindOne = jest
      .fn()
      .mockReturnValue(makeChain({ _id: invitationId, title: "Sokha & Dara" }));
    const guestsFindOne = jest.fn().mockReturnValue(makeChain({ _id: guestId }));
    const guestsUpdateOne = jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) });
    const guestsFindOneAndUpdate = jest.fn().mockReturnValue(
      makeChain({
        _id: guestId,
        fullName: "Chan Sokha",
        maxAttendees: 3,
        personalToken: "tok-123",
        openCount: 2,
        firstOpenedAt: now,
        lastOpenedAt: now,
      })
    );
    const rsvpsFindOne = jest.fn().mockReturnValue(makeChain(null));

    const service = new RsvpService(
      { findOne: invitationsFindOne } as unknown as Model<Invitation>,
      {
        findOne: guestsFindOne,
        updateOne: guestsUpdateOne,
        findOneAndUpdate: guestsFindOneAndUpdate,
      } as unknown as Model<Guest>,
      { findOne: rsvpsFindOne } as unknown as Model<RsvpResponse>
    );

    const state = await service.loadPublicRsvpState(validSlug, "tok-123");

    expect(guestsUpdateOne).toHaveBeenCalledTimes(1);
    expect(guestsFindOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(state.mode).toBe("guest");
    expect(state.guest).toEqual({
      fullName: "Chan Sokha",
      maxAttendees: 3,
      plusOnes: 2,
      openCount: 2,
      firstOpenedAt: now.toISOString(),
      lastOpenedAt: now.toISOString(),
    });
    expect(state.response).toBeNull();
  });

  it("rejects tokenized RSVP when attendeeCount exceeds guest maxAttendees", async () => {
    const invitationId = new Types.ObjectId();
    const guestId = new Types.ObjectId();

    const service = new RsvpService(
      {
        findOne: jest.fn().mockReturnValue(makeChain({ _id: invitationId, title: "Event" })),
      } as unknown as Model<Invitation>,
      {
        findOne: jest.fn().mockReturnValue(
          makeChain({
            _id: guestId,
            fullName: "Vanna",
            maxAttendees: 2,
            openCount: 1,
            firstOpenedAt: new Date(),
          })
        ),
      } as unknown as Model<Guest>,
      {} as unknown as Model<RsvpResponse>
    );

    await expect(
      service.submitPublicRsvp(validSlug, {
        token: "tok-123",
        status: "attending",
        attendeeCount: 4,
        mealChoice: "standard",
      })
    ).rejects.toThrow(BadRequestException);
  });

  it("forces attendeeCount=0 and mealChoice=none when guest declines", async () => {
    const invitationId = new Types.ObjectId();
    const guestId = new Types.ObjectId();
    const rsvpId = new Types.ObjectId();
    const now = new Date("2027-01-05T12:00:00.000Z");

    const rsvpsFindOneAndUpdate = jest.fn().mockReturnValue(
      makeChain({
        _id: rsvpId,
        guestId,
        responderName: "Dara",
        status: "declined",
        attendeeCount: 0,
        mealChoice: "none",
        note: "Traveling",
        respondedAt: now,
      })
    );

    const service = new RsvpService(
      {
        findOne: jest.fn().mockReturnValue(makeChain({ _id: invitationId, title: "Event" })),
      } as unknown as Model<Invitation>,
      {
        findOne: jest.fn().mockReturnValue(
          makeChain({
            _id: guestId,
            fullName: "Dara",
            maxAttendees: 2,
            openCount: 1,
            firstOpenedAt: now,
          })
        ),
      } as unknown as Model<Guest>,
      { findOneAndUpdate: rsvpsFindOneAndUpdate } as unknown as Model<RsvpResponse>
    );

    const res = await service.submitPublicRsvp(validSlug, {
      token: "tok-dara",
      status: "declined",
      attendeeCount: 2,
      mealChoice: "vegetarian",
      note: "Traveling",
    });

    expect(res.attendeeCount).toBe(0);
    expect(res.mealChoice).toBe("none");
    const updateCalls = rsvpsFindOneAndUpdate.mock.calls as Array<
      [Record<string, unknown>, { $set: Record<string, unknown> }, Record<string, unknown>]
    >;
    expect(updateCalls).toHaveLength(1);
    expect(updateCalls[0][1].$set).toMatchObject({
      status: "declined",
      attendeeCount: 0,
      mealChoice: "none",
    });
    expect(updateCalls[0][2]).toEqual({ new: true, upsert: true });
  });

  it("throws NotFoundException when host does not own invitation on getHostReport", async () => {
    const service = new RsvpService(
      { findOne: jest.fn().mockReturnValue(makeChain(null)) } as unknown as Model<Invitation>,
      {} as unknown as Model<Guest>,
      {} as unknown as Model<RsvpResponse>
    );

    await expect(
      service.getHostReport(new Types.ObjectId().toHexString(), new Types.ObjectId().toHexString())
    ).rejects.toThrow(NotFoundException);
  });

  it("aggregates totals, meal servings, and whoOpened accurately for the host", async () => {
    const hostId = new Types.ObjectId();
    const invitationId = new Types.ObjectId();
    const guestA = new Types.ObjectId();
    const guestB = new Types.ObjectId();
    const guestC = new Types.ObjectId();
    const openedAt = new Date("2027-01-05T08:30:00.000Z");

    const service = new RsvpService(
      {
        findOne: jest
          .fn()
          .mockReturnValue(makeChain({ _id: invitationId, status: "published", slug: validSlug })),
      } as unknown as Model<Invitation>,
      {
        find: jest.fn().mockReturnValue(
          makeChain([
            {
              _id: guestA,
              fullName: "Sokha",
              maxAttendees: 3,
              personalToken: "tok-a",
              openCount: 2,
              firstOpenedAt: openedAt,
              lastOpenedAt: openedAt,
            },
            {
              _id: guestB,
              fullName: "Vanna",
              maxAttendees: 2,
              personalToken: "tok-b",
              openCount: 1,
              firstOpenedAt: openedAt,
              lastOpenedAt: openedAt,
            },
            {
              _id: guestC,
              fullName: "Bopha",
              maxAttendees: 1,
              personalToken: "tok-c",
              openCount: 0,
            },
          ])
        ),
      } as unknown as Model<Guest>,
      {
        find: jest.fn().mockReturnValue(
          makeChain([
            {
              _id: new Types.ObjectId(),
              guestId: guestA,
              responderName: "Sokha",
              status: "attending",
              attendeeCount: 3,
              mealChoice: "vegetarian",
              mealNotes: "No mushroom",
              respondedAt: openedAt,
            },
            {
              _id: new Types.ObjectId(),
              guestId: guestB,
              responderName: "Vanna",
              status: "declined",
              attendeeCount: 0,
              mealChoice: "none",
              respondedAt: openedAt,
            },
            {
              _id: new Types.ObjectId(),
              guestId: null,
              responderName: "Walk-in Friend",
              status: "attending",
              attendeeCount: 2,
              mealChoice: "halal",
              respondedAt: openedAt,
            },
          ])
        ),
      } as unknown as Model<RsvpResponse>
    );

    const report = await service.getHostReport(hostId.toHexString(), invitationId.toHexString());

    expect(report.totals).toEqual({
      invitedGuests: 3,
      invitedSeats: 6,
      attendingResponses: 2,
      attendingSeats: 5,
      declinedResponses: 1,
      pendingGuests: 1,
      openedGuests: 2,
    });
    expect(report.meals.find((m) => m.mealChoice === "vegetarian")).toEqual({
      mealChoice: "vegetarian",
      responses: 1,
      servings: 3,
    });
    expect(report.meals.find((m) => m.mealChoice === "halal")).toEqual({
      mealChoice: "halal",
      responses: 1,
      servings: 2,
    });
    expect(report.whoOpened.map((w) => [w.fullName, w.opened, w.rsvpStatus])).toEqual([
      ["Sokha", true, "attending"],
      ["Vanna", true, "declined"],
      ["Bopha", false, "pending"],
    ]);
  });
});
