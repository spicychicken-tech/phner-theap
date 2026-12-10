import { Injectable, Logger, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FontSort } from "./dto/browse-fonts.dto";
import { FontCacheService } from "./font-cache.service";
import { GoogleFont } from "./interfaces/google-font.interfaces";

@Injectable()
export class GoogleFontsService {
  private readonly logger = new Logger(GoogleFontsService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly cache: FontCacheService
  ) {}

  getCatalog(sort: FontSort = "alpha", refresh = false) {
    return this.cache.get(
      sort,
      this.config.get<number>("googleFonts.cacheTtl", 86400),
      () => this.fetchCatalog(sort),
      refresh
    );
  }

  async findByFamily(family: string): Promise<GoogleFont> {
    const fonts = await this.getCatalog();
    const normalized = family.trim().toLowerCase();
    const font = fonts.find((item) => item.family.toLowerCase() === normalized);
    if (!font) {
      throw new NotFoundException("Google Font family was not found");
    }
    return font;
  }

  private async fetchCatalog(sort: FontSort): Promise<GoogleFont[]> {
    const apiKey = this.config.get<string>("googleFonts.apiKey")?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException("Google Fonts API key is not configured");
    }

    const url = new URL(this.config.getOrThrow<string>("googleFonts.apiUrl"));
    url.searchParams.set("key", apiKey);
    url.searchParams.set("sort", sort);

    let status: number | undefined;
    let phase = "request";
    const startedAt = Date.now();
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "error" });
      status = response.status;
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error("Google Fonts rejected the request");
      }
      phase = "response";
      const body: unknown = await response.json();
      if (
        !body ||
        typeof body !== "object" ||
        !("items" in body) ||
        !Array.isArray(body.items) ||
        !body.items.length ||
        !body.items.every(isGoogleFont)
      ) {
        throw new Error("Invalid Google Fonts catalog");
      }
      return body.items;
    } catch (error) {
      this.logger.warn({
        event: "Google Fonts catalog request failed",
        phase,
        sort,
        status,
        name: error instanceof Error ? error.name : undefined,
        elapsedMs: Date.now() - startedAt,
      });
      throw new ServiceUnavailableException("Google Fonts catalog is temporarily unavailable");
    }
  }
}

function isGoogleFont(value: unknown): value is GoogleFont {
  if (!value || typeof value !== "object") return false;
  const font = value as Partial<GoogleFont>;
  return (
    typeof font.family === "string" &&
    Boolean(font.family) &&
    typeof font.category === "string" &&
    Array.isArray(font.variants) &&
    font.variants.every((item) => typeof item === "string") &&
    Array.isArray(font.subsets) &&
    font.subsets.every((item) => typeof item === "string") &&
    typeof font.version === "string" &&
    typeof font.lastModified === "string" &&
    Boolean(font.files) &&
    typeof font.files === "object" &&
    !Array.isArray(font.files) &&
    Object.values(font.files).every((item) => typeof item === "string")
  );
}
