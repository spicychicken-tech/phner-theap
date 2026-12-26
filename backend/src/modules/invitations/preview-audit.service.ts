import { Injectable, Logger, OnModuleDestroy, ServiceUnavailableException } from "@nestjs/common";
import { chromium, devices, type Browser, type BrowserContext } from "playwright";
import { PreviewAuditDto } from "./dto/preview-audit.dto";

export type LayoutIssueSeverity = "warning" | "error";
export type LayoutIssueType =
  | "text-too-small"
  | "text-too-large"
  | "element-overflow"
  | "element-overlap"
  | "horizontal-scroll";

export interface LayoutIssue {
  id: string;
  type: LayoutIssueType;
  severity: LayoutIssueSeverity;
  layerId?: string;
  relatedLayerId?: string;
  messageEn: string;
  messageKm: string;
}

export interface PreviewAuditResult {
  engine: "playwright" | "unavailable";
  viewport: {
    width: number;
    height: number;
    deviceScaleFactor: number;
    isMobile: boolean;
    orientation: "portrait" | "landscape";
  };
  issues: LayoutIssue[];
  checkedAt: string;
  note?: string;
}

const PLAYWRIGHT_DEVICE_MAP: Record<string, string> = {
  "iphone-se": "iPhone SE",
  "iphone-14": "iPhone 14",
  "iphone-15-pro": "iPhone 15 Pro",
  "iphone-15-pro-max": "iPhone 15 Pro Max",
  "pixel-7": "Pixel 7",
  "galaxy-s24": "Galaxy S24",
  "ipad-mini": "iPad Mini",
  "ipad-pro-11": "iPad Pro 11",
  "galaxy-tab-s9": "Galaxy Tab S4",
  "macbook-air-13": "Desktop Chrome",
  "desktop-1080p": "Desktop Chrome",
};

const MAX_CONCURRENT_AUDITS = 3;
const AUDIT_TIMEOUT_MS = 5000;

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function hexToRgba(hex: string, opacity = 1): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const alpha = Math.min(1, Math.max(0, opacity));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

@Injectable()
export class PreviewAuditService implements OnModuleDestroy {
  private readonly logger = new Logger(PreviewAuditService.name);
  private browserPromise: Promise<Browser> | null = null;
  private activeAudits = 0;

  async onModuleDestroy() {
    if (this.browserPromise) {
      try {
        const browser = await this.browserPromise;
        await browser.close();
      } catch {
        // Ignore close errors during shutdown
      } finally {
        this.browserPromise = null;
      }
    }
  }

  private getBrowser(): Promise<Browser> {
    if (!this.browserPromise) {
      this.browserPromise = chromium
        .launch({
          headless: true,
          args: ["--no-sandbox", "--disable-dev-shm-usage"],
        })
        .then((browser) => {
          browser.on("disconnected", () => {
            this.browserPromise = null;
          });
          return browser;
        })
        .catch((err) => {
          this.browserPromise = null;
          throw err;
        });
    }
    return this.browserPromise;
  }

  private resolveViewport(input: PreviewAuditDto["device"]) {
    const orientation = input.orientation ?? "portrait";
    const baseW = Math.round(input.width);
    const baseH = Math.round(input.height);
    const width = orientation === "landscape" ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
    const height = orientation === "landscape" ? Math.min(baseW, baseH) : Math.max(baseW, baseH);
    const presetName = input.presetId ? PLAYWRIGHT_DEVICE_MAP[input.presetId] : undefined;
    const presetDescriptor = presetName ? devices[presetName] : undefined;

    return {
      width,
      height,
      deviceScaleFactor: input.deviceScaleFactor ?? presetDescriptor?.deviceScaleFactor ?? 2,
      isMobile: input.isMobile ?? presetDescriptor?.isMobile ?? width < 768,
      hasTouch: input.hasTouch ?? presetDescriptor?.hasTouch ?? width < 1024,
      userAgent: presetDescriptor?.userAgent,
      orientation,
    };
  }

