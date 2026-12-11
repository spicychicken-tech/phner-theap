import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { Font } from "./font.schema";

export const FONT_ROLES = ["primary", "heading", "body", "button", "navigation", "code"] as const;
export type FontRole = (typeof FONT_ROLES)[number];

@Schema({ timestamps: true, collection: "font_assignments" })
export class FontAssignment {
  @Prop({ type: String, required: true, unique: true, enum: FONT_ROLES })
  role: FontRole;

  @Prop({ type: Types.ObjectId, ref: Font.name, required: true, index: true })
  fontId: Types.ObjectId;
}

export const FontAssignmentSchema = SchemaFactory.createForClass(FontAssignment);
