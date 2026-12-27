import type { Model } from "mongoose";
import type { Category } from "../../database/schemas/category.schema";
import type { CatalogTemplate } from "./template.schema";

export const builtIns = [
  {
    id: "crimson-courtyard",
    name: { en: "Crimson Courtyard", km: "មង្គលគេហដ្ឋាន" },
    category: "house-blessing",
    style: "Heritage",
    designRevision: 1,
  },
  {
    id: "emerald-silk",
    name: { en: "Emerald Silk", km: "សូត្រមរកត" },
    category: "wedding",
    style: "Traditional",
    designRevision: 1,
  },
  {
    id: "ivory-vow",
    name: { en: "Ivory Vow", km: "សច្ចាស្នេហ៍" },
    category: "wedding",
    style: "Minimalist",
    designRevision: 1,
  },
  {
    id: "rose-jasmine",
    name: { en: "Rose Jasmine", km: "ផ្កាម្លិះពណ៌ផ្កាឈូក" },
    category: "engagement",
    style: "Floral",
    designRevision: 1,
  },
  {
    id: "midnight-orbit",
    name: { en: "Midnight Orbit", km: "តារារាត្រី" },
    category: "birthday",
    style: "Celestial",
    designRevision: 1,
  },
  {
    id: "navy-horizon",
    name: { en: "Navy Horizon", km: "ជើងមេឃខៀវ" },
    category: "graduation",
    style: "Modern",
    designRevision: 1,
  },
  {
    id: "golden-dawn",
    name: { en: "Golden Dawn", km: "អរុណមាស" },
    category: "khmer-new-year",
    style: "Traditional",
    designRevision: 1,
  },
  {
    id: "sage-remembrance",
    name: { en: "Sage Remembrance", km: "សេចក្ដីរំលឹក" },
    category: "memorial",
    style: "Minimalist",
    designRevision: 1,
  },
  {
    id: "silk-saffron",
    name: { en: "Saffron Light", km: "ពន្លឺកាសាវពស្ត្រ" },
    category: "monk-ordination",
    style: "Heritage",
    designRevision: 1,
  },
  {
    id: "blush-arc",
    name: { en: "Blush Arc", km: "ចំណងស្នេហ៍" },
    category: "anniversary",
    style: "Floral",
    designRevision: 1,
  },
] as const;

export function supportsDesign(id: string, revision: unknown) {
  return (
    revision === undefined ||
    (id === "royal" && revision === 1) ||
    builtIns.some((item) => item.id === id && item.designRevision === revision)
  );
}

export async function importBuiltIns(
  categories: Model<Category>,
  templates: Model<CatalogTemplate>,
  status: "active" | "draft" = "draft"
) {
  let inserted = 0;
  const missingCategories = new Set<string>();
  for (const { category, ...item } of builtIns) {
    const entry = await categories.findOne({ slug: category }).select("_id").lean();
    if (!entry) {
      missingCategories.add(category);
      continue;
    }
    const result = await templates.updateOne(
      { id: item.id },
      {
        $setOnInsert: {
          ...item,
          categoryId: entry._id.toString(),
          status,
          revision: 0,
          priceCents: 0,
          previewImage: "/images/invitations/" + item.id + "/v" + item.designRevision + ".svg",
        },
      },
      { upsert: true, timestamps: false, runValidators: true }
    );
    inserted += result.upsertedCount;
  }
  return { inserted, missingCategories: [...missingCategories] };
}
