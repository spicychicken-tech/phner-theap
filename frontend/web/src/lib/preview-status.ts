import type { PreviewAuditResponse } from "./preview-devices";

export function previewStatus(result: PreviewAuditResponse | null, error: string | null) {
  if (error !== null || result?.engine === "unavailable") return "unavailable";
  if (!result) return "pending";
  return result.issues.length ? "issues" : "clean";
}
