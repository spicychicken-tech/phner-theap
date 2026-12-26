import type { BuiltIn } from "../types";

export const royalKhmer = {
  id: "royal-khmer",
  revision: 1,
  name: {
    en: "Royal Khmer",
    km: "មង្គលខ្មែរ"
  },
  tone: "maroon",
  opening: "doors",
  theme: {
    paper: "#5b1022",
    ink: "#ffebbc",
    accent: "#e4b662"
  },
  heading: {
    en: "Wedding invitation",
    km: "សិរីមង្គលអាពាហ៍ពិពាហ៍"
  },
  sample: {
    en: "Dara & Soriya",
    km: "ដារ៉ា និង សុរិយា"
  },
  programme: [
    {
      name: {
        en: "Blessing ceremony",
        km: "ពិធីសូត្រមន្ត"
      },
      startTime: "08:00"
    },
    {
      name: {
        en: "Reception",
        km: "ពិធីពិសាភោជនាហារ"
      },
      startTime: "17:00"
    }
  ]
} satisfies BuiltIn;
