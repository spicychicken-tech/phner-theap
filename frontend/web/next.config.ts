import path from "path";
import type { NextConfig } from "next";
import { defaultLocale, localizePath } from "./src/i18n/config";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: localizePath(defaultLocale), permanent: false },
    ];
  },
  cacheComponents: true,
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
