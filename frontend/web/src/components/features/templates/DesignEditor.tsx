"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check, Layers, Lightbulb, PaintBucket, Palette, Redo2, RotateCcw, TextCursorInput, Type, Undo2,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { defaults, titleFonts, type Appearance, type BuiltIn } from "@/lib/templates/builtins/types";
import { DesignPreview, SectionEditor } from "./SectionEditor";
import { AnimatedCard, paletteFilters } from "./DesignCard";
import styles from "./DesignEditor.module.css";

export function DesignEditor({ design, locale, initial = defaults, sample = false, messageTarget, actions, onDesignChange }: {
  design: BuiltIn;
  locale: Locale;
  initial?: Appearance;
  sample?: boolean;
  actions?: ReactNode;
  messageTarget?: HTMLElement | null;
  onDesignChange?: (value: Appearance) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState({ title: "", date: "" });
  const [history, setHistory] = useState([initial]);
  const [index, setIndex] = useState(0);
  const [tool, setTool] = useState("palette");
  const [guide, setGuide] = useState(false);
  const value = history[index];
  const t = (en: string, km: string) => locale === "km" ? km : en;
  const tools = [
    { id: "palette", icon: Palette, label: t("Palette", "ពណ៌") },
    { id: "backdrop", icon: PaintBucket, label: t("Backdrop", "ផ្ទៃក្រោយ") },
    { id: "fonts", icon: Type, label: t("Fonts", "ពុម្ពអក្សរ") },
    { id: "text", icon: TextCursorInput, label: t("Text", "អត្ថបទ") },
    { id: "sections", icon: Layers, label: t("Sections", "ផ្នែក") },
  ];
  const fonts = {
    template: t("Template default", "តាមគំរូ"), serif: t("Classic serif", "បែបបុរាណ"),
    sans: t("Modern sans", "បែបទំនើប"), playfair: "Playfair Display", poppins: "Poppins",
    moul: "Moul", kantumruy: "Kantumruy Pro",
  };
  const palettes = [t("Original", "ដើម"), t("Spring", "រដូវផ្ការីក"), t("Twilight", "ព្រលប់"),
    t("Sunset", "ថ្ងៃលិច"), t("Vintage", "បុរាណ"), t("Monochrome", "សខ្មៅ")];

  // Host forms keep event fields mounted when switching panels.
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const refresh = (event?: Event) => {
      if (event && (!(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) || !["eventName", "eventDate"].includes(event.target.name))) return;
      const title = form.querySelector<HTMLSelectElement>('[name="eventName"]')?.value ?? "";
      const date = form.querySelector<HTMLInputElement>('[name="eventDate"]')?.value ?? "";
      setContent({ title, date });
    };
    refresh();
    form.addEventListener("input", refresh);
    return () => form.removeEventListener("input", refresh);
  }, []);

  function change(patch: Partial<Appearance>) {
    const next = { ...value, ...patch };
    const updated = [...history.slice(0, index + 1), next].slice(-60);
    setHistory(updated);
    setIndex(updated.length - 1);
    onDesignChange?.(next);
  }

  function restore(at: number) {
    setIndex(at);
    onDesignChange?.(history[at]);
  }

  const title = content.title || design.sample[locale];
  const field = "mt-1 w-full rounded-xl border border-[#decfd0] bg-white p-2.5 font-normal";
  const font = value.font ?? "template";
  const artwork = t("Decorative artwork", "រូបតុបតែង");
  const motion = t("Opening animation", "ចលនាបើកធៀប");

  // Keep one set of form fields and one undo history for Details and Design.
  const wording = (
    <>
    <label>{t("Hosts or names", "ឈ្មោះម្ចាស់កម្មវិធី")}
      <input name="hosts" placeholder={t("e.g. Dara & Lina", "ឧ. ដារ៉ា និងលីណា")} className={field} maxLength={100} value={value.hosts} onChange={e => change({ hosts: e.target.value })} />
    </label>
    <label>{t("Invitation message", "សារអញ្ជើញ")}
      <span className="float-right text-xs font-normal text-[#78635c]">{value.message.length}/180</span>
      <textarea name="message" placeholder={t("We’d love to celebrate with you!", "យើងខ្ញុំរីករាយនឹងអបអរសាទរជាមួយអ្នក!")} className={field} rows={4} maxLength={180} value={value.message} onChange={e => change({ message: e.target.value })} />
    </label>
    </>
  );

  return (
    <div ref={ref} className={styles.editor}>
      <div className={styles.workspace}>
        <div className={styles.heading}>
          <div>
            <h2 className="text-xl font-semibold text-[#791e26]">{t("Design", "រចនាប័ទ្ម")}</h2>
            <p className="mt-1 text-sm text-[#72645b]">
              {t("Choose a style to see it on your invitation.", "ជ្រើសរើសរចនាប័ទ្មដើម្បីមើលលើធៀបរបស់អ្នក។")}
            </p>
          </div>
          <button type="button" aria-expanded={guide} className={styles.guide} onClick={() => setGuide(!guide)}>
            <Lightbulb size={16} />{t("Quick guide", "ការណែនាំ")}
          </button>
        </div>
        {guide && (
          <p className="rounded-xl border border-[#eddab7] bg-[#fff7e8] p-4 text-sm leading-relaxed">
            {t("Start with a palette, then adjust the artwork, fonts and wording. Use Sections to arrange the guest page. Preview the full invitation before saving.",
              "ជ្រើសពណ៌ រួចកែរូបតុបតែង ពុម្ពអក្សរ និងអត្ថបទ។ ប្រើផ្នែកដើម្បីរៀបចំទំព័រភ្ញៀវ។ មើលធៀបពេញមុនរក្សាទុក។")}
          </p>
        )}

        <div role="group" aria-label={t("Design tools", "ឧបករណ៍រចនា")} className={styles.tools}>
          {tools.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} aria-pressed={tool === id} onClick={() => setTool(id)}>
              <span><Icon size={16} aria-hidden /></span>{label}
            </button>
          ))}
        </div>
        <div className={styles.panel}>
          {/* The native form must include every setting, even in inactive panels. */}
          <fieldset hidden={tool !== "palette"}>
            <legend>{t("Colour palette", "ពណ៌")} <span>{palettes[value.palette]}</span></legend>
            <div className={styles.cards}>
              {([0, 1, 2, 3, 4, 5] as const).map(palette => (
                <label key={palette}>
                  <input type="radio" name="palette" value={palette} checked={value.palette === palette}
                    className="sr-only" onChange={() => change({ palette })} />
                  <span className={styles.swatch} aria-hidden style={{ filter: paletteFilters[palette] }}>
                    {[design.theme.paper, design.theme.accent, design.theme.ink].map((color, i) => (
                      <span key={i} style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <small>{palettes[palette]}</small><Check size={15} aria-hidden />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset hidden={tool !== "fonts"}>
            <legend>{t("Title font", "ពុម្ពអក្សរចំណងជើង")} <span>{fonts[font]}</span></legend>
            <div className={styles.cards}>
              {(Object.keys(fonts) as (keyof typeof fonts)[]).map(id => (
                <label key={id}>
                  <input type="radio" name="font" className="sr-only" value={id} checked={font === id}
                    onChange={() => change({ font: id })} />
                  <span className={styles.specimen} aria-hidden style={{ fontFamily: titleFonts[id] }}>
                    {id === "moul" ? "អញ្ជើញ" : t("Invitation", "អញ្ជើញ")}
                  </span>
                  <small>{fonts[id]}</small><Check size={15} aria-hidden />
                </label>
              ))}
            </div>
            <label className="mt-5 block">{t("Title size", "ទំហំចំណងជើង")}
              <select name="size" className={field} value={value.size} onChange={e => change({ size: e.target.value as Appearance["size"] })}>
                <option value="small">{t("Small", "តូច")}</option>
                <option value="regular">{t("Regular", "មធ្យម")}</option>
                <option value="large">{t("Large", "ធំ")}</option>
              </select>
            </label>
          </fieldset>
          <fieldset hidden={tool !== "backdrop"}>
            <legend>{t("Backdrop & opening", "ផ្ទៃក្រោយ និងចលនាបើក")}</legend>
            {(["artwork", "motion"] as const).map(key => (
              <label key={key} className={styles.toggle}>
                {key === "artwork" ? artwork : motion}
                <input name={key} type="checkbox" checked={value[key]} onChange={e => change({ [key]: e.target.checked })} />
              </label>
            ))}
          </fieldset>
          <fieldset hidden={tool !== "text"}>
            <legend>{t("Cover text", "អត្ថបទគម្រប")}</legend>
            <div className="grid gap-4">
              {messageTarget ? createPortal(wording, messageTarget) : wording}
              <label>{t("Position", "ទីតាំង")}
                <select name="placement" className={field} value={value.placement} onChange={e => change({ placement: e.target.value as Appearance["placement"] })}>
                  <option value="top">{t("Upper", "លើ")}</option>
                  <option value="center">{t("Centre", "កណ្ដាល")}</option>
                  <option value="bottom">{t("Lower", "ក្រោម")}</option>
                </select>
              </label>
            </div>
          </fieldset>
          <div hidden={tool !== "sections"}>
            <SectionEditor locale={locale} value={value} onChange={sections => change({ sections })} />
          </div>
        </div>
        <div className={styles.footer}>
          <div className={styles.history}>
            <button type="button" disabled={!index} onClick={() => restore(index - 1)}><Undo2 size={16} />{t("Undo", "មិនធ្វើវិញ")}</button>
            <button type="button" disabled={index === history.length - 1} onClick={() => restore(index + 1)}><Redo2 size={16} />{t("Redo", "ធ្វើវិញ")}</button>
            <button type="button" onClick={() => change({ ...defaults, font: "template", sections: undefined })}><RotateCcw size={15} />{t("Reset design", "កំណត់ឡើងវិញ")}</button>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
        <aside className={styles.preview} aria-label={t("Live preview", "មើលការរចនា")}>
          <div className={styles.phone}>
            <AnimatedCard design={design} locale={locale} appearance={value} title={title} date={content.date} />
          </div>
          <div className="min-w-0 space-y-2 text-center">
            <p className="text-xs text-[#75614e]">{t("Your template", "គំរូរបស់អ្នក")}</p>
            <h3 className="text-sm font-semibold">{design.name[locale]}</h3>
            <DesignPreview design={design} locale={locale} value={value} sample={sample} />
          </div>
        </aside>
      </div>
    </div>
  );
}
