"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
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
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CatalogTemplate | null | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [deleting, setDeleting] = useState(false);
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

  const categoryName = (id: string) => categories.find((c) => c._id === id)?.name[locale] ?? "—";
  const matches = items.filter(
    (item) =>
      (filter === "all" || item.status === filter) &&
      [item.name.en, item.name.km, item.style, categoryName(item.categoryId)].some((v) =>
        v.toLowerCase().includes(query.trim().toLowerCase())
      )
  );
  const statusName = (status: string) =>
    status === "active" ? t("Active", "សកម្ម") : t("Draft", "ព្រាង");
  async function remove(item: CatalogTemplate) {
    if (!window.confirm(t("Delete template", "លុបគំរូ") + " “" + item.name[locale] + "”?")) return;
    setDeleting(true);
    setError("");
    try {
      await adminApiFetch("/admin/templates/" + item.id + "?revision=" + item.revision, {
        method: "DELETE",
      });
      setItems((rows) => rows.filter((row) => row.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Delete failed", "លុបមិនបាន"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE6DF] bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold">{t("Invitation templates", "គំរូធៀបអញ្ជើញ")}</h2>
          <p className="mt-1 text-sm text-[#536860]">
            {t("Active templates appear in the Host gallery.", "គំរូសកម្មបង្ហាញក្នុងបញ្ជីគំរូរបស់ម្ចាស់កម្មវិធី។")}
          </p>
        </div>
        <button
          className={primary}
          disabled={loading || !categories.length}
          onClick={() => setEditing(null)}
        >
          <Plus size={17} className="text-[#E7C877]" />
          {t("New template", "បង្កើតគំរូ")}
        </button>
      </header>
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
        <div className="flex items-center gap-2 border-b border-[#DCE6DF] p-4">
          <Search size={18} />
          <input
            className={field + " min-w-0 flex-1 sm:max-w-md"}
            aria-label={t("Search templates", "ស្វែងរកគំរូ")}
            placeholder={t("Search by name, category or style", "ស្វែងរកតាមឈ្មោះ ប្រភេទ ឬរចនាប័ទ្ម")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            aria-label={t("Refresh", "ផ្ទុកឡើងវិញ")}
            disabled={loading || deleting}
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
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F6] text-[#536860]">
                <tr>
                  {[
                    t("Template", "គំរូ"),
                    t("Category", "ប្រភេទ"),
                    t("Style", "រចនាប័ទ្ម"),
                    t("Price", "តម្លៃ"),
                    t("Status", "ស្ថានភាព"),
                    t("Actions", "សកម្មភាព"),
                  ].map((label) => (
                    <th key={label} className="px-4 py-3">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matches.map((item) => (
                  <tr key={item.id} className="border-t border-[#E5EEE8]">
                    <td className="px-4 py-3">
                      <div className="flex min-w-48 items-center gap-3">
                        <Image
                          unoptimized
                          width={44}
                          height={60}
                          src={previewUrl(item.previewImage)}
                          alt=""
                          className="h-16 w-11 rounded-lg bg-[#F5F8F6] object-cover"
                        />
                        <div>
                          <strong>{item.name[locale]}</strong>
                          <p className="text-xs text-[#536860]">
                            {item.name[locale === "en" ? "km" : "en"]}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4">{categoryName(item.categoryId)}</td>
                    <td className="px-4">{item.style}</td>
                    <td className="px-4">
                      {item.priceCents
                        ? "$" + (item.priceCents / 100).toFixed(2)
                        : t("Free", "ឥតគិតថ្លៃ")}
                    </td>
                    <td className="px-4">
                      <span
                        className={
                          "rounded-full px-3 py-1 text-xs font-semibold " +
                          (item.status === "active"
                            ? "bg-[#E5F1E8] text-[#18553D]"
                            : "bg-[#FAF1DA] text-[#795919]")
                        }
                      >
                        {statusName(item.status)}
                      </span>
                    </td>
                    <td className="px-4">
                      <div className="flex">
                        <button
                          disabled={deleting}
                          className="rounded-lg p-2 hover:bg-[#E5F1E8]"
                          aria-label={t("Edit", "កែប្រែ") + " " + item.name[locale]}
                          onClick={() => setEditing(item)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          disabled={deleting}
                          className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                          aria-label={t("Delete", "លុប") + " " + item.name[locale]}
                          onClick={() => void remove(item)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !error && (
            <p className="p-10 text-center text-[#536860]">
              {t("No templates found.", "រកមិនឃើញគំរូ។")}
            </p>
          )
        )}
      </div>
      {editing !== undefined && (
        <TemplateForm
          template={editing}
          categories={categories}
          close={() => setEditing(undefined)}
          saved={(item) => {
            setItems((rows) => [item, ...rows.filter((r) => r.id !== item.id)]);
            setEditing(undefined);
            setError("");
          }}
        />
      )}
    </section>
  );
}
