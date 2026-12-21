"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import {
  TEMPLATE_PALETTES,
  type EditorColors,
  type TemplatePalette,
} from "@/lib/editor";
import { SpectrumColorPicker } from "./SpectrumColorPicker";

interface ColorPanelProps {
  isKhmer: boolean;
  paletteId: string;
  colors: EditorColors;
  onSelectPalette: (palette: TemplatePalette) => void;
  onChangeColor: (key: keyof EditorColors, value: string) => void;
}

const COLOR_ROLES: Array<{
  key: keyof EditorColors;
  en: string;
  km: string;
}> = [
  { key: "background", en: "Card background", km: "ផ្ទៃខាងក្រោយ" },
  { key: "main", en: "Primary accent", km: "ពណ៌ចម្បង" },
  { key: "accent", en: "Secondary accent", km: "ពណ៌បន្ទាប់" },
  { key: "text", en: "Default text", km: "ពណ៌អក្សរ" },
  { key: "ornament", en: "Corner ornaments", km: "ក្បាច់លម្អ" },
];

export function ColorPanel({
  isKhmer,
  paletteId,
  colors,
  onSelectPalette,
  onChangeColor,
}: ColorPanelProps) {
  const [activeRole, setActiveRole] = useState<keyof EditorColors | null>(null);
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#512b35]">
          {isKhmer ? "កញ្ចប់ពណ៌គំរូ" : "Curated palettes"}
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {TEMPLATE_PALETTES.map((palette) => {
            const active = palette.id === paletteId;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => onSelectPalette(palette)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                  active
                    ? "border-[#48232d] bg-[#fff7f6] ring-1 ring-[#48232d]"
                    : "border-[#f1dfe2] bg-white hover:border-[#d9b8bf]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-[#1f2433]">
                      {palette.name}
                    </span>
                    {active ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#48232d]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="text-[11px] text-[#5a6478]">{palette.mood}</p>
                </div>

                <div className="flex shrink-0 items-center -space-x-1">
                  {Object.values(palette.colors).map((hex, i) => (
                    <span
                      key={`${palette.id}-${i}`}
                      style={{ backgroundColor: hex }}
                      className="h-4 w-4 rounded-full border border-black/15"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#f1dfe2] pt-4">
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#512b35]">
          {isKhmer ? "កំណត់ពណ៌ផ្ទាល់ខ្លួន" : "Custom colours"}
        </h3>
        <div className="space-y-2">
          {COLOR_ROLES.map((role) => {
            const isOpen = activeRole === role.key;
            return (
              <div
                key={role.key}
                className="rounded-xl border border-[#f1dfe2] bg-white px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveRole((prev) =>
                      prev === role.key ? null : role.key
                    )
                  }
                  className="flex w-full items-center justify-between text-xs font-medium text-[#1f2433] cursor-pointer"
                >
                  <span>{isKhmer ? role.km : role.en}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#5a6478] uppercase">
                      {colors[role.key]}
                    </span>
                    <span
                      style={{ backgroundColor: colors[role.key] }}
                      className="h-6 w-7 rounded-md border border-black/15"
                    />
                  </div>
                </button>
                {isOpen ? (
                  <div className="mt-2.5">
                    <SpectrumColorPicker
                      value={colors[role.key]}
                      onChange={(hex) => onChangeColor(role.key, hex)}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
