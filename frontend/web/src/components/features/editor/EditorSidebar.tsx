import { useEffect, useRef, useState, type ReactNode } from "react";

const minimum = 376;

export function EditorSidebar({
  children,
  onWidthChange,
  previewOpen,
  isKhmer,
}: {
  children: ReactNode;
  onWidthChange: (width: number) => void;
  previewOpen: boolean;
  isKhmer: boolean;
}) {
  const panel = useRef<HTMLElement>(null);
  const offset = useRef(0);
  const [requested, setRequested] = useState(minimum);
  const [maximum, setMaximum] = useState(minimum);
  const width = Math.min(requested, maximum);

  useEffect(() => onWidthChange(width), [onWidthChange, width]);

  useEffect(() => {
    const workspace = panel.current?.parentElement;
    if (!workspace) return;
    const observer = new ResizeObserver(([entry]) => {
      setMaximum(Math.max(minimum, Math.floor(entry.contentRect.width / 2)));
    });
    observer.observe(workspace);
    return () => observer.disconnect();
  }, []);

  function resize(value: number) {
    setRequested(Math.max(minimum, Math.min(maximum, Math.round(value))));
  }

  return (
    <aside
      ref={panel}
      style={{ width }}
      className={`relative order-2 ${previewOpen ? "hidden lg:flex" : "flex"} border-t border-[#ead7db] bg-white max-lg:w-full! lg:order-1 lg:shrink-0 lg:border-t-0 lg:border-r`}
    >
      {children}
      <div
        role="separator"
        tabIndex={0}
        aria-label={isKhmer ? "ប្ដូរទទឹងផ្ទាំងឧបករណ៍" : "Resize editor tools"}
        aria-orientation="vertical"
        aria-valuemin={minimum}
        aria-valuemax={maximum}
        aria-valuenow={width}
        title={
          isKhmer ? "អូសដើម្បីប្ដូរទទឹង ចុចពីរដងដើម្បីកំណត់ឡើងវិញ" : "Drag to resize. Double-click to reset."
        }
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          offset.current = event.clientX - width;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            resize(event.clientX - offset.current);
          }
        }}
        onDoubleClick={() => resize(minimum)}
        onKeyDown={(event) => {
          const sizes: Record<string, number> = {
            ArrowLeft: width - 16,
            ArrowRight: width + 16,
            Home: minimum,
            End: maximum,
          };
          if (!Object.hasOwn(sizes, event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          resize(sizes[event.key]);
        }}
        className="group absolute inset-y-0 -right-[6px] z-20 hidden w-3 cursor-col-resize touch-none items-center justify-center select-none lg:flex"
      >
        <span className="h-10 w-1 rounded-full bg-[#d6babe] transition-colors group-hover:bg-[#8c4959] group-focus-visible:bg-[#48232d] group-active:bg-[#48232d]" />
      </div>
    </aside>
  );
}
