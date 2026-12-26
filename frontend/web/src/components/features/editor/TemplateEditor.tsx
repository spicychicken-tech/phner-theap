"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Eye,
  Layers,
  Loader2,
  Palette,
  Play,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  buildStarterTemplateDesign,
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
import { DevicePreview } from "./DevicePreview";
import { EditorSidebar } from "./EditorSidebar";
import { BASE_WIDTH, EditorCanvas } from "./EditorCanvas";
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
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [actionSpace, setActionSpace] = useState(0);

  useEffect(() => {
    const header = headerRef.current;
    const actions = actionsRef.current;
    if (!header || !actions) return;
    const observer = new ResizeObserver(() => {
      // Reserve equal space around the title, or move actions below it.
      const space = actions.offsetWidth;
      setActionSpace(header.clientWidth - sidebarWidth >= 2 * space + 280 ? space : 0);
    });
    observer.observe(header);
    observer.observe(actions);
    return () => observer.disconnect();
  }, [sidebarWidth]);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    const observer = new ResizeObserver(([entry]) => {
      // Fit the design on narrow screens while preserving manual zoom.
      setFitScale(Math.min(1, entry.contentRect.width / BASE_WIDTH));
    });
    observer.observe(workspace);
    return () => observer.disconnect();
  }, [previewOpen]);
  const [animReplayKey, setAnimReplayKey] = useState(0);
  const [past, setPast] = useState<EditorDesign[]>([]);
  const [future, setFuture] = useState<EditorDesign[]>([]);
  const copiedLayerRef = useRef<EditorTextLayer | null>(null);
  const [hasCopiedLayer, setHasCopiedLayer] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const editVersion = useRef(0);
  const [resetMenuOpen, setResetMenuOpen] = useState(false);
  const [savedDesign, setSavedDesign] = useState<EditorDesign | null>(
    () => invitation.draftDesign ?? invitation.design ?? null
  );
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!saveMessage) return;
    const timer = window.setTimeout(() => setSaveMessage(null), 2500);
    return () => window.clearTimeout(timer);
  }, [saveMessage]);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedLayer =
    design.layers.find((layer) => layer.id === selectedLayerId) ?? null;

  const markDirty = useCallback(() => {
    setDirty(true);
    editVersion.current += 1;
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
      if (previewOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          setPreviewOpen(false);
        }
        return;
      }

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
    if (saving) return;
    const version = editVersion.current;
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      if (isDemo) {
        saveDemoDesign(invitation.id, design);
      } else {
        await saveInvitationDesign(invitation.id, design);
      }
      setSavedDesign(design);
      if (editVersion.current === version) {
        setDirty(false);
        setSaveMessage(isDemo
          ? isKhmer ? "បានរក្សាទុកលើឧបករណ៍នេះ" : "Saved on this device"
          : isKhmer ? "បានរក្សាទុកសេចក្តីព្រាង" : "Draft saved");
      }
    } catch {
      setSaveError(isKhmer
        ? "មិនអាចរក្សាទុកការរចនាបានទេ។ សូមព្យាយាមម្ដងទៀត។"
        : "Couldn’t save your design. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleReset(target: "saved" | "starter") {
    setResetMenuOpen(false);
    pushHistory(design);
    const nextDesign = target === "saved" && savedDesign
      ? savedDesign
      : buildStarterTemplateDesign(invitation);
    setDesign(nextDesign);
    setSelectedLayerId(nextDesign.layers[0]?.id ?? null);
    setAnimReplayKey((k) => k + 1);
    markDirty();
  }

  const tabs: Array<{ id: EditorTab; en: string; km: string; icon: typeof Type }> = [
    { id: "elements", en: "Elements", km: "ធាតុ", icon: Sparkles },
    { id: "text", en: "Text", km: "អក្សរ", icon: Type },
    { id: "colours", en: "Colours", km: "ពណ៌", icon: Palette },
    { id: "layers", en: "Layers", km: "ស្រទាប់", icon: Layers },
  ];

  return (
    <div className={`flex flex-col bg-[#fffaf9] text-[#1f2433] lg:h-dvh lg:overflow-hidden ${previewOpen ? "h-dvh" : "min-h-dvh"}`}>
      {/* Top Studio Bar */}
      <header
        ref={headerRef}
        style={{ "--studio-left": (sidebarWidth + actionSpace) + "px", "--studio-right": actionSpace + "px" } as React.CSSProperties}
        className="sticky top-0 z-30 grid shrink-0 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 border-b border-[#efe2e5] bg-white px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)_10rem] sm:px-6 lg:grid-cols-[var(--studio-left)_minmax(0,1fr)_var(--studio-right)]"
      >
        <Link
          href={`/${locale}/invitations`}
          className="inline-flex h-10 shrink-0 items-center justify-self-start gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-2.5 text-[13px] sm:h-9 font-semibold text-[#48232d] transition hover:bg-[#fff7f6] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="max-sm:sr-only">{isKhmer ? "ធៀបរបស់ខ្ញុំ" : "My Invitations"}</span>
        </Link>

        <div className={`min-w-0 text-center ${previewOpen ? "" : "lg:-translate-x-13"}`}>
          <h1 title={invitation.title} className="truncate text-base font-bold tracking-tight text-[#48232d]">
            {invitation.title}
          </h1>
          <p className="mt-0.5 flex items-center justify-center gap-1.5 text-xs text-[#5a6478]">
            {dirty && <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500" />}
            {dirty
              ? isKhmer ? "មានការផ្លាស់ប្តូរមិនទាន់រក្សាទុក" : "Unsaved changes"
              : isKhmer ? "កម្មវិធីរចនាធៀប" : "Template studio"}
          </p>
        </div>

        <div
          ref={actionsRef}
          className={`col-span-full flex w-full items-center justify-between gap-2 justify-self-center sm:w-max ${actionSpace ? "lg:col-span-1 lg:justify-self-end" : ""}`}
        >
          {/* Undo / Redo / Reset */}
          <div className="relative inline-flex items-center gap-1 border-r border-[#efe2e5] pr-2 sm:mr-2 sm:pr-4">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-[#fff1f2] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="rounded-full p-1.5 text-[#512b35] hover:bg-[#fff1f2] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setResetMenuOpen((v) => !v)}
              title={isKhmer ? "កំណត់ឡើងវិញ" : "Reset design"}
              aria-label="Reset design"
              aria-expanded={resetMenuOpen}
              className={`rounded-full p-1.5 transition cursor-pointer ${
                resetMenuOpen
                  ? "bg-[#48232d] text-white"
                  : "text-[#512b35] hover:bg-white"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {resetMenuOpen ? (
              <div className="editor-toolbar-enter absolute top-full right-0 z-40 mt-2 w-56 rounded-2xl border border-[#ead7db] bg-white p-2 shadow-lg">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8b6b73]">
                  {isKhmer ? "កំណត់ឡើងវិញ" : "Reset design"}
                </p>
                {savedDesign ? (
                  <button
                    type="button"
                    onClick={() => handleReset("saved")}
                    className="mt-1 flex w-full items-center rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#1f2433] transition hover:bg-[#fff7f6] cursor-pointer"
                  >
                    {isKhmer
                      ? "ត្រឡប់ទៅការរចនាដែលបានរក្សាទុកចុងក្រោយ"
                      : "Reset to last saved design"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleReset("starter")}
                  className="mt-0.5 flex w-full items-center rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#b42318] transition hover:bg-red-50 cursor-pointer"
                >
                  {isKhmer
                    ? "ត្រឡប់ទៅគំរូដើមទាំងស្រុង"
                    : "Reset to starter template"}
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              setAnimReplayKey((k) => k + 1);
              setPreviewOpen((current) => !current);
            }}
            aria-pressed={previewOpen}
            aria-label={isKhmer ? "មើលជាមុន" : "Preview"}
            title={previewOpen ? (isKhmer ? "ត្រឡប់ទៅកែសម្រួល" : "Back to editor") : (isKhmer ? "មើលជាមុន" : "Preview")}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e6d5d9] bg-white px-2.5 text-[13px] sm:h-9 font-semibold text-[#48232d] transition hover:bg-[#f9e1e4] aria-pressed:bg-[#48232d] aria-pressed:text-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isKhmer ? "មើល" : "Preview"}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#48232d] px-3.5 text-[13px] sm:h-9 font-semibold text-white transition hover:bg-[#5e2f3c] disabled:opacity-65"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span aria-live="polite">{saving
              ? isKhmer ? "កំពុងរក្សា..." : "Saving..."
              : saveMessage ?? (isKhmer ? "រក្សាទុកការរចនា" : "Save Design")}</span>
          </button>
        </div>
      </header>

      {saveError ? (
        <div className="border-b border-red-200 bg-red-50 px-6 py-2 text-xs text-[#c0392b]">
          {saveError}
        </div>
      ) : null}

      {/* Main Studio Body: Left Sidebar (Desktop) + Center Canvas */}
      <div className={`flex flex-1 flex-col lg:min-h-0 lg:flex-row ${previewOpen ? "min-h-0" : ""}`}>
        {/* Desktop Left Rail (matches HostSidebar plum theme) + Inspector Panel */}
        <EditorSidebar onWidthChange={setSidebarWidth} previewOpen={previewOpen} isKhmer={isKhmer}>
          {/* Desktop Vertical Icon Rail */}
          <nav
            aria-label="Editor tools"
            className="hidden w-[76px] shrink-0 flex-col items-center gap-2 bg-[var(--nav-plum)] py-4 lg:flex"
          >
            {tabs.map(({ id, en, km, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-pressed={active}
                  className={`flex w-[62px] flex-col items-center gap-1.5 rounded-[14px] py-3 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[var(--nav-blush)] text-[var(--nav-plum)]"
                      : "text-[var(--nav-cream)] hover:bg-white/10"
                  }`}
                >
                  <Icon className={active ? "size-[18px]" : "size-[18px] text-[var(--nav-rose)]"} aria-hidden="true" />
                  <span>{isKhmer ? km : en}</span>
                </button>
              );
            })}
          </nav>

          {/* Inspector Content */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-[#efe2e5] bg-white px-5 py-4">
              <h2 className="text-base font-bold tracking-tight text-[#48232d]">
                {(() => {
                  const current = tabs.find((t) => t.id === activeTab);
                  return current ? (isKhmer ? current.km : current.en) : "";
                })()}
              </h2>
              <span className="rounded-full border border-[#efe2e5] bg-[#fff7f6] px-2.5 py-1 text-[11px] font-medium text-[#6b5359]">
                {design.layers.length}/30 {isKhmer ? "ស្រទាប់" : "layers"}
              </span>
            </div>

            <div
              key={activeTab}
              className="editor-scroll w-full flex-1 overflow-y-auto p-4 pb-20 auth-panel-enter lg:p-5 lg:pb-6"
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
        </EditorSidebar>

        {/* Center Canvas Workspace */}
        {previewOpen ? (
          <DevicePreview
            isKhmer={isKhmer}
            locale={locale}
            invitation={invitation}
            design={design}
            animReplayKey={animReplayKey}
            onReplay={() => setAnimReplayKey((k) => k + 1)}
            onClose={() => setPreviewOpen(false)}
          />
        ) : (
          <main
            className="editor-workspace relative order-1 flex min-w-0 flex-col items-center editor-canvas-enter lg:order-2 lg:min-h-0 lg:flex-1 lg:pr-26"
          >
            <div ref={workspaceRef} className="editor-scroll relative flex min-h-0 w-full overflow-auto p-4 lg:flex-1 lg:px-6">
              <div className="m-auto shrink-0" style={{ zoom: fitScale }}>
                <EditorCanvas
                  colors={design.colors}
                  layers={design.layers}
                  selectedLayerId={selectedLayerId}
                  zoom={zoom}
                  noPadding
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
            </div>

            {/* Floating Bottom Canvas Controls (Page Animation + Zoom) */}
            <div className="relative mb-4 hidden shrink-0 items-center gap-2 rounded-full border border-[#e6d5d9] bg-white px-3 py-2 shadow-[0_4px_16px_rgba(72,35,45,0.08)] sm:inline-flex lg:mb-5">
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
                    {isKhmer ? `ទំព័រ៖ ${opt.km}` : `Animation: ${opt.en}`}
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
                  className="h-7 rounded-full bg-transparent px-1 text-xs font-medium text-[#512b35] outline-none cursor-pointer"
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
                className="rounded-full p-1.5 text-[#48232d] hover:bg-[#fff7f6] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
              </button>

              <span className="h-4 w-px bg-[#ead7db]" aria-hidden="true" />

              <button
                type="button"
                disabled={zoom <= ZOOM_LEVELS[0]}
                onClick={() =>
                  setZoom((z) => (z === 125 ? 100 : z === 100 ? 75 : 75))
                }
                aria-label="Zoom out"
                className="rounded-full p-1.5 text-[#512b35] hover:bg-[#fff7f6] disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-9 text-center text-xs font-semibold text-[#48232d]">
                {zoom}%
              </span>
              <button
                type="button"
                disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                onClick={() =>
                  setZoom((z) => (z === 75 ? 100 : z === 100 ? 125 : 125))
                }
                aria-label="Zoom in"
                className="rounded-full p-1.5 text-[#512b35] hover:bg-[#fff7f6] disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </main>
        )}
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile editor tools"
        className={`fixed inset-x-0 bottom-0 z-30 ${previewOpen ? "hidden" : "grid"} grid-cols-4 border-t border-[#f1dfe2] bg-white px-2 py-1.5 lg:hidden`}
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
