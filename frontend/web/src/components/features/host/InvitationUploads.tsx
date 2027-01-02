"use client";

import { useEffect, useState } from "react";
import { Check, Upload } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { ApiError, API_BASE_URL, apiFetch } from "@/lib/api-client";
import {
  acceptedTypes,
  maxFiles,
  planFileBatch,
  type InvitationFile,
} from "@/lib/invitation-files";
import { InvitationFiles } from "../invitation/InvitationFiles";

type UploadNotice = { tone: "ok" | "err" | "info"; text: string } | null;

export function InvitationUploads({
  id,
  locale,
  published,
  initialFiles,
  onFilesChange,
}: {
  id: string;
  locale: Locale;
  published: boolean;
  initialFiles?: InvitationFile[] | null;
  onFilesChange?: (files: InvitationFile[]) => void;
}) {
  const path = "/host/invitations/" + encodeURIComponent(id) + "/files";
  const [files, setFiles] = useState<InvitationFile[] | undefined>(initialFiles ?? undefined);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<UploadNotice>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const t = (en: string, km: string) => (locale === "km" ? km : en);

  function syncFiles(next: InvitationFile[]) {
    setFiles(next);
    onFilesChange?.(next);
  }

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<InvitationFile[]>(path, { cache: "no-store", signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setFiles(data);
          onFilesChange?.(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [onFilesChange, path, attempt]);

  const formats = t(
    "Select up to 8 files at once — JPEG, PNG, WebP, PDF or UTF-8 text (max 5 MiB each).",
    "អាចជ្រើសម្ដងរហូតដល់ 8 ឯកសារ — JPEG, PNG, WebP, PDF ឬអត្ថបទ UTF-8 (អតិបរមា 5 MiB ក្នុងមួយឯកសារ)។"
  );

  async function uploadBatch(selected: File[]) {
    if (!files || busy || !selected.length) return;
    const plan = planFileBatch(selected, files.length);
    if (plan.status === "empty") return;

    if (plan.status === "over_limit") {
      setNotice({
        tone: "err",
        text:
          plan.remaining === 0
            ? t(
                "All 8 file slots are full. Remove a file first.",
                "បានពេញ 8 ឯកសារហើយ។ សូមលុបឯកសារណាមួយជាមុនសិន។"
              )
            : plan.remaining === maxFiles
              ? t(
                  `You can upload at most ${maxFiles} files per invitation.`,
                  `អ្នកអាចផ្ទុកឡើងបានយ៉ាងច្រើន ${maxFiles} ឯកសារប៉ុណ្ណោះ។`
                )
              : t(
                  `Only ${plan.remaining} file slot${plan.remaining === 1 ? "" : "s"} remaining (${maxFiles} maximum).`,
                  `នៅសល់តែ ${plan.remaining} ឯកសារទៀតប៉ុណ្ណោះ (អតិបរមា ${maxFiles})។`
                ),
      });
      return;
    }

    if (plan.status === "no_valid") {
      setNotice({
        tone: "err",
        text:
          t(
            "Choose a supported, non-empty file. ",
            "សូមជ្រើសឯកសារត្រឹមត្រូវដែលមិនទទេ។ "
          ) + formats,
      });
      return;
    }

    const { valid, invalidCount } = plan;
    if (
      published &&
      !window.confirm(
        valid.length === 1
          ? t(
              "Add this file to the live invitation for all guests?",
              "បន្ថែមឯកសារនេះទៅធៀបដែលបានផ្សាយសម្រាប់ភ្ញៀវទាំងអស់មែនទេ?"
            )
          : t(
              `Add ${valid.length} files to the live invitation for all guests?`,
              `បន្ថែម ${valid.length} ឯកសារទៅធៀបដែលបានផ្សាយសម្រាប់ភ្ញៀវទាំងអស់មែនទេ?`
            )
      )
    ) {
      return;
    }

    setBusy(true);
    let current = [...files];
    let added = 0;
    let failedCount = invalidCount;
    let sawInvalidApiError = invalidCount > 0;

    try {
      for (let i = 0; i < valid.length; i++) {
        setNotice({
          tone: "info",
          text:
            valid.length === 1
              ? t("Uploading…", "កំពុងផ្ទុកឡើង…")
              : t(
                  `Uploading ${i + 1} / ${valid.length}…`,
                  `កំពុងផ្ទុកឡើង ${i + 1} / ${valid.length}…`
                ),
        });
        const body = new FormData();
        body.append("file", valid[i]);
        try {
          const saved = await apiFetch<InvitationFile>(path, { method: "POST", body });
          current = [...current, saved];
          added++;
          syncFiles(current);
        } catch (error) {
          failedCount += 1;
          if (error instanceof ApiError && [400, 413].includes(error.status)) {
            sawInvalidApiError = true;
          }
          if (error instanceof ApiError && error.status === 409) {
            failedCount += valid.length - i - 1;
            break;
          }
        }
      }

      if (added > 0 && failedCount === 0) {
        setNotice({
          tone: "ok",
          text:
            added === 1
              ? t("File added.", "បានបន្ថែមឯកសារ។")
              : t(`${added} files added.`, `បានបន្ថែម ${added} ឯកសារ។`),
        });
      } else if (added > 0) {
        setNotice({
          tone: "err",
          text: t(
            `${added} file${added === 1 ? "" : "s"} added, ${failedCount} skipped. Check file format and 5 MiB limit.`,
            `បានបន្ថែម ${added} ឯកសារ និងរំលង ${failedCount} ឯកសារ។ សូមពិនិត្យប្រភេទ និងទំហំ 5 MiB។`
          ),
        });
      } else {
        setNotice({
          tone: "err",
          text: sawInvalidApiError
            ? t("Check the file format and size.", "សូមពិនិត្យប្រភេទ និងទំហំឯកសារ។")
            : t(
                "Upload failed. Reopen Files and try again.",
                "ផ្ទុកឡើងមិនបានសម្រេច។ សូមបើកផ្ទាំងឯកសារម្ដងទៀត។"
              ),
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(fileId: string) {
    if (
      busy ||
      !files ||
      !window.confirm(
        t("Remove this file from the invitation?", "លុបឯកសារនេះចេញពីធៀបមែនទេ?")
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await apiFetch<void>(path + "/" + encodeURIComponent(fileId), { method: "DELETE" });
      syncFiles(files.filter((file) => file.id !== fileId));
      setNotice({ tone: "ok", text: t("File removed.", "បានលុបឯកសារ។") });
    } catch {
      setNotice({
        tone: "err",
        text: t(
          "Could not remove the file. Try again.",
          "មិនអាចលុបឯកសារបានទេ។ សូមព្យាយាមម្ដងទៀត។"
        ),
      });
    } finally {
      setBusy(false);
    }
  }

  const atLimit = (files?.length ?? 0) >= maxFiles;

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-[#e9e1d5] bg-white p-5 text-[#48232d]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">
          {t("Add photos and files", "បន្ថែមរូបថត និងឯកសារ")}
        </h2>
        {files && files.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#23714e]/10 px-3 py-1 text-xs font-semibold text-[#23714e]">
            <span className="grid size-4 place-items-center rounded-full bg-[#23714e] text-white">
              <Check size={11} strokeWidth={3} aria-hidden />
            </span>
            {files.length} / {maxFiles} {t("uploaded", "បានផ្ទុកឡើង")}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm">
        {published
          ? t(
              "Guests with the link can see changes immediately.",
              "ភ្ញៀវដែលមានតំណអាចឃើញការផ្លាស់ប្ដូរភ្លាមៗ។"
            )
          : t(
              "Files stay private until you publish.",
              "ឯកសារនឹងរក្សាជាឯកជនរហូតដល់អ្នកផ្សាយធៀប។"
            )}
      </p>
      {failed && !files ? (
        <button
          className="mt-3 min-h-11 underline"
          onClick={() => {
            setFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          {t("Could not load files. Retry", "មិនអាចផ្ទុកឯកសារបានទេ។ ព្យាយាមម្ដងទៀត")}
        </button>
      ) : !files ? (
        <p role="status">{t("Loading…", "កំពុងផ្ទុក…")}</p>
      ) : (
        <>
          <div
            className={`mt-4 rounded-xl border border-dashed p-4 text-center ${
              atLimit
                ? "border-[#23714e]/45 bg-[#f3faf6]"
                : "border-[#c4a79e] bg-[#fcf8f3]"
            }`}
          >
            {atLimit ? (
              <div className="flex flex-col items-center">
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#23714e] px-5 text-sm font-semibold text-white">
                  <Check size={17} strokeWidth={2.75} aria-hidden />
                  {t("All 8 files uploaded", "បានផ្ទុកឡើងគ្រប់ 8 ឯកសារ")}
                </span>
                <p className="mt-3 text-sm font-medium text-[#1b593d]">
                  {t(
                    "Maximum 8 / 8 files reached. Remove a file below if you want to replace one.",
                    "គ្រប់ចំនួនអតិបរមា 8 / 8 ឯកសារហើយ។ សូមលុបឯកសារខាងក្រោម ប្រសិនបើអ្នកចង់ប្ដូរឯកសារថ្មី។"
                  )}
                </p>
              </div>
            ) : (
              <>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#721f24] px-5 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-rose-400 has-disabled:cursor-default has-disabled:opacity-50">
                  <Upload size={16} aria-hidden />
                  {t("Choose files", "ជ្រើសឯកសារ")}
                  <input
                    type="file"
                    multiple
                    className="sr-only"
                    accept={acceptedTypes.join(",")}
                    disabled={busy}
                    onChange={(event) => {
                      const picked = event.target.files ? Array.from(event.target.files) : [];
                      event.target.value = "";
                      if (picked.length) void uploadBatch(picked);
                    }}
                  />
                </label>
                <p className="mt-3 text-sm">{formats}</p>
                <p className="mt-1 text-xs font-medium text-[#6e565c]">
                  {files.length} / {maxFiles} {t("files", "ឯកសារ")}
                </p>
              </>
            )}
          </div>
          {notice && (
            <p
              role="status"
              className={`mt-2.5 flex items-center gap-1.5 text-sm font-medium ${
                notice.tone === "ok"
                  ? "text-[#23714e]"
                  : notice.tone === "err"
                    ? "text-[#902633]"
                    : "text-[#48232d]"
              }`}
            >
              {notice.tone === "ok" && (
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#23714e] text-white">
                  <Check size={11} strokeWidth={3} aria-hidden />
                </span>
              )}
              <span>{notice.text}</span>
            </p>
          )}
          <InvitationFiles
            files={files}
            base={API_BASE_URL + path}
            locale={locale}
            busy={busy}
            remove={remove}
          />
        </>
      )}
    </section>
  );
}
