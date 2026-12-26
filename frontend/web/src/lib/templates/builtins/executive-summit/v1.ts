import type { BuiltIn } from "../types";

export const executiveSummit = {
  id: "executive-summit",
  revision: 1,
  name: {
    en: "Executive Summit",
    km: "សន្និសីទថ្នាក់ដឹកនាំ"
  },
  tone: "blue",
  opening: "portal",
  theme: {
    paper: "#0c1a39",
    ink: "#f4f9ff",
    accent: "#6ae5f5"
  },
  heading: {
    en: "You are invited",
    km: "លិខិតអញ្ជើញ"
  },
  sample: {
    en: "Leadership Summit",
    km: "សន្និសីទថ្នាក់ដឹកនាំ"
  },
  programme: [
    {
      name: {
        en: "Registration",
        km: "ចុះឈ្មោះ"
      },
      startTime: "08:00"
    },
    {
      name: {
        en: "Keynote",
        km: "សុន្ទរកថា"
      },
      startTime: "09:00"
    },
    {
      name: {
        en: "Networking",
        km: "ជំនួបពិភាក្សា"
      },
      startTime: "11:00"
    }
  ]
} satisfies BuiltIn;
