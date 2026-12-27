import lotus from "@/mock-data/templates/royal-lotus.json";

type Frame = { x: number; y: number; width: number; height: number };
type Layer = {
  id: string;
  frame: Frame;
  editable: Array<"text" | "color" | "position">;
} & (
  | { type: "image"; assetId: string }
  | { type: "text"; lang: "km" | "en"; sample: Partial<Record<"km" | "en", string>>;
      binding?: "event.eventName"; color: "ink"; fontSize: number }
);

export interface TemplateDocument {
  id: string;
  revision: number;
  schemaVersion: 1;
  theme: { background: string; ink: string };
  canvas: { width: number; height: number };
  sections: Array<{ id: string; variant: "layered-canvas"; layers: Layer[] }>;
  assets: Record<string, string>;
}

export interface LotusDesign extends TemplateDocument {
  opening: "envelope-open";
  preset: "lotus-envelope";
  envelope: {
    names: string; heading: string; welcome: string; guest: string; date: string;
    filmAssetId: string; photoAssetId: string;
  };
}

export const royalLotus = lotus as LotusDesign;
