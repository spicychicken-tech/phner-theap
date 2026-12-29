import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongoSchema, Types } from "mongoose";

export const RSVP_STATUSES = ["attending", "declined"] as const;
export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export const MEAL_CHOICES = ["standard", "vegetarian", "halal", "seafood", "none"] as const;
export type MealChoice = (typeof MEAL_CHOICES)[number];

/** Guest RSVP reply linked to a published invitation (and optionally a specific invited Guest). */
@Schema({ collection: "rsvp_responses", timestamps: true, autoCreate: false })
export class RsvpResponse {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true, index: true })
  invitationId!: Types.ObjectId;

  @Prop({ type: MongoSchema.Types.ObjectId, default: null, index: true })
  guestId?: Types.ObjectId | null;

  @Prop({ required: true, trim: true, maxlength: 100 })
  responderName!: string;

  @Prop({ type: String, required: true, enum: RSVP_STATUSES })
  status!: RsvpStatus;

  @Prop({ required: true, min: 0, max: 11, default: 1 })
  attendeeCount!: number;

  @Prop({ type: String, required: true, enum: MEAL_CHOICES, default: "standard" })
  mealChoice!: MealChoice;

  @Prop({ trim: true, maxlength: 255 })
  mealNotes?: string;

  @Prop({ trim: true, maxlength: 255 })
  note?: string;

  @Prop({ required: true, default: () => new Date() })
  respondedAt!: Date;
}

export const RsvpResponseSchema = SchemaFactory.createForClass(RsvpResponse);
RsvpResponseSchema.index(
  { invitationId: 1, guestId: 1 },
  { unique: true, partialFilterExpression: { guestId: { $type: "objectId" } } }
);
