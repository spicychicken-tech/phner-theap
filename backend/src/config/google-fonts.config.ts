import { registerAs } from "@nestjs/config";

export default registerAs("googleFonts", () => ({
  apiKey: process.env.GOOGLE_FONTS_API_KEY,
  apiUrl: "https://www.googleapis.com/webfonts/v1/webfonts",
  cacheTtl: Number(process.env.GOOGLE_FONTS_CACHE_TTL ?? 86400),
}));
