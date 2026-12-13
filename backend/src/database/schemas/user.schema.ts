import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type UserDocument = HydratedDocument<User>;
export type UserRole = "host" | "admin";
export type UserStatus = "active" | "suspended";
export type UserLanguage = "en" | "km";

@Schema({ _id: false })
export class PasswordResetField {
  @Prop({ type: String, default: undefined })
  tokenHash?: string;

  @Prop({ type: Date, default: undefined })
  expiresAt?: Date;
}

export const PasswordResetFieldSchema =
  SchemaFactory.createForClass(PasswordResetField);

@Schema({ _id: false })
export class NotificationPrefsField {
  @Prop({ type: Boolean, default: true })
  rsvpReply!: boolean;

  @Prop({ type: Boolean, default: true })
  reminders!: boolean;
}

export const NotificationPrefsFieldSchema = SchemaFactory.createForClass(
  NotificationPrefsField
);

@Schema({
  timestamps: true,
  collection: "users",
})
export class User {
  @Prop({
    type: String,
    enum: ["host", "admin"],
    default: "host",
    required: true,
  })
  role!: UserRole;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 150,
  })
  email!: string;

  @Prop({
    type: String,
    required: true,
    select: false,
  })
  passwordHash!: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  })
  name!: string;

  @Prop({
    type: String,
    trim: true,
    maxlength: 30,
    default: "",
  })
  phone?: string;

  @Prop({
    type: String,
    enum: ["en", "km"],
    default: "en",
  })
  language!: UserLanguage;

  @Prop({
    type: String,
    enum: ["active", "suspended"],
    default: "active",
    required: true,
  })
  status!: UserStatus;

  @Prop({
    type: PasswordResetFieldSchema,
    select: false,
    default: undefined,
  })
  passwordReset?: PasswordResetField;

  @Prop({
    type: NotificationPrefsFieldSchema,
    default: () => ({ rsvpReply: true, reminders: true }),
  })
  notificationPrefs!: NotificationPrefsField;

  @Prop({ type: Date, default: undefined })
  lastLoginAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ role: 1, status: 1 });
