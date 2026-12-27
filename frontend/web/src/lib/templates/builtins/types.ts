export const defaultSections = ["greeting", "details", "programme", "share"] as const;
export type SectionId = typeof defaultSections[number];

export const titleFonts = {
  template: undefined,
  serif: 'Georgia, "Noto Serif Khmer", serif',
  sans: 'Arial, "Noto Sans Khmer", sans-serif',
  playfair: '"Playfair Display", "Moulpali", serif',
  poppins: 'Poppins, "Kantumruy Pro", sans-serif',
  moul: 'Moul, "Playfair Display", serif',
  kantumruy: '"Kantumruy Pro", "Noto Sans Khmer", sans-serif',
};

export type Appearance = {
  sections?: readonly SectionId[];
  hosts: string;
  message: string;
  palette: 0 | 1 | 2 | 3 | 4 | 5;
  font?: keyof typeof titleFonts;
  placement: "top" | "center" | "bottom";
  size: "small" | "regular" | "large";
  motion: boolean;
  artwork: boolean;
};

type Localized = { en: string; km: string };

export interface BuiltIn {
  id: string;
  revision: number;
  name: Localized;
  heading: Localized;
  sample: Localized;
  tone: "maroon" | "pink" | "ivory" | "blue" | "green" | "gold";
  opening: "doors" | "bloom" | "page" | "gift" | "curtain" | "portal";
  theme: { paper: string; ink: string; accent: string };
  programme: { name: Localized; startTime: string }[];
}

export const defaults: Appearance = {
  hosts: "", message: "", palette: 0, placement: "center", size: "regular", motion: true, artwork: true,
};
