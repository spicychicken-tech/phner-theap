"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  Layers,
  Loader2,
  Palette,
  Play,
  Redo2,
  Save,
  Smartphone,
  Sparkles,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createStarterDesign,
  PAGE_ANIMATIONS,
  saveDemoDesign,
  saveInvitationDesign,
  SPEED_RATIOS,
  type EditableInvitation,
  type EditorColors,
  type EditorDesign,
  type EditorTextLayer,
  type ElementPreset,
  type PageAnimation,
  type TemplatePalette,
} from "@/lib/editor";
import { ColorPanel } from "./ColorPanel";
import { EditorCanvas } from "./EditorCanvas";
import { ElementsPanel } from "./ElementsPanel";
import { LayersPanel } from "./LayersPanel";
import { TextPanel } from "./TextPanel";

type EditorTab = "elements" | "text" | "colours" | "layers";

interface TemplateEditorProps {
  locale: "en" | "km";
  invitation: EditableInvitation;
  isDemo?: boolean;
}

const ZOOM_LEVELS = [75, 100, 125] as const;

export function TemplateEditor({
  locale,
  invitation,
  isDemo = false,
}: TemplateEditorProps) {
  const isKhmer = locale === "km";
  const [design, setDesign] = useState<EditorDesign>(() =>
    createStarterDesign(invitation)
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("text");
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    () => design.layers[0]?.id ?? null
  );
  const [zoom, setZoom] = useState<number>(100);
  const [phoneFrame, setPhoneFrame] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [animReplayKey, setAnimReplayKey] = useState(0);
  const [past, setPast] = useState<EditorDesign[]>([]);
  const [future, setFuture] = useState<EditorDesign[]>([]);
  const copiedLayerRef = useRef<EditorTextLayer | null>(null);
  const [hasCopiedLayer, setHasCopiedLayer] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedLayer =
    design.layers.find((layer) => layer.id === selectedLayerId) ?? null;

  const markDirty = useCallback(() => {
    setDirty(true);
    setSaveMessage(null);
    setSaveError(null);
  }, []);

  const pushHistory = useCallback((snapshot: EditorDesign) => {
    setPast((prev) => [...prev.slice(-29), snapshot]);
    setFuture([]);
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [design, ...f]);
      setDesign(previous);
      markDirty();
      return prev.slice(0, -1);
    });
  }, [design, markDirty]);

  const handleRedo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const [next, ...rest] = prev;
      setPast((p) => [...p.slice(-29), design]);
      setDesign(next);
      markDirty();
      return rest;
    });
  }, [design, markDirty]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "Escape" && previewOpen) {
        event.preventDefault();
        setPreviewOpen(false);
        return;
      }

      if (
        selectedLayer &&
        (event.key === "ArrowUp" ||
          event.key === "ArrowDown" ||
          event.key === "ArrowLeft" ||
          event.key === "ArrowRight")
      ) {
        event.preventDefault();
        const step = event.shiftKey ? 4 : 0.5;
        const dx =
          event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        const dy =
          event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
        pushHistory(design);
        setDesign((prev) => ({
          ...prev,
          layers: prev.layers.map((l) =>
            l.id === selectedLayer.id
              ? {
                  ...l,
                  x: Math.min(95, Math.max(5, Math.round((l.x + dx) * 10) / 10)),
                  y: Math.min(95, Math.max(5, Math.round((l.y + dy) * 10) / 10)),
                }
              : l
          ),
        }));
        markDirty();
        return;
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedLayer &&
        design.layers.length > 1
      ) {
        event.preventDefault();
        pushHistory(design);
        setDesign((prev) => {
          const remaining = prev.layers.filter((l) => l.id !== selectedLayer.id);
          setSelectedLayerId(remaining[0]?.id ?? null);
          return { ...prev, layers: remaining };
        });
        markDirty();
        return;
      }

      if (!(event.ctrlKey || event.metaKey)) return;

      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        handleRedo();
      } else if (key === "c" && selectedLayer) {
        event.preventDefault();
        copiedLayerRef.current = { ...selectedLayer };
        setHasCopiedLayer(true);
      } else if (key === "v" && copiedLayerRef.current) {
        event.preventDefault();
        if (design.layers.length >= 30) return;
        const source = copiedLayerRef.current;
        const newId = `layer-${Date.now()}`;
        const pasted: EditorTextLayer = {
          ...source,
          id: newId,
          x: Math.min(92, source.x + 4),
          y: Math.min(92, source.y + 4),
        };
        pushHistory(design);
        setDesign((prev) => ({
          ...prev,
          layers: [...prev.layers, pasted],
        }));
        setSelectedLayerId(newId);
        setActiveTab("text");
        markDirty();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [design, handleRedo, handleUndo, markDirty, previewOpen, pushHistory, selectedLayer]);

  function handleSelectLayer(id: string | null) {
    setSelectedLayerId(id);
    if (id) setActiveTab("text");
  }

  function handleUpdateLayer(
    id: string,
    patch: Partial<EditorTextLayer>,
    recordHistory = true
  ) {
    if (recordHistory) {
      pushHistory(design);
    }
    setDesign((prev) => ({
      ...prev,
      layers: prev.layers.map((layer) =>
        layer.id === id ? { ...layer, ...patch } : layer
      ),
    }));
    markDirty();
  }

  function handleAddLayer() {
    if (design.layers.length >= 30) return;
    pushHistory(design);
    const newId = `layer-${Date.now()}`;
    const newLayer: EditorTextLayer = {
      id: newId,
      text: isKhmer ? "អក្សរថ្មី" : "New text",
      x: 50,
      y: 50,
      width: 75,
      fontFamily: "Kantumruy Pro, sans-serif",
      fontSize: 16,
      fontWeight: 600,
      color: design.colors.text,
      align: "center",
      letterSpacing: 0,
    };
    setDesign((prev) => ({
      ...prev,
      layers: [...prev.layers, newLayer],
    }));
    setSelectedLayerId(newId);
    setActiveTab("text");
    markDirty();
  }

  function handleCopyLayer(id: string) {
    const source = design.layers.find((l) => l.id === id);
    if (!source) return;
    copiedLayerRef.current = { ...source };
    setHasCopiedLayer(true);
  }

  function handlePasteLayer() {
    if (!copiedLayerRef.current || design.layers.length >= 30) return;
    const source = copiedLayerRef.current;
    const newId = `layer-${Date.now()}`;
    const pasted: EditorTextLayer = {
      ...source,
      id: newId,
      x: Math.min(92, source.x + 4),
      y: Math.min(92, source.y + 4),
    };
    pushHistory(design);
    setDesign((prev) => ({
      ...prev,
      layers: [...prev.layers, pasted],
    }));
    setSelectedLayerId(newId);
    setActiveTab("text");
    markDirty();
  }

  function handleAddPreset(preset: ElementPreset) {
    if (design.layers.length >= 30) return;
    pushHistory(design);
    const newId = `layer-${Date.now()}`;
    const newLayer: EditorTextLayer = {
      id: newId,
      text: preset.text,
      x: 50,
      y: 50,
      width: 80,
      fontFamily: preset.fontFamily,
      fontSize: preset.fontSize,
      fontWeight: preset.fontWeight,
      color:
        preset.category === "ornament" ? design.colors.ornament : design.colors.text,
      align: "center",
      letterSpacing: preset.letterSpacing,
      href: preset.href,
      borderWidth: preset.borderWidth,
      borderColor: preset.borderWidth ? design.colors.main : undefined,
      borderOpacity: preset.borderOpacity,
      borderRadius: preset.borderRadius,
    };
    setDesign((prev) => ({
      ...prev,
      layers: [...prev.layers, newLayer],
    }));
    setSelectedLayerId(newId);
    setActiveTab("text");
    markDirty();
  }

  function handleDuplicateLayer(id: string) {
    if (design.layers.length >= 30) return;
    const source = design.layers.find((l) => l.id === id);
    if (!source) return;
    pushHistory(design);
    const newId = `layer-${Date.now()}`;
    const copy: EditorTextLayer = {
      ...source,
      id: newId,
      y: Math.min(92, source.y + 6),
    };
    setDesign((prev) => ({
      ...prev,
      layers: [...prev.layers, copy],
    }));
    setSelectedLayerId(newId);
    markDirty();
  }

  function handleDeleteLayer(id: string) {
    if (design.layers.length <= 1) return;
    pushHistory(design);
    setDesign((prev) => {
      const remaining = prev.layers.filter((l) => l.id !== id);
      if (selectedLayerId === id) {
        setSelectedLayerId(remaining[0]?.id ?? null);
      }
      return { ...prev, layers: remaining };
    });
    markDirty();
  }

  function handleMoveLayer(id: string, direction: "up" | "down") {
    const index = design.layers.findIndex((l) => l.id === id);
    if (index < 0) return;
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= design.layers.length) return;
    pushHistory(design);
    setDesign((prev) => {
      const next = [...prev.layers];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, layers: next };
    });
    markDirty();
  }

  function handleSelectPalette(palette: TemplatePalette) {
    pushHistory(design);
    setDesign((prev) => ({
      ...prev,
      paletteId: palette.id,
      colors: { ...palette.colors },
      layers: prev.layers.map((layer) => {
        if (layer.color.toLowerCase() === prev.colors.text.toLowerCase()) {
          return { ...layer, color: palette.colors.text };
        }
        if (layer.color.toLowerCase() === prev.colors.main.toLowerCase()) {
          return { ...layer, color: palette.colors.main };
        }
        if (layer.color.toLowerCase() === prev.colors.accent.toLowerCase()) {
          return { ...layer, color: palette.colors.accent };
        }
        return layer;
      }),
    }));
    markDirty();
  }

  function handleChangeColor(key: keyof EditorColors, value: string) {
    pushHistory(design);
    setDesign((prev) => ({
      ...prev,
      paletteId: "custom",
      colors: {
        ...prev.colors,
        [key]: value,
      },
    }));
    markDirty();
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);

    if (isDemo) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      saveDemoDesign(invitation.id, design);
      setDirty(false);
      setSaving(false);
      setSaveMessage(
        isKhmer
          ? "បានរក្សាទុកក្នុងកម្មវិធីរុករក (Demo)"
          : "Saved locally in browser (Demo)"
      );
      return;
    }

    try {
      await saveInvitationDesign(invitation.id, design);
      setDirty(false);
      setSaveMessage(isKhmer ? "បានរក្សាទុកការរចនា" : "Design saved");
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : isKhmer
            ? "មិនអាចរក្សាទុកបានទេ"
            : "Failed to save design"
      );
    } finally {
      setSaving(false);
    }
  }

  const tabs: Array<{ id: EditorTab; en: string; km: string; icon: typeof Type }> = [
    { id: "elements", en: "Elements", km: "ធាតុ", icon: Sparkles },
    { id: "text", en: "Text", km: "អក្សរ", icon: Type },
    { id: "colours", en: "Colours", km: "ពណ៌", icon: Palette },
    { id: "layers", en: "Layers", km: "ស្រទាប់", icon: Layers },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#fff7f6] text-[#1f2433]">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#ead7db] bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/${locale}/invitations`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-[#fff7f6] px-3.5 text-xs font-semibold text-[#48232d] transition hover:bg-[#f9e1e4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isKhmer ? "ត្រឡប់ក្រោយ" : "Invitations"}</span>
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-serif text-sm font-bold text-[#48232d] sm:text-base">
                {invitation.title}
              </h1>
              {isDemo ? (
                <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[10px] font-semibold text-[#92400e]">
                  Demo
                </span>
              ) : null}
            </div>
            <p
              key={saving ? "saving" : dirty ? "dirty" : saveMessage ?? "idle"}
              className={`text-[11px] ${
                saving
                  ? "text-[#48232d] font-medium animate-pulse"
                  : saveMessage && !dirty
                    ? "text-[#2e7d5b] font-medium auth-error-enter"
                    : "text-[#5a6478]"
              }`}
            >
              {saving
                ? isKhmer
                  ? "កំពុងរក្សាទុកការរចនា..."
                  : "Saving your design..."
                : dirty
                  ? isKhmer
                    ? "មានការផ្លាស់ប្តូរមិនទាន់រក្សាទុក"
                    : "Unsaved changes"
                  : saveMessage ?? (isKhmer ? "កម្មវិធីរចនាធៀប" : "Template studio")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Page Reveal Animation + Replay */}
          <div className="hidden items-center gap-1 rounded-full border border-[#ead7db] bg-[#fff7f6] px-1.5 py-1 md:inline-flex">
            <select
              value={design.pageAnimation ?? "none"}
              onChange={(e) => {
                const nextAnim = e.target.value as PageAnimation;
                pushHistory(design);
                setDesign((prev) => ({ ...prev, pageAnimation: nextAnim }));
                setAnimReplayKey((k) => k + 1);
                markDirty();
              }}
              aria-label="Page reveal animation"
              className="h-7 rounded-full bg-transparent px-2 text-xs font-semibold text-[#48232d] outline-none cursor-pointer"
            >
              {PAGE_ANIMATIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isKhmer ? `ទំព័រ៖ ${opt.km}` : `Page: ${opt.en}`}
                </option>
              ))}
            </select>
            {(design.pageAnimation ?? "none") !== "none" ? (
              <select
                value={design.pageAnimationSpeed ?? 1}
                onChange={(e) => {
                  const nextSpeed = Number(e.target.value);
                  pushHistory(design);
                  setDesign((prev) => ({
                    ...prev,
                    pageAnimationSpeed: nextSpeed,
                  }));
                  setAnimReplayKey((k) => k + 1);
                  markDirty();
                }}
                aria-label="Page animation speed ratio"
                className="h-7 rounded-full bg-transparent px-1.5 text-xs font-medium text-[#512b35] outline-none cursor-pointer"
              >
                {SPEED_RATIOS.map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}x
                  </option>
                ))}
              </select>
            ) : null}
            <button
              type="button"
              onClick={() => setAnimReplayKey((k) => k + 1)}
              title={isKhmer ? "លេងចលនាម្តងទៀត" : "Replay animations"}
              aria-label="Replay animations"
              className="rounded-full p-1.5 text-[#48232d] hover:bg-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Undo / Redo */}
          <div className="inline-flex items-center gap-1 rounded-full border border-[#ead7db] bg-[#fff7f6] p-1">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="hidden items-center gap-1 rounded-full border border-[#ead7db] bg-[#fff7f6] p-1 sm:inline-flex">
            <button
              type="button"
              disabled={zoom <= ZOOM_LEVELS[0]}
              onClick={() =>
                setZoom((z) =>
                  z === 125 ? 100 : z === 100 ? 75 : 75
                )
              }
              aria-label="Zoom out"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-white disabled:opacity-40 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-10 text-center text-xs font-semibold text-[#48232d]">
              {zoom}%
            </span>
            <button
              type="button"
              disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
              onClick={() =>
                setZoom((z) =>
                  z === 75 ? 100 : z === 100 ? 125 : 125
                )
              }
              aria-label="Zoom in"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-white disabled:opacity-40 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Phone Frame Toggle + Live Preview Modal */}
          <div className="hidden items-center gap-1 rounded-full border border-[#ead7db] bg-[#fff7f6] p-1 sm:inline-flex">
            <button
              type="button"
              onClick={() => setPhoneFrame((v) => !v)}
              title={isKhmer ? "មើលក្នុងស៊ុមទូរស័ព្ទ" : "Toggle phone frame"}
              aria-label="Toggle phone frame"
              aria-pressed={phoneFrame}
              className={`rounded-full p-1.5 transition cursor-pointer ${
                phoneFrame
                  ? "bg-[#48232d] text-white"
                  : "text-[#512b35] hover:bg-white"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAnimReplayKey((k) => k + 1);
                setPreviewOpen(true);
              }}
              title={isKhmer ? "មើលជាមុនពេញអេក្រង់" : "Full-screen preview"}
              aria-label="Full-screen preview"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[#48232d] transition hover:bg-white cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{isKhmer ? "មើល" : "Preview"}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4.5 text-xs font-semibold transition-all duration-200 disabled:opacity-75 cursor-pointer ${
              saveMessage && !dirty && !saving
                ? "bg-[#2e7d5b] text-white shadow-sm"
                : "bg-[#48232d] text-[#f9e9eb] hover:bg-[#5e2f3c]"
            }`}
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : saveMessage && !dirty ? (
              <Check className="h-3.5 w-3.5 auth-error-enter" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {saving
                ? isKhmer
                  ? "កំពុងរក្សាទុក..."
                  : "Saving..."
                : saveMessage && !dirty
                  ? isKhmer
                    ? "បានរក្សាទុក"
                    : "Saved"
                  : isKhmer
                    ? "រក្សាទុក"
                    : "Save Design"}
            </span>
          </button>
        </div>
      </header>

      {saveError ? (
        <div className="border-b border-red-200 bg-red-50 px-6 py-2 text-xs text-[#c0392b]">
          {saveError}
        </div>
      ) : null}

      {/* Main Studio Body: Left Sidebar (Desktop) + Center Canvas */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Desktop Left Rail (matches HostSidebar plum theme) + Inspector Panel */}
        <aside className="order-2 flex border-t border-[#ead7db] bg-white lg:order-1 lg:w-[376px] lg:shrink-0 lg:border-t-0 lg:border-r">
          {/* Desktop Vertical Icon Rail */}
          <nav
            aria-label="Editor tools"
            className="hidden w-[72px] shrink-0 flex-col items-center gap-2 bg-[#48232d] py-4 lg:flex"
          >
            {tabs.map(({ id, en, km, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-14 flex-col items-center gap-1 rounded-xl py-2.5 text-[10px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#fff7f6] text-[#48232d] shadow-sm"
                      : "text-[#f9e9eb]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{isKhmer ? km : en}</span>
                </button>
              );
            })}
          </nav>

          {/* Inspector Content */}
          <div className="flex w-full flex-col lg:h-[calc(100vh-61px)]">
            <div className="flex items-center justify-between border-b border-[#f1dfe2] bg-[#fffaf9] px-5 py-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#48232d]">
                {(() => {
                  const current = tabs.find((t) => t.id === activeTab);
                  return current ? (isKhmer ? current.km : current.en) : "";
                })()}
              </h2>
              <span className="text-[11px] font-medium text-[#8b6b73]">
                {design.layers.length}/30 {isKhmer ? "ស្រទាប់" : "layers"}
              </span>
            </div>

            <div
              key={activeTab}
              className="w-full flex-1 overflow-y-auto p-4 pb-20 auth-panel-enter lg:p-5 lg:pb-6"
            >
            {activeTab === "elements" ? (
              <ElementsPanel isKhmer={isKhmer} onAddPreset={handleAddPreset} />
            ) : activeTab === "text" ? (
              <TextPanel
                isKhmer={isKhmer}
                layer={selectedLayer}
                colors={design.colors}
                onAddLayer={handleAddLayer}
                onUpdateLayer={handleUpdateLayer}
              />
            ) : activeTab === "colours" ? (
              <ColorPanel
                isKhmer={isKhmer}
                paletteId={design.paletteId}
                colors={design.colors}
                onSelectPalette={handleSelectPalette}
                onChangeColor={handleChangeColor}
              />
            ) : (
              <LayersPanel
                isKhmer={isKhmer}
                layers={design.layers}
                selectedLayerId={selectedLayerId}
                onSelectLayer={handleSelectLayer}
                onMoveLayer={handleMoveLayer}
                onDuplicateLayer={handleDuplicateLayer}
                onDeleteLayer={handleDeleteLayer}
              />
            )}
            </div>
          </div>
        </aside>

        {/* Center Canvas Workspace */}
        <main
          style={{
            backgroundImage:
              "radial-gradient(rgba(72, 35, 45, 0.12) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
          className="order-1 flex flex-1 items-center justify-center overflow-auto editor-canvas-enter lg:order-2 lg:h-[calc(100vh-61px)]"
        >
          <div
            className={
              phoneFrame
                ? "my-6 rounded-[44px] border-[10px] border-[#2b151b] bg-[#1a0d11] p-2 shadow-[0_30px_80px_rgba(31,15,20,0.28)] transition-all duration-300"
                : "transition-all duration-300"
            }
          >
            {phoneFrame ? (
              <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-white/25" />
            ) : null}
            <EditorCanvas
              colors={design.colors}
              layers={design.layers}
              selectedLayerId={selectedLayerId}
              zoom={phoneFrame ? 75 : zoom}
              pageAnimation={design.pageAnimation ?? "none"}
              pageAnimationSpeed={design.pageAnimationSpeed ?? 1}
              animReplayKey={animReplayKey}
              canDelete={design.layers.length > 1}
              hasCopiedLayer={hasCopiedLayer}
              onSelectLayer={handleSelectLayer}
              onUpdateLayer={handleUpdateLayer}
              onCopyLayer={handleCopyLayer}
              onPasteLayer={handlePasteLayer}
              onDuplicateLayer={handleDuplicateLayer}
              onDeleteLayer={handleDeleteLayer}
              onBeforeDrag={() => pushHistory(design)}
            />
          </div>
        </main>
      </div>

      {/* Full-Screen Animated Preview Modal */}
      {previewOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invitation preview"
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1e0f14]/80 p-4 backdrop-blur-md auth-panel-enter"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-4 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-white backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setAnimReplayKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold transition hover:bg-white/25 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isKhmer ? "លេងចលនាម្តងទៀត" : "Replay Animation"}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Close preview"
              className="rounded-full p-1.5 transition hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-none"
          >
            <EditorCanvas
              colors={design.colors}
              layers={design.layers}
              selectedLayerId={null}
              zoom={90}
              pageAnimation={design.pageAnimation ?? "none"}
              pageAnimationSpeed={design.pageAnimationSpeed ?? 1}
              animReplayKey={animReplayKey}
              canDelete={false}
              hasCopiedLayer={false}
              onSelectLayer={() => {}}
              onUpdateLayer={() => {}}
              onCopyLayer={() => {}}
              onPasteLayer={() => {}}
              onDuplicateLayer={() => {}}
              onDeleteLayer={() => {}}
            />
          </div>
        </div>
      ) : null}

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile editor tools"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[#f1dfe2] bg-white px-2 py-1.5 lg:hidden"
      >
        {tabs.map(({ id, en, km, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                active ? "bg-[#f9e1e4] text-[#48232d]" : "text-[#5a6478]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{isKhmer ? km : en}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
