import type { Category } from "../schemas/category.schema";

export type SeedCategoryInput = Omit<Category, "createdAt" | "updatedAt">;

export const DEFAULT_CATEGORIES: readonly SeedCategoryInput[] = [
  {
    slug: "wedding",
    name: {
      en: "Wedding",
      km: "ពិធីមង្គលការ",
    },
    description: {
      en: "Traditional Khmer and modern wedding ceremony invitations.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីមង្គលការបែបប្រពៃណីខ្មែរ និងសម័យទំនើប។",
    },
    icon: "heart",
    sortOrder: 1,
    isActive: true,
  },
  {
    slug: "engagement",
    name: {
      en: "Engagement",
      km: "ពិធីភ្ជាប់ពាក្យ",
    },
    description: {
      en: "Elegant invitations for engagement and betrothal ceremonies.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីស្តីដណ្តឹង និងភ្ជាប់ពាក្យ។",
    },
    icon: "gem",
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: "birthday",
    name: {
      en: "Birthday",
      km: "ពិធីខួបកំណើត",
    },
    description: {
      en: "Joyful birthday party invitations for all ages.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីជប់លៀងខួបកំណើតគ្រប់វ័យ។",
    },
    icon: "cake",
    sortOrder: 3,
    isActive: true,
  },
  {
    slug: "graduation",
    name: {
      en: "Graduation",
      km: "ពិធីទទួលសញ្ញាបត្រ",
    },
    description: {
      en: "Celebrate academic milestones and convocation ceremonies.",
      km: "ធៀបអញ្ជើញអបអរសាទរពិធីប្រគល់ និងទទួលសញ្ញាបត្រ។",
    },
    icon: "graduation-cap",
    sortOrder: 4,
    isActive: true,
  },
  {
    slug: "house-blessing",
    name: {
      en: "House Blessing",
      km: "ពិធីឡើងគេហដ្ឋានថ្មី",
    },
    description: {
      en: "Housewarming and traditional Khmer new home blessing ceremonies.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីឡើងគេហដ្ឋានថ្មី និងសូត្រមន្តចម្រើនព្រះបរិត្ត។",
    },
    icon: "home",
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: "monk-ordination",
    name: {
      en: "Monk Ordination",
      km: "ពិធីបំបួសនាគ",
    },
    description: {
      en: "Sacred Buddhist novice and monk ordination ceremonies.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីបុណ្យបំបួសនាគតាមប្រពៃណីព្រះពុទ្ធសាសនា។",
    },
    icon: "sun",
    sortOrder: 6,
    isActive: true,
  },
  {
    slug: "khmer-new-year",
    name: {
      en: "Khmer New Year",
      km: "ពិធីបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ",
    },
    description: {
      en: "Festive gatherings and celebrations for Choul Chnam Thmey.",
      km: "ធៀបអញ្ជើញសម្រាប់កម្មវិធីជួបជុំអបអរសាទរបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ។",
    },
    icon: "sparkles",
    sortOrder: 7,
    isActive: true,
  },
  {
    slug: "memorial",
    name: {
      en: "Memorial",
      km: "ពិធីបុណ្យទក្ខិណានុប្បទាន",
    },
    description: {
      en: "Respectful remembrance, 7-day, and 100-day memorial ceremonies.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីបុណ្យគម្រប់ខួប ៧ថ្ងៃ ១០០ថ្ងៃ និងបុណ្យឧទ្ទិសកុសល។",
    },
    icon: "flower-2",
    sortOrder: 8,
    isActive: true,
  },
  {
    slug: "anniversary",
    name: {
      en: "Anniversary",
      km: "ពិធីខួបអាពាហ៍ពិពាហ៍",
    },
    description: {
      en: "Milestone wedding and relationship anniversary celebrations.",
      km: "ធៀបអញ្ជើញអបអរសាទរខួបអាពាហ៍ពិពាហ៍ និងកម្មវិធីជួបជុំគ្រួសារ។",
    },
    icon: "calendar-heart",
    sortOrder: 9,
    isActive: true,
  },
  {
    slug: "baby-celebration",
    name: {
      en: "Baby Celebration",
      km: "ពិធីបង្កក់កូន",
    },
    description: {
      en: "Baby blessing, full-month, and baby shower celebrations.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីបង្កក់កូន និងស្វាគមន៍សមាជិកថ្មី។",
    },
    icon: "baby",
    sortOrder: 10,
    isActive: false,
  },
  {
    slug: "corporate-event",
    name: {
      en: "Corporate & Opening",
      km: "ពិធីសម្ពោធ និងកម្មវិធីក្រុមហ៊ុន",
    },
    description: {
      en: "Grand openings, gala dinners, conferences, and business events.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីសម្ពោធហាង ក្រុមហ៊ុន និងសិក្ខាសាលាផ្លូវការ។",
    },
    icon: "building-2",
    sortOrder: 11,
    isActive: true,
  },
  {
    slug: "merit-making",
    name: {
      en: "Merit-Making",
      km: "ពិធីបុណ្យកឋិនទាន និងបុណ្យផ្កា",
    },
    description: {
      en: "Kathen, Phka Prak, and traditional Buddhist merit-making ceremonies.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីបុណ្យកឋិនទាន បុណ្យផ្កាប្រាក់ និងបុណ្យកុសលផ្សេងៗ។",
    },
    icon: "flame",
    sortOrder: 12,
    isActive: true,
  },
  {
    slug: "general-event",
    name: {
      en: "General Event",
      km: "កម្មវិធីជួបជុំទូទៅ",
    },
    description: {
      en: "Flexible invitations for dinners, reunions, and private gatherings.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីជប់លៀង ការជួបជុំមិត្តភក្តិ និងកម្មវិធីទូទៅ។",
    },
    icon: "party-popper",
    sortOrder: 13,
    isActive: false,
  },
];
