import type { BuiltIn } from "../types";

export const ivoryEditorial = {
  id: "ivory-editorial",
  revision: 1,
  name: {
    en: "Ivory Editorial",
    km: "ភ្លុកដំរី"
  },
  tone: "ivory",
  opening: "page",
  theme: {
    paper: "#f8f4e9",
    ink: "#23231f",
    accent: "#76573c"
  },
  heading: {
    en: "The wedding of",
    km: "សិរីមង្គលអាពាហ៍ពិពាហ៍"
  },
  sample: {
    en: "Sokha & Rith",
    km: "សុខា និង ឫទ្ធិ"
  },
  programme: [
    {
      name: {
        en: "Exchange of vows",
        km: "ពិធីប្តូរពាក្យសន្យា"
      },
      startTime: "14:00"
    },
    {
      name: {
        en: "Portraits",
        km: "ថតរូបអនុស្សាវរីយ៍"
      },
      startTime: "16:00"
    }
  ]
} satisfies BuiltIn;
