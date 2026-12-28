/**
 * The types-only dependency on the standard's client, asserted rather than
 * assumed.
 *
 * Two claims live here, and neither is visible in any other suite.
 *
 * **The contract types this package exports ARE the standard's**, but for the
 * output's `presence`, which may be left out. They used to
 * be a hand mirror, and a mirror drifts silently: the wire grows a slot, the
 * copy does not, and the mismatch surfaces as a rendering bug three layers
 * later. Asserting type IDENTITY (not assignability - a structural subset would
 * satisfy that and is exactly the drift being ruled out) is what makes the
 * re-export a fact instead of an intention.
 *
 * **The descriptor types resolve from inside the kernel.** Since the
 * derivation swap, `buildRunFields` maps `PipeInputFormDescriptor` directly
 * (docs/derivation-swap.md), so this resolution is load-bearing in `src/`
 * itself. The suite keeps asserting it anyway: if the dependency, the
 * `exports` map, or the module resolution ever stops working, it fails HERE,
 * by name, rather than as a type error in the middle of `derive.ts`.
 *
 * Types only, throughout - `import type`, which lint requires and
 * `scripts/assert-bundle.mjs` verifies on the built graph. A test file ships in
 * nothing, but a value import here would still be the wrong example to leave
 * lying around.
 */
import { describe, expect, it } from 'vitest';
import type {
  InputForm,
  InputPresence,
  IOMultiplicity,
  OutputForm,
  PipeInputContract,
  PipeIOContract,
  PipeIOContracts,
  PipeOutputContract,
} from '..';
import type {
  InputFormField,
  InputFormTopLevelField,
  IOMultiplicity as StandardIOMultiplicity,
  PipeInputContract as StandardPipeInputContract,
  PipeInputFormDescriptor,
  PipeIOContracts as StandardPipeIOContracts,
  PipeOutputContract as StandardPipeOutputContract,
  PresenceMarker,
} from 'mthds/protocol';
import { PLAIN_SINGLE, SINGLE_OUTPUT } from './contract-fixtures';

/**
 * Mutual assignability of a function's parameter, which is invariant in this
 * position - so this is type EQUALITY, not "one fits in the other".
 */
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

/** `T`'s members in one flat object, one arm of a union at a time, so `Equal` compares members. */
type Flat<T> = T extends unknown ? { [K in keyof T]: T[K] } : never;
/** This package's output contract with `presence` made required again, arm by arm. */
type WithPresenceStated<T> = T extends { presence?: unknown }
  ? Flat<Omit<T, 'presence'> & Required<Pick<T, 'presence'>>>
  : never;

/**
 * Every contract name this package exports, proved to be the standard's own
 * declaration. The output's is compared once its `presence` is required again,
 * so that member's being optional is the one difference allowed. Each slot's type resolves to `true` only when the two are
 * identical, so a drift stops the build at this annotation. The runtime array
 * is incidental - the assertion is the type it is annotated with.
 */
const CONTRACT_TYPE_IDENTITIES: [
  Expect<Equal<IOMultiplicity, StandardIOMultiplicity>>,
  Expect<Equal<InputPresence, PresenceMarker>>,
  Expect<Equal<PipeInputContract, StandardPipeInputContract>>,
  Expect<Equal<WithPresenceStated<PipeOutputContract>, Flat<StandardPipeOutputContract>>>,
  Expect<Equal<PipeIOContracts[string]['inputs'], StandardPipeIOContracts[string]['inputs']>>,
  Expect<Equal<PipeIOContracts[string]['output'], PipeOutputContract>>,
  Expect<Equal<keyof PipeIOContracts[string], keyof StandardPipeIOContracts[string]>>,
] = [true, true, true, true, true, true, true];

/**
 * An output as a runtime older than MTHDS 13.0.0 writes it, with no `presence`,
 * then with each value the standard gives it. `tsc` is what reads these.
 */
const OUTPUT = { concept_ref: 'demo.Summary', json_schema: { type: 'object' } } as const;
const SINGLE = { ...OUTPUT, multiplicity: 'single', item_count: null } as const;
const ACCEPTED_OUTPUTS: PipeOutputContract[] = [
  { ...SINGLE, optional: false },
  { ...SINGLE, optional: true },
  { ...OUTPUT, multiplicity: 'fixed', item_count: 3, optional: false },
  { ...SINGLE, optional: false, presence: 'plain' },
  { ...SINGLE, optional: true, presence: 'optional' },
  { ...SINGLE, optional: true, presence: 'tolerant' },
  { ...OUTPUT, multiplicity: 'variable', item_count: null, optional: false, presence: 'plain' },
  // The standard's own type fits too: a host may hold one from `mthds/protocol`.
  {} as StandardPipeOutputContract,
];
const REFUSED_OUTPUTS: PipeOutputContract[] = [
  // @ts-expect-error - `force` marks an input, never an output.
  { ...SINGLE, optional: true, presence: 'force' },
  // @ts-expect-error - a stated `presence` may not contradict `optional`.
  { ...SINGLE, optional: false, presence: 'tolerant' },
  // @ts-expect-error - a plural output takes no marker.
  { ...OUTPUT, multiplicity: 'variable', item_count: null, optional: false, presence: 'optional' },
  // @ts-expect-error - `optional` is on every contract.
  { ...SINGLE, presence: 'plain' },
];

/**
 * The three artifacts as a project's generated module states them for a method
 * that declares `X?[]` on an input and on its output. `tsc` is what reads them,
 * through this package's own names.
 */
