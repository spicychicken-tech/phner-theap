import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Guest } from "../guests/guest.schema";
import { Invitation } from "../invitations/invitation.schema";
import { SubmitRsvpDto } from "./dto/rsvp.dto";
import {
  MEAL_CHOICES,
  type MealChoice,
  RsvpResponse,
  type RsvpStatus,
} from "./rsvp-response.schema";

type PublishedInvitationDoc = { _id: Types.ObjectId; title: string };
type GuestRecordDoc = {
  _id: Types.ObjectId;
  fullName: string;
  maxAttendees: number;
  personalToken: string;
  openCount: number;
  firstOpenedAt?: Date;
  lastOpenedAt?: Date;
  groupId?: Types.ObjectId | null;
};
type RsvpResponseDoc = {
  _id: Types.ObjectId;
  guestId?: Types.ObjectId | null;
  responderName: string;
  status: RsvpStatus;
  attendeeCount: number;
  mealChoice: MealChoice;
  mealNotes?: string;
  note?: string;
  respondedAt: Date;
};

const UUID_REGEX = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

/** Handles public guest open tracking, RSVP submission, and host RSVP/meal reporting. */
@Injectable()
export class RsvpService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    @InjectModel(Guest.name) private readonly guests: Model<Guest>,
    @InjectModel(RsvpResponse.name) private readonly rsvps: Model<RsvpResponse>
  ) {}

  private assertObjectId(id: string, label: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${label} ID`);
    }
    return new Types.ObjectId(id);
  }

  private async resolvePublishedInvitation(slug: string): Promise<PublishedInvitationDoc> {
    if (!UUID_REGEX.test(slug)) {
      throw new NotFoundException("Invitation not found");
    }
    const invitation = await this.invitations
      .findOne({ slug, status: "published", deletedAt: null })
      .select("_id title")
      .lean<PublishedInvitationDoc | null>()
      .exec();
    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }
    return invitation;
  }

  private serializeRsvp(doc: RsvpResponseDoc) {
    return {
      id: doc._id.toHexString(),
      guestId: doc.guestId ? doc.guestId.toHexString() : null,
      responderName: doc.responderName,
      status: doc.status,
      attendeeCount: doc.attendeeCount,
      mealChoice: doc.mealChoice,
      mealNotes: doc.mealNotes ?? null,
      note: doc.note ?? null,
      respondedAt: doc.respondedAt.toISOString(),
    };
  }

  private async recordGuestOpen(guestId: Types.ObjectId) {
    const now = new Date();
    await this.guests
      .updateOne({ _id: guestId, firstOpenedAt: null }, { $set: { firstOpenedAt: now } })
      .exec();
    return this.guests
      .findOneAndUpdate(
        { _id: guestId },
        { $set: { lastOpenedAt: now }, $inc: { openCount: 1 } },
        { new: true }
      )
      .select("_id fullName maxAttendees personalToken openCount firstOpenedAt lastOpenedAt")
      .lean<GuestRecordDoc | null>()
      .exec();
  }

  async loadPublicRsvpState(slug: string, token?: string) {
    const invitation = await this.resolvePublishedInvitation(slug);
    if (!token) {
      return { mode: "open" as const, guest: null, response: null };
    }

    const existingGuest = await this.guests
      .findOne({ invitationId: invitation._id, personalToken: token })
      .select("_id")
      .lean<{ _id: Types.ObjectId } | null>()
      .exec();
    if (!existingGuest) {
      throw new NotFoundException("Guest invitation link not found");
    }

    const updatedGuest = await this.recordGuestOpen(existingGuest._id);
    if (!updatedGuest) {
      throw new NotFoundException("Guest invitation link not found");
    }

    const existingResponse = await this.rsvps
      .findOne({ invitationId: invitation._id, guestId: existingGuest._id })
      .select(
        "_id guestId responderName status attendeeCount mealChoice mealNotes note respondedAt"
      )
      .lean<RsvpResponseDoc | null>()
      .exec();

    return {
      mode: "guest" as const,
      guest: {
        fullName: updatedGuest.fullName,
        maxAttendees: updatedGuest.maxAttendees,
        plusOnes: Math.max(0, updatedGuest.maxAttendees - 1),
        openCount: updatedGuest.openCount,
        firstOpenedAt: updatedGuest.firstOpenedAt ? updatedGuest.firstOpenedAt.toISOString() : null,
        lastOpenedAt: updatedGuest.lastOpenedAt ? updatedGuest.lastOpenedAt.toISOString() : null,
      },
      response: existingResponse ? this.serializeRsvp(existingResponse) : null,
    };
  }

  async submitPublicRsvp(slug: string, dto: SubmitRsvpDto) {
    const invitation = await this.resolvePublishedInvitation(slug);
    const isAttending = dto.status === "attending";

    if (isAttending && dto.attendeeCount < 1) {
      throw new BadRequestException("Select at least 1 attendee when attending");
    }

    const normalizedAttendees = isAttending ? dto.attendeeCount : 0;
    const normalizedMeal: MealChoice = isAttending ? (dto.mealChoice ?? "standard") : "none";
    const now = new Date();

    if (dto.token) {
      const guest = await this.guests
        .findOne({ invitationId: invitation._id, personalToken: dto.token })
        .select("_id fullName maxAttendees openCount firstOpenedAt")
        .lean<GuestRecordDoc | null>()
        .exec();
      if (!guest) {
        throw new NotFoundException("Guest invitation link not found");
      }
      if (isAttending && normalizedAttendees > guest.maxAttendees) {
        throw new BadRequestException(
          `Attendee count cannot exceed allowed limit (${guest.maxAttendees})`
        );
      }

      if (!guest.firstOpenedAt || guest.openCount === 0) {
        await this.recordGuestOpen(guest._id);
      }

      const updateOps: Record<string, unknown> = {
        $set: {
          invitationId: invitation._id,
          guestId: guest._id,
          responderName: guest.fullName,
          status: dto.status,
          attendeeCount: normalizedAttendees,
          mealChoice: normalizedMeal,
          respondedAt: now,
          ...(dto.mealNotes ? { mealNotes: dto.mealNotes } : {}),
          ...(dto.note ? { note: dto.note } : {}),
        },
      };
      const unsetFields: Record<string, 1> = {};
      if (!dto.mealNotes) unsetFields.mealNotes = 1;
      if (!dto.note) unsetFields.note = 1;
      if (Object.keys(unsetFields).length > 0) {
        updateOps.$unset = unsetFields;
      }

      const saved = await this.rsvps
        .findOneAndUpdate({ invitationId: invitation._id, guestId: guest._id }, updateOps, {
          new: true,
          upsert: true,
        })
        .select(
          "_id guestId responderName status attendeeCount mealChoice mealNotes note respondedAt"
        )
        .lean<RsvpResponseDoc | null>()
        .exec();

      if (!saved) {
        throw new BadRequestException("Could not save RSVP response");
      }
      return this.serializeRsvp(saved);
    }

    if (!dto.guestName) {
      throw new BadRequestException("Guest name is required");
    }

    const created = await this.rsvps.create({
      invitationId: invitation._id,
      guestId: null,
      responderName: dto.guestName,
      status: dto.status,
      attendeeCount: normalizedAttendees,
      mealChoice: normalizedMeal,
      ...(dto.mealNotes ? { mealNotes: dto.mealNotes } : {}),
      ...(dto.note ? { note: dto.note } : {}),
      respondedAt: now,
    });

    return this.serializeRsvp({
      _id: created._id,
      guestId: created.guestId,
      responderName: created.responderName,
      status: created.status,
      attendeeCount: created.attendeeCount,
      mealChoice: created.mealChoice,
      mealNotes: created.mealNotes,
      note: created.note,
      respondedAt: created.respondedAt,
    });
  }

  async getHostReport(hostId: string, invitationId: string) {
    const invitationObjectId = this.assertObjectId(invitationId, "invitation");
    const hostObjectId = new Types.ObjectId(hostId);

    const invitation = await this.invitations
      .findOne({
        _id: invitationObjectId,
        hostId: hostObjectId,
        deletedAt: null,
        status: { $in: ["draft", "published"] },
      })
      .select("_id status slug")
      .lean<{ _id: Types.ObjectId; status: string; slug?: string } | null>()
      .exec();
    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }

    const [guests, responses] = await Promise.all([
      this.guests
        .find({ hostId: hostObjectId, invitationId: invitationObjectId })
        .select("_id fullName maxAttendees personalToken openCount firstOpenedAt lastOpenedAt")
        .sort({ _id: -1 })
        .lean<GuestRecordDoc[]>()
        .exec(),
      this.rsvps
        .find({ invitationId: invitationObjectId })
        .select(
          "_id guestId responderName status attendeeCount mealChoice mealNotes note respondedAt"
        )
        .sort({ respondedAt: -1 })
        .lean<RsvpResponseDoc[]>()
        .exec(),
    ]);

    const responseByGuestId = new Map<string, RsvpResponseDoc>();
    for (const item of responses) {
      if (item.guestId) {
        responseByGuestId.set(item.guestId.toHexString(), item);
      }
    }

    const mealStats: Record<MealChoice, { responses: number; servings: number }> = {
      standard: { responses: 0, servings: 0 },
      vegetarian: { responses: 0, servings: 0 },
      halal: { responses: 0, servings: 0 },
      seafood: { responses: 0, servings: 0 },
      none: { responses: 0, servings: 0 },
    };

    let attendingResponses = 0;
    let attendingSeats = 0;
    let declinedResponses = 0;

    for (const item of responses) {
      if (item.status === "attending") {
        attendingResponses += 1;
        attendingSeats += item.attendeeCount;
        const mealKey: MealChoice = MEAL_CHOICES.includes(item.mealChoice)
          ? item.mealChoice
          : "standard";
        mealStats[mealKey].responses += 1;
        mealStats[mealKey].servings += item.attendeeCount;
      } else {
        declinedResponses += 1;
      }
    }

    const invitedGuests = guests.length;
    const invitedSeats = guests.reduce((sum, g) => sum + g.maxAttendees, 0);
    const pendingGuests = guests.filter((g) => !responseByGuestId.has(g._id.toHexString())).length;
    const openedGuests = guests.filter((g) => g.openCount > 0).length;

    const whoOpened = guests.map((guest) => {
      const reply = responseByGuestId.get(guest._id.toHexString()) ?? null;
      return {
        guestId: guest._id.toHexString(),
        fullName: guest.fullName,
        maxAttendees: guest.maxAttendees,
        personalToken: guest.personalToken,
        opened: guest.openCount > 0,
        openCount: guest.openCount,
        firstOpenedAt: guest.firstOpenedAt ? guest.firstOpenedAt.toISOString() : null,
        lastOpenedAt: guest.lastOpenedAt ? guest.lastOpenedAt.toISOString() : null,
        rsvpStatus: reply ? reply.status : ("pending" as const),
        attendeeCount: reply ? reply.attendeeCount : 0,
        mealChoice: reply ? reply.mealChoice : null,
      };
    });

    return {
      invitationSlug: invitation.slug ?? null,
      invitationStatus: invitation.status,
      totals: {
        invitedGuests,
        invitedSeats,
        attendingResponses,
        attendingSeats,
        declinedResponses,
        pendingGuests,
        openedGuests,
      },
      meals: MEAL_CHOICES.map((meal) => ({
        mealChoice: meal,
        responses: mealStats[meal].responses,
        servings: mealStats[meal].servings,
      })),
      whoOpened,
      responses: responses.map((item) => ({
        ...this.serializeRsvp(item),
        isInvitedGuest: Boolean(item.guestId),
      })),
    };
  }
}
