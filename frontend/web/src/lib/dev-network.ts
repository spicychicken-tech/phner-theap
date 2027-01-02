export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export function isLanAddress(host: string) {
  const parts = host.split(".");
  if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part) || Number(part) > 255)) return false;
  const [a, b] = parts.map(Number);
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

// On a phone, localhost belongs to the phone. Keep the loopback API on the dev server.
export function localRsvpApi(api: string, mode: string) {
  return mode === "development" && /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\//.test(api)
    ? api
    : null;
}

export function requestUrl(path: string, host: string, api = API_BASE_URL, mode: string = process.env.NODE_ENV) {
  const route = path.startsWith("/") ? path : `/${path}`;
  if (localRsvpApi(api, mode) && isLanAddress(host) && /^\/guest\/invitations\/[a-f0-9-]{36}\/rsvp(?:\?|$)/.test(route)) {
    return `/api/v1${route}`;
  }
  return api + route;
}
