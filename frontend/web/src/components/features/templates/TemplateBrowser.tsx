"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { localizePath, type Locale } from "@/i18n/config";
import type { TemplateChoice } from "@/lib/invitations";
import { builtInFor } from "@/lib/templates/builtins";
import { DesignCard, sampleCard } from "./DesignCard";
import { useState } from "react";
import { ArrowUpRight, Grid3X3, LayoutGrid, List, Search } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { TemplatePreview } from "./TemplatePreview";
import styles from "@/styles/TemplateGallery.module.css";

export type PublishedTemplate = TemplateChoice & { occasion: string; style: string; priceCents: number };

function Cover({ item, locale }: { item: PublishedTemplate; locale: Locale }) {
  const design = builtInFor(item);
  if (design) return <DesignCard {...sampleCard(design, locale)} />;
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
  const [query, setQuery] = useState("");
  const [tone, setTone] = useState("all");
  const [occasion, setOccasion] = useState("all");
  const [view, setView] = useState("grid");
  const term = query.trim().toLowerCase();
  const matches = (catalog ?? []).filter(
    (item) =>
      (tone === "all" || builtInFor(item)?.tone === tone) &&
      [item.name.en, item.name.km, item.style, item.ceremony[locale]].some((value) =>
        value.toLowerCase().includes(term)
      )
  );
  const occasions = new Map([
    ["all", copy.occasions.all],
    ...(catalog ?? []).map((item) => [item.occasion, item.ceremony[locale]] as const),
  ]);
  const visible = featured
    ? (catalog ?? []).slice(0, 3)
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
            <TemplatePreview template={design} locale={locale} className={styles.open}
              selectTemplate={localizePath(locale, "/invitations?new=1&template=" + encodeURIComponent(design.id))}
              studioHref={builtInFor(design) ? localizePath(locale, `/studio/${design.id}`) : `/${locale}/editor/demo?template=${encodeURIComponent(design.id)}&title=${encodeURIComponent(design.name[locale])}&palette=${encodeURIComponent(design.style)}`}>
              <span className={styles.button}>
                <span aria-hidden="true" className="contents"><Cover item={design} locale={locale} /></span>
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
            </TemplatePreview>
          </li>
        ))}
      </ul>
    </>
  );
}
