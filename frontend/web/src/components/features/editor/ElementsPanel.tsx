"use client";

import { Plus, Sparkles } from "lucide-react";
import { ELEMENT_PRESETS, type ElementPreset } from "@/lib/editor";

interface ElementsPanelProps {
  isKhmer: boolean;
  onAddPreset: (preset: ElementPreset) => void;
}

export function ElementsPanel({ isKhmer, onAddPreset }: ElementsPanelProps) {
  const groups: Array<{
    category: ElementPreset["category"];
    en: string;
    km: string;
  }> = [
    { category: "text", en: "Text & Links", km: "អក្សរ និងតំណភ្ជាប់" },
    { category: "khmer", en: "Khmer Greetings", km: "ពាក្យគោរពអញ្ជើញខ្មែរ" },
    { category: "ornament", en: "Dividers & Motifs", km: "ខ្សែបន្ទាត់ និងក្បាច់លម្អ" },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#f1dfe2] bg-[#fff7f6] px-3 py-2.5 text-xs text-[#512b35]">
        {isKhmer
          ? "ចុចលើធាតុខាងក្រោមដើម្បីបន្ថែមទៅលើធៀបរបស់អ្នក"
          : "Click any element below to add it to your invitation canvas."}
      </div>

      {groups.map((group) => {
        const items = ELEMENT_PRESETS.filter(
          (item) => item.category === group.category
        );
        return (
          <div key={group.category} className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#512b35]">
              <Sparkles className="h-3.5 w-3.5 text-[#a45163]" aria-hidden="true" />
              <span>{isKhmer ? group.km : group.en}</span>
            </h3>

            <div className="grid grid-cols-1 gap-2">
              {items.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onAddPreset(preset)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#f1dfe2] bg-white px-3 py-2.5 text-left transition hover:border-[#48232d] hover:bg-[#fffaf9] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#1f2433]">
                      {isKhmer ? preset.labelKm : preset.labelEn}
                    </p>
                    <p
                      style={{ fontFamily: preset.fontFamily }}
                      className="mt-0.5 truncate text-xs text-[#5a6478]"
                    >
                      {preset.text}
                    </p>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#fff7f6] text-[#48232d]">
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
