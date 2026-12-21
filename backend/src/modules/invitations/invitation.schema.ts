import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongoSchema, Types } from "mongoose";

@Schema({ _id: false })
class InvitationEvent {
  @Prop({ required: true, maxlength: 100 })
  eventName!: string;

  @Prop({ required: true })
  eventDate!: string;

  @Prop({ required: true })
  startTime!: string;

  @Prop()
  endTime?: string;

  @Prop({ required: true, maxlength: 150 })
  venueName!: string;

  @Prop({ maxlength: 255 })
  address?: string;

  @Prop({ maxlength: 50 })
  province?: string;
}

@Schema({ collection: "invitations", timestamps: true, autoCreate: false })
export class Invitation {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true })
  hostId!: Types.ObjectId;

  @Prop({ required: true })
  templateId!: string;

  @Prop({ type: MongoSchema.Types.Mixed, immutable: true })
  templateSnapshot?: Record<string, unknown>;

  @Prop({ required: true, maxlength: 150 })
  title!: string;

  @Prop({ type: SchemaFactory.createForClass(InvitationEvent), required: true })
  event!: InvitationEvent;

  @Prop({ required: true, default: "draft", enum: ["draft", "published", "deleted"] })
  status!: string;

  @Prop()
  publishedAt?: Date;

  @Prop()
  deletedAt?: Date;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);
