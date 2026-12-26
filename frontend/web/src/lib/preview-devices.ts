import { apiFetch } from "./api-client";
import type { EditorDesign } from "./editor";

export type DeviceCategory = "iphone" | "android" | "tablet" | "desktop";
export type DeviceOrientation = "portrait" | "landscape";

export interface PreviewDevicePreset {
  id: string;
  category: DeviceCategory;
  label: string;
  width: number;
  height: number;
  deviceScaleFactor: number;
  isMobile: boolean;
  hasTouch: boolean;
  defaultOrientation: DeviceOrientation;
}

export const PREVIEW_DEVICE_PRESETS: readonly PreviewDevicePreset[] = [
  {
    id: "iphone-15-pro",
    category: "iphone",
    label: "iPhone 15 Pro",
    width: 393,
    height: 852,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "iphone-15-pro-max",
    category: "iphone",
    label: "iPhone 15 Pro Max",
    width: 430,
    height: 932,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "iphone-14",
    category: "iphone",
    label: "iPhone 14",
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "iphone-se",
    category: "iphone",
    label: "iPhone SE (2022)",
    width: 375,
    height: 667,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "galaxy-s24",
    category: "android",
    label: "Samsung Galaxy S24",
    width: 360,
    height: 780,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "pixel-7",
    category: "android",
    label: "Google Pixel 7",
    width: 412,
    height: 915,
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "ipad-pro-11",
    category: "tablet",
    label: 'iPad Pro 11"',
    width: 834,
    height: 1194,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "ipad-mini",
    category: "tablet",
    label: "iPad Mini",
    width: 768,
    height: 1024,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "galaxy-tab-s9",
    category: "tablet",
    label: "Galaxy Tab S9",
    width: 800,
    height: 1280,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultOrientation: "portrait",
  },
  {
    id: "macbook-air-13",
    category: "desktop",
    label: 'MacBook Air 13"',
    width: 1280,
    height: 800,
    deviceScaleFactor: 2,
    isMobile: false,
    hasTouch: false,
    defaultOrientation: "landscape",
  },
  {
    id: "desktop-1080p",
    category: "desktop",
    label: "Desktop 1440×900",
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    defaultOrientation: "landscape",
  },
] as const;

export interface LayoutIssue {
  id: string;
  type:
    | "text-too-small"
    | "text-too-large"
    | "element-overflow"
    | "element-overlap"
    | "horizontal-scroll";
  severity: "warning" | "error";
  layerId?: string;
  relatedLayerId?: string;
  messageEn: string;
  messageKm: string;
}

export interface PreviewAuditResponse {
  engine: "playwright" | "unavailable";
  viewport: {
    width: number;
    height: number;
    deviceScaleFactor: number;
    isMobile: boolean;
    orientation: DeviceOrientation;
  };
  issues: LayoutIssue[];
  checkedAt: string;
  note?: string;
}

export function auditPreviewLayout(
  payload: {
    design: EditorDesign;
    title: string;
    locale: "en" | "km";
    event: {
      eventDate: string;
      startTime: string;
      venueName: string;
    };
    device: {
      presetId: string;
      width: number;
      height: number;
      deviceScaleFactor: number;
      isMobile: boolean;
      hasTouch: boolean;
      orientation: DeviceOrientation;
    };
  },
  signal?: AbortSignal
): Promise<PreviewAuditResponse> {
  return apiFetch<PreviewAuditResponse>("/preview/audit", {
    method: "POST",
    body: JSON.stringify(payload),
    signal,
  });
}
