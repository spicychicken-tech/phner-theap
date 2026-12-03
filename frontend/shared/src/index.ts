export interface ApiHealthResponse {
  status: "ok" | "degraded";
  service: string;
  database: {
    status: "connected" | "disconnected";
    name?: string;
  };
  timestamp: string;
}

export interface BilingualText {
  en: string;
  km: string;
}

export {
  BRAND_PALETTE,
  TEMPLATE_PALETTES,
  type TemplatePalette,
} from "./palettes";
