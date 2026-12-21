import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongoSchema, Types } from "mongoose";

/** Named guest group scoped to a single host invitation (e.g. Family, Friends, VIP). */
@Schema({ collection: "guest_groups", timestamps: true, autoCreate: false })
export class GuestGroup {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true, index: true })
  hostId!: Types.ObjectId;

  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true, index: true })
  invitationId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 100 })
  name!: string;
}

export const GuestGroupSchema = SchemaFactory.createForClass(GuestGroup);
GuestGroupSchema.index({ invitationId: 1, name: 1 });
