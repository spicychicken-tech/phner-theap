"use client";

import {
  ClipboardCopy,
  ClipboardPaste,
  CopyPlus,
  Link2,
  Pencil,
  Trash2,
} from "lucide-react";
import { layerPosition, layerTypography } from "../../../../../shared/src/card-design";
import { useRef, useState } from "react";
import type {
  EditorColors,
  EditorTextLayer,
  PageAnimation,
} from "@/lib/editor";

function hexToRgba(hex: string, opacity = 1): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const alpha = Math.min(1, Math.max(0, opacity));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveAnimationDuration(
  anim: string,
  speedRatio = 1
): string | undefined {
  if (anim === "none") return undefined;
  const safeRatio = Math.min(3, Math.max(0.25, speedRatio || 1));
  const baseMs =
    anim === "float" || anim === "pulse-glow" || anim === "shimmer"
      ? 2600
      : anim === "envelope"
        ? 700
        : anim === "curtain"
          ? 750
          : anim === "type-in"
            ? 650
            : 550;
  return `${Math.round(baseMs / safeRatio)}ms`;
}

interface EditorCanvasProps {
  colors: EditorColors;
  layers: EditorTextLayer[];
  selectedLayerId: string | null;
  zoom: number;
  noPadding?: boolean;
  readOnly?: boolean;
  pageAnimation?: PageAnimation;
  pageAnimationSpeed?: number;
  animReplayKey?: number;
  canDelete: boolean;
  hasCopiedLayer: boolean;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (
    id: string,
    patch: Partial<EditorTextLayer>,
    recordHistory?: boolean
  ) => void;
  onCopyLayer: (id: string) => void;
  onPasteLayer: () => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onBeforeDrag?: () => void;
}

export const BASE_WIDTH = 420;
const BASE_HEIGHT = 588;

