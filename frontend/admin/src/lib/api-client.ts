import type {
  AdminOverviewData,
  ApiHealthResponse,
  CategoriesListResponse,
  CategoryItem,
  CategoryStatusFilter,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "@/types";
import { parseAdminOverviewData } from "@/lib/admin-overview";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function parseErrorMessage(rawText: string, fallback: string): string {
  if (!rawText) return fallback;
  try {
    const parsed = JSON.parse(rawText) as { message?: string | string[] };
    if (Array.isArray(parsed.message)) {
      return parsed.message.join(", ");
    }
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
  } catch {
    return rawText;
  }
  return rawText;
}

export async function adminApiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(
      response.status,
      parseErrorMessage(text, response.statusText)
    );
  }

  return (await response.json()) as T;
}

export function getBackendHealth(): Promise<ApiHealthResponse> {
  return adminApiFetch<ApiHealthResponse>("/health", { cache: "no-store" });
}

export async function getAdminOverview(): Promise<AdminOverviewData> {
  const response = await adminApiFetch<unknown>("/admin/dashboard", {
    cache: "no-store",
  });
  return parseAdminOverviewData(response);
}

export interface FetchAdminCategoriesParams {
  search?: string;
  status?: CategoryStatusFilter;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

export function getAdminCategories(
  params: FetchAdminCategoriesParams = {}
): Promise<CategoriesListResponse> {
  const query = new URLSearchParams();

  if (params.search && params.search.trim()) {
    query.set("search", params.search.trim());
  }
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }
  if (params.page) {
    query.set("page", String(params.page));
  }
  if (params.limit) {
    query.set("limit", String(params.limit));
  }

  const queryString = query.toString();
  const path = queryString
    ? `/admin/categories?${queryString}`
    : "/admin/categories";

  return adminApiFetch<CategoriesListResponse>(path, {
    cache: "no-store",
    signal: params.signal,
  });
}

export function getAdminCategoryById(idOrSlug: string): Promise<CategoryItem> {
  return adminApiFetch<CategoryItem>(
    `/admin/categories/${encodeURIComponent(idOrSlug)}`,
    { cache: "no-store" }
  );
}

export function createAdminCategory(
  payload: CreateCategoryPayload
): Promise<CategoryItem> {
  return adminApiFetch<CategoryItem>("/admin/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminCategory(
  idOrSlug: string,
  payload: UpdateCategoryPayload
): Promise<CategoryItem> {
  return adminApiFetch<CategoryItem>(
    `/admin/categories/${encodeURIComponent(idOrSlug)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function toggleAdminCategoryStatus(
  idOrSlug: string,
  isActive: boolean
): Promise<CategoryItem> {
  return adminApiFetch<CategoryItem>(
    `/admin/categories/${encodeURIComponent(idOrSlug)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }
  );
}

export function reorderAdminCategories(
  orderedIds: string[]
): Promise<{ updatedCount: number }> {
  return adminApiFetch<{ updatedCount: number }>("/admin/categories/reorder", {
    method: "PATCH",
    body: JSON.stringify({ orderedIds }),
  });
}

export function deleteAdminCategory(
  idOrSlug: string
): Promise<{ deleted: true; slug: string }> {
  return adminApiFetch<{ deleted: true; slug: string }>(
    `/admin/categories/${encodeURIComponent(idOrSlug)}`,
    {
      method: "DELETE",
    }
  );
}
