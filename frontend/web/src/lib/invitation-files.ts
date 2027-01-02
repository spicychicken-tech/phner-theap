export type InvitationFile = {
  id: string;
  mimeType: "image/webp" | "application/pdf" | "text/plain";
  sizeBytes: number;
};

export const maxFiles = 8;
export const maxBytes = 5 * 1024 * 1024;
export const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"];

export function uploadProblem(file: Pick<File, "type" | "size">) {
  if (!file.size || file.size > maxBytes) return "size";
  if (!acceptedTypes.includes(file.type)) return "type";
}

export type FileBatchPlan<T extends Pick<File, "type" | "size">> =
  | { status: "empty" }
  | { status: "over_limit"; remaining: number }
  | { status: "no_valid"; invalidCount: number }
  | { status: "ready"; valid: T[]; invalidCount: number };

export function planFileBatch<T extends Pick<File, "type" | "size">>(
  selected: readonly T[],
  existingCount: number
): FileBatchPlan<T> {
  if (!selected.length) return { status: "empty" };
  const remaining = Math.max(0, maxFiles - existingCount);
  if (selected.length > remaining) {
    return { status: "over_limit", remaining };
  }
  const valid: T[] = [];
  let invalidCount = 0;
  for (const file of selected) {
    if (uploadProblem(file)) invalidCount++;
    else valid.push(file);
  }
  if (!valid.length) return { status: "no_valid", invalidCount };
  return { status: "ready", valid, invalidCount };
}
