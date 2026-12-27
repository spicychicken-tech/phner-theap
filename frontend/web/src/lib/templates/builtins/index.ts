import { collection } from "./collection";
import { resolveDesign } from "../resolve-design";
import type { BuiltIn } from "./types";

export const builtIns = collection;

export function builtInFor(reference: { id: string; designRevision?: number }) {
  return resolveDesign(builtIns, reference);
}

export function artwork(design: BuiltIn) {
  return `/images/invitations/${design.id}/v${design.revision}.svg`;
}
