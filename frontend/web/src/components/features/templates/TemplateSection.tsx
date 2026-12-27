import { canvasSection } from "@/lib/templates/resolve-design";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { TemplateDocument } from "@/lib/templates/catalog";
import { resolveTemplateAsset } from "../../../../../shared/src/templates/assets";

export function TemplateSection({ design, sectionId, className, eventName }: {
  design: TemplateDocument;
  sectionId: string;
  className: string;
  eventName?: string;
}) {
  const section = canvasSection(design.sections, sectionId);
  if (!section) return null;
  const { width, height } = design.canvas;

  return (
    <span className={className} style={{ position: "relative", aspectRatio: `${width} / ${height}`, backgroundColor: design.theme.background }}>
      {section.layers.map((layer) => {
        const { frame } = layer;
        const placement: CSSProperties = {
          position: "absolute", left: `${100 * frame.x / width}%`, top: `${100 * frame.y / height}%`,
          width: `${100 * frame.width / width}%`, height: `${100 * frame.height / height}%`,
        };
        if (layer.type === "image") {
          const src = resolveTemplateAsset(design.assets, layer.assetId, "image");
          if (!src) return null;
          return <span key={layer.id} aria-hidden="true" style={{ ...placement, pointerEvents: "none" }}>
            <Image src={src} alt="" fill unoptimized style={{ objectFit: "contain" }} />
          </span>;
        }
        const text = layer.binding === "event.eventName" && eventName ? eventName : layer.sample[layer.lang];
        return <span key={layer.id} lang={layer.lang} style={{
          ...placement, display: "grid", alignContent: "center", whiteSpace: "pre-line",
          color: design.theme[layer.color], fontSize: `${100 * layer.fontSize / width}cqw`,
        }}>{text}</span>;
      })}
    </span>
  );
}
