/**
 * An input declared `X?[]` is filled like one declared `X[]`.
 *
 * The two differ in what the contract's schema says of an item, a value or an
 * absence document, and in nothing a form does. So the first block runs both
 * slots over the same values and compares them, rather than restating what a
 * list does. The second is the one thing of its own: no gap leaves the form.
 */
import { describe, expect, it } from 'vitest';
import {
  apiInputsFromRunValues,
  buildResultField,
  buildRunFields,
  computeReadiness,
  gateRunInputs,
  inflateAllInputs,
  rjsfDataFromRunValues,
  runValuesFromInputs,
  runValuesFromStore,
} from '..';
import type { InputFormItem } from 'mthds/protocol';
import type { PipeInputContract, PipeIOContract } from '..';
import {
  descriptorOf,
  itemsWithGaps,
  PLAIN_VARIABLE,
  SINGLE_OUTPUT,
  VARIABLE_WITH_GAPS,
  WIRE_VARIABLE,
} from './contract-fixtures';

/** `native.Text` as the engine writes it: a value or a stored reference, no member required. */
const TEXT_ELEMENT = {
  title: 'TextContent',
  type: 'object',
  properties: {
    text: { type: 'string' },
    url: { type: 'string' },
    size: { type: 'integer' },
    mime_type: { type: 'string' },
    preview: { type: 'string' },
  },
};
const TEXT_ITEM: InputFormItem = { kind: 'prose', concept_ref: 'native.Text', required: true };

const NUMBER_ELEMENT = {
  title: 'NumberContent',
  type: 'object',
  properties: { number: { type: 'number' } },
  required: ['number'],
};
const NUMBER_ITEM: InputFormItem = {
  kind: 'number',
  integer: false,
  concept_ref: 'native.Number',
  required: true,
};

/** A structure with a member named like one of an absence document's, `reason`. */
const $defs = {
  Finding: {
    title: 'Finding',
    type: 'object',
    properties: {
      reason: { type: 'string' },
      weight: { anyOf: [{ type: 'integer' }, { type: 'null' }] },
    },
    required: ['reason'],
  },
};
const FINDING_ELEMENT = { $ref: '#/$defs/Finding' };
const FINDING_ITEM: InputFormItem = {
  kind: 'object',
  concept_ref: 'demo.Finding',
  required: true,
  fields: [
    { name: 'reason', kind: 'text', required: true },
    { name: 'weight', kind: 'number', integer: true, required: false },
  ],
};

const GAP = {
  _absent: true,
  variable_name: 'entries',
  kind: 'failed',
  reason: 'The model refused the content.',
};

/** One slot, `entries`, declared `X[]` or `X?[]`. */
function slotOf(element: Record<string, unknown>, item: InputFormItem, gaps: boolean) {
  const concept_ref = item.concept_ref ?? '';
  const inputs: Record<string, PipeInputContract> = {
    entries: gaps
      ? {
          ...VARIABLE_WITH_GAPS,
          concept_ref,
          json_schema: { type: 'array', items: itemsWithGaps(element), $defs },
        }
      : { ...PLAIN_VARIABLE, concept_ref, json_schema: { type: 'array', items: element, $defs } },
  };
  const contract: PipeIOContract = {
    inputs,
    output: { concept_ref: 'native.Text', ...SINGLE_OUTPUT },
  };
  const descriptor = descriptorOf({
    name: 'entries',
    kind: 'list',
    concept_ref,
    ...WIRE_VARIABLE,
    item,
    ...(gaps ? { optional_items: true } : {}),
  });
  return { inputs, contract, fields: buildRunFields(descriptor, inputs) };
}

/** Everything the form and the gate say of one set of values. */
function outcomeOf({ inputs, contract, fields }: ReturnType<typeof slotOf>, entries: unknown[]) {
  const gate = gateRunInputs(contract, rjsfDataFromRunValues({ entries }, fields));
  return {
    readiness: computeReadiness(fields, { entries }),
    inputs: apiInputsFromRunValues({ entries }, fields, inputs),
    gate: gate.ok ? gate : { ok: false, missing: gate.missingInputs, errors: gate.errors },
  };
}

