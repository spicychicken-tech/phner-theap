import type { ApiHealthResponse } from "@/types";
import { requestUrl } from "./dev-network";

export { API_BASE_URL } from "./dev-network";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const url = requestUrl(path, typeof window === "undefined" ? "" : window.location.hostname);
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(response.status, text || response.statusText);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function getBackendHealth(): Promise<ApiHealthResponse> {
  return apiFetch<ApiHealthResponse>("/health", { cache: "no-store" });
}
