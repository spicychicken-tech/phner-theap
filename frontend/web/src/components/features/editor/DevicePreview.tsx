"use client";

import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Lock,
  RotateCw,
  Share,
  Smartphone,
  Wifi,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EditableInvitation, EditorDesign } from "@/lib/editor";
import {
  PREVIEW_DEVICE_PRESETS,
  type DeviceOrientation,
} from "@/lib/preview-devices";
import { phoneFrame, previewCardWidth, tabletFrame } from "@/lib/phone-frame";
import { ReadOnlyCard } from "./ReadOnlyCard";
import { formatInvitationAddress } from "@/lib/invitation-form";
import { VenueActions } from "../invitation/Programme";

function MonitorFrame({ width, height }: { width: number; height: number }) {
  const center = width / 2;
  const bottom = height - 144;
  return (
    <svg
      aria-hidden="true"
      data-computer-base="monitor"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, maxWidth: "none", pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="monitor-aluminum" x2="0" y2="1">
          <stop stopColor="#525358" />
          <stop offset=".38" stopColor="#a4a6ad" />
          <stop offset=".88" stopColor="#d3d4d8" />
          <stop offset="1" stopColor="#898b91" />
        </linearGradient>
        <linearGradient id="monitor-foot">
          <stop stopColor="#727378" />
          <stop offset=".12" stopColor="#d8d9dd" />
          <stop offset=".84" stopColor="#bfc0c5" />
          <stop offset="1" stopColor="#73747a" />
        </linearGradient>
      </defs>
      <g transform={`translate(${center} ${bottom})`}>
        <path fill="url(#monitor-aluminum)" d="M-82 -4H82L93 103Q95 116 118 119L181 129H-181L-118 119Q-95 116 -93 103Z" />
        <rect x="-182" y="128" width="364" height="14" rx="5" fill="url(#monitor-foot)" stroke="#77797e" />
      </g>
      <rect x="1" y="1" width={width - 2} height={bottom - 2} rx="24" fill="url(#monitor-foot)" stroke="#525359" />
      <rect x="4" y="4" width={width - 8} height={bottom - 8} rx="21" fill="#111214" />
      <circle cx={center} cy="14" r="6" fill="#050507" stroke="#36373a" />
      <circle cx={center - 1} cy="13" r="2" fill="#475779" />
      <circle cx={width - 42} cy={bottom - 15} r="2" fill="#dde5ef" />
    </svg>
  );
}

function LaptopHardware({ extraWidth, height }: { extraWidth: number; height: number }) {
  return (
    <>
      <span aria-hidden="true" style={{
        position: "absolute", top: 7, width: 12, height: 12, borderRadius: "50%",
        background: "radial-gradient(circle at 40% 35%, #596b95, #080812 55%, #343436)",
      }} />
      <svg
        aria-hidden="true"
        data-computer-base="laptop"
        viewBox="0 0 1500 40"
        preserveAspectRatio="none"
        style={{
          position: "absolute", top: "calc(100% - 6px)",
          left: -extraWidth / 2,
          width: `calc(100% + ${extraWidth}px)`,
          maxWidth: "none", height: height + 6,
          pointerEvents: "none", filter: "drop-shadow(0 7px 5px #20162338)",
        }}
      >
        <defs>
          <linearGradient id="computer-metal" x2="0" y2="1">
            <stop stopColor="#f5f5f7" />
            <stop offset=".12" stopColor="#bdbec3" />
            <stop offset=".85" stopColor="#777980" />
            <stop offset="1" stopColor="#393a40" />
          </linearGradient>
          <linearGradient id="computer-grip">
            <stop stopColor="#53545a" />
            <stop offset=".1" stopColor="#aaaeb4" />
            <stop offset=".9" stopColor="#aaaeb4" />
            <stop offset="1" stopColor="#53545a" />
          </linearGradient>
        </defs>
            <path fill="url(#computer-metal)" d="M4 0H1496Q1500 0 1500 4V15Q1492 40 1430 40H70Q8 40 0 15V4Q0 0 4 0Z" />
            <path fill="url(#computer-grip)" d="M633 0H867Q865 14 848 14H652Q635 14 633 0Z" />
            <path stroke="#f9fafb" strokeOpacity=".55" d="M2 16H1498" />

      </svg>
    </>
  );
}

interface DevicePreviewProps {
  isKhmer: boolean;
  locale: "en" | "km";
  invitation: EditableInvitation;
  design: EditorDesign;
  animReplayKey: number;
  onReplay: () => void;
  onClose: () => void;
}

