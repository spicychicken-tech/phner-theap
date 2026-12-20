import path from "path";
import type { NextConfig } from "next";
import { defaultLocale, locales, localizePath } from "./src/i18n/config";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/templates", destination: localizePath(defaultLocale, "/templates"), permanent: false },
      { source: "/", destination: localizePath(defaultLocale), permanent: false },
    ];
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: `/:locale(${locales.join("|")})/:missing+`,
          destination: "/:locale/page-not-found",
        },
      ],
    };
  },
  cacheComponents: true,
  experimental: { globalNotFound: true },
  partialPrefetching: true,
  turbopack: {
    root: path.resolve(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
