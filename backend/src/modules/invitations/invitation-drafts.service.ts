import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { UpdateInvitationDto } from "./dto/update-invitation.dto";
import { Invitation } from "./invitation.schema";
import { InvitationsService } from "./invitations.service";

type InvitationSummaryDoc = Pick<Invitation, "templateId" | "title" | "status" | "event"> & {
  _id: Types.ObjectId;
};

const ACTIVE_INVITATION_STATUSES = ["draft", "published"] as const;
const SUMMARY_FIELDS = "_id templateId title status event";

@Injectable()
export class InvitationDraftsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    private readonly creation: InvitationsService
  ) {}

  private assertObjectId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid invitation ID");
    }
    return new Types.ObjectId(id);
  }

  private ownershipFilter(hostId: string, id: string) {
    return {
      _id: this.assertObjectId(id),
      hostId: new Types.ObjectId(hostId),
      deletedAt: null,
      status: { $in: [...ACTIVE_INVITATION_STATUSES] },
    };
  }

  private serializeSummary({ _id, templateId, title, status, event }: InvitationSummaryDoc) {
    return {
      id: _id.toHexString(),
      templateId,
      title,
      status,
      event,
    };
  }

  async create(hostId: string, input: CreateInvitationDto) {
    const templateSnapshot = await this.creation.selectedTemplate(input);
    const { templateId, title, event } = input;
    const draft = await this.invitations.create({
      hostId: new Types.ObjectId(hostId),
      templateId,
      templateSnapshot,
      title,
      event,
      status: "draft",
    });
    return { id: draft._id.toHexString(), status: draft.status };
  }

  async list(hostId: string, status?: "draft" | "published") {
    const records = await this.invitations
      .find({
        hostId: new Types.ObjectId(hostId),
        status: status ?? { $in: [...ACTIVE_INVITATION_STATUSES] },
        deletedAt: null,
        "event.eventDate": { $exists: true },
      })
      .select(SUMMARY_FIELDS)
      .sort({ _id: -1 })
      .lean<InvitationSummaryDoc[]>()
      .exec();
    return records.map((record) => this.serializeSummary(record));
  }

  async findOne(hostId: string, id: string) {
    const record = await this.invitations
      .findOne(this.ownershipFilter(hostId, id))
      .select(SUMMARY_FIELDS)
      .lean<InvitationSummaryDoc | null>()
      .exec();
    if (!record) throw new NotFoundException("Invitation not found");
    return this.serializeSummary(record);
  }

  async update(hostId: string, id: string, input: UpdateInvitationDto) {
    this.creation.validateEventWindow(input.event);
    const updated = await this.invitations
      .findOneAndUpdate(
        this.ownershipFilter(hostId, id),
        { $set: { title: input.title, event: input.event } },
        { new: true }
      )
      .select(SUMMARY_FIELDS)
      .lean<InvitationSummaryDoc | null>()
      .exec();
    if (!updated) throw new NotFoundException("Invitation not found");
    return this.serializeSummary(updated);
  }

  async publish(hostId: string, id: string) {
    const filter = this.ownershipFilter(hostId, id);
    const existing = await this.invitations
      .findOne(filter)
      .select("title event")
      .lean<Pick<Invitation, "title" | "event"> | null>()
      .exec();
    if (!existing) throw new NotFoundException("Invitation not found");
    if (
      !existing.title?.trim() ||
      !existing.event?.eventName?.trim() ||
      !existing.event?.eventDate ||
      !existing.event?.startTime ||
      !existing.event?.venueName?.trim()
    ) {
      throw new BadRequestException("Invitation details are incomplete");
    }
    this.creation.validateEventWindow(existing.event);

    const updated = await this.invitations
      .findOneAndUpdate(
        filter,
        { $set: { status: "published", publishedAt: new Date() } },
        { new: true }
      )
      .select("_id status")
      .lean<{ _id: Types.ObjectId; status: string } | null>()
      .exec();
    if (!updated) throw new NotFoundException("Invitation not found");
    return { id: updated._id.toHexString(), status: "published" as const };
  }

  async unpublish(hostId: string, id: string) {
    const updated = await this.invitations
      .findOneAndUpdate(
        this.ownershipFilter(hostId, id),
        { $set: { status: "draft" }, $unset: { publishedAt: 1 } },
        { new: true }
      )
      .select("_id status")
      .lean<{ _id: Types.ObjectId; status: string } | null>()
      .exec();
    if (!updated) throw new NotFoundException("Invitation not found");
    return { id: updated._id.toHexString(), status: "draft" as const };
  }
}
