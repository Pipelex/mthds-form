'use client';

import { useState } from 'react';
import { ownProp } from '../core/own-property';
import { foldsBehindOptionalDisclosure, isFoldedOptional } from '../core/readiness';
import type { RunField } from '../core';

/** What the last render decided, which this one follows. */
interface Standing {
  /** The optional fields that stand outside the disclosure's group, by name. */
  names: ReadonlySet<string>;
  expanded: boolean;
  epoch: unknown;
}

interface StandingOptions {
  fields: readonly RunField[];
  values: Record<string, unknown> | undefined;
  /** Whether the person has the disclosure open. */
  opened: boolean;
  /** Whether the disclosure reads open, by the person or by an open optional structure. */
  expanded: boolean;
  /** A value that changes when every control is mounted anew, so the groups are decided afresh. */
  epoch: unknown;
  /** Whether a field takes part in the disclosure; by default, every optional one does. */
  takesPart?: (field: RunField) => boolean;
}

/**
 * Which fields stand on their own, outside the group an optional disclosure
 * folds: every field that takes no part in the disclosure, and an optional one
 * that held a value while the disclosure was closed.
 *
 * Whether an optional field holds a value (`isFoldedOptional`) changes as the
 * person types in it, so it cannot place the field by itself: the first
 * character would move its control to another group, and clearing the last one
 * would hide it, each time dropping the caret with the control. The groups are
 * therefore decided when the disclosure closes, and kept from then on: a field
 * opened by the disclosure stays in its group while it is filled and emptied,
 * and one that stands stays standing while it is cleared. Under a closed
 * disclosure, a field the host fills joins those that stand, since nothing
 * else would show it.
 */
export function useStandingFields({
  fields,
  values,
  opened,
  expanded,
  epoch,
  takesPart = foldsBehindOptionalDisclosure,
}: StandingOptions): (field: RunField) => boolean {
  const [held, setHeld] = useState<Standing | null>(null);

  const closed = held !== null && held.expanded && !expanded;
  const afresh = held === null || held.epoch !== epoch || closed;
  // A structure the host opens under a closed disclosure opens the disclosure
  // too, and stands; one the person's own press opens stays in the group.
  const joins = afresh || (!held.expanded && !opened);

  let names = afresh ? NO_NAMES : held.names;
  if (joins) {
    const joining = fields.filter(
      (field) =>
        takesPart(field) &&
        !names.has(field.name) &&
        !isFoldedOptional(field, ownProp(values, field.name)),
    );
    if (joining.length > 0) names = new Set([...names, ...joining.map((field) => field.name)]);
  }
  // Adjusted during render, as React has state follow a change in what it is
  // derived from, so no frame shows a field in the group it has left.
  if (held === null || names !== held.names || held.expanded !== expanded || held.epoch !== epoch) {
    setHeld({ names, expanded, epoch });
  }
  return (field) => !takesPart(field) || names.has(field.name);
}

const NO_NAMES: ReadonlySet<string> = new Set();
