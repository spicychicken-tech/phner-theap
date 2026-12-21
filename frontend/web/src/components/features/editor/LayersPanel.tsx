"use client";

import { ArrowDown, ArrowUp, Copy, Trash2, Type } from "lucide-react";
import type { EditorTextLayer } from "@/lib/editor";

interface LayersPanelProps {
  isKhmer: boolean;
  layers: EditorTextLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onMoveLayer: (id: string, direction: "up" | "down") => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

export function LayersPanel({
  isKhmer,
  layers,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  onDuplicateLayer,
  onDeleteLayer,
}: LayersPanelProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-[#5a6478]">
        {isKhmer
          ? "ចុចលើស្រទាប់ណាមួយដើម្បីជ្រើស និងរៀបចំលំដាប់"
          : "Select a layer to edit or reorder it on the canvas."}
      </p>

      <ul className="space-y-2">
        {layers.map((layer, index) => {
          const active = layer.id === selectedLayerId;
          return (
            <li
              key={layer.id}
              onClick={() => onSelectLayer(layer.id)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition cursor-pointer ${
                active
                  ? "border-[#48232d] bg-[#fff7f6] ring-1 ring-[#48232d]"
                  : "border-[#f1dfe2] bg-white hover:border-[#d9b8bf]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Type className="h-3.5 w-3.5 shrink-0 text-[#a45163]" />
                <span className="truncate text-xs font-medium text-[#1f2433]">
                  {layer.text || (isKhmer ? "អក្សរទទេ" : "Empty text")}
                </span>
              </div>

              <div
                className="flex shrink-0 items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onMoveLayer(layer.id, "up")}
                  aria-label="Move layer up"
                  className="rounded-md p-1 text-[#5a6478] hover:bg-[#f9e1e4] hover:text-[#48232d] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === layers.length - 1}
                  onClick={() => onMoveLayer(layer.id, "down")}
                  aria-label="Move layer down"
                  className="rounded-md p-1 text-[#5a6478] hover:bg-[#f9e1e4] hover:text-[#48232d] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateLayer(layer.id)}
                  aria-label="Duplicate layer"
                  className="rounded-md p-1 text-[#5a6478] hover:bg-[#f9e1e4] hover:text-[#48232d] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={layers.length <= 1}
                  onClick={() => onDeleteLayer(layer.id)}
                  aria-label="Delete layer"
                  className="rounded-md p-1 text-[#c0392b] hover:bg-red-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