describe('an input declared `X?[]` is filled like `X[]`', () => {
  it.each([
    ['texts', TEXT_ELEMENT, TEXT_ITEM],
    ['records', FINDING_ELEMENT, FINDING_ITEM],
  ])('maps the same fields, and carries the marker: %s', (_name, element, item) => {
    const [plain] = slotOf(element, item, false).fields;
    const [gapped] = slotOf(element, item, true).fields;
    expect(plain).not.toHaveProperty('optionalItems');
    expect(gapped).toEqual({ ...plain, optionalItems: true });
  });

  it.each([
    ['texts', TEXT_ELEMENT, TEXT_ITEM, ['one', 'two'], true],
    ['no entry', TEXT_ELEMENT, TEXT_ITEM, [], true],
    ['a blank text beside a filled one', TEXT_ELEMENT, TEXT_ITEM, ['one', undefined], true],
    ['records', FINDING_ELEMENT, FINDING_ITEM, [{ reason: 'late', weight: 2 }], true],
    ['a blank record', FINDING_ELEMENT, FINDING_ITEM, [{ reason: 'late' }, {}], true],
    ['a half-filled record', FINDING_ELEMENT, FINDING_ITEM, [{ weight: 2 }], false],
    ['a refused value', FINDING_ELEMENT, FINDING_ITEM, [{ reason: 'a', weight: 1.5 }], false],
  ])('answers the same for %s', (_name, element, item, entries, accepted) => {
    const plain = outcomeOf(slotOf(element, item, false), entries);
    const gapped = outcomeOf(slotOf(element, item, true), entries);
    expect(gapped).toEqual(plain);
    expect(gapped.gate.ok).toBe(accepted);
  });

  it('heals stored inputs the same way', () => {
    // `{ text }` around a plain string is the historical corruption the heal
    // undoes, reading the element's schema.
    const stored = { entries: [{ reason: { text: 'late' }, weight: 2 }] };
    const { fields, inputs } = slotOf(FINDING_ELEMENT, FINDING_ITEM, true);
    expect(inflateAllInputs(stored, inputs)).toEqual({ entries: [{ reason: 'late', weight: 2 }] });
    expect(runValuesFromStore(stored, fields, inputs)).toEqual({
      entries: [{ reason: 'late', weight: 2 }],
    });
  });
});

describe('the form never sends a gap', () => {
  it.each([
    ['a text', TEXT_ELEMENT, TEXT_ITEM, { text: 'one' }],
    ['a structure with a `reason` of its own', FINDING_ELEMENT, FINDING_ITEM, { reason: 'late' }],
    ['a number, whose blank row is sent', NUMBER_ELEMENT, NUMBER_ITEM, { number: 0 }],
  ])('leaves out a gap it is handed: %s', (_name, element, item, value) => {
    const { contract, fields, inputs } = slotOf(element, item, true);
    const concept = item.concept_ref;
    const sent = { entries: { concept, content: [value] } };
    for (const values of [
      runValuesFromInputs({ entries: { concept, content: [value, GAP] } }, fields),
      runValuesFromStore({ entries: [value, GAP] }, fields, inputs),
      runValuesFromStore({ entries: { concept, content: [value, GAP] } }, fields, inputs),
    ]) {
      expect(values.entries).toHaveLength(1);
      expect(apiInputsFromRunValues(values, fields, inputs)).toEqual(sent);
      expect(gateRunInputs(contract, rjsfDataFromRunValues(values, fields))).toEqual({
        ok: true,
        inputs: sent,
      });
    }
  });

  it.each([
    ['a text, whose schema requires no member', TEXT_ELEMENT, TEXT_ITEM],
    ['a structure', FINDING_ELEMENT, FINDING_ITEM],
  ])('refuses one in the data the gate is handed: %s', (_name, element, item) => {
    const verdict = gateRunInputs(slotOf(element, item, true).contract, { entries: [GAP] });
    expect(verdict).toMatchObject({
      ok: false,
      errors: [{ name: 'not', property: '.entries.0' }],
    });
  });
});

describe('the refusal of a gap', () => {
  it('keeps the constraints the element states itself', () => {
    const element = { ...NUMBER_ELEMENT, not: { properties: { number: { const: 0 } } } };
    const { contract } = slotOf(element, NUMBER_ITEM, true);
    expect(gateRunInputs(contract, { entries: [{ number: 1 }] }).ok).toBe(true);
    expect(gateRunInputs(contract, { entries: [{ number: 0 }] }).ok).toBe(false);
  });
});

describe('an output declared `X?[]`', () => {
  it('is described by its element, so a text keeps the property it sits under', () => {
    const field = buildResultField(
      {
        field: {
          name: 'output',
          kind: 'list',
          concept_ref: 'native.Text',
          required: true,
          optional_items: true,
          item: TEXT_ITEM,
        },
      },
      {
        type: 'object',
        properties: { items: { type: 'array', items: itemsWithGaps(TEXT_ELEMENT) } },
        required: ['items'],
      },
    );
    expect(field).toMatchObject({
      kind: 'list',
      contentKey: 'items',
      optionalItems: true,
      item: { kind: 'prose', contentKey: 'text' },
    });
  });
});
