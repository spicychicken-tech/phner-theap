import { DEFAULT_GOOGLE_FONTS_URL } from "./google-fonts.config";

export interface AppEnvConfig {
  PORT: number;
  NODE_ENV: "development" | "test" | "production";
  MONGODB_URI: string;
  CORS_ORIGINS: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN_SECONDS: number;
  NEXT_PUBLIC_WEB_URL: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  SMTP_FROM: string;
  GOOGLE_FONTS_API_KEY?: string;
  GOOGLE_FONTS_API_URL: string;
  GOOGLE_FONTS_CACHE_TTL: number;
  PAYMENT_MODE: string;
  PAYMENT_DATABASE_URL: string;
  PAYMENT_QR_URL: string;
  ABA_STATIC_KHQR: string;
  BAKONG_TEST_INVITATION: string;
  BAKONG_TOKEN: string;
  BAKONG_ACCOUNT_ID: string;
  BAKONG_NAME: string;
  BAKONG_CITY: string;
  BAKONG_ACCOUNT_INFORMATION: string;
  BAKONG_ACQUIRING_BANK: string;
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

  const jwtSecret = readString(config.JWT_SECRET, "").trim();
  if (!jwtSecret || (nodeEnv === "production" && jwtSecret.length < 32)) {
    throw new Error("JWT_SECRET must be set (and at least 32 characters in production)");
  }

  const jwtExpiresInSeconds = Number(config.JWT_EXPIRES_IN_SECONDS ?? 60 * 60 * 24 * 7);
  if (!Number.isSafeInteger(jwtExpiresInSeconds) || jwtExpiresInSeconds < 60) {
    throw new Error("JWT_EXPIRES_IN_SECONDS must be an integer >= 60");
  }

  const webUrl = readString(config.NEXT_PUBLIC_WEB_URL, "http://localhost:3000").trim();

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

  const smtpHost = readString(config.SMTP_HOST, "smtp.gmail.com").trim();
  const smtpPort = Number(config.SMTP_PORT ?? 465);
  const smtpUser = readString(config.SMTP_USER, "").trim();
  const smtpPass = readString(config.SMTP_PASS, "").trim();
  const smtpFrom = readString(config.SMTP_FROM, "").trim();

  return {
    PORT: port,
    NODE_ENV: nodeEnv,
    MONGODB_URI: mongoUri,
    CORS_ORIGINS: corsOrigins,
    JWT_SECRET: jwtSecret,
    JWT_EXPIRES_IN_SECONDS: jwtExpiresInSeconds,
    NEXT_PUBLIC_WEB_URL: webUrl,
    SMTP_HOST: smtpHost,
    SMTP_PORT: Number.isNaN(smtpPort) ? 465 : smtpPort,
    SMTP_USER: smtpUser,
    SMTP_PASS: smtpPass,
    SMTP_FROM: smtpFrom,
    GOOGLE_FONTS_API_KEY: googleFontsApiKey || undefined,
    GOOGLE_FONTS_API_URL: googleFontsApiUrl,
    GOOGLE_FONTS_CACHE_TTL: googleFontsCacheTtl,
    PAYMENT_MODE: readString(config.PAYMENT_MODE, "manual").trim(),
    PAYMENT_DATABASE_URL: readString(config.PAYMENT_DATABASE_URL, "").trim(),
    PAYMENT_QR_URL: readString(config.PAYMENT_QR_URL, "").trim(),
    ABA_STATIC_KHQR: readString(config.ABA_STATIC_KHQR, "").trim(),
    BAKONG_TEST_INVITATION: readString(config.BAKONG_TEST_INVITATION, "false").trim(),
    BAKONG_TOKEN: readString(config.BAKONG_TOKEN, "").trim(),
    BAKONG_ACCOUNT_ID: readString(config.BAKONG_ACCOUNT_ID, "").trim(),
    BAKONG_NAME: readString(config.BAKONG_NAME, "").trim(),
    BAKONG_CITY: readString(config.BAKONG_CITY, "").trim(),
    BAKONG_ACCOUNT_INFORMATION: readString(config.BAKONG_ACCOUNT_INFORMATION, "").trim(),
    BAKONG_ACQUIRING_BANK: readString(config.BAKONG_ACQUIRING_BANK, "").trim(),
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}
