import { adminApiFetch } from "./api-client";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "host";
  language: "en" | "km";
  status: "active" | "suspended";
}

export function extractApiMessage(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  try {
    const parsed = JSON.parse(error.message) as {
      message?: string | string[];
    };
    if (Array.isArray(parsed.message)) {
      return parsed.message.join(", ");
    }
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
  } catch {
    if (error.message && !error.message.startsWith("API ")) {
      return error.message;
    }
  }
  return fallback;
}

export function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ user: AdminUser }> {
  return adminApiFetch<{ user: AdminUser }>("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function checkAdminSession(): Promise<AdminUser | null> {
  try {
    const data = await adminApiFetch<{ ok: boolean; user: AdminUser }>(
      "/auth/admin-check",
      { cache: "no-store" }
    );
    return data.ok ? data.user : null;
  } catch {
    return null;
  }
}

export function logoutAdmin(): Promise<{ message: string }> {
  return adminApiFetch<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}
