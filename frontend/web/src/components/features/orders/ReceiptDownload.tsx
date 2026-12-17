"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Bilingual } from "@/components/layout/Bilingual";
import type { Locale } from "@/i18n/config";
import { renderReceipt, type ReceiptImage } from "@/lib/receipt-image";

export function ReceiptDownload({ data, locale }: { data: ReceiptImage; locale: Locale }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const busy = state === "busy";

  async function download() {
    if (busy) return;
    setState("busy");
    try {
      const blob = await renderReceipt(data);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = data.filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-3 rounded-xl bg-[var(--nav-plum)] px-4 py-2 text-left text-sm font-semibold text-white shadow-sm transition hover:bg-[#702b39] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-75"
        disabled={busy}
        aria-busy={busy}
        onClick={download}
      >
        {busy ? (
          <LoaderCircle size={19} className="motion-safe:animate-spin" aria-hidden />
        ) : (
          <Download size={19} aria-hidden />
        )}
        {busy ? (
          <Bilingual en="Preparing image…" km="កំពុងរៀបចំរូបភាព…" />
        ) : (
          <Bilingual en="Download receipt" km="ទាញយកបង្កាន់ដៃ" />
        )}
        <span className="rounded-md bg-[var(--nav-blush)] px-2 py-1 text-xs font-bold tracking-wide text-[var(--nav-plum)]">
          PNG
        </span>
      </button>
      {state === "error" && (
        <p role="alert" className="mt-2 text-sm">
          {locale === "km"
            ? "មិនអាចទាញយកបានទេ។ សូមព្យាយាមម្ដងទៀត។"
            : "Could not save the image. Please try again."}
        </p>
      )}
    </div>
  );
}
