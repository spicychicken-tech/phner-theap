import { registerAs } from "@nestjs/config";

export const DEFAULT_GOOGLE_FONTS_URL = "https://www.googleapis.com/webfonts/v1/webfonts";

export default registerAs("googleFonts", () => ({
  apiKey: process.env.GOOGLE_FONTS_API_KEY,
  apiUrl: process.env.GOOGLE_FONTS_API_URL?.trim() || DEFAULT_GOOGLE_FONTS_URL,
  cacheTtl: Number(process.env.GOOGLE_FONTS_CACHE_TTL ?? 86400),
}));
