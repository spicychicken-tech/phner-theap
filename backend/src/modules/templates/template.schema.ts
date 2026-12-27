import { InvitationDesign } from "../invitations/invitation.schema";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { randomUUID } from "node:crypto";
import {
  BilingualTextField,
  BilingualTextFieldSchema,
} from "../../database/schemas/category.schema";

@Schema({ collection: "templates", timestamps: true })
export class CatalogTemplate {
  @Prop({ required: true, unique: true, default: () => randomUUID() })
  id!: string;

  @Prop({ type: BilingualTextFieldSchema, required: true })
  name!: BilingualTextField;

  @Prop({ required: true })
  categoryId!: string;

  @Prop({ required: true, trim: true })
  style!: string;

  @Prop({ required: true })
  previewImage!: string;

  @Prop({ required: true })
  priceCents!: number;

  @Prop({ enum: ["active", "draft", "deleted"], required: true, index: true })
  status!: string;

  @Prop({ type: SchemaFactory.createForClass(InvitationDesign) })
  design?: InvitationDesign;

  @Prop({ min: 1 })
  designRevision?: number;

  @Prop({ default: 0 })
  revision!: number;
}

export const CatalogTemplateSchema = SchemaFactory.createForClass(CatalogTemplate);
