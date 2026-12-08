import { Injectable, Logger, ServiceUnavailableException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleFont, GoogleFontsResponse } from "./interfaces/google-font.interfaces";

@Injectable()
export class GoogleFontsService {
  private readonly logger = new Logger(GoogleFontsService.name);

  private cachedFonts: GoogleFont[] = [];
  private cacheExpiresAt = 0;
  private pendingRequest?: Promise<GoogleFont[]>;

  constructor(private readonly configService: ConfigService) {}

  async getCatalog(): Promise<GoogleFont[]> {
    if (this.cachedFonts.length > 0 && Date.now() < this.cacheExpiresAt) {
      return this.cachedFonts;
    }

    if (!this.pendingRequest) {
      this.pendingRequest = this.fetchCatalog().finally(() => {
        this.pendingRequest = undefined;
      });
    }

    return this.pendingRequest;
  }

  private async fetchCatalog(): Promise<GoogleFont[]> {
    const apiKey = this.configService.get<string>("googleFonts.apiKey");

    const apiUrl = this.configService.getOrThrow<string>("googleFonts.apiUrl");

    const cacheTtl = this.configService.get<number>("googleFonts.cacheTtl", 86400);

    if (!apiKey) {
      throw new ServiceUnavailableException("Google Fonts API key is not configured");
    }

    const url = new URL(apiUrl);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("sort", "alpha");

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`Google API status: ${response.status}`);
      }

      const data: GoogleFontsResponse = await response.json();

      if (!Array.isArray(data.items)) {
        throw new Error("Invalid Google Fonts response");
      }

      this.cachedFonts = data.items;
      this.cacheExpiresAt = Date.now() + cacheTtl * 1000;

      return this.cachedFonts;
    } catch {
      this.logger.error("Failed to retrieve Google Fonts");

      if (this.cachedFonts.length > 0) {
        return this.cachedFonts;
      }

      throw new ServiceUnavailableException("Google Fonts catalog is temporarily unavailable");
    }
  }

  async findByFamily(family: string): Promise<GoogleFont> {
    const fonts = await this.getCatalog();

    const font = fonts.find((item) => item.family.toLowerCase() === family.trim().toLowerCase());

    if (!font) {
      throw new NotFoundException(`Google Font "${family}" was not found`);
    }

    return font;
  }
}
