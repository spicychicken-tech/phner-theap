import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { randomBytes } from "node:crypto";
import { Model, Types } from "mongoose";
import { Invitation } from "../invitations/invitation.schema";
import { GuestGroupDto } from "./dto/guest-group.dto";
import { CreateGuestDto, ImportGuestsDto, QueryGuestsDto, UpdateGuestDto } from "./dto/guest.dto";
import { GuestGroup } from "./guest-group.schema";
import { Guest } from "./guest.schema";

type GuestGroupDoc = Pick<GuestGroup, "name"> & { _id: Types.ObjectId };
type GuestDoc = Pick<
  Guest,
  "groupId" | "fullName" | "email" | "phone" | "maxAttendees" | "source"
> & {
  _id: Types.ObjectId;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeKey(value?: string | null) {
  return value ? value.trim().toLowerCase() : "";
}

/** Manages guest groups, individual guests, plus-ones, and batch imports for host invitations. */
@Injectable()
export class GuestsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    @InjectModel(GuestGroup.name) private readonly groups: Model<GuestGroup>,
    @InjectModel(Guest.name) private readonly guests: Model<Guest>
  ) {}

  private assertObjectId(id: string, label: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${label} ID`);
    }
    return new Types.ObjectId(id);
  }

  private async assertHostOwnsInvitation(hostId: string, invitationId: string) {
    const invitationObjectId = this.assertObjectId(invitationId, "invitation");
    const hostObjectId = new Types.ObjectId(hostId);
    const exists = await this.invitations.exists({
      _id: invitationObjectId,
      hostId: hostObjectId,
      deletedAt: null,
      status: { $in: ["draft", "published"] },
    });
    if (!exists) {
      throw new NotFoundException("Invitation not found");
    }
    return { hostObjectId, invitationObjectId };
  }

  private async resolveGroupId(
    hostObjectId: Types.ObjectId,
    invitationObjectId: Types.ObjectId,
    groupId?: string | null
  ): Promise<Types.ObjectId | null> {
    if (!groupId) return null;
    const groupObjectId = this.assertObjectId(groupId, "guest group");
    const exists = await this.groups.exists({
      _id: groupObjectId,
      hostId: hostObjectId,
      invitationId: invitationObjectId,
    });
    if (!exists) {
      throw new BadRequestException("Guest group not found");
    }
    return groupObjectId;
  }

  private serializeGroup(doc: GuestGroupDoc) {
    return { id: doc._id.toHexString(), name: doc.name };
  }

  private serializeGuest(doc: GuestDoc) {
    return {
      id: doc._id.toHexString(),
      groupId: doc.groupId ? doc.groupId.toHexString() : null,
      fullName: doc.fullName,
      email: doc.email ?? null,
      phone: doc.phone ?? null,
      maxAttendees: doc.maxAttendees,
      plusOnes: Math.max(0, doc.maxAttendees - 1),
      source: doc.source,
    };
  }

  async list(hostId: string, invitationId: string, query: QueryGuestsDto = {}) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );

    const groupFilter: Record<string, unknown> = {
      hostId: hostObjectId,
      invitationId: invitationObjectId,
    };

    const guestFilter: Record<string, unknown> = {
      hostId: hostObjectId,
      invitationId: invitationObjectId,
    };
    if (query.groupId === "ungrouped") {
      guestFilter.groupId = null;
    } else if (query.groupId) {
      guestFilter.groupId = this.assertObjectId(query.groupId, "guest group");
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegExp(query.search), "i");
      guestFilter.$or = [{ fullName: pattern }, { email: pattern }, { phone: pattern }];
    }

    const [groups, guests, allGuestCounts] = await Promise.all([
      this.groups
        .find(groupFilter)
        .select("_id name")
        .sort({ name: 1 })
        .lean<GuestGroupDoc[]>()
        .exec(),
      this.guests
        .find(guestFilter)
        .select("_id groupId fullName email phone maxAttendees source")
        .sort({ _id: -1 })
        .lean<GuestDoc[]>()
        .exec(),
      this.guests
        .find({ hostId: hostObjectId, invitationId: invitationObjectId })
        .select("maxAttendees")
        .lean<{ maxAttendees: number }[]>()
        .exec(),
    ]);

    const maxAttendees = allGuestCounts.reduce((sum, item) => sum + item.maxAttendees, 0);
    const totalGuests = allGuestCounts.length;

    return {
      groups: groups.map((group) => this.serializeGroup(group)),
      guests: guests.map((guest) => this.serializeGuest(guest)),
      summary: {
        totalGuests,
        totalPlusOnes: Math.max(0, maxAttendees - totalGuests),
        maxAttendees,
        groupCount: groups.length,
      },
    };
  }

  async createGroup(hostId: string, invitationId: string, dto: GuestGroupDto) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const duplicate = await this.groups.exists({
      hostId: hostObjectId,
      invitationId: invitationObjectId,
      name: new RegExp(`^${escapeRegExp(dto.name)}$`, "i"),
    });
    if (duplicate) {
      throw new ConflictException("A group with this name already exists");
    }

    const created = await this.groups.create({
      hostId: hostObjectId,
      invitationId: invitationObjectId,
      name: dto.name,
    });
    return { id: created._id.toHexString(), name: created.name };
  }

  async updateGroup(hostId: string, invitationId: string, groupId: string, dto: GuestGroupDto) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const groupObjectId = this.assertObjectId(groupId, "guest group");

    const duplicate = await this.groups.exists({
      _id: { $ne: groupObjectId },
      hostId: hostObjectId,
      invitationId: invitationObjectId,
      name: new RegExp(`^${escapeRegExp(dto.name)}$`, "i"),
    });
    if (duplicate) {
      throw new ConflictException("A group with this name already exists");
    }

    const updated = await this.groups
      .findOneAndUpdate(
        { _id: groupObjectId, hostId: hostObjectId, invitationId: invitationObjectId },
        { $set: { name: dto.name } },
        { new: true }
      )
      .select("_id name")
      .lean<GuestGroupDoc | null>()
      .exec();
    if (!updated) {
      throw new NotFoundException("Guest group not found");
    }
    return this.serializeGroup(updated);
  }

  async removeGroup(hostId: string, invitationId: string, groupId: string) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const groupObjectId = this.assertObjectId(groupId, "guest group");

    const deleted = await this.groups
      .findOneAndDelete({
        _id: groupObjectId,
        hostId: hostObjectId,
        invitationId: invitationObjectId,
      })
      .select("_id")
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException("Guest group not found");
    }

    await this.guests
      .updateMany(
        { hostId: hostObjectId, invitationId: invitationObjectId, groupId: groupObjectId },
        { $set: { groupId: null } }
      )
      .exec();

    return { deleted: true };
  }

  async createGuest(hostId: string, invitationId: string, dto: CreateGuestDto) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const groupId = await this.resolveGroupId(hostObjectId, invitationObjectId, dto.groupId);
    const maxAttendees = (dto.plusOnes ?? 0) + 1;

    const created = await this.guests.create({
      hostId: hostObjectId,
      invitationId: invitationObjectId,
      groupId,
      fullName: dto.fullName,
      ...(dto.email ? { email: dto.email.toLowerCase() } : {}),
      ...(dto.phone ? { phone: dto.phone } : {}),
      maxAttendees,
      source: "manual",
    });

    return this.serializeGuest(created);
  }

  async updateGuest(hostId: string, invitationId: string, guestId: string, dto: UpdateGuestDto) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const guestObjectId = this.assertObjectId(guestId, "guest");

    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, 1> = {};

    if (dto.fullName !== undefined) setFields.fullName = dto.fullName;
    if (dto.email === null) {
      unsetFields.email = 1;
    } else if (dto.email !== undefined) {
      setFields.email = dto.email.toLowerCase();
    }
    if (dto.phone === null) {
      unsetFields.phone = 1;
    } else if (dto.phone !== undefined) {
      setFields.phone = dto.phone;
    }
    if (dto.groupId !== undefined) {
      setFields.groupId = await this.resolveGroupId(hostObjectId, invitationObjectId, dto.groupId);
    }
    if (dto.plusOnes !== undefined) {
      setFields.maxAttendees = dto.plusOnes + 1;
    }

    const updateDoc: Record<string, unknown> = {};
    if (Object.keys(setFields).length > 0) updateDoc.$set = setFields;
    if (Object.keys(unsetFields).length > 0) updateDoc.$unset = unsetFields;

    if (Object.keys(updateDoc).length === 0) {
      const existing = await this.guests
        .findOne({ _id: guestObjectId, hostId: hostObjectId, invitationId: invitationObjectId })
        .select("_id groupId fullName email phone maxAttendees source")
        .lean<GuestDoc | null>()
        .exec();
      if (!existing) throw new NotFoundException("Guest not found");
      return this.serializeGuest(existing);
    }

    const updated = await this.guests
      .findOneAndUpdate(
        { _id: guestObjectId, hostId: hostObjectId, invitationId: invitationObjectId },
        updateDoc,
        { new: true }
      )
      .select("_id groupId fullName email phone maxAttendees source")
      .lean<GuestDoc | null>()
      .exec();
    if (!updated) {
      throw new NotFoundException("Guest not found");
    }
    return this.serializeGuest(updated);
  }

  async removeGuest(hostId: string, invitationId: string, guestId: string) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const guestObjectId = this.assertObjectId(guestId, "guest");

    const deleted = await this.guests
      .findOneAndDelete({
        _id: guestObjectId,
        hostId: hostObjectId,
        invitationId: invitationObjectId,
      })
      .select("_id")
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException("Guest not found");
    }
    return { deleted: true };
  }

  async importGuests(hostId: string, invitationId: string, dto: ImportGuestsDto) {
    const { hostObjectId, invitationObjectId } = await this.assertHostOwnsInvitation(
      hostId,
      invitationId
    );
    const defaultGroupId = await this.resolveGroupId(
      hostObjectId,
      invitationObjectId,
      dto.defaultGroupId
    );

    const [existingGroups, existingGuests] = await Promise.all([
      this.groups
        .find({ hostId: hostObjectId, invitationId: invitationObjectId })
        .select("_id name")
        .lean<GuestGroupDoc[]>()
        .exec(),
      this.guests
        .find({ hostId: hostObjectId, invitationId: invitationObjectId })
        .select("fullName email phone groupId")
        .lean<
          { fullName: string; email?: string; phone?: string; groupId?: Types.ObjectId | null }[]
        >()
        .exec(),
    ]);

    const groupMap = new Map<string, Types.ObjectId>(
      existingGroups.map((group) => [normalizeKey(group.name), group._id])
    );
    const seenEmails = new Set<string>();
    const seenPhones = new Set<string>();
    const seenNameGroups = new Set<string>();

    for (const existing of existingGuests) {
      const emailKey = normalizeKey(existing.email);
      const phoneKey = normalizeKey(existing.phone).replace(/\s+/g, "");
      if (emailKey) seenEmails.add(emailKey);
      if (phoneKey) seenPhones.add(phoneKey);
      if (!emailKey && !phoneKey) {
        seenNameGroups.add(
          `${normalizeKey(existing.fullName)}::${existing.groupId ? existing.groupId.toHexString() : ""}`
        );
      }
    }

    let createdGroupsCount = 0;
    const newGroupPayloads: {
      hostId: Types.ObjectId;
      invitationId: Types.ObjectId;
      name: string;
    }[] = [];
    const pendingGroupKeys = new Set<string>();

    for (const row of dto.guests) {
      const groupNameKey = normalizeKey(row.groupName);
      if (groupNameKey && !groupMap.has(groupNameKey) && !pendingGroupKeys.has(groupNameKey)) {
        pendingGroupKeys.add(groupNameKey);
        newGroupPayloads.push({
          hostId: hostObjectId,
          invitationId: invitationObjectId,
          name: row.groupName!.trim(),
        });
      }
    }

    if (newGroupPayloads.length > 0) {
      const createdGroups = await this.groups.insertMany(newGroupPayloads);
      createdGroupsCount = createdGroups.length;
      for (const created of createdGroups) {
        groupMap.set(normalizeKey(created.name), created._id);
      }
    }

    let skippedDuplicates = 0;
    const toInsert: {
      hostId: Types.ObjectId;
      invitationId: Types.ObjectId;
      groupId: Types.ObjectId | null;
      fullName: string;
      email?: string;
      phone?: string;
      personalToken: string;
      maxAttendees: number;
      source: "import";
    }[] = [];

    for (const row of dto.guests) {
      const groupNameKey = normalizeKey(row.groupName);
      const assignedGroupId = groupNameKey ? (groupMap.get(groupNameKey) ?? null) : defaultGroupId;
      const emailKey = normalizeKey(row.email);
      const phoneKey = normalizeKey(row.phone).replace(/\s+/g, "");
      const nameGroupKey = `${normalizeKey(row.fullName)}::${
        assignedGroupId ? assignedGroupId.toHexString() : ""
      }`;

      const isDuplicate =
        (emailKey && seenEmails.has(emailKey)) ||
        (phoneKey && seenPhones.has(phoneKey)) ||
        (!emailKey && !phoneKey && seenNameGroups.has(nameGroupKey));

      if (isDuplicate) {
        skippedDuplicates += 1;
        continue;
      }

      if (emailKey) seenEmails.add(emailKey);
      if (phoneKey) seenPhones.add(phoneKey);
      if (!emailKey && !phoneKey) seenNameGroups.add(nameGroupKey);

      toInsert.push({
        hostId: hostObjectId,
        invitationId: invitationObjectId,
        groupId: assignedGroupId,
        fullName: row.fullName,
        ...(row.email ? { email: row.email.toLowerCase() } : {}),
        ...(row.phone ? { phone: row.phone } : {}),
        personalToken: randomBytes(16).toString("hex"),
        maxAttendees: (row.plusOnes ?? 0) + 1,
        source: "import",
      });
    }

    const inserted = toInsert.length > 0 ? await this.guests.insertMany(toInsert) : [];

    return {
      importedCount: inserted.length,
      skippedDuplicates,
      createdGroupsCount,
      guests: inserted.map((doc) => this.serializeGuest(doc)),
    };
  }
}
