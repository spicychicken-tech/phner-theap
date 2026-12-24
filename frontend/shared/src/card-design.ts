export interface EditorColors {
  background: string;
  main: string;
  accent: string;
  text: string;
  ornament: string;
}

export type ElementAnimation =
  "none" | "fade" | "slide-up" | "zoom" | "float" | "type-in" | "pulse-glow" | "shimmer";
export type PageAnimation = "none" | "fade" | "slide-up" | "zoom" | "envelope" | "curtain";

export interface EditorTextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  fontFamily: string;
  fontSize: number;
  fontWeight: 400 | 600 | 700;
  color: string;
  align: "left" | "center" | "right";
  letterSpacing: number;
  href?: string;
  animation?: ElementAnimation;
  animationSpeed?: number;
  borderWidth?: number;
  borderColor?: string;
  borderOpacity?: number;
  backgroundColor?: string;
  backgroundOpacity?: number;
  borderRadius?: number;
}

export interface EditorDesign {
  paletteId: string;
  colors: EditorColors;
  layers: EditorTextLayer[];
  pageAnimation?: PageAnimation;
  pageAnimationSpeed?: number;
}

export const EDITOR_FONTS = [
  { label: "Playfair Display (Serif)", value: "Playfair Display, Georgia, serif" },
  { label: "Kantumruy Pro (Khmer & Sans)", value: "Kantumruy Pro, sans-serif" },
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans, sans-serif" },
  { label: "Cormorant Garamond", value: "Georgia, serif" },
] as const;

export interface CardDetails {
  title: string;
  event: { eventName: string; eventDate: string; startTime: string; venueName: string };
}

export function personalizeTemplate(source: EditorDesign, details: CardDetails): EditorDesign {
  const { event, title } = details;
  const fields = new Map([
    ["layer-ceremony", event.eventName],
    ["layer-title", title],
    ["layer-date", [event.eventDate, event.startTime].filter(Boolean).join("  ·  ")],
    ["layer-venue", event.venueName],
  ]);
  return {
    ...source,
    colors: { ...source.colors },
    layers: source.layers.map((layer) => ({
      ...layer,
      text: fields.get(layer.id) ?? layer.text,
    })),
  };
}

export function initialDesign(
  details: CardDetails & {
    draftDesign?: EditorDesign;
    design?: EditorDesign;
    templateDesign?: EditorDesign;
  },
  fallback: () => EditorDesign
): EditorDesign {
  if (details.draftDesign?.layers.length) return structuredClone(details.draftDesign);
  if (details.design?.layers.length) return structuredClone(details.design);
  return details.templateDesign?.layers.length
    ? personalizeTemplate(details.templateDesign, details)
    : fallback();
}

export function makeTemplate(palette: { id: string; colors: EditorColors }): EditorDesign {
  const { colors } = palette;
  return {
    paletteId: palette.id,
    colors: { ...colors },
    pageAnimation: "envelope",
    pageAnimationSpeed: 1,
    layers: [
      {
        id: "layer-ceremony",
        text: "Event name",
        x: 50,
        y: 19,
        width: 82,
        fontFamily: "Kantumruy Pro, sans-serif",
        fontSize: 14,
        fontWeight: 600,
        color: colors.main,
        align: "center",
        letterSpacing: 1,
      },
      {
        id: "layer-title",
        text: "Invitation title",
        x: 50,
        y: 37,
        width: 84,
        fontFamily: "Playfair Display, Georgia, serif",
        fontSize: 30,
        fontWeight: 700,
        color: colors.text,
        align: "center",
        letterSpacing: 0,
      },
      {
        id: "layer-subtitle",
        text: "Together with their families, joyfully invite you to celebrate",
        x: 50,
        y: 53,
        width: 78,
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: 13,
        fontWeight: 400,
        color: colors.accent,
        align: "center",
        letterSpacing: 0,
      },
      {
        id: "layer-date",
        text: "Date and time",
        x: 50,
        y: 68,
        width: 80,
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: 15,
        fontWeight: 600,
        color: colors.main,
        align: "center",
        letterSpacing: 0.5,
      },
      {
        id: "layer-venue",
        text: "Venue",
        x: 50,
        y: 78,
        width: 80,
        fontFamily: "Kantumruy Pro, sans-serif",
        fontSize: 13,
        fontWeight: 400,
        color: colors.text,
        align: "center",
        letterSpacing: 0,
      },
    ],
  };
}

export function layerPosition(layer: EditorTextLayer) {
  return {
    left: `${layer.x}%`,
    top: `${layer.y}%`,
    width: `${layer.width}%`,
    transform: "translate(-50%, -50%)",
  };
}

export function layerTypography(layer: EditorTextLayer) {
  return {
    fontFamily: layer.fontFamily,
    fontSize: layer.fontSize,
    fontWeight: layer.fontWeight,
    color: layer.color,
    textAlign: layer.align,
    letterSpacing: `${layer.letterSpacing}px`,
  };
}
