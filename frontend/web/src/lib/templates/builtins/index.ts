import { royalKhmer } from "./royal-khmer/v1";
import { eternalBloom } from "./eternal-bloom/v1";
import { ivoryEditorial } from "./ivory-editorial/v1";
import { confettiPop } from "./confetti-pop/v1";
import { dineWithUs } from "./dine-with-us/v1";
import { executiveSummit } from "./executive-summit/v1";
import { resolveDesign } from "../resolve-design";
import type { BuiltIn } from "./types";

export const builtIns: readonly BuiltIn[] = [royalKhmer, eternalBloom, ivoryEditorial, confettiPop, dineWithUs, executiveSummit];

export function builtInFor(reference: { id: string; designRevision?: number }) {
  return resolveDesign(builtIns, reference);
}

export function artwork(design: BuiltIn) {
  return `/images/invitations/${design.id}/v${design.revision}.svg`;
}
