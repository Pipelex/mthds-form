/**
 * The wire slot facts every `pipe_io_contracts` INPUT entry carries, as fixtures.
 *
 * Inputs and outputs do not state presence the same way, and the fixtures below
 * are the input side. An input always carries the authored marker as `presence`.
 * An output always carries a boolean `optional`, and its own `presence` only when
 * the runtime that wrote it knows MTHDS 13.0.0 (see `SINGLE_OUTPUT`).
 *
 * `presence`, `multiplicity` and `item_count` are always on the wire, so the
 * mirror types them as required - which would otherwise put three lines of
 * boilerplate on every fixture in the suite, in tests that are about deflation
 * or field mapping and have no opinion about presence at all. Spreading one of
 * these says which slot the fixture means and keeps the rest of it readable:
 *
 *     const brief: PipeInputContract = { ...PLAIN_SINGLE, concept_ref, json_schema };
 *
 * Every fixture here is a slot the language can actually declare. A presence
 * marker never follows a multiplicity suffix - `Concept[]?` and `Concept[N]!`
 * are invalid MTHDS - so there is no optional-plural fixture (the `?` of
 * `Concept?[]` marks the items: `VARIABLE_WITH_GAPS`), and
 * the standard's types reject the combination outright. A test that wants one
 * anyway (to assert the kernel does not fall over on a producer that emitted
 * one) builds it inline with a cast, where the cast says so.
 *
 * Not a test file (vitest collects `*.test.ts` only).
 */

import type { InputFormTopLevelField, PipeInputFormDescriptor } from 'mthds/protocol';

/** A plain, single-item input: `Concept`. The shape most fixtures mean. */
export const PLAIN_SINGLE = {
  presence: 'plain',
  multiplicity: 'single',
  item_count: null,
} as const;

/** An optional single input: `Concept?` - the caller may omit it. */
export const OPTIONAL_SINGLE = {
  presence: 'optional',
  multiplicity: 'single',
  item_count: null,
} as const;

/** A force-marked single input: `Concept!` - gates exactly like a plain one. */
export const FORCE_SINGLE = {
  presence: 'force',
  multiplicity: 'single',
  item_count: null,
} as const;

/** A variable-length plural input: `Concept[]` - the empty list is a value. */
export const PLAIN_VARIABLE = {
  presence: 'plain',
  multiplicity: 'variable',
  item_count: null,
} as const;

/** A list with gaps: `Concept?[]` - an item may be absent, the list never is. */
export const VARIABLE_WITH_GAPS = { ...PLAIN_VARIABLE, optional_items: true } as const;

/** The `items` of a list with gaps, as the standard states them: a value or an absence document. */
export function itemsWithGaps(element: Record<string, unknown>) {
  return {
    anyOf: [
      element,
      {
        type: 'object',
        properties: {
          _absent: { const: true },
          variable_name: { type: 'string' },
          kind: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['_absent', 'variable_name', 'kind', 'reason'],
      },
    ],
  };
}

/** A fixed-count plural input: `Concept[N]` - exactly `count` items. */
export function plainFixed(count: number) {
  return { presence: 'plain', multiplicity: 'fixed', item_count: count } as const;
}

/** A plain, single, non-optional output - what a fixture's `output` usually is.
 *
 * `json_schema` is the PAYLOAD's schema, which is where the output side departs
 * from the input side: an input's states what a caller SENDS, an output's states
 * what comes back, and what comes back is the concept's content model. These
 * tests exercise the input half, so the value here only has to be a well-formed
 * content model, not the one any particular concept would produce. */
export const SINGLE_OUTPUT = {
  multiplicity: 'single',
  item_count: null,
  optional: false,
  json_schema: { type: 'object', properties: { text: { type: 'string' } } },
} as const;

// ─── Wire input-form descriptor fixtures ─────────────────────────────────────
//
// Since the derivation swap, `buildRunFields` maps the WIRE descriptor; a test
// therefore states, beside each contract fixture, the descriptor node the
// engine emits for it - hand-authored per the standard's kind-assignment
// tables, never derived by the test from the schema (that derivation is
// exactly what the swap deleted). The standard's `InputFormTopLevelField` is a
// union discriminated on `required`, so an incoherent fixture (an optional
// slot that gates, a `required` contradicting its marker) does not typecheck.

/** The pipe-slot facts of a plain required slot that gates - most fixtures. */
export const WIRE_PLAIN = { required: true, presence: 'plain', gating: true } as const;

/** A force-marked (`!`) slot: gates exactly like a plain one. */
export const WIRE_FORCE = { required: true, presence: 'force', gating: true } as const;

/** A required variable-plural (`[]`) slot: keeps its place, never gates. */
export const WIRE_VARIABLE = { required: true, presence: 'plain', gating: false } as const;

/** An optional (`?`) slot: never gates, may collapse. */
export const WIRE_OPTIONAL = { required: false, presence: 'optional', gating: false } as const;

/** The wire artifact over the given ordered top-level fields. */
export function descriptorOf(...fields: InputFormTopLevelField[]): PipeInputFormDescriptor {
  return { fields };
}
