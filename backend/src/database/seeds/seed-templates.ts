import { importBuiltIns } from "../../modules/templates/built-ins";
import type { Model } from "mongoose";
import { Category } from "../schemas/category.schema";
import { CatalogTemplate } from "../../modules/templates/template.schema";
import { starterTemplates } from "./templates.seed";

export async function seedTemplates(
  categories: Model<Category>,
  templates: Model<CatalogTemplate>
) {
  await importBuiltIns(categories, templates);
  for (const { category, ...template } of starterTemplates) {
    const entry = await categories.findOne({ slug: category });
    if (entry)
      await templates.updateOne(
        { id: template.id },
        {
          $setOnInsert: {
            ...template,
            categoryId: entry._id.toString(),
            priceCents: 0,
            status: "active",
            revision: 0,
          },
        },
        { upsert: true, timestamps: false }
      );
  }
  // Only enroll the original built-in artwork. Never rewrite a pinned revision.
  const royal = starterTemplates.find(({ id }) => id === "royal");
  if (royal) {
    await templates.updateOne(
      {
        id: royal.id,
        previewImage: royal.previewImage,
        status: { $ne: "deleted" },
        designRevision: { $exists: false },
      },
      { $set: { designRevision: 1 } },
      { timestamps: false, runValidators: true }
    );
  }
}
