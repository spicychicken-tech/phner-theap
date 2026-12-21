"use client";

import { useEffect, useRef, useState } from "react";

interface SpectrumColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 0, s: 100, v: 50 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

function hsvToHex(h: number, s: number, v: number): string {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function SpectrumColorPicker({
  value,
  onChange,
}: SpectrumColorPickerProps) {
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState(value.toUpperCase());
  const areaRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    setHsv(hexToHsv(value));
    setHexInput(value.toUpperCase());
  }, [value]);

  function pickFromArea(clientX: number, clientY: number) {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const v = Math.min(100, Math.max(0, 100 - ((clientY - rect.top) / rect.height) * 100));
    const next = { ...hsv, s, v };
    setHsv(next);
    const hex = hsvToHex(next.h, next.s, next.v);
    setHexInput(hex);
    onChange(hex);
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-[#f1dfe2] bg-[#fffaf9] p-3">
      {/* 2D Saturation / Brightness Spectrum Box */}
      <div
        ref={areaRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          pickFromArea(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) pickFromArea(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        style={{
          backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
          backgroundImage:
            "linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, transparent)",
        }}
        className="relative h-32 w-full cursor-crosshair touch-none rounded-lg ring-1 ring-black/10"
      >
        <span
          style={{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: value,
          }}
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm ring-1 ring-black/30"
        />
      </div>

      {/* Rainbow Hue Spectrum Slider */}
      <input
        type="range"
        min={0}
        max={359}
        value={hsv.h}
        aria-label="Hue spectrum"
        onChange={(e) => {
          const h = Number(e.target.value);
          const next = { ...hsv, h };
          setHsv(next);
          const hex = hsvToHex(next.h, next.s, next.v);
          setHexInput(hex);
          onChange(hex);
        }}
        style={{
          background:
            "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
        }}
        className="h-3 w-full cursor-pointer appearance-none rounded-full outline-none ring-1 ring-black/10 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:shadow"
      />

      {/* Preview Swatch + Hex Input */}
      <div className="flex items-center gap-2">
        <span
          style={{ backgroundColor: value }}
          className="h-7 w-7 shrink-0 rounded-lg border border-black/15"
        />
        <input
          type="text"
          value={hexInput}
          maxLength={7}
          aria-label="Hex color code"
          onChange={(e) => {
            const raw = e.target.value.toUpperCase();
            setHexInput(raw);
            if (/^#[0-9A-F]{6}$/.test(raw)) {
              setHsv(hexToHsv(raw));
              onChange(raw);
            }
          }}
          className="h-7 flex-1 rounded-lg border border-[#f1dfe2] bg-white px-2 font-mono text-xs text-[#1f2433] outline-none focus:border-[#48232d]"
        />
      </div>
    </div>
  );
}
