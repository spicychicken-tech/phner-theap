import { importBuiltIns } from "../../modules/templates/built-ins";
import type { Model } from "mongoose";
import { Category } from "../schemas/category.schema";
import { CatalogTemplate } from "../../modules/templates/template.schema";

export async function seedTemplates(
  categories: Model<Category>,
  templates: Model<CatalogTemplate>
) {
  return importBuiltIns(categories, templates, "active");
}
