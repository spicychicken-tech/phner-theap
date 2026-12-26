import type { BuiltIn } from "../types";

export const eternalBloom = {
  id: "eternal-bloom",
  revision: 1,
  name: {
    en: "Eternal Bloom",
    km: "បុប្ផាអមតៈ"
  },
  tone: "pink",
  opening: "bloom",
  theme: {
    paper: "#fff3ed",
    ink: "#762d48",
    accent: "#ad4564"
  },
  heading: {
    en: "Together forever",
    km: "អាពាហ៍ពិពាហ៍"
  },
  sample: {
    en: "Malis & Vichea",
    km: "ម៉ាលីស និង វិជ្ជា"
  },
  programme: [
    {
      name: {
        en: "Garden ceremony",
        km: "ពិធីមង្គលការ"
      },
      startTime: "15:00"
    },
    {
      name: {
        en: "Dinner under the stars",
        km: "ពិធីពិសាភោជនាហារ"
      },
      startTime: "18:30"
    }
  ]
} satisfies BuiltIn;
