import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ _id: false })
export class BilingualTextField {
  @Prop({ required: true, trim: true, maxlength: 100 })
  en!: string;

  @Prop({ required: true, trim: true, maxlength: 100 })
  km!: string;
}

export const BilingualTextFieldSchema = SchemaFactory.createForClass(BilingualTextField);

@Schema({ _id: false })
export class BilingualDescriptionField {
  @Prop({ trim: true, maxlength: 300, default: "" })
  en!: string;

  @Prop({ trim: true, maxlength: 300, default: "" })
  km!: string;
}

export const BilingualDescriptionFieldSchema =
  SchemaFactory.createForClass(BilingualDescriptionField);

@Schema({
  timestamps: true,
  collection: "categories",
})
export class Category {
  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 80,
    match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  })
  slug!: string;

  @Prop({ type: BilingualTextFieldSchema, required: true })
  name!: BilingualTextField;

  @Prop({
    type: BilingualDescriptionFieldSchema,
    default: () => ({ en: "", km: "" }),
  })
  description!: BilingualDescriptionField;

  @Prop({ trim: true, maxlength: 50, default: "sparkles" })
  icon!: string;

  @Prop({ required: true, default: 0, min: 0 })
  sortOrder!: number;

  @Prop({ required: true, default: true })
  isActive!: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ isActive: 1, sortOrder: 1 });
CategorySchema.index({ sortOrder: 1, createdAt: 1 });