function CornerOrnament({
  color,
  className,
}: {
  color: string;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-14 w-14 ${className}`}
    >
      <path
        d="M4 56V14C4 8.477 8.477 4 14 4H56"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 44V18C12 14.686 14.686 12 18 12H44"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="2.5" fill={color} />
    </svg>
  );
}

export function EditorCanvas({
  colors,
  layers,
  selectedLayerId,
  zoom,
  noPadding = false,
  readOnly = false,
  pageAnimation = "none",
  pageAnimationSpeed = 1,
  animReplayKey = 0,
  canDelete,
  hasCopiedLayer,
  onSelectLayer,
  onUpdateLayer,
  onCopyLayer,
  onPasteLayer,
  onDuplicateLayer,
  onDeleteLayer,
  onBeforeDrag,
}: EditorCanvasProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [linkPopoverId, setLinkPopoverId] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const [resizeState, setResizeState] = useState<{
    id: string;
    side: "left" | "right";
    startX: number;
    origWidth: number;
    moved: boolean;
  } | null>(null);

  const scale = zoom / 100;

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>,
    layer: EditorTextLayer
  ) {
    const targetEl = event.target as HTMLElement | null;
    if (
      editingId === layer.id ||
      linkPopoverId === layer.id ||
      targetEl?.closest("textarea, input, button")
    ) {
      return;
    }
    event.stopPropagation();
    onSelectLayer(layer.id);
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragState({
      id: layer.id,
      startX: event.clientX,
      startY: event.clientY,
      origX: layer.x,
      origY: layer.y,
      moved: false,
    });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (resizeState && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width === 0) return;
      if (!resizeState.moved) {
        if (Math.abs(event.clientX - resizeState.startX) < 2) return;
        onBeforeDrag?.();
        setResizeState((prev) => (prev ? { ...prev, moved: true } : null));
      }
      const deltaPercent =
        ((event.clientX - resizeState.startX) / rect.width) * 100 * 2;
      const signedDelta =
        resizeState.side === "right" ? deltaPercent : -deltaPercent;
      const nextWidth = Math.min(
        100,
        Math.max(15, Math.round(resizeState.origWidth + signedDelta))
      );
      onUpdateLayer(resizeState.id, { width: nextWidth }, false);
      return;
    }

    if (!dragState || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (!dragState.moved) {
      const dist =
        Math.abs(event.clientX - dragState.startX) +
        Math.abs(event.clientY - dragState.startY);
      if (dist < 2) return;
      onBeforeDrag?.();
      setDragState((prev) => (prev ? { ...prev, moved: true } : null));
    }

    const deltaXPercent = ((event.clientX - dragState.startX) / rect.width) * 100;
    const deltaYPercent = ((event.clientY - dragState.startY) / rect.height) * 100;

    let nextX = Math.min(95, Math.max(5, Math.round((dragState.origX + deltaXPercent) * 10) / 10));
    let nextY = Math.min(95, Math.max(5, Math.round((dragState.origY + deltaYPercent) * 10) / 10));

    const snapX = Math.abs(nextX - 50) <= 1.5;
    const snapY = Math.abs(nextY - 50) <= 1.5;
    if (snapX) nextX = 50;
    if (snapY) nextY = 50;
    setSnapGuides({ x: snapX, y: snapY });

    onUpdateLayer(dragState.id, { x: nextX, y: nextY }, false);
  }

  function handlePointerUp() {
    setDragState(null);
    setResizeState(null);
    setSnapGuides({ x: false, y: false });
  }

  function handleResizeStart(
    event: React.PointerEvent<HTMLButtonElement>,
    layer: EditorTextLayer,
    side: "left" | "right"
  ) {
    event.stopPropagation();
    onSelectLayer(layer.id);
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizeState({
      id: layer.id,
      side,
      startX: event.clientX,
      origWidth: layer.width,
      moved: false,
    });
  }

  return (
    <div
      className={`flex items-center justify-center ${noPadding ? "p-0" : "p-4 sm:p-8"}`}
      onClick={() => {
        onSelectLayer(null);
        setEditingId(null);
        setLinkPopoverId(null);
      }}
    >
      <div
        style={{
          width: BASE_WIDTH * scale,
          height: BASE_HEIGHT * scale,
        }}
        className="relative shrink-0 transition-[width,height] duration-150"
      >
        <div
          key={`card-${animReplayKey}-${pageAnimation}-${pageAnimationSpeed}`}
          ref={cardRef}
          style={{
            width: BASE_WIDTH,
            height: BASE_HEIGHT,
            // Keep the fitted size when entrance animations change transform.
            scale,
            transformOrigin: "top left",
            backgroundColor: colors.background,
            color: colors.text,
            animationDuration: resolveAnimationDuration(
              pageAnimation,
              pageAnimationSpeed
            ),
          }}
          className={`relative overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(31,36,51,0.16)] ring-1 ring-black/10 select-none ${
            pageAnimation !== "none" ? `anim-el-${pageAnimation}` : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer(null);
            setEditingId(null);
            setLinkPopoverId(null);
          }}
        >
          {/* Inner decorative frame */}
          <div
            aria-hidden="true"
            style={{ borderColor: colors.main }}
            className="pointer-events-none absolute inset-4 rounded-xl border opacity-45"
          />

          {/* Smart center snap guides while dragging */}
          {snapGuides.x ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px bg-[#48232d]/45"
            />
          ) : null}
          {snapGuides.y ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px bg-[#48232d]/45"
            />
          ) : null}

          <CornerOrnament color={colors.ornament} className="top-3 left-3" />
          <CornerOrnament
            color={colors.ornament}
            className="top-3 right-3 rotate-90"
          />
          <CornerOrnament
            color={colors.ornament}
            className="bottom-3 left-3 -rotate-90"
          />
          <CornerOrnament
            color={colors.ornament}
            className="bottom-3 right-3 rotate-180"
          />

          {layers.map((layer, index) => {
            const isSelected = !readOnly && layer.id === selectedLayerId;
            const isEditing = layer.id === editingId;
            const isLinkOpen = layer.id === linkPopoverId;
            const toolbarBelow = layer.y < 16;
            const elAnim = layer.animation ?? "none";
            const elSpeed = layer.animationSpeed ?? 1;
            const animClass =
              !isEditing && elAnim !== "none" ? `anim-el-${elAnim}` : "";
            const isLoopAnim =
              elAnim === "float" ||
              elAnim === "pulse-glow" ||
              elAnim === "shimmer";
            const borderWidth = layer.borderWidth ?? 0;
            const borderOpacity = layer.borderOpacity ?? 1;
            const bgOpacity = layer.backgroundOpacity ?? 0;
            const hasBoxStyle = borderWidth > 0 || bgOpacity > 0;

            return (
              <div
                key={layer.id}
                onPointerDown={(e) => handlePointerDown(e, layer)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(layer.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(layer.id);
                  setLinkPopoverId(null);
                  setEditingId(layer.id);
                }}
                style={layerPosition(layer)}
                className={`absolute touch-none transition-all duration-150 ${
                  isEditing || isSelected ? "z-20" : ""
                }`}
              >
                <div
                  key={`${layer.id}-${animReplayKey}-${elAnim}-${elSpeed}`}
                  style={{
                    ...layerTypography(layer),
                    borderRadius: `${layer.borderRadius ?? 8}px`,
                    border:
                      borderWidth > 0
                        ? `${borderWidth}px solid ${hexToRgba(
                            layer.borderColor ?? colors.main,
                            borderOpacity
                          )}`
                        : undefined,
                    backgroundColor:
                      !isEditing && bgOpacity > 0
                        ? hexToRgba(
                            layer.backgroundColor ?? colors.background,
                            bgOpacity
                          )
                        : undefined,
                    animationDuration:
                      !isEditing && elAnim !== "none"
                        ? resolveAnimationDuration(elAnim, elSpeed)
                        : undefined,
                    animationDelay:
                      !isEditing && elAnim !== "none" && !isLoopAnim
                        ? `${index * 70}ms`
                        : undefined,
                  }}
                  className={`relative rounded-lg leading-snug transition-all duration-150 ${
                    hasBoxStyle ? "min-h-[38px] px-3 py-2" : "px-2 py-1"
                  } ${animClass} ${
                    isEditing
                      ? "cursor-text ring-2 ring-[#e7b5c0] shadow-[0_0_0_1.5px_#48232d] bg-white/95"
                      : isSelected
                        ? "cursor-move ring-2 ring-[#e7b5c0] shadow-[0_0_0_1.5px_#48232d]"
                        : "cursor-pointer hover:ring-1 hover:ring-[#e7b5c0]/80"
                  }`}
                >
                {/* Left & Right Width Resize Handles */}
                {isSelected && !isEditing ? (
                  <>
                    <button
                      type="button"
                      onPointerDown={(e) => handleResizeStart(e, layer, "left")}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Resize width left"
                      title="Drag to resize width"
                      className="absolute top-1/2 -left-2 z-30 h-5 w-2 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#48232d] bg-white shadow-sm transition hover:scale-125"
                    />
                    <button
                      type="button"
                      onPointerDown={(e) => handleResizeStart(e, layer, "right")}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Resize width right"
                      title="Drag to resize width"
                      className="absolute top-1/2 -right-2 z-30 h-5 w-2 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#48232d] bg-white shadow-sm transition hover:scale-125"
                    />
                  </>
                ) : null}

                {/* Floating top-right element toolbar */}
                {isSelected && !isEditing ? (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className={`editor-toolbar-enter absolute right-0 z-30 flex items-center gap-0.5 rounded-full border border-[#ead7db] bg-white/95 px-1.5 py-1 text-[#48232d] shadow-lg backdrop-blur-md ${
                      toolbarBelow ? "top-full mt-2" : "-top-11"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setLinkPopoverId(null);
                        setEditingId(layer.id);
                      }}
                      title="Edit text"
                      aria-label="Edit text"
                      className="rounded-lg p-1.5 transition hover:bg-[#fff7f6] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyLayer(layer.id)}
                      title="Copy (Ctrl+C)"
                      aria-label="Copy element"
                      className="rounded-lg p-1.5 transition hover:bg-[#fff7f6] cursor-pointer"
                    >
                      <ClipboardCopy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!hasCopiedLayer}
                      onClick={onPasteLayer}
                      title="Paste (Ctrl+V)"
                      aria-label="Paste element"
                      className="rounded-lg p-1.5 transition hover:bg-[#fff7f6] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateLayer(layer.id)}
                      title="Duplicate"
                      aria-label="Duplicate element"
                      className="rounded-lg p-1.5 transition hover:bg-[#fff7f6] cursor-pointer"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLinkPopoverId((prev) =>
                          prev === layer.id ? null : layer.id
                        )
                      }
                      title="Link URL"
                      aria-label="Link URL"
                      className={`rounded-lg p-1.5 transition cursor-pointer ${
                        layer.href
                          ? "bg-[#f9e1e4] text-[#48232d]"
                          : "hover:bg-[#fff7f6]"
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!canDelete}
                      onClick={() => onDeleteLayer(layer.id)}
                      title="Delete"
                      aria-label="Delete element"
                      className="rounded-lg p-1.5 text-[#c0392b] transition hover:bg-red-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}

                {/* Inline Link URL Popover */}
                {isSelected && isLinkOpen ? (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-full right-0 z-40 mt-2 w-60 rounded-xl border border-[#f1dfe2] bg-white p-2.5 text-left shadow-lg"
                  >
                    <label className="mb-1 block text-[11px] font-semibold text-[#48232d]">
                      Link URL (optional)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="url"
                        value={layer.href ?? ""}
                        placeholder="https://maps.google.com/..."
                        onChange={(e) =>
                          onUpdateLayer(
                            layer.id,
                            { href: e.target.value || undefined },
                            false
                          )
                        }
                        className="h-8 flex-1 rounded-lg border border-[#f1dfe2] px-2 text-xs text-[#1f2433] outline-none focus:border-[#48232d]"
                      />
                      <button
                        type="button"
                        onClick={() => setLinkPopoverId(null)}
                        className="h-8 rounded-lg bg-[#48232d] px-2.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : null}

                {isEditing ? (
                  <textarea
                    autoFocus
                    rows={2}
                    maxLength={300}
                    value={layer.text}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      onUpdateLayer(layer.id, { text: e.target.value })
                    }
                    onBlur={() => setEditingId(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    style={{
                      ...layerTypography(layer),
                    }}
                    className="w-full resize-none bg-transparent outline-none"
                  />
                ) : (
                  <span
                    className={`block whitespace-pre-wrap break-words ${
                      layer.href ? "underline decoration-1 underline-offset-4" : ""
                    }`}
                  >
                    {layer.text || (readOnly ? "" : "Double-click to edit")}
                  </span>
                )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
