import { apiFetch } from "./api-client";

export type UserRole = "host" | "admin";
export type UserLanguage = "en" | "km";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  language: UserLanguage;
  status: "active" | "suspended";
}

export interface AuthResponse {
  user: AuthUser;
}

export interface ForgotPasswordResponse {
  message: string;
  devResetCode?: string;
  devResetToken?: string;
  devResetUrl?: string;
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
    if (error.message.trim()) {
      return error.message;
    }
  }
  return fallback;
}

export function registerHost(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  language?: UserLanguage;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutUser(): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/logout", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await apiFetch<AuthResponse>("/auth/me", {
      cache: "no-store",
    });
    return data.user;
  } catch {
    return null;
  }
}

export function requestPasswordReset(
  email: string
): Promise<ForgotPasswordResponse> {
  return apiFetch<ForgotPasswordResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyResetCode(payload: {
  email: string;
  code: string;
}): Promise<{ valid: true }> {
  return apiFetch<{ valid: true }>("/auth/verify-reset-code", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resetPasswordWithCode(payload: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ message: string; user: AuthUser }> {
  return apiFetch<{ message: string; user: AuthUser }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resetPasswordWithToken(payload: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
