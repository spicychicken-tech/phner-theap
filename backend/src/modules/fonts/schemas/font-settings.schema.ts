import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { Font } from "./font.schema";

export const FONT_SETTINGS_ID = "typography";

@Schema({ collection: "font_settings", versionKey: false })
export class FontSettings {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: Types.ObjectId, ref: Font.name, default: null })
  defaultFontId: Types.ObjectId | null;

  @Prop({ default: 0 })
  revision: number;
}

export const FontSettingsSchema = SchemaFactory.createForClass(FontSettings);