  private buildPreviewHtml(input: PreviewAuditDto, viewportWidth: number): string {
    const { design } = input;
    const cardW = viewportWidth >= 960 ? 380 : Math.min(420, viewportWidth - 24);
    const scale = cardW / 420;
    const cardH = Math.round((cardW * 588) / 420);

    const layersHtml = design.layers
      .map((layer) => {
        const fontSize = Math.round(layer.fontSize * scale * 10) / 10;
        const borderW = layer.borderWidth ?? 0;
        const borderCss =
          borderW > 0
            ? `border: ${borderW}px solid ${hexToRgba(layer.borderColor ?? design.colors.main, layer.borderOpacity ?? 1)};`
            : "";
        const bgOpacity = layer.backgroundOpacity ?? 0;
        const bgCss =
          bgOpacity > 0
            ? `background-color: ${hexToRgba(layer.backgroundColor ?? design.colors.background, bgOpacity)};`
            : "";
        const safeFont = /^[a-zA-Z0-9 ,-]+$/.test(layer.fontFamily)
          ? layer.fontFamily
          : "sans-serif";
        const safeText = escapeHtml(layer.text || " ");
        return `<div class="layer-el" data-layer-id="${escapeHtml(layer.id)}" data-layer-text="${escapeHtml(layer.text.slice(0, 28))}" style="
          position: absolute;
          left: ${layer.x}%;
          top: ${layer.y}%;
          width: ${layer.width}%;
          transform: translate(-50%, -50%);
          font-family: ${safeFont};
          font-size: ${fontSize}px;
          font-weight: ${layer.fontWeight};
          color: ${escapeHtml(layer.color)};
          text-align: ${layer.align};
          letter-spacing: ${layer.letterSpacing * scale}px;
          border-radius: ${layer.borderRadius ?? 8}px;
          line-height: 1.375;
          padding: ${(borderW > 0 || bgOpacity > 0 ? 8 : 4) * scale}px ${(borderW > 0 || bgOpacity > 0 ? 12 : 8) * scale}px;
          box-sizing: border-box;
          word-break: break-word;
          white-space: pre-wrap;
          ${borderCss}
          ${bgCss}
        ">${safeText}</div>`;
      })
      .join("\n");

    const title = escapeHtml(input.title ?? "Invitation Preview");
    const dateLine = escapeHtml(
      [input.event?.eventDate, input.event?.startTime].filter(Boolean).join(" · ")
    );
    const venue = escapeHtml(input.event?.venueName ?? "");

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fffaf9; font-family: system-ui, -apple-system, sans-serif; }
  .shell { width: 100%; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .invite-card {
    position: relative;
    width: ${cardW}px;
    height: ${cardH}px;
    background-color: ${escapeHtml(design.colors.background)};
    color: ${escapeHtml(design.colors.text)};
    border-radius: 16px;
    overflow: hidden;
  }
  .meta-card {
    width: ${cardW}px;
    background: #ffffff;
    border: 1px solid #f1dfe2;
    border-radius: 16px;
    padding: 14px;
    text-align: center;
  }
</style>
</head>
<body>
  <main class="shell">
    <section class="invite-card">${layersHtml}</section>
    <section class="meta-card">
      <div style="font-size:14px;font-weight:700;color:#48232d;">${title}</div>
      ${dateLine ? `<div style="font-size:12px;margin-top:4px;color:#1f2433;">${dateLine}</div>` : ""}
      ${venue ? `<div style="font-size:12px;margin-top:2px;color:#5a6478;">${venue}</div>` : ""}
    </section>
  </main>
</body>
</html>`;
  }

  async audit(input: PreviewAuditDto): Promise<PreviewAuditResult> {
    if (this.activeAudits >= MAX_CONCURRENT_AUDITS) {
      throw new ServiceUnavailableException("Preview engine is busy; please retry in a moment");
    }

    const viewport = this.resolveViewport(input.device);
    this.activeAudits += 1;
    let context: BrowserContext | null = null;

    try {
      const browser = await this.getBrowser();
      context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.deviceScaleFactor,
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
        userAgent: viewport.userAgent,
      });

      const page = await context.newPage();
      page.setDefaultTimeout(AUDIT_TIMEOUT_MS);

      // Isolate browser context from any outbound network calls
      await page.route("**/*", (route) => {
        const url = route.request().url();
        if (url === "about:blank" || url.startsWith("data:")) {
          return route.continue();
        }
        return route.abort();
      });

      const html = this.buildPreviewHtml(input, viewport.width);
      await page.setContent(html, { waitUntil: "domcontentloaded" });

      const issues = await page.evaluate(() => {
        const found: Array<{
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
        }> = [];

        const doc = document.documentElement;
        if (doc.scrollWidth > doc.clientWidth + 1) {
          found.push({
            id: "h-scroll",
            type: "horizontal-scroll",
            severity: "error",
            messageEn: `Horizontal scrolling detected (${doc.scrollWidth}px > ${doc.clientWidth}px).`,
            messageKm: `មានការរំកិលផ្ដេកលើសទំហំអេក្រង់ (${doc.scrollWidth}px > ${doc.clientWidth}px)។`,
          });
        }

        const card = document.querySelector(".invite-card");
        const cardRect = card?.getBoundingClientRect();
        const nodes = Array.from(document.querySelectorAll(".layer-el"));

        const boxes = nodes.map((node) => {
          const el = node as HTMLElement;
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          const fontSize = parseFloat(style.fontSize) || 14;
          const layerId = el.dataset.layerId ?? "";
          const label = (el.dataset.layerText || layerId || "Element").trim();

          if (fontSize < 11) {
            found.push({
              id: `small-${layerId}`,
              type: "text-too-small",
              severity: "warning",
              layerId,
              messageEn: `"${label}" renders at ${fontSize.toFixed(1)}px on this screen (below 11px).`,
              messageKm: `"${label}" មានទំហំតូចពេក (${fontSize.toFixed(1)}px) នៅលើអេក្រង់នេះ។`,
            });
          } else if (fontSize > 42 && window.innerWidth <= 430) {
            found.push({
              id: `large-${layerId}`,
              type: "text-too-large",
              severity: "warning",
              layerId,
              messageEn: `"${label}" is large (${fontSize.toFixed(1)}px) for a mobile screen.`,
              messageKm: `"${label}" មានទំហំធំពេក (${fontSize.toFixed(1)}px) សម្រាប់ទូរស័ព្ទ។`,
            });
          }

          if (
            cardRect &&
            (rect.left < cardRect.left - 2 ||
              rect.right > cardRect.right + 2 ||
              rect.top < cardRect.top - 2 ||
              rect.bottom > cardRect.bottom + 2 ||
              el.scrollWidth > el.clientWidth + 2)
          ) {
            found.push({
              id: `overflow-${layerId}`,
              type: "element-overflow",
              severity: "error",
              layerId,
              messageEn: `"${label}" overflows or is clipped outside the card edge.`,
              messageKm: `"${label}" លយចេញក្រៅ ឬត្រូវបានកាត់នៅគែមធៀប។`,
            });
          }

          return { layerId, label, rect };
        });

        for (let i = 0; i < boxes.length; i += 1) {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const a = boxes[i];
            const b = boxes[j];
            const overlapX =
              Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
            const overlapY =
              Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
            if (overlapX > 4 && overlapY > 4) {
              found.push({
                id: `overlap-${a.layerId}-${b.layerId}`,
                type: "element-overlap",
                severity: "warning",
                layerId: a.layerId,
                relatedLayerId: b.layerId,
                messageEn: `"${a.label}" overlaps with "${b.label}".`,
                messageKm: `"${a.label}" ត្រួតលើ "${b.label}"។`,
              });
            }
          }
        }

        return found;
      });

      return {
        engine: "playwright",
        viewport: {
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: viewport.deviceScaleFactor,
          isMobile: viewport.isMobile,
          orientation: viewport.orientation,
        },
        issues,
        checkedAt: new Date().toISOString(),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Playwright preview audit unavailable: ${message}`);
      return {
        engine: "unavailable",
        viewport: {
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: viewport.deviceScaleFactor,
          isMobile: viewport.isMobile,
          orientation: viewport.orientation,
        },
        issues: [],
        checkedAt: new Date().toISOString(),
        note: "The layout check could not be completed.",
      };
    } finally {
      if (context) {
        await context.close().catch(() => undefined);
      }
      this.activeAudits = Math.max(0, this.activeAudits - 1);
    }
  }
}
