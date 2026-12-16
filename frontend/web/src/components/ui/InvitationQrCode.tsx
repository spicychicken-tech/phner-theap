"use client";

import { useMemo } from "react";
import { generateQrMatrix, renderQrSvgString } from "@/lib/qr-code";

export interface InvitationQrCodeProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  quietZone?: number;
  label?: string;
  className?: string;
}

export function InvitationQrCode({
  value,
  size = 220,
  fgColor = "#48232d",
  bgColor = "#ffffff",
  quietZone = 4,
  label = "Invitation QR Code",
  className = "",
}: InvitationQrCodeProps) {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  const totalModules = matrix.size + quietZone * 2;

  const pathD = useMemo(() => {
    const parts: string[] = [];
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.modules[r][c]) {
          parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
        }
      }
    }
    return parts.join("");
  }, [matrix, quietZone]);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl border border-[#efe2e5] bg-white p-3 shadow-2xs ${className}`}
    >
      <svg
        role="img"
        aria-label={label}
        width={size}
        height={size}
        viewBox={`0 0 ${totalModules} ${totalModules}`}
        shapeRendering="crispEdges"
        className="block rounded-xl"
      >
        <rect width={totalModules} height={totalModules} fill={bgColor} />
        <path d={pathD} fill={fgColor} />
      </svg>
    </div>
  );
}

export function downloadQrSvg(value: string, filename: string): void {
  const svg = renderQrSvgString(value, {
    fgColor: "#48232d",
    bgColor: "#ffffff",
    quietZone: 4,
  });
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".svg") ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadQrPng(
  value: string,
  filename: string,
  pixelSize = 1024
): void {
  const matrix = generateQrMatrix(value);
  const quietZone = 4;
  const totalModules = matrix.size + quietZone * 2;
  const scale = Math.max(1, Math.floor(pixelSize / totalModules));
  const canvasSize = totalModules * scale;

  const canvas = document.createElement("canvas");
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = "#48232d";
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) {
        ctx.fillRect(
          (c + quietZone) * scale,
          (r + quietZone) * scale,
          scale,
          scale
        );
      }
    }
  }

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, "image/png");
}
