import { DEFAULT_GOOGLE_FONTS_URL } from "./google-fonts.config";

export interface AppEnvConfig {
  PORT: number;
  NODE_ENV: "development" | "test" | "production";
  MONGODB_URI: string;
  CORS_ORIGINS: string;
  GOOGLE_FONTS_API_KEY?: string;
  GOOGLE_FONTS_API_URL: string;
  GOOGLE_FONTS_CACHE_TTL: number;
}

export function validateEnv(config: Record<string, unknown>): AppEnvConfig {
  const port = Number(config.PORT ?? 4000);
  if (Number.isNaN(port) || port <= 0) {
    throw new Error(`Invalid PORT value: ${String(config.PORT)}`);
  }

  const nodeEnv = config.NODE_ENV ?? "development";
  if (nodeEnv !== "development" && nodeEnv !== "test" && nodeEnv !== "production") {
    throw new Error("NODE_ENV must be development, test, or production");
  }

  const mongoUri = readString(config.MONGODB_URI, "mongodb://127.0.0.1:27017/phner_theap").trim();
  if (!mongoUri) {
    throw new Error("MONGODB_URI must not be empty");
  }

  const corsOrigins = readString(
    config.CORS_ORIGINS,
    "http://localhost:3000,http://localhost:3001"
  );

  const googleFontsApiKey = readString(config.GOOGLE_FONTS_API_KEY, "").trim();
  if (!googleFontsApiKey) {
    throw new Error("GOOGLE_FONTS_API_KEY must not be empty");
  }

  const googleFontsApiUrl =
    readString(config.GOOGLE_FONTS_API_URL, "").trim() || DEFAULT_GOOGLE_FONTS_URL;
  const parsedUrl = URL.canParse(googleFontsApiUrl) ? new URL(googleFontsApiUrl) : undefined;
  if (
    parsedUrl?.protocol !== "https:" ||
    parsedUrl.hostname !== "www.googleapis.com" ||
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.port ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error("GOOGLE_FONTS_API_URL must be an HTTPS endpoint on www.googleapis.com");
  }
  const googleFontsCacheTtl = Number(config.GOOGLE_FONTS_CACHE_TTL ?? 86400);
  if (!Number.isSafeInteger(googleFontsCacheTtl) || googleFontsCacheTtl < 1) {
    throw new Error("GOOGLE_FONTS_CACHE_TTL must be a positive integer in seconds");
  }

  return {
    PORT: port,
    NODE_ENV: nodeEnv,
    MONGODB_URI: mongoUri,
    CORS_ORIGINS: corsOrigins,
    GOOGLE_FONTS_API_KEY: googleFontsApiKey || undefined,
    GOOGLE_FONTS_API_URL: googleFontsApiUrl,
    GOOGLE_FONTS_CACHE_TTL: googleFontsCacheTtl,
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}
