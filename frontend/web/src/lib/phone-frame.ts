export function previewCardWidth(width: number, desktop: boolean, inset: number) {
  // Reserve both screen insets and the guest page's 12px padding on each side.
  return desktop ? 380 : Math.min(420, width - 2 * (inset + 12));
}

export function phoneFrame(id: string, width: number, height: number) {
  const camera = id === "iphone-se" ? "classic"
    : id === "iphone-14" ? "notch"
    : id.startsWith("iphone-") ? "island" : "punch";
  const side = camera === "classic" ? 26 : camera === "notch" ? 13 : 10;
  const end = camera === "classic" ? 108 : side;
  const radius = camera === "classic" ? 0 : camera === "notch" ? 47
    : camera === "island" ? 55 : id === "pixel-7" ? 24 : 31;
  const landscape = width > height;
  return {
    camera, side, end, radius, landscape,
    width: width + 2 * (landscape ? end : side),
    height: height + 2 * (landscape ? side : end),
  };
}

export function tabletFrame(id: string, width: number, height: number) {
  const side = id === "ipad-mini" ? 50 : id === "ipad-pro-11" ? 38 : 32;
  const radius = id === "galaxy-tab-s9" ? 12 : 20;
  return {
    camera: id,
    side,
    radius,
    landscape: width > height,
    width: width + 2 * side,
    height: height + 2 * side,
  };
}
