import { TEMPLATE_PALETTES, type TemplatePalette } from "../../../shared/src/palettes";
import { apiFetch, ApiError } from "./api-client";

export { TEMPLATE_PALETTES, type TemplatePalette };

import { initialDesign, makeTemplate, personalizeTemplate, type EditorDesign, type ElementAnimation, type PageAnimation } from "../../../shared/src/card-design";
export { EDITOR_FONTS } from "../../../shared/src/card-design";
export type { EditorColors, ElementAnimation, PageAnimation, EditorTextLayer, EditorDesign } from "../../../shared/src/card-design";

export interface EditableInvitationEvent {
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime?: string;
  venueName: string;
  address?: string;
  province?: string;
  mapUrl?: string;
}

export interface EditableInvitation {
  id: string;
  templateId: string;
  title: string;
  status: string;
  event: EditableInvitationEvent;
  design?: EditorDesign;
  draftDesign?: EditorDesign;
  templateDesign?: EditorDesign;
}

export const WIDE_TEXT_COLORS = [
  "#1F2433",
  "#48232D",
  "#7A1424",
  "#B5566B",
  "#C86B4A",
  "#C9A24B",
  "#7A5C1E",
  "#0F3B31",
  "#2E7D5B",
  "#101A33",
  "#2F6DB5",
  "#5B4B8A",
  "#5A6478",
  "#FFFFFF",
] as const;

export interface ElementPreset {
  id: string;
  category: "text" | "khmer" | "ornament";
  labelEn: string;
  labelKm: string;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: 400 | 600 | 700;
  letterSpacing: number;
  href?: string;
  borderWidth?: number;
  borderOpacity?: number;
  borderRadius?: number;
}

export const ELEMENT_PRESETS: readonly ElementPreset[] = [
  {
    id: "preset-heading",
    category: "text",
    labelEn: "Heading",
    labelKm: "ចំណងជើងធំ",
    text: "Wedding Invitation",
    fontFamily: "Playfair Display, Georgia, serif",
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: 0,
  },
  {
    id: "preset-subheading",
    category: "text",
    labelEn: "Subheading",
    labelKm: "ចំណងជើងរង",
    text: "Save the Date",
    fontFamily: "Plus Jakarta Sans, sans-serif",
    fontSize: 18,
    fontWeight: 600,
    letterSpacing: 0.5,
  },
  {
    id: "preset-body",
    category: "text",
    labelEn: "Body text",
    labelKm: "អត្ថបទធម្មតា",
    text: "We joyfully invite you to join our celebration.",
    fontFamily: "Plus Jakarta Sans, sans-serif",
    fontSize: 13,
    fontWeight: 400,
    letterSpacing: 0,
  },
  {
    id: "preset-box",
    category: "text",
    labelEn: "Text box (with border)",
    labelKm: "ប្រអប់អក្សរ (មានស៊ុម)",
    text: "Double-click to write inside this box",
    fontFamily: "Plus Jakarta Sans, sans-serif",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: 0,
    borderWidth: 1.5,
    borderOpacity: 0.85,
    borderRadius: 12,
  },
  {
    id: "preset-link",
    category: "text",
    labelEn: "Map / Venue link",
    labelKm: "តំណភ្ជាប់ទីតាំង",
    text: "View Venue on Google Maps →",
    fontFamily: "Plus Jakarta Sans, sans-serif",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: 0,
    href: "https://maps.google.com",
  },
  {
    id: "preset-km-greeting",
    category: "khmer",
    labelEn: "Khmer Wedding Greeting",
    labelKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    text: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    fontFamily: "Kantumruy Pro, sans-serif",
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: 0,
  },
  {
    id: "preset-km-invite",
    category: "khmer",
    labelEn: "Khmer Respectful Invite",
    labelKm: "សូមគោរពអញ្ជើញ",
    text: "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស",
    fontFamily: "Kantumruy Pro, sans-serif",
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: 0,
  },
  {
    id: "preset-ornament-diamond",
    category: "ornament",
    labelEn: "Diamond Divider",
    labelKm: "ខ្សែបន្ទាត់ពេជ្រ",
    text: "────  ◆  ────",
    fontFamily: "Playfair Display, Georgia, serif",
    fontSize: 14,
    fontWeight: 400,
    letterSpacing: 2,
  },
  {
    id: "preset-ornament-floral",
    category: "ornament",
    labelEn: "Floral Sparkle",
    labelKm: "ក្បាច់ផ្កា",
    text: "✦   ❀   ✦",
    fontFamily: "Playfair Display, Georgia, serif",
    fontSize: 16,
    fontWeight: 400,
    letterSpacing: 4,
  },
];

export const ELEMENT_ANIMATIONS: ReadonlyArray<{
  value: ElementAnimation;
  en: string;
  km: string;
}> = [
  { value: "none", en: "None", km: "គ្មាន" },
  { value: "fade", en: "Fade", km: "លេចឡើង" },
  { value: "slide-up", en: "Slide Up", km: "រំកិលឡើង" },
  { value: "zoom", en: "Zoom", km: "ពង្រីក" },
  { value: "type-in", en: "Reveal", km: "បង្ហាញតាមជួរ" },
  { value: "float", en: "Float", km: "អណ្តែត" },
  { value: "pulse-glow", en: "Glow", km: "ភ្លឺស្រទន់" },
  { value: "shimmer", en: "Shimmer", km: "ភ្លឺផ្លេក" },
];