export function DevicePreview({
  isKhmer,
  locale,
  invitation,
  design,
  animReplayKey,
  onReplay,
  onClose,
}: DevicePreviewProps) {
  const [presetId, setPresetId] = useState<string>("iphone-15-pro");
  const [orientation, setOrientation] = useState<DeviceOrientation>("portrait");
  const [guestHint, setGuestHint] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  function replay() {
    scrollRef.current?.scrollTo({ top: 0 });
    setGuestHint(false);
    onReplay();
  }

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 600,
  });

  const activePreset = useMemo(
    () =>
      PREVIEW_DEVICE_PRESETS.find((p) => p.id === presetId) ??
      PREVIEW_DEVICE_PRESETS[0],
    [presetId]
  );

  const { category, width: baseW, height: baseH } = activePreset;

  const viewportWidth =
    orientation === "landscape" ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
  const viewportHeight =
    orientation === "landscape" ? Math.min(baseW, baseH) : Math.max(baseW, baseH);

  const isDesktopLayout =
    category === "desktop" || viewportWidth >= 960;

  useEffect(() => {
    if (!stageRef.current) return;
    const node = stageRef.current;
    const update = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const phone = category === "iphone" || category === "android"
    ? phoneFrame(activePreset.id, viewportWidth, viewportHeight)
    : null;
  const tablet = category === "tablet"
    ? tabletFrame(presetId, viewportWidth, viewportHeight)
    : null;
  const hardware = phone ?? tablet;
  const computer = category === "desktop";
  const laptop = presetId === "macbook-air-13";
  const monitor = computer && !laptop;
  const baseHeight = laptop ? 34 : 0;
  const baseWidth = laptop ? 184 : 0;
  const totalW = hardware?.width ?? viewportWidth + (monitor ? 48 : laptop ? 36 : 26);
  const totalH = hardware?.height ?? viewportHeight + (monitor ? 202 : laptop ? 52 : 26);
  const fitScale = Math.min(
    1,
    Math.max(0.01, (stageSize.width - 32) / (totalW + baseWidth)),
    Math.max(0.01, (stageSize.height - 32) / (totalH + baseHeight))
  );

  const inset = phone?.landscape && phone.camera !== "classic" ? 48 : 0;
  const cardWidth = previewCardWidth(viewportWidth, isDesktopLayout, inset);
  const canvasZoomPercent = (cardWidth / 420) * 100;


  return (
    <main
      aria-label={isKhmer ? "មើលជាមុន" : "Guest preview"}
      className="order-1 flex min-h-[360px] min-w-0 flex-1 flex-col overflow-hidden lg:order-2"
    >
      {/* Top Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-3 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="relative flex items-center gap-2 text-xs font-semibold text-[#48232d]">
            <Smartphone aria-hidden="true" className="h-4 w-4" />
            {isKhmer ? "ឧបករណ៍" : "Device"}
            <select
              value={presetId}
              onChange={(event) => {
                const id = event.target.value;
                if (id === "default") return onClose();
                const next = PREVIEW_DEVICE_PRESETS.find((p) => p.id === id);
                setPresetId(id);
                if (next) setOrientation(next.defaultOrientation);
                replay();
              }}
              className="h-9 max-w-[60vw] cursor-pointer appearance-none rounded-full border border-[#ead7db] bg-[#fffaf9] pr-8 pl-3 text-xs font-medium text-[#1f2433] focus-visible:outline-[#48232d]"
            >
              <option value="default">
                {isKhmer ? "លំនាំដើម (គ្មានឧបករណ៍)" : "Default (no device)"}
              </option>
              {PREVIEW_DEVICE_PRESETS.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-[#1f2433]" />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOrientation((o) =>
                o === "portrait" ? "landscape" : "portrait"
              );
              replay();
            }}
            title={isKhmer ? "បង្វិលអេក្រង់" : "Rotate orientation"}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ead7db] bg-[#fff7f6] px-3 py-1.5 text-xs font-semibold text-[#48232d] transition hover:bg-[#f9e1e4] cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{isKhmer ? "បង្វិល" : "Rotate"}</span>
          </button>
        </div>
      </div>

      {/* Main Body: Scaled Device Stage */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Scaled Device Simulator Stage */}
        <div
          ref={stageRef}
          className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4"
        >
          <div
            style={{
              width: (totalW + baseWidth) * fitScale,
              height: (totalH + baseHeight) * fitScale,
              paddingBottom: baseHeight * fitScale,
            }}
            className="relative flex items-center justify-center transition-all duration-200"
          >
            <div
              style={{
                ...(monitor && { paddingBottom: 144, boxSizing: "border-box" }),
                ...(laptop && {
                  borderRadius: "26px 26px 10px 10px",
                  backgroundColor: "#101012",
                  boxShadow: "inset 0 0 0 2px #56565a, inset 0 0 0 4px #c7c7cb, 0 16px 36px #32152030",
                }),
                ...(hardware && { borderRadius: hardware.radius ? hardware.radius + hardware.side : 65 }),
                width: totalW,
                height: totalH,
                transform: `scale(${fitScale})`,
                transformOrigin: "center center",
              }}
              className={`relative flex shrink-0 flex-col items-center justify-center ${
                hardware ? "bg-[#060607] shadow-2xl" : computer
                  ? "" : isDesktopLayout
                  ? "rounded-2xl border-[6px] border-[#2b2427] bg-[#f7eff1] shadow-2xl"
                  : "rounded-[30px] border-[10px] border-[#1c1e24] bg-[#111317] p-1.5 shadow-2xl"
              }`}
            >
              {monitor && <MonitorFrame width={totalW} height={totalH} />}
              {laptop && <LaptopHardware extraWidth={baseWidth} height={baseHeight} />}
              {hardware && (
                <div
                  aria-hidden="true"
                  data-camera={hardware.camera}
                  className="preview-hardware"
                  style={{
                    width: Math.min(totalW, totalH),
                    height: Math.max(totalW, totalH),
                    borderRadius: "inherit",
                    transform: hardware.landscape ? "rotate(-90deg)" : undefined,
                  }}
                >
                  {tablet ? (
                    <>
                      <span className="tablet-camera" />
                      <span className="tablet-power" />
                      <span className="tablet-volume" />
                    </>
                  ) : (
                    <>
                      {phone?.camera === "classic" && <span className="se-mute" />}
                      <span className="preview-keys" />
                      <span className="preview-lens" />
                    </>
                  )}
                </div>
              )}
              <div
                style={{
                  width: viewportWidth,
                  height: viewportHeight,
                  borderRadius: hardware?.radius,
                  paddingInline: inset,
                }}
                className={`relative flex flex-col overflow-hidden bg-white text-[#1f2433] ${
                  hardware ? "shrink-0" : computer ? "shrink-0 rounded-lg" : isDesktopLayout ? "h-full w-full" : "rounded-[18px]"
                }`}
              >
              {/* Simulated Device Chrome */}
              {isDesktopLayout && !tablet ? (
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#ead7db] bg-[#f7eff1] px-4 text-[#1f2433]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-[#ead7db] bg-white px-4 py-1 text-[11px] text-[#6b5359]">
                    <Lock className="h-3 w-3 text-[#8b6b73]" />
                    <span>phnertheap.com/{locale}/i/{invitation.id}</span>
                  </div>
                  <span className="w-12" />
                </div>
              ) : phone?.landscape ? null : category === "iphone" ? (
                <div className="shrink-0 bg-white text-[#1f2433]">
                  <div className="flex items-center justify-between text-sm font-semibold" style={{height: phone?.camera === "classic" ? 24 : 54, paddingInline: phone?.camera === "classic" ? 12 : 40}}>
                    <span>9:41</span>

                    <span className="flex items-center gap-1.5 text-[#1f2433]">
                      <Wifi className="h-3 w-3" />
                      <span className="inline-flex h-2.5 w-4 items-center rounded-[3px] border border-[#1f2433]/60 p-[1px]">
                        <span className="h-full w-full rounded-[1px] bg-[#1f2433]" />
                      </span>
                    </span>
                  </div>
                </div>
              ) : category === "android" ? (
                <div className="shrink-0 bg-white text-[#1f2433]">
                  <div className="flex items-center justify-between px-5 pt-2 pb-1 text-[10px] font-semibold">
                    <span>9:41</span>

                    <span className="flex items-center gap-1 text-[9px] text-[#5a6478]">
                      <span>5G</span>
                      <Wifi className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="border-b border-[#f1dfe2] px-4 pb-1.5 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f4f6] px-3 py-0.5 text-[10px] text-[#5a6478]">
                      <Lock className="h-2.5 w-2.5" />
                      phnertheap.com/{locale}/i/{invitation.id}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="shrink-0 bg-white text-[#1f2433]">
                  <div className="flex items-center justify-between border-b border-[#f1dfe2] px-5 py-2 text-[11px] text-[#5a6478]">
                    <span className="font-semibold text-[#1f2433]">9:41</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff7f6] px-4 py-0.5 text-[11px] text-[#6b5359]">
                      <Lock className="h-2.5 w-2.5" />
                      phnertheap.com/{locale}/i/{invitation.id}
                    </span>
                    <Wifi className="h-3.5 w-3.5 text-[#1f2433]" />
                  </div>
                </div>
              )}

              {/* Scrollable, Interactive Guest Viewport */}
              <div ref={scrollRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] bg-[#fffaf9] text-[#1f2433]">
                <div
                  className={`mx-auto flex w-full items-center ${
                    isDesktopLayout
                      ? "max-w-4xl flex-row items-center justify-center gap-6 p-8"
                      : "flex-col gap-3 p-3"
                  }`}
                >
                  <ReadOnlyCard design={design} canvasZoomPercent={canvasZoomPercent} animReplayKey={animReplayKey} />

                  <div
                    className={`w-full rounded-2xl border border-[#f1dfe2] bg-white p-3.5 text-center shadow-xs ${
                      isDesktopLayout ? "max-w-sm p-6 text-left" : ""
                    }`}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#a45163]">
                      {isKhmer ? "ព័ត៌មានកម្មវិធី" : "Event Details"}
                    </p>
                    <h3 className="mt-1 break-words font-serif text-sm font-bold text-[#48232d]">
                      {invitation.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#1f2433]">
                      {invitation.event.eventDate} · {invitation.event.startTime}
                    </p>
                    <p className="mt-0.5 break-words text-[11px] text-[#5a6478]">
                      {invitation.event.venueName}
                    </p>
                    <VenueActions locale={locale} mapUrl={invitation.event.mapUrl}
                      destination={[invitation.event.venueName, formatInvitationAddress(invitation.event)].filter(Boolean).join(", ")} />
                    <div
                      className={`mt-3 flex flex-wrap gap-2 ${
                        isDesktopLayout ? "justify-start" : "justify-center"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setGuestHint(true)}
                        className="rounded-full bg-[#48232d] px-4 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#5e2f3c] cursor-pointer"
                      >
                        {isKhmer
                          ? "ឆ្លើយតបការអញ្ជើញ (RSVP)"
                          : "Confirm Attendance (RSVP)"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuestHint(true)}
                        className="rounded-full border border-[#e6d5d9] bg-[#fff7f6] px-3.5 py-1.5 text-[11px] font-semibold text-[#48232d] transition hover:bg-[#f9e1e4] cursor-pointer"
                      >
                        {isKhmer ? "ផ្ញើពាក្យជូនពរ" : "Send a Wish"}
                      </button>
                      {guestHint && (
                        <p role="status" className="w-full text-xs text-[#684752]">
                          {isKhmer ? "ភ្ញៀវអាចឆ្លើយតបតាមតំណធៀប។ ការមើលជាមុនមិនផ្ញើអ្វីទេ។" : "Guests can reply through your invitation link. Nothing is sent in preview."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {tablet && (
                <div aria-hidden="true" className="flex h-6 shrink-0 items-center justify-center bg-[#fffaf9]">
                  <span className="h-1.5 w-[24%] rounded-full bg-black/85" />
                </div>
              )}
              {/* iPhone Safari Bottom Bar */}
              {!isDesktopLayout && category === "iphone" ? (
                <div className="shrink-0 border-t border-[#e5e7eb] bg-[#f8f8fa] px-4 pt-2 pb-2 text-[#1f2433]">
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-1.5 text-[11px] shadow-2xs">
                    <span className="font-serif text-xs text-[#5a6478]">AA</span>
                    <span className="flex items-center gap-1 font-medium text-[#1f2433]">
                      <Lock className="h-2.5 w-2.5 text-[#5a6478]" />
                      phnertheap.com
                    </span>
                    <RotateCw className="h-3 w-3 text-[#5a6478]" />
                  </div>
                  <div className="mt-2 flex items-center justify-around text-[#3b82f6]">
                    <ChevronLeft className="h-4 w-4" />
                    <ChevronRight className="h-4 w-4 opacity-35" />
                    <Share className="h-3.5 w-3.5" />
                    <BookOpen className="h-3.5 w-3.5" />
                    <Copy className="h-3.5 w-3.5" />
                  </div>
                  {phone?.camera !== "classic" && <div className="mt-3 flex justify-center">
                    <span className="h-1.5 w-32 rounded-full bg-black" />
                  </div>}
                </div>
              ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
