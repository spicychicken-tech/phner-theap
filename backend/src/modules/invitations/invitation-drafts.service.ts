import {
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
import { Invitation } from "./invitation.schema";
import { InvitationsService } from "./invitations.service";

@Injectable()
export class InvitationDraftsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    private readonly creation: InvitationsService,
    @Optional() private readonly orders?: OrdersService
  ) {}

  async create(hostId: string, input: CreateInvitationDto) {
    const { templateId, title, event } = this.creation.validate(input).data;
    const draft = await this.invitations.create({
      hostId: new Types.ObjectId(hostId),
      templateId,
      title,
      event,
      status: "draft",
    });
    return { id: draft._id.toHexString(), status: draft.status };
  }

  async list(hostId: string) {
    const drafts = await this.invitations
      .find({
        hostId: new Types.ObjectId(hostId),
        status: "draft",
        deletedAt: null,
        "event.eventDate": { $exists: true },
      })
      .select("_id templateId title status event design")
      .sort({ _id: -1 })
      .lean()
      .exec();
    return drafts.map(({ _id, templateId, title, status, event, design }) => ({
      id: _id.toHexString(),
      templateId,
      title,
      status,
      event,
      design,
    }));
  }

  private async ensurePaid(hostId: string, id: string) {
    if (!this.orders) return;
    const { premium } = await this.orders.premium(hostId, id);
    if (!premium) {
      throw new ForbiddenException(
        "Purchase this invitation template before customizing"
      );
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

  async updateDesign(
    hostId: string,
    id: string,
    design: UpdateInvitationDesignDto
  ) {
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
