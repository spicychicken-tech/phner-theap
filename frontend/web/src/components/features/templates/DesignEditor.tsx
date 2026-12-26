"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { defaults, type Appearance, type BuiltIn } from "@/lib/templates/builtins/types";
import { SectionEditor } from "./SectionEditor";
import { AnimatedCard, paletteFilters } from "./DesignCard";

export function DesignEditor({ design, locale, initial = defaults, sample = false }: {
  design: BuiltIn;
  locale: Locale;
  initial?: Appearance;
  sample?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState({ title: "", date: "" });
  const [history, setHistory] = useState([initial]);
  const [index, setIndex] = useState(0);
  const value = history[index];
  const t = (en: string, km: string) => locale === "km" ? km : en;

  // Both host forms use native inputs. Keep one source for the event name and date.
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const refresh = () => {
      const title = form.querySelector<HTMLInputElement>('[name="eventName"]')?.value ?? "";
      const date = form.querySelector<HTMLInputElement>('[name="eventDate"]')?.value ?? "";
      setContent({ title, date });
    };
    refresh();
    form.addEventListener("input", refresh);
    return () => form.removeEventListener("input", refresh);
  }, []);

  function change(patch: Partial<Appearance>) {
    const next = [...history.slice(0, index + 1), { ...value, ...patch }].slice(-60);
    setHistory(next);
    setIndex(next.length - 1);
  }

  const field = "mt-1 w-full rounded-xl border border-[#decfd0] bg-white p-2.5 font-normal";
  return (
    <div ref={ref} className="grid items-start gap-6 rounded-2xl bg-[#f9f4f0] p-4 sm:grid-cols-2">
      <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-xl shadow-lg">
        <AnimatedCard design={design} locale={locale} appearance={value}
          title={content.title || design.sample[locale]} date={content.date} />
      </div>
      <div className="grid min-w-0 gap-3 text-sm font-semibold text-[#48232d]">
        <h3 className="text-lg">{design.name[locale]}</h3>
        <div className="flex flex-wrap gap-4 text-xs [&_button]:underline [&_button:disabled]:opacity-40">
          <button type="button" disabled={!index} onClick={() => setIndex(index - 1)}>{t("Undo", "មិនធ្វើវិញ")}</button>
          <button type="button" disabled={index === history.length - 1} onClick={() => setIndex(index + 1)}>{t("Redo", "ធ្វើវិញ")}</button>
          <button type="button" onClick={() => change(defaults)}>{t("Reset design", "កំណត់ឡើងវិញ")}</button>
        </div>
        <label>{t("Hosts or names", "ឈ្មោះម្ចាស់កម្មវិធី")}
          <input name="hosts" className={field} maxLength={100} value={value.hosts} onChange={e => change({ hosts: e.target.value })} />
        </label>
        <label>{t("Invitation message", "សារអញ្ជើញ")}
          <textarea name="message" className={field} rows={2} maxLength={180} value={value.message} onChange={e => change({ message: e.target.value })} />
        </label>
        <label>{t("Title font", "ពុម្ពអក្សរចំណងជើង")}
          <select name="font" className={field} value={value.font ?? "template"}
            onChange={e => change({ font: e.target.value as Appearance["font"] })}>
            <option value="template">{t("Template default", "តាមគំរូ")}</option>
            <option value="serif">{t("Classic serif", "បែបបុរាណ")}</option>
            <option value="sans">{t("Modern sans serif", "បែបទំនើប")}</option>
          </select>
        </label>
        <fieldset>
          <legend>{t("Colour scheme", "ពណ៌")}</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {([0, 1, 2] as const).map(palette => (
              <label key={palette} className="cursor-pointer rounded-xl border border-[#decfd0] bg-white p-2 text-center text-xs has-checked:border-[#87364b] has-checked:ring-1 has-checked:ring-[#87364b] has-focus-visible:outline-2">
                <input type="radio" name="palette" value={palette} checked={value.palette === palette}
                  className="sr-only" onChange={() => change({ palette })} />
                <span aria-hidden className="mb-2 flex h-5 overflow-hidden rounded-full border border-black/10"
                  style={{ filter: paletteFilters[palette] }}>
                  {[design.theme.paper, design.theme.accent, design.theme.ink].map((color, i) => (
                    <span key={i} className="flex-1" style={{ backgroundColor: color }} />
                  ))}
                </span>
                {[t("Original", "ដើម"), t("Palette II", "ពណ៌ ២"), t("Palette III", "ពណ៌ ៣")][palette]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-2">
          <label>{t("Position", "ទីតាំង")}
            <select name="placement" className={field} value={value.placement} onChange={e => change({ placement: e.target.value as Appearance["placement"] })}>
              <option value="top">{t("Upper", "លើ")}</option>
              <option value="center">{t("Centre", "កណ្ដាល")}</option>
              <option value="bottom">{t("Lower", "ក្រោម")}</option>
            </select>
          </label>
          <label>{t("Title size", "ទំហំចំណងជើង")}
            <select name="size" className={field} value={value.size} onChange={e => change({ size: e.target.value as Appearance["size"] })}>
              <option value="small">{t("Small", "តូច")}</option>
              <option value="regular">{t("Regular", "មធ្យម")}</option>
              <option value="large">{t("Large", "ធំ")}</option>
            </select>
          </label>
        </div>
        <label><input name="artwork" type="checkbox" checked={value.artwork} onChange={e => change({ artwork: e.target.checked })} /> {t("Decorative artwork", "រូបតុបតែង")}</label>
        <label><input name="motion" type="checkbox" checked={value.motion} onChange={e => change({ motion: e.target.checked })} /> {t("Opening animation", "ចលនាបើកធៀប")}</label>
      </div>
      <SectionEditor design={design} locale={locale} value={value} sample={sample}
        onChange={sections => change({ sections })} />
    </div>
  );
}
