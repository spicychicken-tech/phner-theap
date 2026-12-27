/** Legacy presentation is handled by the caller, never by choosing the newest revision. */
export function resolveDesign<T extends { id: string; revision: number }>(
  designs: readonly T[],
  reference: { id: string; designRevision?: number },
): T | undefined {
  if (reference.designRevision === undefined) return undefined;
  return designs.find(({ id, revision }) =>
    id === reference.id && revision === reference.designRevision
  );
}

export function canvasSection<T extends { id: string; variant: string }>(
  sections: readonly T[],
  sectionId: string,
): T | undefined {
  return sections.find(({ id, variant }) => id === sectionId && variant === "layered-canvas");
}

export function openingStage(preset: string, reducedMotion: boolean) {
  return preset === "envelope-open" && !reducedMotion ? "opening" : "details";
}
