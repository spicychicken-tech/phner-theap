import type { Appearance } from "./types";

const key = "phner-theap:studio";

export type StudioTransfer = {
  id: string;
  revision: number;
  eventName: string;
  eventDate: string;
  appearance: Appearance;
};

// One pending handoff per tab. Never include event text in a URL.
export function transferDesign(storage: Storage, data: StudioTransfer) {
  storage.setItem(key, JSON.stringify({ ...data, expires: Date.now() + 15 * 60_000 }));
}

export function consumeDesign(storage: Storage, id: string, revision: number): StudioTransfer | undefined {
  const raw = storage.getItem(key);
  if (!raw) return;
  storage.removeItem(key);
  // Storage can be changed independently of the editor.
  try {
    const value = JSON.parse(raw);
    const a = value?.appearance;
    const sections: unknown = a?.sections;
    if (sections !== undefined && (
      !Array.isArray(sections) || sections.length > 4 ||
      !sections.includes("details") || new Set(sections).size !== sections.length ||
      sections.some(section => !["greeting", "details", "programme", "share"].includes(section))
    )) return;
    if (value.id !== id || value.revision !== revision || !(value.expires > Date.now()) ||
      typeof value.eventName !== "string" || value.eventName.length > 100 ||
      typeof value.eventDate !== "string" || !/^\d{4}-\d{2}-\d{2}$|^$/.test(value.eventDate) ||
      typeof a?.hosts !== "string" || a.hosts.length > 100 ||
      typeof a.message !== "string" || a.message.length > 180 ||
      (a.font !== undefined && !["template", "serif", "sans", "playfair", "poppins", "moul", "kantumruy"].includes(a.font)) ||
      ![0, 1, 2, 3, 4, 5].includes(a.palette) || !["top", "center", "bottom"].includes(a.placement) ||
      !["small", "regular", "large"].includes(a.size) ||
      typeof a.motion !== "boolean" || typeof a.artwork !== "boolean") return;
    return value;
  } catch {
    return;
  }
}
