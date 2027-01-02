import { paletteIds, titleFonts } from "./appearance-options";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongoSchema, Types } from "mongoose";

@Schema({ _id: false })
class EventDetails {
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

  @Prop({ maxlength: 2048 })
  mapUrl?: string;
}

@Schema({ _id: false })
class Activity extends EventDetails {
  @Prop({ required: true })
  id!: string;
}

@Schema({ _id: false })
class InvitationEvent extends EventDetails {
  @Prop({ maxlength: 80 })
  timeZone?: string;

  @Prop({ type: [SchemaFactory.createForClass(Activity)], default: undefined })
  activities?: Activity[];
}

@Schema({ _id: false })
class Appearance {
  @Prop({ enum: titleFonts }) font?: string;
  @Prop({ type: [String], default: undefined }) sections?: string[];
  @Prop({ maxlength: 100 }) hosts!: string;
  @Prop({ maxlength: 180 }) message!: string;
  @Prop({ required: true, enum: paletteIds }) palette!: number;
  @Prop({ required: true, enum: ["top", "center", "bottom"] }) placement!: string;
  @Prop({ required: true, enum: ["small", "regular", "large"] }) size!: string;
  @Prop({ required: true }) motion!: boolean;
  @Prop({ required: true }) artwork!: boolean;
}

const AppearanceSchema = SchemaFactory.createForClass(Appearance);

@Schema({ _id: false })
export class PublishedInvitation {
  @Prop({ required: true })
  templateId!: string;

  @Prop()
  designRevision?: number;

  @Prop({ type: SchemaFactory.createForClass(InvitationEvent), required: true })
  event!: InvitationEvent;

  @Prop({ type: AppearanceSchema })
  appearance?: Appearance;
}

@Schema({ _id: false })
export class InvitationDesignColors {
  @Prop({ required: true })
  background!: string;

  @Prop({ required: true })
  main!: string;

  @Prop({ required: true })
  accent!: string;

  @Prop({ required: true })
  text!: string;

  @Prop({ required: true })
  ornament!: string;
}

@Schema({ _id: false })
export class InvitationDesignLayer {
  @Prop({ required: true, maxlength: 64 })
  id!: string;

  @Prop({ maxlength: 300, default: "" })
  text!: string;

  @Prop({ required: true, min: 0, max: 100 })
  x!: number;

  @Prop({ required: true, min: 0, max: 100 })
  y!: number;

  @Prop({ required: true, min: 15, max: 100 })
  width!: number;

  @Prop({ required: true, maxlength: 80 })
  fontFamily!: string;

  @Prop({ required: true, min: 10, max: 96 })
  fontSize!: number;

  @Prop({ required: true, enum: [400, 600, 700] })
  fontWeight!: 400 | 600 | 700;

  @Prop({ required: true })
  color!: string;

  @Prop({ required: true, enum: ["left", "center", "right"] })
  align!: "left" | "center" | "right";

  @Prop({ required: true, min: -2, max: 12 })
  letterSpacing!: number;

  @Prop({ maxlength: 300 })
  href?: string;

  @Prop({
    default: "none",
    enum: ["none", "fade", "slide-up", "zoom", "float", "type-in", "pulse-glow", "shimmer"],
  })
  animation?:
    "none" | "fade" | "slide-up" | "zoom" | "float" | "type-in" | "pulse-glow" | "shimmer";

  @Prop({ default: 1, min: 0.25, max: 3 })
  animationSpeed?: number;

  @Prop({ min: 0, max: 8 })
  borderWidth?: number;

  @Prop()
  borderColor?: string;

  @Prop({ min: 0, max: 1 })
  borderOpacity?: number;

  @Prop()
  backgroundColor?: string;

  @Prop({ min: 0, max: 1 })
  backgroundOpacity?: number;

  @Prop({ min: 0, max: 24 })
  borderRadius?: number;
}

@Schema({ _id: false })
export class InvitationDesign {
  @Prop({ required: true, maxlength: 64 })
  paletteId!: string;

  @Prop({ type: SchemaFactory.createForClass(InvitationDesignColors), required: true })
  colors!: InvitationDesignColors;

  @Prop({ type: [SchemaFactory.createForClass(InvitationDesignLayer)], default: [] })
  layers!: InvitationDesignLayer[];

  @Prop({
    default: "none",
    enum: ["none", "fade", "slide-up", "zoom", "envelope", "curtain"],
  })
  pageAnimation?: "none" | "fade" | "slide-up" | "zoom" | "envelope" | "curtain";

  @Prop({ default: 1, min: 0.25, max: 3 })
  pageAnimationSpeed?: number;
}

@Schema({ _id: false, id: false })
export class InvitationFile {
  @Prop({ required: true })
  id!: string;

  @Prop({ required: true, enum: ["image/webp", "application/pdf", "text/plain"] })
  mimeType!: string;

  @Prop({ required: true })
  sizeBytes!: number;
}

@Schema({ collection: "invitations", timestamps: true, autoCreate: false })
export class Invitation {
  @Prop({ type: [SchemaFactory.createForClass(InvitationFile)], default: undefined })
  files?: InvitationFile[];

  @Prop({ type: MongoSchema.Types.ObjectId, required: true, immutable: true })
  hostId!: Types.ObjectId;

  @Prop({ required: true })
  templateId!: string;

  @Prop({ type: MongoSchema.Types.Mixed, immutable: true })
  templateSnapshot?: Record<string, unknown>;

  @Prop({ type: AppearanceSchema })
  appearance?: Appearance;

  @Prop({ required: true, maxlength: 150 })
  title!: string;

  @Prop({ type: SchemaFactory.createForClass(InvitationEvent), required: true })
  event!: InvitationEvent;

  @Prop({ type: SchemaFactory.createForClass(InvitationDesign) })
  design?: InvitationDesign;

  @Prop({ type: SchemaFactory.createForClass(InvitationDesign) })
  draftDesign?: InvitationDesign;

  @Prop()
  finalizedAt?: Date;

  @Prop({ required: true, default: "draft", enum: ["draft", "published", "deleted"] })
  status!: string;

  @Prop({ unique: true, sparse: true })
  slug?: string;

  @Prop()
  publishedAt?: Date;

  @Prop()
  deletedAt?: Date;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);
