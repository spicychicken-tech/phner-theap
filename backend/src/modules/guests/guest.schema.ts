import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { randomBytes } from "node:crypto";
import { Schema as MongoSchema, Types } from "mongoose";

/** Guest entry belonging to a host invitation with optional group and plus-one allowance. */
@Schema({ collection: "guests", timestamps: true, autoCreate: false })
export class Guest {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true, index: true })
  hostId!: Types.ObjectId;

  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true, index: true })
  invitationId!: Types.ObjectId;

  @Prop({ type: MongoSchema.Types.ObjectId, default: null, index: true })
  groupId?: Types.ObjectId | null;

  @Prop({ required: true, trim: true, maxlength: 100 })
  fullName!: string;

  @Prop({ trim: true, maxlength: 150 })
  email?: string;

  @Prop({ trim: true, maxlength: 20 })
  phone?: string;

  @Prop({
    required: true,
    unique: true,
    maxlength: 64,
    default: () => randomBytes(16).toString("hex"),
  })
  personalToken!: string;

  @Prop({ required: true, min: 1, max: 11, default: 1 })
  maxAttendees!: number;

  @Prop({ required: true, enum: ["manual", "import"], default: "manual" })
  source!: "manual" | "import";

  @Prop()
  inviteSentAt?: Date;

  @Prop()
  firstOpenedAt?: Date;

  @Prop()
  lastOpenedAt?: Date;

  @Prop({ default: 0 })
  openCount!: number;
}

export const GuestSchema = SchemaFactory.createForClass(Guest);
GuestSchema.index({ invitationId: 1, _id: -1 });
