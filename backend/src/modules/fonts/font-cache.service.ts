import { Injectable } from "@nestjs/common";
import { GoogleFont } from "./interfaces/google-font.interfaces";
import { FontSort } from "./dto/browse-fonts.dto";

interface CatalogEntry {
  fonts?: GoogleFont[];
  expiresAt: number;
  retryAt: number;
  pending?: Promise<GoogleFont[]>;
  failure?: Error;
}

@Injectable()
export class FontCacheService {
  private readonly entries = new Map<FontSort, CatalogEntry>();

  get(sort: FontSort, ttlSeconds: number, load: () => Promise<GoogleFont[]>, refresh = false) {
    const entry = this.entries.get(sort) ?? { expiresAt: 0, retryAt: 0 };
    this.entries.set(sort, entry);

    const now = Date.now();
    if (!refresh && entry.fonts && now < entry.expiresAt) {
      return Promise.resolve(entry.fonts);
    }

    if (!entry.pending && entry.failure && now < entry.retryAt) {
      return !refresh && entry.fonts ? Promise.resolve(entry.fonts) : Promise.reject(entry.failure);
    }

    entry.pending ??= Promise.resolve()
      .then(load)
      .then((fonts) => {
        entry.fonts = fonts;
        entry.expiresAt = Date.now() + ttlSeconds * 1000;
        entry.retryAt = 0;
        entry.failure = undefined;
        return fonts;
      })
      .catch((error: unknown) => {
        const failure =
          error instanceof Error ? error : new Error("Google Fonts catalog refresh failed");
        entry.failure = failure;
        entry.retryAt = Date.now() + 30_000;
        throw failure;
      })
      .finally(() => {
        entry.pending = undefined;
      });

    if (!refresh && entry.fonts) {
      void entry.pending.catch(() => undefined);
      return Promise.resolve(entry.fonts);
    }

    return entry.pending;
  }
}
