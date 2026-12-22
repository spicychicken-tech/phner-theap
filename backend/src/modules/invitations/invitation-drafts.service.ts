import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { OrdersService } from "../orders/orders.service";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { UpdateInvitationDesignDto } from "./dto/update-invitation-design.dto";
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
    private readonly creation: InvitationsService,
    @Optional() private readonly orders?: OrdersService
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
        status: { $in: [...ACTIVE_INVITATION_STATUSES] },
        deletedAt: null,
        "event.eventDate": { $exists: true },
      })
      .select(SUMMARY_FIELDS)
      .sort({ _id: -1 })
      .lean<InvitationSummaryDoc[]>()
      .exec();
    const invitationIds = records.map((record) => record._id.toHexString());
    const paidIds = this.orders
      ? await this.orders.paidInvitationIds(hostId, invitationIds)
      : new Set<string>();
    const unpaidPublished = records.filter(
      (record) => record.status === "published" && !paidIds.has(record._id.toHexString())
    );
    if (this.orders && unpaidPublished.length) {
      await this.invitations.updateMany(
        {
          hostId: new Types.ObjectId(hostId),
          _id: { $in: unpaidPublished.map((record) => record._id) },
          status: "published",
          deletedAt: null,
        },
        { $set: { status: "draft" }, $unset: { publishedAt: 1 } }
      );
    }
    const listed = records.map((record) => {
      const id = record._id.toHexString();
      const premium = paidIds.has(id);
      const effectiveStatus = record.status === "published" && !premium ? "draft" : record.status;
      return {
        ...this.serializeSummary({ ...record, status: effectiveStatus }),
        premium,
      };
    });
    return status ? listed.filter((record) => record.status === status) : listed;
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
    await this.ensurePaid(hostId, id);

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

  private async ensurePaid(hostId: string, id: string) {
    if (!this.orders) return;
    const { premium } = await this.orders.premium(hostId, id);
    if (!premium) {
      throw new ForbiddenException("Purchase this invitation before customizing or publishing it");
    }
  }

  async getById(hostId: string, id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException("Invitation not found");
    }
    const invitation = await this.invitations
      .findOne({
        _id: new Types.ObjectId(id),
        hostId: new Types.ObjectId(hostId),
        deletedAt: null,
      })
      .select("_id templateId title status event design")
      .lean()
      .exec();
    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }
    await this.ensurePaid(hostId, id);
    return {
      id: invitation._id.toHexString(),
      templateId: invitation.templateId,
      title: invitation.title,
      status: invitation.status,
      event: invitation.event,
      design: invitation.design,
    };
  }

  async updateDesign(hostId: string, id: string, design: UpdateInvitationDesignDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException("Invitation not found");
    }
    await this.ensurePaid(hostId, id);
    const updated = await this.invitations
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          hostId: new Types.ObjectId(hostId),
          deletedAt: null,
        },
        { $set: { design } },
        { new: true }
      )
      .select("_id templateId title status event design")
      .lean()
      .exec();
    if (!updated) {
      throw new NotFoundException("Invitation not found");
    }
    return {
      id: updated._id.toHexString(),
      templateId: updated.templateId,
      title: updated.title,
      status: updated.status,
      event: updated.event,
      design: updated.design,
    };
  }
}
