import type { BuiltIn } from "../types";

export const dineWithUs = {
  id: "dine-with-us",
  revision: 1,
  name: {
    en: "Dine With Us",
    km: "អាហារពេលល្ងាច"
  },
  tone: "green",
  opening: "curtain",
  theme: {
    paper: "#123b34",
    ink: "#fff5d6",
    accent: "#e9c88e"
  },
  heading: {
    en: "An evening together",
    km: "រាត្រីជួបជុំ"
  },
  sample: {
    en: "Dinner in the garden",
    km: "អាហារពេលល្ងាចក្នុងសួន"
  },
  programme: [
    {
      name: {
        en: "Welcome drinks",
        km: "ទទួលភ្ញៀវ"
      },
      startTime: "18:00"
    },
    {
      name: {
        en: "Dinner service",
        km: "អាហារពេលល្ងាច"
      },
      startTime: "19:00"
    }
  ]
} satisfies BuiltIn;
