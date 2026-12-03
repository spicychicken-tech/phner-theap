export interface TemplatePalette {
  id: string;
  name: string;
  mood: string;
  colors: {
    background: string;
    main: string;
    accent: string;
    text: string;
    ornament: string;
  };
}

export const BRAND_PALETTE = {
  primary: "#6B4FA0",
  primaryHover: "#58408A",
  primaryTint: "#F1EDF7",
  accent: "#C9A24B",
  accentSoft: "#F3D9DC",
  background: "#FBF9F5",
  surface: "#FFFFFF",
  text: "#1F2433",
  muted: "#5A6478",
  border: "#E6E3EC",
  success: "#2E7D5B",
  warning: "#C77B12",
  danger: "#C0392B",
  info: "#2F6DB5",
} as const;

export const TEMPLATE_PALETTES: readonly TemplatePalette[] = [
  {
    id: "ivory-and-gold",
    name: "Ivory and Gold",
    mood: "Classic, formal",
    colors: {
      background: "#FBF7EE",
      main: "#C9A24B",
      accent: "#7A5C1E",
      text: "#2B2418",
      ornament: "#E8D9A8",
    },
  },
  {
    id: "blush-rose",
    name: "Blush Rose",
    mood: "Romantic, soft",
    colors: {
      background: "#FDF1F2",
      main: "#E3A5B0",
      accent: "#B5566B",
      text: "#4A2630",
      ornament: "#F6D3D8",
    },
  },
  {
    id: "sage-and-cream",
    name: "Sage and Cream",
    mood: "Garden, natural",
    colors: {
      background: "#F6F4EA",
      main: "#9CAF88",
      accent: "#5E7350",
      text: "#2E3A2A",
      ornament: "#D9E2C8",
    },
  },
  {
    id: "midnight-navy",
    name: "Midnight Navy",
    mood: "Elegant, evening",
    colors: {
      background: "#101A33",
      main: "#C9A24B",
      accent: "#E9E4D4",
      text: "#F5F1E6",
      ornament: "#2B3A63",
    },
  },
  {
    id: "terracotta-and-sand",
    name: "Terracotta and Sand",
    mood: "Warm, boho",
    colors: {
      background: "#F7EDE2",
      main: "#C86B4A",
      accent: "#8E3F27",
      text: "#3A2218",
      ornament: "#E8C9A9",
    },
  },
  {
    id: "emerald-and-gold",
    name: "Emerald and Gold",
    mood: "Rich, celebratory",
    colors: {
      background: "#0F3B31",
      main: "#C9A24B",
      accent: "#EFE6C8",
      text: "#F6F1E0",
      ornament: "#1F5A4B",
    },
  },
  {
    id: "crimson-and-gold",
    name: "Crimson and Gold",
    mood: "Auspicious, festive",
    colors: {
      background: "#7A1424",
      main: "#E2B552",
      accent: "#FBEFD0",
      text: "#FFF8E7",
      ornament: "#A52A3E",
    },
  },
  {
    id: "lavender-and-silver",
    name: "Lavender and Silver",
    mood: "Modern, calm",
    colors: {
      background: "#F3F0FA",
      main: "#9C86C9",
      accent: "#5B4B8A",
      text: "#2A2540",
      ornament: "#C9CFD8",
    },
  },
  {
    id: "sky-and-sunshine",
    name: "Sky and Sunshine",
    mood: "Birthdays, kids, casual",
    colors: {
      background: "#EAF5FF",
      main: "#4DA3E0",
      accent: "#F4B93D",
      text: "#1D3350",
      ornament: "#FFE08A",
    },
  },
  {
    id: "graphite-minimal",
    name: "Graphite Minimal",
    mood: "Modern, corporate",
    colors: {
      background: "#FFFFFF",
      main: "#111827",
      accent: "#6B7280",
      text: "#111827",
      ornament: "#E5E7EB",
    },
  },
] as const;
