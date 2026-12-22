"use client";

import { AlertCircle, Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import type { Locale } from "@/i18n/config";
import {
  buildSampleGuestCsv,
  parseGuestCsv,
  type InvalidGuestImportRow,
} from "@/lib/guest-import";
import {
  importGuests,
  type GuestGroupItem,
  type ImportGuestsResponse,
} from "@/lib/guests";

interface GuestImportModalProps {
  open: boolean;
  invitationId: string;
  locale: Locale;
  groups: GuestGroupItem[];
  onClose: () => void;
  onImported: (result: ImportGuestsResponse) => void;
}

export function GuestImportModal({
  open,
  invitationId,
  locale,
  groups,
  onClose,
  onImported,
}: GuestImportModalProps) {
  if (!open) return null;

  return (
    <GuestImportModalContent
      key={invitationId}
      invitationId={invitationId}
      locale={locale}
      groups={groups}
      onClose={onClose}
      onImported={onImported}
    />
  );
}

function describeInvalidReason(
  reason: InvalidGuestImportRow["reason"],
  isKhmer: boolean
): string {
  switch (reason) {
    case "missingName":
      return isKhmer ? "ខ្វះឈ្មោះភ្ញៀវ" : "Missing guest name";
    case "nameTooLong":
      return isKhmer ? "ឈ្មោះវែងពេក (អតិបរមា ១០០)" : "Name exceeds 100 chars";
    case "invalidEmail":
      return isKhmer ? "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ" : "Invalid email format";
    case "invalidPhone":
      return isKhmer ? "ទម្រង់លេខទូរស័ព្ទមិនត្រឹមត្រូវ" : "Invalid phone format";
    case "invalidPlusOnes":
      return isKhmer ? "ភ្ញៀវបន្ថែមត្រូវនៅចន្លោះ ០–១០" : "Plus-ones must be 0–10";
  }
}

function GuestImportModalContent({
  invitationId,
  locale,
  groups,
  onClose,
  onImported,
}: Omit<GuestImportModalProps, "open">) {
  const isKhmer = locale === "km";
  const [csvText, setCsvText] = useState("");
  const [defaultGroupId, setDefaultGroupId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  const parsed = useMemo(() => parseGuestCsv(csvText), [csvText]);
  const exceedsBatchLimit = parsed.rows.length > 500;

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    const text = await file.text();
    setCsvText(text);
  }

  function handleDownloadSample() {
    const blob = new Blob([`\uFEFF${buildSampleGuestCsv()}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sample-guests.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    if (busy || parsed.rows.length === 0 || exceedsBatchLimit) return;
    setBusy(true);
    setError("");
    try {
      const response = await importGuests(invitationId, {
        guests: parsed.rows.map(({ fullName, email, phone, groupName, plusOnes }) => ({
          fullName,
          ...(email ? { email } : {}),
          ...(phone ? { phone } : {}),
          ...(groupName ? { groupName } : {}),
          plusOnes,
        })),
        ...(defaultGroupId ? { defaultGroupId } : {}),
      });
      onImported(response);
    } catch {
      setError(
        isKhmer
          ? "មិនអាចនាំចូលបញ្ជីភ្ញៀវបានទេ។ សូមពិនិត្យទម្រង់ CSV ហើយសាកម្ដងទៀត។"
          : "Could not import guests. Please verify your CSV data and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="presentation"
      onClick={() => {
        if (!busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231016]/50 p-4 backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-guests-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#efe2e5] bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#f2e6e9] bg-[#fffaf9] px-6 py-4">
          <div className="flex items-center gap-2 text-[#48232d]">
            <FileSpreadsheet size={18} aria-hidden="true" className="text-[#b65069]" />
            <h2 id="import-guests-title" className="text-lg font-bold">
              {isKhmer ? "នាំចូលបញ្ជីភ្ញៀវ (CSV)" : "Import Guests (CSV)"}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label={isKhmer ? "បិទ" : "Close"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e6d5d9] bg-white text-[#48232d] transition hover:bg-[#fdf1f3] disabled:opacity-60"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-[#48232d]">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#efe2e5] bg-[#fffaf9] p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">
                {isKhmer ? "ជួរឈរដែលគាំទ្រ" : "Supported columns"}
              </p>
              <p className="text-xs text-[#6b5359]">
                <code>full_name, email, phone, group, plus_ones</code>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#48232d] transition hover:border-[#48232d]"
              >
                <Download size={13} aria-hidden="true" />
                <span>{isKhmer ? "ទាញយកគំរូ CSV" : "Download sample CSV"}</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#48232d] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5e2f3c]">
                <Upload size={13} aria-hidden="true" />
                <span>{isKhmer ? "ជ្រើសរើសឯកសារ .csv" : "Choose .csv file"}</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileSelect}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="guest-csv-paste" className="text-sm font-semibold">
              {isKhmer ? "ឬបិទភ្ជាប់ទិន្នន័យ CSV នៅទីនេះ" : "Or paste CSV rows here"}
            </label>
            <textarea
              id="guest-csv-paste"
              rows={5}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                setError("");
              }}
              placeholder={buildSampleGuestCsv()}
              className="mt-1.5 block w-full rounded-2xl border border-[#e6d5d9] bg-[#fdfafb] p-3 font-mono text-xs text-[#48232d] outline-none focus:border-[#b65069] focus:bg-white focus:ring-2 focus:ring-[#f5d4da]"
            />
          </div>

          <div>
            <label htmlFor="import-default-group" className="text-sm font-semibold">
              {isKhmer
                ? "ក្រុមលំនាំដើម (សម្រាប់ជួរដែលគ្មានក្រុម)"
                : "Default group (when row has no group)"}
            </label>
            <select
              id="import-default-group"
              value={defaultGroupId}
              onChange={(e) => setDefaultGroupId(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-[#e6d5d9] bg-white px-3.5 py-2 text-sm text-[#48232d] outline-none focus:border-[#b65069]"
            >
              <option value="">{isKhmer ? "គ្មានក្រុម (ទូទៅ)" : "Ungrouped"}</option>
              {groups.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Preview Summary */}
          {csvText.trim().length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 border border-emerald-200">
                  {isKhmer
                    ? `ត្រឹមត្រូវ៖ ${parsed.rows.length}`
                    : `Valid rows: ${parsed.rows.length}`}
                </span>
                {parsed.invalidRows.length > 0 && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800 border border-amber-200">
                    {isKhmer
                      ? `ជួរមិនត្រឹមត្រូវ (នឹងរំលង)៖ ${parsed.invalidRows.length}`
                      : `Skipped invalid rows: ${parsed.invalidRows.length}`}
                  </span>
                )}
              </div>

              {parsed.invalidRows.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-semibold">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>
                      {isKhmer ? "ជួរដែលមានបញ្ហា៖" : "Invalid rows (will not be imported):"}
                    </span>
                  </p>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {parsed.invalidRows.slice(0, 5).map((item) => (
                      <li key={item.lineNumber}>
                        {isKhmer ? `ជួរទី ${item.lineNumber}` : `Line ${item.lineNumber}`}{" "}
                        {item.rawName ? `(${item.rawName})` : ""}:{" "}
                        {describeInvalidReason(item.reason, isKhmer)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exceedsBatchLimit && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  {isKhmer
                    ? "អាចនាំចូលបានច្រើនបំផុត ៥០០ នាក់ក្នុងម្តង។"
                    : "You can import up to 500 guests at a time."}
                </p>
              )}

              {parsed.rows.length > 0 && (
                <div className="max-h-48 overflow-auto rounded-2xl border border-[#efe2e5]">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-[#fdf5f7] text-[#48232d]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">
                          {isKhmer ? "ឈ្មោះ" : "Name"}
                        </th>
                        <th className="px-3 py-2 font-semibold">
                          {isKhmer ? "ទំនាក់ទំនង" : "Contact"}
                        </th>
                        <th className="px-3 py-2 font-semibold">
                          {isKhmer ? "ក្រុម" : "Group"}
                        </th>
                        <th className="px-3 py-2 font-semibold text-right">
                          {isKhmer ? "បន្ថែម" : "Plus-ones"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f2e6e9]">
                      {parsed.rows.slice(0, 20).map((row) => (
                        <tr key={row.lineNumber}>
                          <td className="px-3 py-2 font-medium">{row.fullName}</td>
                          <td className="px-3 py-2 text-[#6b5359]">
                            {[row.phone, row.email].filter(Boolean).join(" · ") || "—"}
                          </td>
                          <td className="px-3 py-2">{row.groupName ?? "—"}</td>
                          <td className="px-3 py-2 text-right font-semibold">
                            +{row.plusOnes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#f2e6e9] pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="mr-auto min-h-10 cursor-pointer px-2 text-sm font-semibold text-[#775e65] hover:underline disabled:opacity-60"
            >
              {isKhmer ? "បោះបង់" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={busy || parsed.rows.length === 0 || exceedsBatchLimit}
              onClick={() => void handleImport()}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#48232d] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#5e2f3c] disabled:opacity-50"
            >
              <Upload size={15} aria-hidden="true" />
              <span>
                {busy
                  ? isKhmer
                    ? "កំពុងនាំចូល..."
                    : "Importing..."
                  : isKhmer
                    ? `នាំចូល (${parsed.rows.length})`
                    : `Import ${parsed.rows.length} ${parsed.rows.length === 1 ? "guest" : "guests"}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
