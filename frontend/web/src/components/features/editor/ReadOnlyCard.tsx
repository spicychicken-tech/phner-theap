import type { EditorDesign } from "@/lib/editor";
import { EditorCanvas } from "./EditorCanvas";

export function ReadOnlyCard({
  design,
  canvasZoomPercent,
  animReplayKey = 0,
}: {
  design: EditorDesign;
  canvasZoomPercent: number;
  animReplayKey?: number;
}) {
  return (
    <div className="pointer-events-none shrink-0">
      <EditorCanvas
        colors={design.colors}
        layers={design.layers}
        selectedLayerId={null}
        zoom={canvasZoomPercent}
        readOnly
        noPadding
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
  );
}
