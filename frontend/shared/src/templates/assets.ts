const bundledMedia = {
  image: /^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:avif|gif|jpe?g|png|svg|webp)$/,
  video: /^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:mp4|webm)$/,
};

export function resolveTemplateAsset(
  assets: Readonly<Record<string, unknown>>,
  id: string,
  kind: keyof typeof bundledMedia,
): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(assets, id)) return undefined;
  const path = assets[id];
  return typeof path === "string" && bundledMedia[kind].test(path) ? path : undefined;
}
