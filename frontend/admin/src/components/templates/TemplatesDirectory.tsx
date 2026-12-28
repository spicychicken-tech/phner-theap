"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  FilePenLine,
  Layers,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useAdminLocale } from "@/components/layout";
import { adminApiFetch, getAdminCategories } from "@/lib/api-client";
import type { CategoryItem } from "@/types";
import { TemplateForm, field, primary, previewUrl, type CatalogTemplate } from "./TemplateForm";

export function TemplatesDirectory() {
  const { locale } = useAdminLocale();
  const t = (en: string, km: string) => (locale === "km" ? km : en);
  const [items, setItems] = useState<CatalogTemplate[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CatalogTemplate | null | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [previewId, setPreviewId] = useState("");
  const [phone, setPhone] = useState(false);
  function preview(id: string) {
    setPreviewId(id);
    previewDialog.current?.showModal();
  }

  const [installing, setInstalling] = useState(false);
  const [notice, setNotice] = useState("");
  const studio = (process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000") + "/" + locale + "/studio/";
  const [updating, setUpdating] = useState(false);
  const busy = updating || installing || loading;
  const current = items.find(item => item.id === previewId);
  const cover = current && !current.designRevision ? previewUrl(current.previewImage) : "";
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function load() {
      const [rows, first] = await Promise.all([
        adminApiFetch<CatalogTemplate[]>("/admin/templates", { signal, cache: "no-store" }),
        getAdminCategories({ limit: 100, signal }),
      ]);
      const all = [...first.data];
      for (let page = 2; page <= first.meta.totalPages; page++)
        all.push(...(await getAdminCategories({ page, limit: 100, signal })).data);
      if (!signal.aborted) {
        setItems(rows);
        setCategories(all);
      }
    }
    load()
      .catch((err) => {
        if (!signal.aborted) setError(String(err.message));
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  const byId = new Map(categories.map(c => [c._id, c]));
  const matches = items.filter(
    (item) =>
      (!categoryId || item.categoryId === categoryId) &&
      (filter === "all" || item.status === filter) &&
      [item.name.en, item.name.km, item.style, ...Object.values(byId.get(item.categoryId)?.name ?? {})].some((v) =>
        String(v).toLowerCase().includes(query.trim().toLowerCase())
      )
  );
  const statusName = (status: string) =>
    status === "active" ? t("Active", "សកម្ម") : t("Draft", "ព្រាង");
  function resetFilters() {
    setCategoryId("");
    setQuery("");
    setFilter("all");
  }

  async function toggleStatus(item: CatalogTemplate) {
    const { name, categoryId, style, previewImage, priceCents, revision } = item;
    const status = item.status === "active" ? "draft" : "active";
    if (status === "active" && !window.confirm(t("Publish to the host gallery?", "ដាក់បង្ហាញក្នុងបណ្ដុំគំរូ?") + " " + name[locale])) return;
    setUpdating(true);
    setError("");
    setNotice("");
    try {
      const updated = await adminApiFetch<CatalogTemplate>("/admin/templates/" + encodeURIComponent(item.id), {
        method: "PUT",
        body: JSON.stringify({ name, categoryId, style, previewImage, priceCents, revision, status }),
      });
      setItems(rows => rows.map(row => row.id === item.id ? updated : row));
      setNotice(name[locale] + " · " + (status === "draft" ? t("Hidden from hosts", "បានលាក់គំរូ") : t("Published", "បានដាក់បង្ហាញ")));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Update failed", "កែប្រែមិនបាន"));
    } finally {
      setUpdating(false);
    }
  }

  async function installBuiltIns() {
    setInstalling(true);
    setError("");
    setNotice("");
    try {
      const result = await adminApiFetch<{ inserted: number; missingCategories: string[] }>(
        "/admin/templates/built-ins", { method: "POST" }
      );
      setNotice(t("Drafts added", "គំរូព្រាងបានបន្ថែម") + " · " + result.inserted +
        (result.missingCategories.length ? " · " + t("Missing categories", "ខ្វះប្រភេទ") + " " + result.missingCategories.join(", ") : ""));
      setReload(n => n + 1);
      setLoading(true);
      resetFilters();
      setFilter("draft");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Import failed", "នាំចូលមិនបាន"));
    } finally {
      setInstalling(false);
    }
  }

  async function remove(item: CatalogTemplate) {
    if (!window.confirm(t("Delete template", "លុបគំរូ") + " “" + item.name[locale] + "”?")) return;
    setUpdating(true);
    setError("");
    setNotice("");
    try {
      await adminApiFetch("/admin/templates/" + encodeURIComponent(item.id) + "?revision=" + item.revision, {
        method: "DELETE",
      });
      setNotice(item.name[locale] + " · " + t("Deleted", "បានលុប"));
      setItems((rows) => rows.filter((row) => row.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Delete failed", "លុបមិនបាន"));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE6DF] bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold">{t("Invitation templates", "គំរូធៀបអញ្ជើញ")}</h2>
          <p className="mt-1 text-sm text-[#536860]">
            {t("Only active templates in active categories appear in the host gallery.", "គំរូសកម្មនៅក្នុងប្រភេទសកម្មប៉ុណ្ណោះដែលបង្ហាញដល់ម្ចាស់កម្មវិធី។")}
          </p>
        </div>
        <button
          className={primary}
          disabled={busy || !categories.length}
          onClick={() => setEditing(null)}
        >
          <Plus size={17} className="text-[#E7C877]" />
          {t("New template", "បង្កើតគំរូ")}
        </button>
      </header>
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#DCE6DF] bg-white p-5 text-sm">
        <div className="min-w-48 flex-1">
          <h3 className="font-bold">{t("Built-in designs", "គំរូដែលមានស្រាប់")}</h3>
          <p className="text-[#536860]">{t("Import new designs as drafts. Review each design before setting it active.", "នាំចូលគំរូថ្មីជាសេចក្ដីព្រាង។ សូមពិនិត្យមុនដាក់ឱ្យសកម្ម។")}</p>
        </div>
        <button type="button" className="underline" onClick={() => preview("crimson-courtyard")}>
          {t("Preview collection", "មើលបណ្ដុំគំរូ")}
        </button>
        <button type="button" disabled={busy} className={primary} onClick={installBuiltIns}>
          {t("Import missing drafts", "នាំចូលគំរូព្រាងដែលខ្វះ")}
        </button>
      </section>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {(["all", "active", "draft"] as const).map((key, i) => {
          const Icon = [Layers, Palette, FilePenLine][i];
          return (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={
                "rounded-2xl border border-[#DCE6DF] p-3 text-left sm:p-5 " +
                (filter === key ? "bg-[#0F3B31] text-white" : "bg-white text-[#0F3B31]")
              }
            >
              <span className="flex flex-wrap items-center gap-2 text-sm">
                <Icon size={16} />
                {key === "all" ? t("All templates", "គំរូទាំងអស់") : statusName(key)}
              </span>
              <strong className="mt-2 block text-3xl">
                {loading ? "…" : items.filter((row) => key === "all" || row.status === key).length}
              </strong>
            </button>
          );
        })}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#DCE6DF] bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DCE6DF] p-4">
          <Search size={18} />
          <input
            className={field + " min-w-0 flex-1 sm:max-w-md"}
            aria-label={t("Search templates", "ស្វែងរកគំរូ")}
            placeholder={t("Search by name, category or style", "ស្វែងរកតាមឈ្មោះ ប្រភេទ ឬរចនាប័ទ្ម")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className={field + " order-last w-full max-w-full sm:order-none sm:w-48"}
            aria-label={t("Category", "ប្រភេទ")} value={categoryId} onChange={e => setCategoryId(e.target.value)}>
            <option value="">{t("All categories", "គ្រប់ប្រភេទ")}</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name[locale]}</option>)}
          </select>
          {(query || categoryId || filter !== "all") && (
            <button className="text-sm underline" onClick={resetFilters}>{t("Clear filters", "សម្អាតតម្រង")}</button>
          )}
          <button
            aria-label={t("Refresh", "ផ្ទុកឡើងវិញ")}
            disabled={busy}
            className="ml-auto rounded-xl border border-[#DCE6DF] p-2.5"
            onClick={() => {
              setLoading(true);
              setError("");
              setReload((x) => x + 1);
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
        {!loading && <p className="px-4 py-2 text-sm text-[#31594b]" role="status">
          {matches.length} / {items.length} · {t("Templates", "គំរូ")}{notice && " · " + notice}
        </p>}
        {error && (
          <p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}
        {loading ? (
          <p role="status" className="p-8 text-center">
            {t("Loading templates…", "កំពុងផ្ទុកគំរូ…")}
          </p>
        ) : matches.length ? (
          <ul className="grid gap-4 bg-[#f5f8f6] p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
            {matches.map((item) => {
              const category = byId.get(item.categoryId);
              const active = item.status === "active";
              const blocked = !category?.isActive;
              const action = active ? t("Hide", "លាក់") : t("Publish", "ដាក់បង្ហាញ");
              const name = item.name[locale];
              return (
                <li key={item.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#dce6df] bg-white p-3 shadow-sm">
                  <div className="flex gap-3">
                    <button className="group relative w-24 shrink-0 overflow-hidden rounded-xl bg-[#f5f3eb]"
                      aria-label={t("Preview", "មើលគំរូ") + " " + name} onClick={() => preview(item.id)}>
                      <Image unoptimized width={100} height={165} src={previewUrl(item.previewImage)} alt=""
                        className="mx-auto h-40 w-full object-contain" />
                      <span className="absolute inset-x-0 bottom-0 flex min-h-8 items-center justify-center gap-1 bg-[#08291fd9] text-xs font-semibold text-white group-hover:bg-[#0f3b31]">
                        <Eye size={14} />{t("Preview", "មើលគំរូ")}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1 space-y-1 text-sm text-[#52685e] [overflow-wrap:anywhere]">
                      <span className={"inline-block rounded-full px-2.5 py-1 text-xs font-semibold " +
                        (active && !blocked ? "bg-[#e5f1e8] text-[#18553d]" : "bg-[#faf1da] text-[#795919]")}>
                        {blocked && active ? t("Hidden by category", "លាក់ដោយប្រភេទ") : statusName(item.status)}
                      </span>
                      <h3 className="font-bold text-[#153d31]">{name}</h3>
                      <p lang={locale === "en" ? "km" : "en"}>{item.name[locale === "en" ? "km" : "en"]}</p>
                      <p className="text-xs">{category?.name[locale] ?? "—"} · {item.style}</p>
                      <p className="font-semibold">{item.priceCents ? "$" + (item.priceCents / 100).toFixed(2) : t("Free", "ឥតគិតថ្លៃ")}</p>
                    </div>
                  </div>
                  {blocked && <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                    {t("Select an active category in Edit to show this template.", "ជ្រើសប្រភេទសកម្មក្នុងការកែប្រែ ដើម្បីបង្ហាញគំរូនេះ។")}
                  </p>}
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#e5eee8] pt-3 text-sm font-semibold">
                    <button disabled={busy || (blocked && !active) || !category}
                      aria-label={action + " " + name}
                      className={"inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 disabled:opacity-45 " +
                        (active ? "border-[#dce6df] hover:bg-[#f5f8f6]" : "border-[#0f3b31] bg-[#0f3b31] text-white")}
                      onClick={() => void toggleStatus(item)}>
                      {active ? <EyeOff size={16} /> : <Eye size={16} />}{action}
                    </button>
                    <button disabled={busy} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 hover:bg-[#e5f1e8]"
                      aria-label={t("Edit", "កែប្រែ") + " " + name} onClick={() => setEditing(item)}>
                      <Pencil size={15} />{t("Edit", "កែប្រែ")}
                    </button>
                    <button disabled={busy} className="ml-auto grid size-10 place-items-center rounded-xl text-red-700 hover:bg-red-50"
                      aria-label={t("Delete", "លុប") + " " + name} onClick={() => void remove(item)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          !error && (
            <p className="p-10 text-center text-[#536860]">
              {t("No templates found.", "រកមិនឃើញគំរូ។")}
            </p>
          )
        )}
      </div>
      <dialog ref={previewDialog} aria-labelledby="design-preview-title" onClose={() => setPreviewId("")}
        className="fixed inset-0 m-auto w-[min(96vw,1050px)] rounded-2xl bg-[#edf2ef] text-[#152822] backdrop:bg-black/50">
        <div className="flex flex-wrap items-center gap-3 bg-white p-4 text-sm">
          <h3 id="design-preview-title" className="mr-auto font-semibold">{current?.name[locale] ?? t("Design preview", "មើលគំរូធៀប")}</h3>
          <button type="button" className={phone ? primary : field} aria-pressed={phone} onClick={() => setPhone(true)}>
            {t("Phone", "ទូរសព្ទ")}
          </button>
          <button type="button" className={!phone ? primary : field} aria-pressed={!phone} onClick={() => setPhone(false)}>
            {t("Desktop", "កុំព្យូទ័រ")}
          </button>
          <a className="underline" target="_blank" rel="noopener noreferrer" href={cover || studio + encodeURIComponent(previewId)}>
            {t("New tab", "ផ្ទាំងថ្មី")}
          </a>
          <button type="button" className={primary} onClick={() => previewDialog.current?.close()}>
            {t("Close", "បិទ")}
          </button>
        </div>
        {cover ? (
          <Image alt={current?.name[locale] ?? ""} src={cover} unoptimized width={600} height={960}
            className="mx-auto h-[75dvh] w-full object-contain" style={{ maxWidth: phone ? 390 : "100%" }} />
        ) : previewId && (
          <iframe title={t("Invitation studio", "សាកល្បងគំរូធៀប")}
            src={studio + encodeURIComponent(previewId)}
            className="mx-auto block h-[76dvh] w-full border-0"
            style={{ maxWidth: phone ? 390 : "100%" }} />
        )}
      </dialog>
      {editing !== undefined && (
        <TemplateForm
          template={editing}
          categories={categories}
          close={() => setEditing(undefined)}
          saved={(item) => {
            setItems((rows) => [item, ...rows.filter((r) => r.id !== item.id)]);
            setEditing(undefined);
            resetFilters();
            setNotice(item.name[locale] + " · " + t("Saved", "បានរក្សាទុក"));
            setError("");
          }}
        />
      )}
    </section>
  );
}
