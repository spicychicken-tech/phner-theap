import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongoSchema, Types } from "mongoose";

@Schema({ collection: "orders", timestamps: true })
export class Order {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true })
  hostId!: Types.ObjectId;

  @Prop({ type: MongoSchema.Types.ObjectId, required: true })
  invitationId!: Types.ObjectId;

  @Prop({ required: true, maxlength: 120 })
  title!: string;

  @Prop({ required: true, min: 1, validate: Number.isSafeInteger })
  totalCents!: number;

  @Prop({ required: true, enum: ["USD"] })
  currency!: string;

  @Prop({ type: String, required: true, enum: ["cart", "pending", "paid"] })
  status!: "cart" | "pending" | "paid";

  @Prop({ type: String, enum: ["bakong", "manual", "sandbox"] })
  paymentMode?: "bakong" | "manual" | "sandbox";
  @Prop()
  md5?: string;
  @Prop()
  previousMd5?: string;
  @Prop()
  recipient?: string;
  @Prop()
  expiresAt?: Date;
  @Prop()
  checkedAt?: Date;
  @Prop()
  qrUrl?: string;

  @Prop()
  transactionRef?: string;

  @Prop({ type: MongoSchema.Types.ObjectId })
  verifiedBy?: Types.ObjectId;

  @Prop()
  paidAt?: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ hostId: 1, invitationId: 1 }, { unique: true });
OrderSchema.index({ hostId: 1, status: 1 });
OrderSchema.index({ transactionRef: 1 }, { unique: true, sparse: true });