const CONTRACTS_WITH_GAPS = {
  'demo.report': {
    inputs: {
      readings: {
        concept_ref: 'demo.Reading',
        presence: 'plain',
        multiplicity: 'variable',
        item_count: null,
        optional_items: true,
        json_schema: { type: 'array', items: { anyOf: [{ type: 'object' }, { type: 'object' }] } },
      },
    },
    output: {
      concept_ref: 'demo.Summary',
      presence: 'plain',
      multiplicity: 'variable',
      item_count: null,
      optional_items: true,
      optional: false,
      json_schema: { type: 'object' },
    },
  },
} satisfies PipeIOContracts;
const INPUT_FORM_WITH_GAPS = {
  'demo.report': {
    fields: [
      {
        name: 'readings',
        kind: 'list',
        concept_ref: 'demo.Reading',
        required: true,
        presence: 'plain',
        gating: false,
        optional_items: true,
        item: { kind: 'object', concept_ref: 'demo.Reading', required: true, fields: [] },
      },
    ],
  },
} satisfies InputForm;
const OUTPUT_FORM_WITH_GAPS = {
  'demo.report': {
    field: {
      name: 'output',
      kind: 'list',
      concept_ref: 'demo.Summary',
      required: true,
      optional_items: true,
      item: { kind: 'object', concept_ref: 'demo.Summary', required: true, fields: [] },
    },
  },
} satisfies OutputForm;

const VARIABLE = { multiplicity: 'variable', item_count: null } as const;
const REFUSED_OPTIONAL_ITEMS: (PipeInputContract | PipeOutputContract)[] = [
  // @ts-expect-error - the member is `true` or left out, never `false`.
  { ...OUTPUT, ...VARIABLE, presence: 'plain', optional_items: false },
  // @ts-expect-error - only a variable list may have gaps, never a single item...
  { ...OUTPUT, ...PLAIN_SINGLE, optional_items: true },
  // @ts-expect-error - ...nor a fixed count.
  { ...OUTPUT, presence: 'plain', multiplicity: 'fixed', item_count: 3, optional_items: true },
  // @ts-expect-error - and the same on an output.
  { ...SINGLE, optional: false, optional_items: true },
];

describe("the contract types are the standard's", () => {
  it("types a contract built from this package's own fixtures", () => {
    // A runtime assertion over a value the ANNOTATION had to accept: if the
    // re-export resolved to something else, this file would not compile.
    const contract: PipeIOContract = {
      inputs: {
        brief: { ...PLAIN_SINGLE, concept_ref: 'demo.Brief', json_schema: { type: 'object' } },
      },
      output: { concept_ref: 'demo.Summary', ...SINGLE_OUTPUT },
    };
    expect(contract.inputs.brief?.presence).toBe('plain');
    expect(contract.output.item_count).toBeNull();
  });

  it('holds every exported name to type identity with `mthds/protocol`', () => {
    expect(CONTRACT_TYPE_IDENTITIES).not.toContain(false);
  });

  it("accepts an output with or without `presence`, and only the standard's pairings", () => {
    expect(ACCEPTED_OUTPUTS).not.toHaveLength(0);
    expect(REFUSED_OUTPUTS).not.toHaveLength(0);
  });

  it('accepts the contracts and the descriptors of a method that declares `X?[]`', () => {
    expect(CONTRACTS_WITH_GAPS['demo.report'].inputs.readings.optional_items).toBe(true);
    expect(INPUT_FORM_WITH_GAPS['demo.report'].fields[0]?.optional_items).toBe(true);
    expect(OUTPUT_FORM_WITH_GAPS['demo.report'].field.optional_items).toBe(true);
    expect(REFUSED_OPTIONAL_ITEMS).not.toHaveLength(0);
  });
});

describe('the input-form descriptor is within reach of the kernel', () => {
  it('annotates a descriptor with the wire type the derivation swap will take', () => {
    // Deliberately the shape the swap's `buildRunFields` will receive: a
    // descriptor whose `fields` are TOP-LEVEL fields, which is the entry type
    // that requires `presence` and `gating`. The shared node type does not
    // require them, because it is also the nested named-field shape - a
    // distinction worth pinning here, since taking the looser one at the swap
    // would lose the two facts the kernel currently re-derives.
    const gatingField: InputFormTopLevelField = {
      name: 'brief',
      kind: 'prose',
      required: true,
      presence: 'plain',
      gating: true,
    };
    const descriptor: PipeInputFormDescriptor = { fields: [gatingField] };

    // A top-level field IS a field; the reverse does not hold, and that is the
    // point of the two names.
    const asNode: InputFormField = gatingField;

    expect(descriptor.fields).toHaveLength(1);
    expect(asNode.name).toBe('brief');
    expect(gatingField.gating).toBe(true);
  });

  it('keeps `fields` ordered - the fact the contract map deliberately lacks', () => {
    // Authored input order is the whole reason the descriptor is a sibling
    // artifact rather than a decoration on each contract entry, and an array is
    // how it says so. A change that made `fields` a map would break the swap
    // silently, so the array-ness is asserted rather than assumed.
    const descriptor: PipeInputFormDescriptor = {
      fields: [
        { name: 'first', kind: 'text', required: true, presence: 'plain', gating: true },
        {
          name: 'second',
          kind: 'number',
          integer: false,
          required: false,
          presence: 'optional',
          gating: false,
        },
      ],
    };
    expect(descriptor.fields.map((field) => field.name)).toEqual(['first', 'second']);
  });
});
