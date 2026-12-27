import { randomUUID } from "node:crypto";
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

type InvitationSummaryDoc = Pick<
  Invitation,
  "templateId" | "title" | "status" | "event" | "appearance" | "templateSnapshot" | "finalizedAt"
> & {
  slug?: string;
  _id: Types.ObjectId;
};

const ACTIVE_INVITATION_STATUSES = ["draft", "published"] as const;
const SUMMARY_FIELDS =
  "_id templateId title status event slug appearance templateSnapshot.designRevision finalizedAt";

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

  private serializeSummary({
    slug,
    _id,
    templateId,
    title,
    status,
    event,
    appearance,
    templateSnapshot,
    finalizedAt,
  }: InvitationSummaryDoc) {
    const revision = templateSnapshot?.designRevision;
    return {
      id: _id.toHexString(),
      ...(status === "published" && slug ? { slug } : {}),
      templateId,
      ...(!finalizedAt && typeof revision === "number" && { designRevision: revision, appearance }),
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
      appearance: input.appearance,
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
        {
          $set: {
            title: input.title,
            event: input.event,
            ...(input.appearance && { appearance: input.appearance }),
          },
        },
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
      .select("title event slug draftDesign")
      .lean<Pick<Invitation, "title" | "event" | "slug" | "draftDesign"> | null>()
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
        {
          $set: {
            status: "published",
            publishedAt: new Date(),
            ...(existing.draftDesign ? { design: existing.draftDesign } : {}),
            slug: existing.slug ?? randomUUID(),
          },
        },
        { new: true }
      )
      .select("_id status slug")
      .lean<{ _id: Types.ObjectId; status: string; slug?: string } | null>()
      .exec();
    if (!updated) throw new NotFoundException("Invitation not found");
    return { id: updated._id.toHexString(), status: "published" as const, slug: updated.slug };
  }

  async publishedCard(slug: string) {
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(slug)) {
      throw new NotFoundException("Invitation not found");
    }
    const record = await this.invitations
      .findOne({ slug, status: "published", deletedAt: null })
      .select(
        "templateId title event appearance design templateSnapshot.design templateSnapshot.designRevision"
      )
      .lean()
      .exec();
    if (!record) throw new NotFoundException("Invitation not found");
    const revision = record.templateSnapshot?.designRevision;
    const designRevision = typeof revision === "number" ? revision : undefined;
    const { eventName, eventDate, startTime, venueName } = record.event;
    const programmeHidden =
      record.appearance?.sections && !record.appearance.sections.includes("programme");
    const { endTime, address, province, mapUrl, timeZone, activities } = record.event;
    return {
      templateId: record.templateId,
      title: designRevision ? eventName : record.title,
      event: {
        eventName,
        eventDate,
        startTime,
        venueName,
        ...(designRevision && {
          endTime,
          address,
          province,
          mapUrl,
          timeZone,
          activities: programmeHidden ? undefined : activities,
        }),
      },
      ...(designRevision && { designRevision, appearance: record.appearance }),
      design: record.design,
      templateDesign: record.design ? undefined : record.templateSnapshot?.design,
    };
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

  private serializeDesignState(inv: {
    _id: Types.ObjectId;
    templateId: string;
    title: string;
    status: string;
    event: Invitation["event"];
    templateSnapshot?: Invitation["templateSnapshot"];
    design?: Invitation["design"];
    draftDesign?: Invitation["draftDesign"];
    finalizedAt?: Date;
  }) {
    return {
      id: inv._id.toHexString(),
      templateId: inv.templateId,
      title: inv.title,
      status: inv.status,
      event: inv.event,
      templateDesign: inv.templateSnapshot?.design,
      design: inv.design,
      draftDesign: inv.draftDesign,
      finalizedAt: inv.finalizedAt,
    };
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
      .select(
        "_id templateId title status event templateSnapshot.design design draftDesign finalizedAt"
      )
      .lean()
      .exec();
    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }
    await this.ensurePaid(hostId, id);
    return this.serializeDesignState(invitation);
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
        { $set: { draftDesign: design } },
        { new: true }
      )
      .select(
        "_id templateId title status event templateSnapshot.design design draftDesign finalizedAt"
      )
      .lean()
      .exec();
    if (!updated) {
      throw new NotFoundException("Invitation not found");
    }
    return this.serializeDesignState(updated);
  }

  async resetDesign(hostId: string, id: string, target: "finalized" | "starter") {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException("Invitation not found");
    }
    await this.ensurePaid(hostId, id);
    const existing = await this.invitations
      .findOne({
        _id: new Types.ObjectId(id),
        hostId: new Types.ObjectId(hostId),
        deletedAt: null,
      })
      .select("_id design")
      .lean()
      .exec();
    if (!existing) {
      throw new NotFoundException("Invitation not found");
    }

    const updateQuery =
      target === "finalized" && existing.design
        ? { $set: { draftDesign: existing.design } }
        : { $unset: { draftDesign: 1 } };

    const updated = await this.invitations
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          hostId: new Types.ObjectId(hostId),
          deletedAt: null,
        },
        updateQuery,
        { new: true }
      )
      .select(
        "_id templateId title status event templateSnapshot.design design draftDesign finalizedAt"
      )
      .lean()
      .exec();
    if (!updated) {
      throw new NotFoundException("Invitation not found");
    }
    return this.serializeDesignState(updated);
  }
}
