"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { localizePath, type Locale } from "@/i18n/config";
import type { TemplateChoice } from "@/lib/invitations";
import { InvitationCover } from "./InvitationCover";
import { useRef, useState } from "react";
import { ArrowUpRight, Grid3X3, LayoutGrid, List, Search, Sparkles, X } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { designs, royalLotus } from "@/lib/templates/catalog";
import { LotusEnvelope } from "./LotusEnvelope";
import styles from "@/styles/TemplateGallery.module.css";

export type PublishedTemplate = TemplateChoice & { occasion: string; style: string; priceCents: number };

function presetFor(item: PublishedTemplate) {
  const design = designs.find((d) => d.id === item.id);
  if (!design) return;
  const originalImage =
    design.preset === "photo-cover"
      ? design.thumbnail
      : design.preset === "lotus-envelope"
        ? royalLotus.assets.splash
        : "/images/templates/" + design.id + ".svg";
  return originalImage === item.previewImage ? design : undefined;
}

function Cover({ item }: { item: PublishedTemplate }) {
  const design = presetFor(item);
  if (design) return <InvitationCover design={design} />;
  return (
    <span className={styles.cover}>
      <Image src={item.previewImage} alt="" fill unoptimized />
    </span>
  );
}

export function TemplateBrowser({
  copy,
  locale,
  catalog,
  featured = false,
}: {
  copy: Messages["home"];
  locale: Locale;
  catalog: PublishedTemplate[] | null;
  featured?: boolean;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<PublishedTemplate | null>(null);

  const [query, setQuery] = useState("");
  const [tone, setTone] = useState("all");
  const [occasion, setOccasion] = useState("all");
  const [view, setView] = useState("grid");
  const term = query.trim().toLowerCase();
  const matches = (catalog ?? []).filter(
    (item) =>
      (tone === "all" || designs.find((d) => d.id === item.id)?.tone === tone) &&
      [item.name.en, item.name.km, item.style, item.ceremony[locale]].some((value) =>
        value.toLowerCase().includes(term)
      )
  );
  const occasions = new Map([
    ["all", copy.occasions.all],
    ...(catalog ?? []).map((item) => [item.occasion, item.ceremony[locale]] as const),
  ]);
  const visible = featured
    ? (catalog ?? []).filter((item) => designs.some((d) => d.id === item.id && d.featured))
    : matches.filter((item) => occasion === "all" || item.occasion === occasion);
  if (catalog === null)
    return (
      <p role="alert">
        {locale === "km" ? "ផ្ទុកគំរូមិនបាន។" : "Templates could not be loaded."}{" "}
        <button
          onClick={() => router.refresh()}
        >
          {locale === "km" ? "ព្យាយាមម្ដងទៀត" : "Try again"}
        </button>
      </p>
    );


  return (
    <>
      {!featured && (
        <div className={styles.controls}>
          <div className={styles.toolbar}>
            <label>
              <Search size={19} aria-hidden />
              <input
                type="search"
                aria-label={copy.search}
                placeholder={copy.search}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <select
              aria-label={copy.colors}
              value={tone}
              onChange={(event) => setTone(event.target.value)}
            >
              {Object.entries(copy.tones).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.filters}>
            <div className={styles.pills}>
              {Array.from(occasions).map(([id, label]) => (
                <button key={id} aria-pressed={occasion === id} onClick={() => setOccasion(id)}>
                  {label}
                  <span>
                    {matches.filter((item) => id === "all" || item.occasion === id).length}
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.views}>
              {(["grid", "list", "compact"] as const).map((mode) => {
                const Icon = { grid: LayoutGrid, list: List, compact: Grid3X3 }[mode];
                return (
                  <button
                    key={mode}
                    aria-label={copy[mode]}
                    title={copy[mode]}
                    aria-pressed={view === mode}
                    onClick={() => setView(mode)}
                  >
                    <Icon size={18} aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
          <div className={styles.results}>
            <span role="status">
              {visible.length ? copy.results + " · " + visible.length : copy.empty}
            </span>
            {(query || tone !== "all" || occasion !== "all") && (
              <button
                onClick={() => {
                  setQuery("");
                  setTone("all");
                  setOccasion("all");
                }}
              >
                {copy.reset}
              </button>
            )}
          </div>
        </div>
      )}
      <ul
        className={
          view === "list" ? styles.list : view === "compact" ? styles.compact : styles.gallery
        }
      >
        {visible.map((design) => (
          <li className={styles.card} key={design.id}>
            <button
              className={styles.open}
              aria-label={`${copy.preview} — ${design.name[locale]}`}
              aria-haspopup="dialog"
              onClick={() => {
                setSelected(design);
                dialog.current?.showModal();
              }}
            >
              <span className={styles.button}>
                <Cover item={design} />
                <span className={styles.action}>
                  <span>
                    {copy.preview}
                    <ArrowUpRight size={14} aria-hidden />
                  </span>
                </span>
              </span>
              <span className={styles.name} lang={locale}>
                {design.name[locale]}
                <ArrowUpRight size={17} aria-hidden />
              </span>
              <span className={styles.caption}>
                {[
                  design.ceremony[locale],
                  design.style,
                  design.priceCents
                    ? "$" + (design.priceCents / 100).toFixed(2)
                    : locale === "km"
                      ? "ឥតគិតថ្លៃ"
                      : "Free",
                ].join(" · ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={selected?.name[locale]}
        onClose={() => setSelected(null)}
      >
        {selected && presetFor(selected)?.preset === "lotus-envelope" ? (
          <LotusEnvelope design={royalLotus} copy={copy.lotusPreview} />
        ) : (
          selected && <Cover item={selected} />
        )}
        {selected && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <Link
              className={styles.useTemplate}
              href={localizePath(locale, "/invitations/create/" + encodeURIComponent(selected.id))}
            >
              {locale === "km" ? "ប្រើគំរូនេះ" : "Use this template"}
            </Link>
            <Link
              href={`/${locale}/editor/demo?template=${encodeURIComponent(selected.id)}&title=${encodeURIComponent(selected.name[locale])}&palette=${encodeURIComponent(selected.style)}`}
              onClick={() => dialog.current?.close()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#48232d] bg-white px-4 py-2 text-xs font-semibold text-[#48232d] transition hover:bg-[#fff7f6]"
            >
              <Sparkles size={14} aria-hidden />
              <span>{locale === "km" ? "សាកល្បងរចនា" : "Try Studio"}</span>
            </Link>
          </div>
        )}
        <button aria-label={copy.close} onClick={() => dialog.current?.close()}>
          <X />
        </button>
      </dialog>
    </>
  );
}
