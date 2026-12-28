"use client";

import { makeTemplate, type EditorDesign } from "../../../../shared/src/card-design";
import { TEMPLATE_PALETTES } from "../../../../shared/src/palettes";
import { TemplateDesigner } from "./TemplateDesigner";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Save, X } from "lucide-react";
import { useAdminLocale } from "@/components/layout";
import { adminApiFetch } from "@/lib/api-client";
import type { BilingualText, CategoryItem } from "@/types";

export interface CatalogTemplate {
  id: string;
  designRevision?: number;
  name: BilingualText;
  categoryId: string;
  style: string;
  previewImage: string;
  priceCents: number;
  status: "active" | "draft";
  revision: number;
  design?: EditorDesign;
}

export function previewUrl(value: string) {
  if (/^\/images\/[\w./-]+$/.test(value))
    return (process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000") + value;
  return /^https:\/\/[^\s\\]+$/.test(value) ? value : "";
}

export const field =
  "rounded-xl border border-[#DCE6DF] bg-white px-3 py-2.5 text-sm text-[#152822]";
export const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3B31] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F5A4B] disabled:opacity-50";

export function TemplateForm({
  template,
  categories,
  close,
  saved,
}: {
  template: CatalogTemplate | null;
  categories: CategoryItem[];
  close: () => void;
  saved: (item: CatalogTemplate) => void;
}) {
  const { locale } = useAdminLocale();
  const t = (en: string, km: string) => (locale === "km" ? km : en);
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState(template?.previewImage ?? "");
  const [category, setCategory] = useState(template?.categoryId ?? "");
  const canPublish = categories.some(c => c._id === category && c.isActive);
  const [status, setStatus] = useState(template?.status ?? "draft");
  const [design, setDesign] = useState<EditorDesign>(() =>
    template?.design ?? makeTemplate(TEMPLATE_PALETTES[0])
  );
  // A new canvas would replace the built-in guest view even on a metadata-only edit.
  const hasCanvas = !template?.designRevision || !!template.design;
  const [premium, setPremium] = useState(!!template?.priceCents);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = previewUrl(url);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "").trim();
    setBusy(true);
    setError("");
    try {
      const item = await adminApiFetch<CatalogTemplate>(
        template ? "/admin/templates/" + template.id : "/admin/templates",
        {
          method: template ? "PUT" : "POST",
          body: JSON.stringify({
            ...(hasCanvas && { design }),
            name: { en: value("en"), km: value("km") },
            categoryId: value("category"),
            style: value("style"),
            previewImage: value("previewImage"),
            priceCents: premium ? Math.round(Number(value("price")) * 100) : 0,
            status: value("status"),
            ...(template && { revision: template.revision }),
          }),
        }
      );
      saved(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Save failed", "រក្សាទុកមិនបាន"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="template-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,640px)] rounded-2xl bg-white p-6 text-[#152822] shadow-xl backdrop:bg-black/45"
    >
      <header className="mb-5 flex items-center justify-between">
        <h2 id="template-title" className="text-xl font-bold">
          {template ? t("Edit template", "កែប្រែគំរូ") : t("New template", "បង្កើតគំរូ")}
        </h2>
        <button aria-label={t("Close", "បិទ")} disabled={busy} onClick={close}>
          <X size={20} />
        </button>
      </header>
      <form
        onSubmit={submit}
        className="grid gap-4 text-sm font-medium sm:grid-cols-2 [&_label]:grid [&_label]:gap-1.5"
      >
        <label>
          {t("English name", "ឈ្មោះអង់គ្លេស")}
          <input
            name="en"
            className={field}
            lang="en"
            required
            maxLength={100}
            defaultValue={template?.name.en}
          />
        </label>
        <label>
          {t("Khmer name", "ឈ្មោះខ្មែរ")}
          <input
            name="km"
            className={field}
            lang="km"
            required
            maxLength={100}
            defaultValue={template?.name.km}
          />
        </label>
        <label>
          {t("Category", "ប្រភេទពិធី")}
          <select
            required
            className={field}
            name="category"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option disabled value="">
              {t("Select a category", "ជ្រើសរើសប្រភេទពិធី")}
            </option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name[locale]}{!c.isActive && t(" (hidden)", " (លាក់)")}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Style", "រចនាប័ទ្ម")}
          <input
            name="style"
            className={field}
            required
            maxLength={80}
            defaultValue={template?.style}
          />
        </label>
        <label className="sm:col-span-2">
          {t("Preview image URL", "តំណរូបភាពមើលជាមុន")}
          <input
            className={field}
            name="previewImage"
            readOnly={!!template?.designRevision && template.id !== "royal"}
            placeholder="https://… / /images/…"
            required
            maxLength={2048}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </label>
        <div className="grid h-32 place-items-center overflow-hidden rounded-xl bg-[#F5F8F6] text-[#729186] sm:col-span-2">
          {src ? (
            <Image
              src={src}
              unoptimized
              alt={t("Template preview", "រូបភាពគំរូ")}
              width={200}
              height={128}
              className="h-full max-h-32 w-full object-contain"
            />
          ) : (
            <ImagePlus />
          )}
        </div>
        <label>
          {t("Pricing", "តម្លៃ")}
          <select
            className={field}
            value={premium ? "premium" : "free"}
            onChange={(e) => setPremium(e.target.value === "premium")}
          >
            <option value="free">{t("Free", "ឥតគិតថ្លៃ")}</option>
            <option value="premium">{t("Premium", "បង់ប្រាក់")}</option>
          </select>
        </label>
        {premium && (
          <label>
            {t("Price (USD)", "តម្លៃ (USD)")}
            <input
              className={field}
              name="price"
              type="number"
              min=".01"
              max="999999.99"
              step=".01"
              required
              defaultValue={template?.priceCents ? template.priceCents / 100 : ""}
            />
          </label>
        )}
        <label>
          {t("Status", "ស្ថានភាព")}
          <select className={field} name="status" value={status}
            onChange={e => setStatus(e.target.value === "active" ? "active" : "draft")}>
            <option value="draft">{t("Draft", "ព្រាង")}</option>
            <option value="active" disabled={!canPublish}>
              {t("Active · visible to Hosts", "សកម្ម · បង្ហាញដល់ម្ចាស់កម្មវិធី")}
            </option>
          </select>
          {category && !canPublish && <span className="text-xs text-amber-900">
            {t("Choose an active category to publish, or save as a draft.", "ជ្រើសប្រភេទសកម្មដើម្បីបង្ហាញ ឬរក្សាទុកជាព្រាង។")}
          </span>}
        </label>
        {error && (
          <p role="alert" className="text-red-700 sm:col-span-2">
            {error}
          </p>
        )}
        {hasCanvas && <TemplateDesigner design={design} onChange={setDesign} t={t} />}
        <footer className="flex justify-end gap-3 border-t border-[#DCE6DF] pt-4 sm:col-span-2">
          <button type="button" className={field} disabled={busy} onClick={close}>
            {t("Cancel", "បោះបង់")}
          </button>
          <button className={primary} disabled={busy || (status === "active" && !canPublish)}>
            <Save size={16} />
            {t("Save template", "រក្សាទុកគំរូ")}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
