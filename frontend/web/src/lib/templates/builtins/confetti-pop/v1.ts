import type { BuiltIn } from "../types";

export const confettiPop = {
  id: "confetti-pop",
  revision: 1,
  name: {
    en: "Confetti Pop",
    km: "ពិធីរីករាយ"
  },
  tone: "blue",
  opening: "gift",
  theme: {
    paper: "#e8efff",
    ink: "#263374",
    accent: "#9f2862"
  },
  heading: {
    en: "Birthday party",
    km: "ពិធីខួបកំណើត"
  },
  sample: {
    en: "Happy birthday, Lina!",
    km: "រីករាយថ្ងៃកំណើត លីណា"
  },
  programme: [
    {
      name: {
        en: "Party games",
        km: "ល្បែងកម្សាន្ត"
      },
      startTime: "15:00"
    },
    {
      name: {
        en: "Birthday cake",
        km: "កាត់នំខួបកំណើត"
      },
      startTime: "16:30"
    }
  ]
} satisfies BuiltIn;
