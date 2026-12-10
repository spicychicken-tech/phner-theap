import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type FontDocument = HydratedDocument<Font>;

@Schema({
  timestamps: true,
  collection: "fonts",
})
export class Font {
  @Prop({
    required: true,
    unique: true,
    trim: true,
    immutable: true,
  })
  family: string;

  @Prop({ required: true, trim: true })
  displayName: string;

  @Prop({ required: true })
  category: string;

  @Prop({ type: [Number], default: undefined })
  weights?: number[];

  @Prop({ type: [String], default: [] })
  variants: string[];

  @Prop({ type: [String], default: [] })
  subsets: string[];

  @Prop({ type: Map, of: String })
  files: Map<string, string>;

  @Prop()
  version: string;

  @Prop()
  lastModified: string;

  @Prop({ default: "google", immutable: true })
  source: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0, min: 0 })
  sortOrder: number;
}

export const FontSchema = SchemaFactory.createForClass(Font);

FontSchema.index({ isActive: 1, sortOrder: 1 });
FontSchema.index({ category: 1, sortOrder: 1, family: 1 });