export const PAGE_ANIMATIONS: ReadonlyArray<{
  value: PageAnimation;
  en: string;
  km: string;
}> = [
  { value: "none", en: "Off", km: "បិទ" },
  { value: "fade", en: "Fade", km: "លេចឡើង" },
  { value: "slide-up", en: "Slide", km: "រំកិល" },
  { value: "zoom", en: "Zoom", km: "ពង្រីក" },
  { value: "envelope", en: "Envelope", km: "បើកស្រោម" },
  { value: "curtain", en: "Curtain", km: "បើកវាំងនន" },
];

export const SPEED_RATIOS = [0.5, 1, 1.5, 2] as const;

export const DEMO_INVITATION: EditableInvitation = {
  id: "demo",
  templateId: "tpl-emerald-ivory",
  title: "Sokha & Dara Wedding Ceremony",
  status: "draft",
  event: {
    eventName: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    eventDate: "2027-02-14",
    startTime: "17:00",
    venueName: "Koh Pich Diamond Hall, Phnom Penh",
  },
};

export const SAMPLE_EDITABLE_INVITATIONS: Record<string, EditableInvitation> = {
  demo: DEMO_INVITATION,
  "inv-1": {
    ...DEMO_INVITATION,
    id: "inv-1",
  },
  "inv-2": {
    id: "inv-2",
    templateId: "tpl-rose-confetti",
    title: "Nary’s 25th Birthday Dinner",
    status: "published",
    event: {
      eventName: "ពិធីខួបកំណើតគម្រប់ ២៥ ឆ្នាំ របស់ ណារី",
      eventDate: "2027-01-18",
      startTime: "18:30",
      venueName: "Rosewood Garden Terrace, Phnom Penh",
    },
  },
  "inv-3": {
    id: "inv-3",
    templateId: "tpl-ivory-gold",
    title: "Sophea Family House Blessing",
    status: "draft",
    event: {
      eventName: "ពិធីឡើងគេហដ្ឋានថ្មី គ្រួសារ សុភា",
      eventDate: "2027-03-05",
      startTime: "08:00",
      venueName: "Borey Peng Huoth Boeung Snor",
    },
  },
  "inv-4": {
    id: "inv-4",
    templateId: "tpl-ivory-gold",
    title: "Vannak University Graduation Celebration",
    status: "published",
    event: {
      eventName: "ពិធីអបអរសាទរទទួលសញ្ញាបត្រ វណ្ណៈ",
      eventDate: "2026-10-12",
      startTime: "16:00",
      venueName: "Chroy Changvar Convention Center",
    },
  },
  "inv-5": {
    id: "inv-5",
    templateId: "tpl-rose-confetti",
    title: "Bopha & Rithy Engagement Draft",
    status: "draft",
    event: {
      eventName: "សេចក្តីព្រាងពិធីភ្ជាប់ពាក្យ បុប្ផា និង រិទ្ធី",
      eventDate: "2027-04-02",
      startTime: "09:00",
      venueName: "Sofitel Phnom Penh Phokeethra",
    },
  },
};

export function pickStarterPalette(templateId: string): TemplatePalette {
  const key = templateId.toLowerCase();
  const match =
    (key.includes("rose") || key.includes("blush"))
      ? "blush-rose"
      : (key.includes("emerald") || key.includes("jade"))
        ? "emerald-and-gold"
        : (key.includes("navy") || key.includes("midnight"))
          ? "midnight-navy"
          : (key.includes("crimson") || key.includes("red"))
            ? "crimson-and-gold"
            : key.includes("sage")
              ? "sage-and-cream"
              : key.includes("lavender")
                ? "lavender-and-silver"
                : key.includes("sky")
                  ? "sky-and-sunshine"
                  : key.includes("terracotta")
                    ? "terracotta-and-sand"
                    : key.includes("graphite")
                      ? "graphite-minimal"
                      : "ivory-and-gold";
  return TEMPLATE_PALETTES.find((p) => p.id === match) ?? TEMPLATE_PALETTES[0];
}

const DEMO_STORAGE_PREFIX = "phner-theap:demo-design:";

export function loadDemoDesign(id: string): EditorDesign | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(`${DEMO_STORAGE_PREFIX}${id}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as EditorDesign;
    if (!parsed || !Array.isArray(parsed.layers) || parsed.layers.length === 0) {
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

export function saveDemoDesign(id: string, design: EditorDesign): void {
  const serialized = JSON.stringify(design);
  window.localStorage.setItem(`${DEMO_STORAGE_PREFIX}${id}`, serialized);
}

export function buildStarterTemplateDesign(invitation: Pick<EditableInvitation, "templateId" | "title" | "event" | "templateDesign">): EditorDesign {
  const source = invitation.templateDesign ?? makeTemplate(pickStarterPalette(invitation.templateId));
  return personalizeTemplate(source, invitation);
}

export function createStarterDesign(invitation: EditableInvitation): EditorDesign {
  return initialDesign(invitation, () => buildStarterTemplateDesign(invitation));
}

export function getHostInvitation(id: string): Promise<EditableInvitation> {
  return apiFetch<EditableInvitation>(
    `/host/invitations/${encodeURIComponent(id)}/design`,
    {
      cache: "no-store",
    }
  );
}

// Only publishing makes a saved draft visible to guests.
export function saveInvitationDesign(
  id: string,
  design: EditorDesign
): Promise<EditableInvitation> {
  return apiFetch<EditableInvitation>(
    `/host/invitations/${encodeURIComponent(id)}/design`,
    {
      method: "PATCH",
      body: JSON.stringify(design),
    }
  );
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function isForbiddenError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}
