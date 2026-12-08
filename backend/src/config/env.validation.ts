export interface AppEnvConfig {
  PORT: number;
  NODE_ENV: "development" | "test" | "production";
  MONGODB_URI: string;
  CORS_ORIGINS: string;
  GOOGLE_FONTS_API_KEY?: string;
}

export function validateEnv(config: Record<string, unknown>): AppEnvConfig {
  const port = Number(config.PORT ?? 4000);
  if (Number.isNaN(port) || port <= 0) {
    throw new Error(`Invalid PORT value: ${String(config.PORT)}`);
  }

  const nodeEnv = String(config.NODE_ENV ?? "development");
  if (!["development", "test", "production"].includes(nodeEnv)) {
    throw new Error(`Invalid NODE_ENV value: ${nodeEnv}`);
  }

  const mongoUri = String(config.MONGODB_URI ?? "mongodb://127.0.0.1:27017/phner_theap").trim();
  if (!mongoUri) {
    throw new Error("MONGODB_URI must not be empty");
  }

  const corsOrigins = String(config.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001");

  const googleFontsApiKey = String(config.GOOGLE_FONTS_API_KEY ?? "").trim();

  return {
    PORT: port,
    NODE_ENV: nodeEnv as AppEnvConfig["NODE_ENV"],
    MONGODB_URI: mongoUri,
    CORS_ORIGINS: corsOrigins,
    GOOGLE_FONTS_API_KEY: googleFontsApiKey || undefined,
  };
}
