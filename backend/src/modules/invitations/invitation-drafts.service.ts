import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { Invitation } from "./invitation.schema";
import { InvitationsService } from "./invitations.service";

@Injectable()
export class InvitationDraftsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    private readonly creation: InvitationsService
  ) {}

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

  async list(hostId: string) {
    const drafts = await this.invitations
      .find({
        hostId: new Types.ObjectId(hostId),
        status: "draft",
        deletedAt: null,
        "event.eventDate": { $exists: true },
      })
      .select("_id templateId title status event")
      .sort({ _id: -1 })
      .lean()
      .exec();
    return drafts.map(({ _id, templateId, title, status, event }) => ({
      id: _id.toHexString(),
      templateId,
      title,
      status,
      event,
    }));
  }
}
