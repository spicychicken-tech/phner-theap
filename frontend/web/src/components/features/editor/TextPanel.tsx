"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Minus,
  Pipette,
  Plus,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  EDITOR_FONTS,
  ELEMENT_ANIMATIONS,
  SPEED_RATIOS,
  type EditorColors,
  type EditorTextLayer,
} from "@/lib/editor";
import { SpectrumColorPicker } from "./SpectrumColorPicker";

function FontSizeInput({ size, onChange }: { size: number; onChange: (size: number) => void }) {
  const [entry, setEntry] = useState<string | null>(null);
  return (
    <input
      type="number"
      min={10}
      max={96}
      value={entry ?? size}
      onChange={(event) => {
        const { value, valueAsNumber, validity } = event.currentTarget;
        setEntry(value);
        if (value && validity.valid) onChange(valueAsNumber);
      }}
      onBlur={() => setEntry(null)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
      aria-label="Font size"
      className="h-full w-full bg-transparent text-center text-xs font-semibold text-[#1f2433] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
    />
  );
}

interface TextPanelProps {
  isKhmer: boolean;
  layer: EditorTextLayer | null;
  colors: EditorColors;
  onAddLayer: () => void;
  onUpdateLayer: (id: string, patch: Partial<EditorTextLayer>) => void;
}

const NAMED_COLORS: ReadonlyArray<{ hex: string; name: string }> = [
  { hex: "#1F2433", name: "ink black charcoal" },
  { hex: "#48232D", name: "burgundy maroon plum" },
  { hex: "#7A1424", name: "crimson red" },
  { hex: "#B5566B", name: "rose pink" },
  { hex: "#C86B4A", name: "terracotta orange" },
  { hex: "#C9A24B", name: "champagne gold yellow" },
  { hex: "#7A5C1E", name: "bronze brown gold" },
  { hex: "#0F3B31", name: "emerald dark green" },
  { hex: "#2E7D5B", name: "jade green" },
  { hex: "#101A33", name: "midnight navy blue" },
  { hex: "#2F6DB5", name: "ocean blue" },
  { hex: "#5B4B8A", name: "lavender purple" },
  { hex: "#5A6478", name: "slate gray grey" },
  { hex: "#FFFFFF", name: "white ivory" },
];

export function TextPanel({
  isKhmer,
  layer,
  colors,
  onAddLayer,
  onUpdateLayer,
}: TextPanelProps) {
  const [showSpectrum, setShowSpectrum] = useState(false);
  const [colorQuery, setColorQuery] = useState("");

  const designColors = useMemo(
    () =>
      Array.from(
        new Set([
          colors.text,
          colors.main,
          colors.accent,
          colors.ornament,
          colors.background,
        ])
      ),
    [colors]
  );

  const filteredOtherColors = useMemo(() => {
    const q = colorQuery.trim().toLowerCase();
    return NAMED_COLORS.filter((item) => {
      if (designColors.some((d) => d.toLowerCase() === item.hex.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.includes(q) || item.hex.toLowerCase().includes(q)
      );
    });
  }, [colorQuery, designColors]);

  async function handleEyedropper() {
    if (!layer) return;
    const win = window as unknown as {
      EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
    };
    if (win.EyeDropper) {
      try {
        const result = await new win.EyeDropper().open();
        onUpdateLayer(layer.id, { color: result.sRGBHex.toUpperCase() });
        return;
      } catch {
        // User cancelled eyedropper
      }
    }
    setShowSpectrum(true);
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onAddLayer}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#e6d5d9] bg-[#fff7f6] px-4 text-sm font-semibold text-[#48232d] transition hover:bg-[#f9e1e4] cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>{isKhmer ? "បន្ថែមអក្សរថ្មី" : "Add text"}</span>
      </button>

      {!layer ? (
        <div className="rounded-xl border border-dashed border-[#f1dfe2] bg-[#fff7f6] p-4 text-center text-xs text-[#512b35]">
          {isKhmer
            ? "សូមចុចលើអក្សរណាមួយនៅលើផ្ទាំងគំនូរដើម្បីកែសម្រួល"
            : "Click any text on the canvas to edit its wording, font, size, or color."}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor="layer-content" className="mb-1.5 block text-xs font-semibold text-[#48232d]">
              {isKhmer ? "ខ្លឹមសារ" : "Content"}
            </label>
            <textarea
              id="layer-content"
              rows={3}
              maxLength={300}
              value={layer.text}
              onChange={(e) => onUpdateLayer(layer.id, { text: e.target.value })}
              className="w-full rounded-xl border border-[#f1dfe2] bg-white px-3 py-2 text-sm text-[#1f2433] outline-none transition focus:border-[#48232d]"
            />
          </div>

          <div>
            <label htmlFor="layer-font" className="mb-1.5 block text-xs font-semibold text-[#48232d]">
              {isKhmer ? "ពុម្ពអក្សរ" : "Font family"}
            </label>
            <select
              id="layer-font"
              value={layer.fontFamily}
              onChange={(e) =>
                onUpdateLayer(layer.id, { fontFamily: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-[#f1dfe2] bg-white px-3 text-xs font-medium text-[#1f2433] outline-none focus:border-[#48232d]"
            >
              {EDITOR_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                {isKhmer ? "ទំហំ (px)" : "Size (px)"}
              </span>
              <div className="flex h-9 items-center overflow-hidden rounded-xl border border-[#f1dfe2] bg-white">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLayer(layer.id, {
                      fontSize: Math.max(10, layer.fontSize - 1),
                    })
                  }
                  aria-label="Decrease font size"
                  className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <FontSizeInput
                  key={layer.id}
                  size={layer.fontSize}
                  onChange={(fontSize) => onUpdateLayer(layer.id, { fontSize })}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLayer(layer.id, {
                      fontSize: Math.min(96, layer.fontSize + 1),
                    })
                  }
                  aria-label="Increase font size"
                  className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                {isKhmer ? "គម្លាត (px)" : "Spacing (px)"}
              </span>
              <div className="flex h-9 items-center overflow-hidden rounded-xl border border-[#f1dfe2] bg-white">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLayer(layer.id, {
                      letterSpacing: Math.max(-2, layer.letterSpacing - 0.5),
                    })
                  }
                  aria-label="Decrease letter spacing"
                  className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min={-2}
                  max={12}
                  step={0.5}
                  value={layer.letterSpacing}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isNaN(n)) {
                      onUpdateLayer(layer.id, {
                        letterSpacing: Math.min(12, Math.max(-2, n)),
                      });
                    }
                  }}
                  aria-label="Letter spacing"
                  className="h-full w-full bg-transparent text-center text-xs font-semibold text-[#1f2433] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLayer(layer.id, {
                      letterSpacing: Math.min(12, layer.letterSpacing + 0.5),
                    })
                  }
                  aria-label="Increase letter spacing"
                  className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                {isKhmer ? "កម្រាស់" : "Weight"}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#f1dfe2] bg-[#fff7f6] p-1 text-[11px] font-semibold">
                {([400, 600, 700] as const).map((weight) => (
                  <button
                    key={weight}
                    aria-pressed={layer.fontWeight === weight}
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, { fontWeight: weight })
                    }
                    className={`rounded-lg py-1 transition cursor-pointer ${
                      layer.fontWeight === weight
                        ? "bg-[#48232d] text-white"
                        : "text-[#512b35] hover:text-[#48232d]"
                    }`}
                  >
                    {weight === 400 ? "Reg" : weight === 600 ? "Semi" : "Bold"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                {isKhmer ? "តម្រឹម" : "Align"}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#f1dfe2] bg-[#fff7f6] p-1">
                {(
                  [
                    { value: "left", icon: AlignLeft },
                    { value: "center", icon: AlignCenter },
                    { value: "right", icon: AlignRight },
                  ] as const
                ).map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    aria-label={isKhmer ? ({ left: "ឆ្វេង", center: "កណ្ដាល", right: "ស្ដាំ" })[value] : `Align ${value}`}
                    aria-pressed={layer.align === value}
                    type="button"
                    onClick={() => onUpdateLayer(layer.id, { align: value })}
                    className={`flex items-center justify-center rounded-lg py-1.5 transition cursor-pointer ${
                      layer.align === value
                        ? "bg-[#48232d] text-white"
                        : "text-[#512b35] hover:text-[#48232d]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Canva-style Color Picker Section */}
          <div className="space-y-3 border-t border-[#f1dfe2] pt-3">
            <span className="block text-xs font-semibold text-[#1f2433]">
              {isKhmer ? "ពណ៌អក្សរ" : "Text colour"}
            </span>

            {/* Search bar */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5a6478]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={colorQuery}
                onChange={(e) => setColorQuery(e.target.value)}
                placeholder={
                  isKhmer
                    ? 'សាកល្បង "gold" ឬ "#C9A24B"'
                    : 'Try "gold" or "#C9A24B"'
                }
                className="h-9 w-full rounded-xl border border-[#f1dfe2] bg-white pl-8 pr-3 text-xs text-[#1f2433] placeholder:text-[#9ca3af] outline-none focus:border-[#48232d]"
              />
            </div>

            {/* Spectrum + Eyedropper + Active Color */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowSpectrum((prev) => !prev)}
                title={isKhmer ? "បន្ថែមពណ៌ថ្មី" : "Add a new color"}
                aria-label="Open color spectrum"
                style={{
                  background:
                    "conic-gradient(from 0deg, #ff3b30, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)",
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full p-0.5 transition cursor-pointer ${
                  showSpectrum ? "ring-2 ring-[#48232d] ring-offset-2" : ""
                }`}
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-[#1f2433]">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={handleEyedropper}
                title={isKhmer ? "ចាប់យកពណ៌" : "Pick a color from screen"}
                aria-label="Eyedropper color picker"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-[#1f2433] transition hover:border-[#48232d] cursor-pointer"
              >
                <Pipette className="h-4 w-4" aria-hidden="true" />
              </button>

              <span
                style={{ backgroundColor: layer.color }}
                title={layer.color}
                className="ml-auto h-7 w-7 rounded-full border border-black/15"
              />
              <span className="font-mono text-xs uppercase text-[#6b5359]">{layer.color}</span>
            </div>

            {showSpectrum ? (
              <SpectrumColorPicker
                value={layer.color}
                onChange={(hex) => onUpdateLayer(layer.id, { color: hex })}
              />
            ) : null}

            {/* Design colours */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[#5a6478]">
                {isKhmer ? "ពណ៌នៅក្នុងធៀបនេះ" : "Colors in this design"}
              </span>
              <div className="flex flex-wrap gap-2">
                {designColors.map((hex, index) => (
                  <button
                    key={`design-${hex}-${index}`}
                    type="button"
                    onClick={() => onUpdateLayer(layer.id, { color: hex })}
                    style={{ backgroundColor: hex }}
                    title={hex}
                    aria-label={`Set design color ${hex}`}
                    className={`h-8 w-8 rounded-full border transition cursor-pointer ${
                      layer.color.toLowerCase() === hex.toLowerCase()
                        ? "border-[#48232d] ring-2 ring-[#48232d] ring-offset-1"
                        : "border-black/15 hover:scale-105"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Wide Default Colors */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[#5a6478]">
                {isKhmer ? "ពណ៌ផ្សេងៗទៀត" : "More colours"}
              </span>
              <div className="flex flex-wrap gap-2">
                {filteredOtherColors.map((item) => (
                  <button
                    key={item.hex}
                    type="button"
                    onClick={() => onUpdateLayer(layer.id, { color: item.hex })}
                    style={{ backgroundColor: item.hex }}
                    title={`${item.name} (${item.hex})`}
                    aria-label={`Set color ${item.hex}`}
                    className={`h-8 w-8 rounded-full border transition cursor-pointer ${
                      layer.color.toLowerCase() === item.hex.toLowerCase()
                        ? "border-[#48232d] ring-2 ring-[#48232d] ring-offset-1"
                        : "border-black/15 hover:scale-105"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Box & Border (Width, Color, Transparency) */}
          <div className="space-y-3 border-t border-[#f1dfe2] pt-3">
            <span className="block text-xs font-semibold text-[#1f2433]">
              {isKhmer ? "ប្រអប់ និងស៊ុម" : "Box & Border"}
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                  {isKhmer ? "កម្រាស់ស៊ុម (px)" : "Border width"}
                </span>
                <div className="flex h-9 items-center overflow-hidden rounded-xl border border-[#f1dfe2] bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, {
                        borderWidth: Math.max(
                          0,
                          Math.round(((layer.borderWidth ?? 0) - 0.5) * 10) / 10
                        ),
                      })
                    }
                    aria-label="Decrease border width"
                    className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    step={0.5}
                    value={layer.borderWidth ?? 0}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (!Number.isNaN(n)) {
                        onUpdateLayer(layer.id, {
                          borderWidth: Math.min(8, Math.max(0, n)),
                          borderColor: layer.borderColor ?? colors.main,
                        });
                      }
                    }}
                    aria-label="Border width"
                    className="h-full w-full bg-transparent text-center text-xs font-semibold text-[#1f2433] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, {
                        borderWidth: Math.min(
                          8,
                          Math.round(((layer.borderWidth ?? 0) + 0.5) * 10) / 10
                        ),
                        borderColor: layer.borderColor ?? colors.main,
                      })
                    }
                    aria-label="Increase border width"
                    className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#48232d]">
                  {isKhmer ? "កោងជ្រុង (px)" : "Corner radius"}
                </span>
                <div className="flex h-9 items-center overflow-hidden rounded-xl border border-[#f1dfe2] bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, {
                        borderRadius: Math.max(0, (layer.borderRadius ?? 8) - 2),
                      })
                    }
                    aria-label="Decrease corner radius"
                    className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    step={2}
                    value={layer.borderRadius ?? 8}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (!Number.isNaN(n)) {
                        onUpdateLayer(layer.id, {
                          borderRadius: Math.min(24, Math.max(0, n)),
                        });
                      }
                    }}
                    aria-label="Corner radius"
                    className="h-full w-full bg-transparent text-center text-xs font-semibold text-[#1f2433] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, {
                        borderRadius: Math.min(24, (layer.borderRadius ?? 8) + 2),
                      })
                    }
                    aria-label="Increase corner radius"
                    className="flex h-full w-9 items-center justify-center text-[#512b35] transition hover:bg-[#fff7f6] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {(layer.borderWidth ?? 0) > 0 ? (
              <div className="space-y-2.5">
                <div>
                  <span className="mb-1.5 block text-[11px] font-medium text-[#5a6478]">
                    {isKhmer ? "ពណ៌ស៊ុម" : "Border color"}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {designColors.map((hex, index) => {
                      const activeBorder =
                        (layer.borderColor ?? colors.main).toLowerCase() ===
                        hex.toLowerCase();
                      return (
                        <button
                          key={`border-${hex}-${index}`}
                          type="button"
                          onClick={() =>
                            onUpdateLayer(layer.id, { borderColor: hex })
                          }
                          style={{ backgroundColor: hex }}
                          title={hex}
                          aria-label={`Set border color ${hex}`}
                          className={`h-7 w-7 rounded-full border transition cursor-pointer ${
                            activeBorder
                              ? "border-[#48232d] ring-2 ring-[#48232d] ring-offset-1"
                              : "border-black/15 hover:scale-105"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#5a6478]">
                    <span>
                      {isKhmer ? "ភាពថ្លាស៊ុម (Border opacity)" : "Border transparency"}
                    </span>
                    <span className="font-semibold text-[#48232d]">
                      {Math.round((layer.borderOpacity ?? 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round((layer.borderOpacity ?? 1) * 100)}
                    onChange={(e) =>
                      onUpdateLayer(layer.id, {
                        borderOpacity: Number(e.target.value) / 100,
                      })
                    }
                    aria-label="Border transparency"
                    className="w-full accent-[#48232d]"
                  />
                </div>
              </div>
            ) : null}

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#5a6478]">
                <span>{isKhmer ? "ភាពថ្លាផ្ទៃប្រអប់" : "Box fill opacity"}</span>
                <span className="font-semibold text-[#48232d]">
                  {Math.round((layer.backgroundOpacity ?? 0) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round((layer.backgroundOpacity ?? 0) * 100)}
                onChange={(e) =>
                  onUpdateLayer(layer.id, {
                    backgroundColor: layer.backgroundColor ?? "#FFFFFF",
                    backgroundOpacity: Number(e.target.value) / 100,
                  })
                }
                aria-label="Box fill opacity"
                className="w-full accent-[#48232d]"
              />
            </div>
          </div>

          {/* Element Animation (On/Off + Style + Speed) */}
          <div className="space-y-2.5 border-t border-[#f1dfe2] pt-3">
            <span className="block text-xs font-semibold text-[#1f2433]">
              {isKhmer ? "ចលនាធាតុ" : "Element animation"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ELEMENT_ANIMATIONS.map((opt) => {
                const active = (layer.animation ?? "none") === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdateLayer(layer.id, { animation: opt.value })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? "border-[#48232d] bg-[#48232d] text-white"
                        : "border-[#f1dfe2] bg-white text-[#512b35] hover:bg-[#fff7f6]"
                    }`}
                  >
                    {isKhmer ? opt.km : opt.en}
                  </button>
                );
              })}
            </div>

            {(layer.animation ?? "none") !== "none" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#5a6478]">
                  <span>{isKhmer ? "ល្បឿនចលនា" : "Speed ratio"}</span>
                  <span className="font-semibold text-[#48232d]">
                    {(layer.animationSpeed ?? 1).toFixed(2).replace(/\.00$/, "")}x
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#f1dfe2] bg-[#fff7f6] p-1 text-[11px] font-semibold">
                  {SPEED_RATIOS.map((ratio) => {
                    const active = (layer.animationSpeed ?? 1) === ratio;
                    return (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() =>
                          onUpdateLayer(layer.id, { animationSpeed: ratio })
                        }
                        className={`rounded-lg py-1 transition cursor-pointer ${
                          active
                            ? "bg-[#48232d] text-white"
                            : "text-[#512b35] hover:text-[#48232d]"
                        }`}
                      >
                        {ratio}x
                      </button>
                    );
                  })}
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={3}
                  step={0.25}
                  value={layer.animationSpeed ?? 1}
                  onChange={(e) =>
                    onUpdateLayer(layer.id, {
                      animationSpeed: Number(e.target.value),
                    })
                  }
                  aria-label="Animation speed ratio"
                  className="w-full accent-[#48232d]"
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
