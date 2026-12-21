"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { InvitationCover } from "./InvitationCover";
import { useRef, useState } from "react";
import { ArrowUpRight, Grid3X3, LayoutGrid, List, Search, Sparkles, X } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { designs, type Design, royalLotus } from "@/lib/templates/catalog";
import { LotusEnvelope } from "./LotusEnvelope";
import styles from "@/styles/TemplateGallery.module.css";

export function TemplateBrowser({ copy, featured = false }: { copy: Messages["home"]; featured?: boolean }) {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale === "km" ? "km" : "en";
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Design | null>(null);

  const [query, setQuery] = useState("");
  const [tone, setTone] = useState("all");
  const [occasion, setOccasion] = useState("all");
  const [view, setView] = useState("grid");
  const term = query.trim().toLowerCase();
  const matches = designs.filter((design) =>
    (tone === "all" || design.tone === tone) &&
    [design.name, copy.occasions[design.occasion], design.caption ? copy.covers[design.caption] : "", copy.tones[design.tone]].some((value) =>
      value.toLowerCase().includes(term)
    )
  );

  const visible = featured ? designs.filter((design) => design.featured) : matches.filter(
    (design) => occasion === "all" || design.occasion === occasion
  );

  return (
    <>
      {!featured && (
        <div className={styles.controls}>
          <div className={styles.toolbar}>
            <label>
              <Search size={19} aria-hidden />
              <input type="search" aria-label={copy.search} placeholder={copy.search}
                value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <select aria-label={copy.colors} value={tone} onChange={(event) => setTone(event.target.value)}>
              {Object.entries(copy.tones).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <div className={styles.filters}>
            <div className={styles.pills}>
              {Object.entries(copy.occasions).map(([id, label]) => (
                <button key={id} aria-pressed={occasion === id} onClick={() => setOccasion(id)}>
                  {label}
                  <span>{matches.filter((item) => id === "all" || item.occasion === id).length}</span>
                </button>
              ))}
            </div>
            <div className={styles.views}>
              {(["grid", "list", "compact"] as const).map((mode) => {
                const Icon = { grid: LayoutGrid, list: List, compact: Grid3X3 }[mode];
                return (
                  <button key={mode} aria-label={copy[mode]} title={copy[mode]}
                    aria-pressed={view === mode} onClick={() => setView(mode)}>
                    <Icon size={18} aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
          <div className={styles.results}>
            <span role="status">{visible.length ? copy.results + " · " + visible.length : copy.empty}</span>
            {(query || tone !== "all" || occasion !== "all") && (
              <button onClick={() => { setQuery(""); setTone("all"); setOccasion("all"); }}>{copy.reset}</button>
            )}
          </div>
        </div>
      )}
      <ul className={view === "list" ? styles.list : view === "compact" ? styles.compact : styles.gallery}>
        {visible.map((design) => (
          <li className={styles.card} key={design.id}>
            <button
              className={styles.open}
              aria-label={`${copy.preview} — ${design.name}`}
              aria-haspopup="dialog"
              onClick={() => {
                setSelected(design);
                dialog.current?.showModal();
              }}
            >
              <span className={styles.button}>
                <InvitationCover design={design} />
                <span className={styles.action}>
                  <span>{copy.preview}<ArrowUpRight size={14} aria-hidden /></span>
                </span>
              </span>
              <span className={styles.name} lang="en">{design.name}<ArrowUpRight size={17} aria-hidden /></span>
              <span className={styles.caption}>{design.caption ? copy.covers[design.caption] : copy.occasions[design.occasion] + " · " + copy.tones[design.tone]}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className={styles.dialog} aria-label={selected?.name}
        onClose={() => setSelected(null)}>
        {selected?.preset === "lotus-envelope" ? <LotusEnvelope design={royalLotus} copy={copy.lotusPreview} />
          : selected && <InvitationCover design={selected} />}
        {selected ? (
          <Link
            href={`/${locale}/editor/demo?template=${encodeURIComponent(selected.id)}&title=${encodeURIComponent(selected.name)}&palette=${encodeURIComponent(selected.tone)}`}
            onClick={() => dialog.current?.close()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#48232d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5e2f3c]"
          >
            <Sparkles size={14} aria-hidden />
            <span>{locale === "km" ? "រចនាគំរូនេះ" : "Customize this template"}</span>
          </Link>
        ) : null}
        <button aria-label={copy.close} onClick={() => dialog.current?.close()}><X /></button>
      </dialog>
    </>
  );
}
