import { useState } from "react";
import {
  EDITOR_FONTS,
  layerPosition,
  layerTypography,
  makeTemplate,
  type EditorDesign,
  type EditorTextLayer,
} from "../../../../shared/src/card-design";
import { TEMPLATE_PALETTES } from "../../../../shared/src/palettes";

export function TemplateDesigner({
  design,
  onChange,
  t,
}: {
  design: EditorDesign;
  onChange: (design: EditorDesign) => void;
  t: (en: string, km: string) => string;
}) {
  const [selected, select] = useState("layer-title");
  const layer = design.layers.find((item) => item.id === selected) ?? design.layers[0];
  const labels = new Map([
    ["layer-title", t("Invitation title", "ចំណងជើងធៀប")],
    ["layer-ceremony", t("Event name", "ឈ្មោះកម្មវិធី")],
    ["layer-date", t("Date and time", "កាលបរិច្ឆេទ និងម៉ោង")],
    ["layer-venue", t("Venue", "ទីកន្លែង")],
  ]);
  function update(patch: Partial<EditorTextLayer>) {
    onChange({
      ...design,
      layers: design.layers.map((item) => (item.id === layer.id ? { ...item, ...patch } : item)),
    });
  }
  const control = "w-full min-w-0 rounded-lg border border-[#DCE6DF] bg-white px-2 py-1.5 text-sm";
  return (
    <fieldset className="min-w-0 rounded-xl border border-[#DCE6DF] p-3 sm:col-span-2">
      <legend className="px-2 font-semibold">{t("Invitation design", "ការរចនាធៀប")}</legend>
      <p className="mb-3 text-xs leading-relaxed text-[#52685e]">
        {t(
          "Choose a line to style it. Each host gets a separate copy with their event details.",
          "ជ្រើសរើសបន្ទាត់ដើម្បីកែរចនាប័ទ្ម។ ម្ចាស់កម្មវិធីនីមួយៗទទួលបានច្បាប់ចម្លងផ្ទាល់ខ្លួន។"
        )}
      </p>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <div className="mx-auto w-full max-w-[260px] [container-type:inline-size]">
          <div className="relative aspect-[5/7] overflow-hidden rounded-xl shadow-sm">
            <div
              style={{
                width: 420,
                height: 588,
                scale: "calc(100cqw / 420px)",
                background: design.colors.background,
              }}
              className="absolute origin-top-left"
            >
              <div
                className="absolute inset-4 rounded-xl border opacity-45"
                style={{ borderColor: design.colors.main }}
              />
              {design.layers.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item.id)}
                  className="absolute cursor-pointer whitespace-pre-wrap rounded-lg px-2 py-1 leading-snug break-words hover:outline"
                  style={{
                    ...layerPosition(item),
                    ...layerTypography(item),
                    outline: item.id === layer.id ? "2px dashed currentColor" : undefined,
                  }}
                >
                  {labels.get(item.id) ?? item.text}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid min-w-0 gap-2 text-xs">
          <label>
            {t("Color palette", "ក្ដារពណ៌")}
            <select
              className={control}
              value={design.paletteId}
              onChange={(e) => {
                const palette = TEMPLATE_PALETTES.find((p) => p.id === e.target.value);
                if (!palette) return;
                const base = makeTemplate(palette);
                onChange({
                  ...design,
                  paletteId: palette.id,
                  colors: { ...palette.colors },
                  layers: design.layers.map((item) => ({
                    ...item,
                    color: base.layers.find((l) => l.id === item.id)?.color ?? item.color,
                  })),
                });
              }}
            >
              {TEMPLATE_PALETTES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Text block", "អត្ថបទ")}
            <select className={control} value={layer.id} onChange={(e) => select(e.target.value)}>
              {design.layers.map((item) => (
                <option key={item.id} value={item.id}>
                  {labels.get(item.id) ?? t("Message", "សារ")}
                </option>
              ))}
            </select>
          </label>
          {!labels.has(layer.id) && (
            <label>
              {t("Message", "សារ")}
              <textarea
                className={control}
                value={layer.text}
                maxLength={300}
                onChange={(e) => update({ text: e.target.value })}
              />
            </label>
          )}
          <label>
            {t("Font", "ពុម្ពអក្សរ")}
            <select
              className={control}
              value={layer.fontFamily}
              onChange={(e) => update({ fontFamily: e.target.value })}
            >
              {EDITOR_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label>
              {t("Text color", "ពណ៌អក្សរ")}
              <input
                type="color"
                value={layer.color}
                onChange={(e) => update({ color: e.target.value })}
              />
            </label>
            <label>
              {t("Background", "ផ្ទៃខាងក្រោយ")}
              <input
                type="color"
                value={design.colors.background}
                onChange={(e) =>
                  onChange({ ...design, colors: { ...design.colors, background: e.target.value } })
                }
              />
            </label>
          </div>
          {(
            [
              ["fontSize", t("Size", "ទំហំ"), 10, 96],
              ["x", t("Horizontal", "ផ្ដេក"), 0, 100],
              ["y", t("Vertical", "បញ្ឈរ"), 0, 100],
              ["width", t("Width", "ទទឹង"), 15, 100],
            ] as const
          ).map(([key, label, min, max]) => (
            <label key={key}>
              {label} · {layer[key]}
              {key === "fontSize" ? "px" : "%"}
              <input
                type="range"
                className="w-full accent-[#0F3B31]"
                min={min}
                max={max}
                value={layer[key]}
                onChange={(e) => update({ [key]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
