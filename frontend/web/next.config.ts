import { networkInterfaces } from "node:os";
import path from "path";
import type { NextConfig } from "next";
import { defaultLocale, locales, localizePath } from "./src/i18n/config";
import { API_BASE_URL, isLanAddress, localRsvpApi } from "./src/lib/dev-network";

const nextConfig: NextConfig = {
  // Next dev checks the browser's hostname when a phone opens a LAN QR link.
  allowedDevOrigins: process.env.NODE_ENV === "development"
    ? Object.values(networkInterfaces()).flatMap((addresses) =>
        (addresses ?? [])
          .filter(({ family, internal, address }) => family === "IPv4" && !internal && isLanAddress(address))
          .map(({ address }) => address)
      )
    : [],
  async redirects() {
    return [
      {
        source: `/:locale(${locales.join("|")})/invitations/create/:templateId`,
        destination: "/:locale/invitations?new=1&template=:templateId",
        permanent: false,
      },
      {
        source: `/:locale(${locales.join("|")})/invitations/create`,
        destination: "/:locale/invitations?new=1",
        permanent: false,
      },
      { source: "/templates", destination: localizePath(defaultLocale, "/templates"), permanent: false },
      { source: "/", destination: localizePath(defaultLocale), permanent: false },
    ];
  },
  async rewrites() {
    const devRsvpApi = localRsvpApi(API_BASE_URL, process.env.NODE_ENV);
    return {
      beforeFiles: [{
        source: "/api/v1/guest/invitations/:slug([a-f0-9-]{36})/files/:file([a-f0-9-]{36})",
        destination: `${API_BASE_URL}/guest/invitations/:slug/files/:file`,
      }, ...(devRsvpApi ? [{
        source: "/api/v1/guest/invitations/:slug([a-f0-9-]{36})/rsvp",
        destination: `${devRsvpApi}/guest/invitations/:slug/rsvp`,
      }] : [])],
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
