import { PROMPT_HASH } from './prompt-hash';

/**
 * How a stored layout was written, as far as deciding whether it still stands
 * goes. Two producers write layouts a host renders, and they are held to
 * different conditions:
 *
 * - **The designer method** (`methods/layout-design.mthds`) writes a layout
 *   under its prompt, which is the method's text and every frame's catalog,
 *   pinned as `PROMPT_HASH`. Its layout records the hash it was produced
 *   against, and stands only while that hash is the pin: a reworded rule or a
 *   moved catalog stales every layout the method wrote before it, whether or
 *   not the layout still validates.
 * - **An agent** writes the layout itself, straight against the catalog a host
 *   hands it (`frameCatalog(frame)`), with no designer prompt between them, so
 *   it carries no prompt hash and there is none for it to fall behind. Its
 *   layout stands as long as the two checks pass: `validateAgainstCatalog`
 *   holds it to the vocabulary this entry renders now, and `layoutFits` to
 *   the method it lays out. `agent` names which agent wrote it, for the
 *   reader, and decides nothing.
 *
 * The two checks hold every layout, whoever wrote it; the provenance decides
 * only whether the prompt hash is a third condition (`isLayoutCurrent`).
 */
export type LayoutProvenance =
  { producer: 'designer-method'; promptHash: string } | { producer: 'agent'; agent?: string };

/** The producers a layout's provenance may name. */
export const LAYOUT_PRODUCERS = [
  'designer-method',
  'agent',
] as const satisfies readonly LayoutProvenance['producer'][];

/**
 * Whether a stored layout's provenance still stands: a designer-method layout
 * whose prompt hash is the installed pin, or a layout an agent wrote, which no
 * prompt hash stales. Anything else is stale and never a throw - no record at
 * all, a record that is not a structure, and a producer this entry does not
 * know - since a host reads the record back from storage and a record it
 * cannot place is not one to render.
 *
 * It is the prompt-hash condition alone. A layout it calls current is still
 * held to `layoutCheckProblems` before it renders.
 */
export function isLayoutCurrent(provenance: LayoutProvenance | null | undefined): boolean {
  if (typeof provenance !== 'object' || provenance === null) return false;
  switch (provenance.producer) {
    case 'designer-method':
      return provenance.promptHash === PROMPT_HASH;
    case 'agent':
      return true;
    default:
      provenance satisfies never;
      return false;
  }
}
