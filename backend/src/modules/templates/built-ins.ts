import type { Model } from "mongoose";
import type { Category } from "../../database/schemas/category.schema";
import type { CatalogTemplate } from "./template.schema";

export const builtIns = [
  {
    id: "royal-khmer",
    name: { en: "Royal Khmer", km: "មង្គលខ្មែរ" },
    category: "wedding",
    style: "Traditional",
    designRevision: 1,
  },
  {
    id: "eternal-bloom",
    name: { en: "Eternal Bloom", km: "បុប្ផាអមតៈ" },
    category: "wedding",
    style: "Floral",
    designRevision: 1,
  },
  {
    id: "ivory-editorial",
    name: { en: "Ivory Editorial", km: "ភ្លុកដំរី" },
    category: "wedding",
    style: "Minimalist",
    designRevision: 1,
  },
  {
    id: "confetti-pop",
    name: { en: "Confetti Pop", km: "ពិធីរីករាយ" },
    category: "birthday",
    style: "Playful",
    designRevision: 1,
  },
  {
    id: "dine-with-us",
    name: { en: "Dine With Us", km: "អាហារពេលល្ងាច" },
    category: "general-event",
    style: "Botanical",
    designRevision: 1,
  },
  {
    id: "executive-summit",
    name: { en: "Executive Summit", km: "សន្និសីទថ្នាក់ដឹកនាំ" },
    category: "corporate-event",
    style: "Modern",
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
  templates: Model<CatalogTemplate>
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
          status: "draft",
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
