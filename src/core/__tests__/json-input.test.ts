/**
 * A box of JSON is read as JSON before the gate, and in what a run is sent.
 *
 * The form used to send the box's TEXT: valid JSON was refused with "must be
 * object" where the schema takes an object, and where it takes anything the
 * gate passed and the run received the text in place of the value. Contracts
 * and descriptors are the runtime's own projection (`inputs.json_inputs`).
 */
import { describe, expect, it } from 'vitest';
import {
  apiInputsFromRunValues,
  buildRunFields,
  computeReadiness,
  describeValidationError,
  gateRunInputs,
  getPipeInputForm,
  getPipeIOContract,
  loadedRunValue,
  rjsfDataFromRunValues,
  runValuesFromInputs,
  runValuesFromStore,
  sameRunValues,
  storeInputDataFromRunValues,
} from '..';
import { waitingFields } from '../readiness';
import type { PipeInputContract, PipeIOContract, RunField } from '..';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/inputs';
import { PLAIN_SINGLE } from './contract-fixtures';

const LARGE = '12345678901234567891';

function pipe(code: string, only?: string[]) {
  const whole = getPipeIOContract(CONTRACTS, 'inputs', code)!;
  const inputs = Object.fromEntries(
    Object.entries(whole.inputs).filter(([name]) => !only || only.includes(name)),
  );
  const contract: PipeIOContract = { ...whole, inputs };
  const descriptor = getPipeInputForm(INPUT_FORM, 'inputs', code)!;
  const fields = buildRunFields(
    { ...descriptor, fields: descriptor.fields.filter((field) => field.name in inputs) },
    inputs,
  );
  const gate = (values: Record<string, unknown>) =>
    gateRunInputs(contract, rjsfDataFromRunValues(values, fields));
  const ready = (values: Record<string, unknown>) =>
    computeReadiness(fields, values).missing.length === 0;
  const sent = (values: Record<string, unknown>) => apiInputsFromRunValues(values, fields, inputs);
  return { contract, inputs, fields, gate, ready, sent };
}

const box = (text: string | undefined) => ({ json_obj: text });

describe('a native.JSON input', () => {
  const order = pipe('json_inputs', ['order']);

  it('runs once filled, seeded or typed', () => {
    const seeded = runValuesFromStore(
      { order: { json_obj: { id: 5 } } },
      order.fields,
      order.inputs,
    );
    expect(seeded).toEqual({ order: { json_obj: '{\n  "id": 5\n}' } });
    for (const values of [seeded, { order: box('{"id": 5}') }]) {
      const inputs = { order: { concept: 'native.JSON', content: { json_obj: { id: 5 } } } };
      expect(order.gate(values)).toEqual({ ok: true, inputs });
      expect(order.sent(values)).toEqual(inputs);
      expect(order.ready(values)).toBe(true);
    }
  });

  it('keeps every digit of a large integer, in and out', () => {
    const values = { order: box(`{"id": ${LARGE}}`) };
    const inputs = {
      order: { concept: 'native.JSON', content: { json_obj: { id: BigInt(LARGE) } } },
    };
    expect(order.gate(values)).toEqual({ ok: true, inputs });
    expect(runValuesFromInputs(inputs, order.fields)).toEqual({
      order: box(`{\n  "id": ${LARGE}\n}`),
    });
    expect(sameRunValues(values, runValuesFromInputs(inputs, order.fields), order.fields)).toBe(
      true,
    );
    expect(
      sameRunValues(values, { order: box('{"id": 12345678901234567892}') }, order.fields),
    ).toBe(false);
  });

  it.each([
    ['{id: 5}', { code: 'not_json' }],
    ['[1, 2]', { code: 'json_type', types: ['object'] }],
    ['"text"', { code: 'json_type', types: ['object'] }],
    ['null', { code: 'json_type', types: ['object'] }],
  ])('refuses %s on both sides, and says why', (text, problem) => {
    const values = { order: box(text) };
    expect(order.ready(values)).toBe(false);
    expect(order.gate(values).ok).toBe(false);
    expect(waitingFields(order.fields, values)).toMatchObject([
      { path: ['order', 'json_obj'], problem: { problem } },
    ]);
  });

  it.each(['', '  ', '{}', '{"status": null}'])('finds nothing in %j, as the gate does', (text) => {
    expect(order.ready({ order: box(text) })).toBe(false);
    expect(order.gate({ order: box(text) })).toMatchObject({ ok: false, missingInputs: ['order'] });
  });

  it('reads the JSON an older save kept as text', () => {
    const stored = { order: { concept: 'native.JSON', content: { json_obj: '{"id": 5}' } } };
    expect(order.gate(runValuesFromStore(stored, order.fields, order.inputs)).ok).toBe(true);
  });

  it('stores the value, and reads the same one back', () => {
    const stored = storeInputDataFromRunValues(
      { order: box(`{"id": ${LARGE}}`) },
      order.fields,
      order.inputs,
    );
    expect(stored).toEqual({
      order: { concept: 'native.JSON', content: { json_obj: { id: BigInt(LARGE) } } },
    });
    expect(runValuesFromStore(stored, order.fields, order.inputs)).toEqual({
      order: box(`{\n  "id": ${LARGE}\n}`),
    });
  });

  it('keeps the digits of a stored text loaded to be edited', () => {
    const reference = { url: 'pipelex-storage://x', mime_type: 'application/json' };
    expect(loadedRunValue(order.fields[0]!, reference, `{"id": ${LARGE}}`)).toEqual(
      box(`{\n  "id": ${LARGE}\n}`),
    );
  });

  it('still refuses text from a caller that is no form', () => {
    expect(gateRunInputs(order.contract, { order: { json_obj: '{"id": 5}' } }).ok).toBe(false);
  });
});

describe('an optional native.JSON input', () => {
  const extra = pipe('json_inputs', ['extra']);

  it.each(['', ' ', '{}', '{"status": null}'])('is left out when it holds %j', (text) => {
    expect(extra.ready({ extra: box(text) })).toBe(true);
    expect(extra.gate({ extra: box(text) })).toEqual({ ok: true, inputs: {} });
    expect(extra.sent({ extra: box(text) })).toEqual({});
  });

  it('is refused when it holds something wrong', () => {
    expect(extra.ready({ extra: box('{oops') })).toBe(false);
    expect(extra.gate({ extra: box('{oops') }).ok).toBe(false);
  });
});

it('reads each row of a list of JSON, and drops a blank one', () => {
  const events = pipe('json_inputs', ['events']);
  const values = { events: [box('{"a": 1}'), box(''), box('{"b": [2]}')] };
  const inputs = {
    events: { concept: 'native.JSON', content: [{ json_obj: { a: 1 } }, { json_obj: { b: [2] } }] },
  };
  expect(events.ready(values)).toBe(true);
  expect(events.gate(values)).toEqual({ ok: true, inputs });
  expect(events.sent(values)).toEqual(inputs);
  expect(events.ready({ events: [box('{"a": 1}'), box('[')] })).toBe(false);
});

describe('a structure with a list of any type and a dict', () => {
  const record = pipe('json_inputs', ['record']);
  const stored = {
    record: {
      entries: [{ id: 5 }, 7, '7', 'abc', LARGE, BigInt(LARGE), true, '{"a": 1}'],
      counts: { total: BigInt(LARGE) },
    },
  };

  it('sends each entry as the type it had', () => {
    const values = runValuesFromStore(stored, record.fields, record.inputs);
    expect((values.record as { entries: unknown }).entries).toEqual([
      '{\n  "id": 5\n}',
      '7',
      '"7"',
      'abc',
      `"${LARGE}"`,
      LARGE,
      'true',
      '"{\\"a\\": 1}"',
    ]);
    expect(record.ready(values)).toBe(true);
    expect(record.gate(values)).toEqual({
      ok: true,
      inputs: { record: { concept: 'inputs.JsonRecord', content: stored.record } },
    });
  });

  it('takes any words as text where any value goes', () => {
    expect(record.gate({ record: { entries: ['{not json'] } })).toMatchObject({
      ok: true,
      inputs: { record: { content: { entries: ['{not json'] } } },
    });
  });

  it('names the value the gate refuses when it holds a large integer', () => {
    const gate = record.gate({ record: { entries: ['1'], counts: `{"a": "x", "b": ${LARGE}}` } });
    if (gate.ok) throw new Error('the gate must refuse a text where a whole number goes');
    const translate = (key: string, values?: Record<string, string>) => `${key} ${values?.value}`;
    expect(
      describeValidationError(
        { name: 'type', property: '.record.counts', stack: 'refused' },
        translate,
        gate.preparedData,
      ),
    ).toContain(LARGE);
  });
});

describe('an input that is itself a box (native.Dynamic)', () => {
  const settings = pipe('unknown_inputs');

  it('sends the object, and keeps one held as a value rather than text', () => {
    const content = { currency: 'EUR' };
    const inputs = { settings: { concept: 'native.Dynamic', content } };
    expect(settings.gate({ settings: '{"currency": "EUR"}' })).toEqual({ ok: true, inputs });
    expect(settings.gate({ settings: content })).toEqual({ ok: true, inputs });
  });

  it.each(['{"content": 5}', '{"concept": "a", "content": {"content": 1}}'])(
    'stores %s whole, whatever its members are called',
    (text) => {
      const stored = storeInputDataFromRunValues(
        { settings: text },
        settings.fields,
        settings.inputs,
      );
      expect(stored).toEqual({
        settings: { concept: 'native.Dynamic', content: JSON.parse(text) as unknown },
      });
      const back = runValuesFromStore(stored, settings.fields, settings.inputs);
      expect(JSON.parse(back.settings as string)).toEqual(JSON.parse(text));
    },
  );
});

describe('jsonTypes', () => {
  const typesOf = (schema: Record<string, unknown> | undefined) => {
    const input = {
      ...PLAIN_SINGLE,
      concept_ref: 'a.B',
      json_schema: {
        type: 'object',
        properties: schema ? { x: schema } : {},
        $defs: { D: { anyOf: [{ type: 'array' }, { type: 'null' }] } },
      },
    } as PipeInputContract;
    const [field] = buildRunFields(
      {
        fields: [
          {
            kind: 'object',
            name: 'i',
            concept_ref: 'a.B',
            required: true,
            presence: 'plain',
            gating: true,
            fields: [{ kind: 'unknown', name: 'x', required: false }],
          },
        ],
      },
      { i: input },
    );
    const member = (field as Extract<RunField, { kind: 'object' }>).fields[0]!;
    return member.kind === 'unknown' ? member.jsonTypes : undefined;
  };
  const ANY = ['null', 'boolean', 'integer', 'number', 'string', 'array', 'object'];

  it.each([
    [{ type: 'object' }, ['object']],
    [{ anyOf: [{ type: 'object' }, { type: 'null' }] }, ['object']],
    [{ $ref: '#/$defs/D' }, ['array']],
    [{ anyOf: [{ $ref: '#/$defs/D' }, { type: 'null' }] }, ['array']],
    [{ anyOf: [{ type: 'string' }, { type: 'object' }] }, ['string', 'object']],
    [{ oneOf: [{ type: 'integer' }, { type: 'array' }] }, ['integer', 'array']],
    [{ type: ['number', 'null'] }, ['null', 'number']],
    [{ enum: [1, 'a'] }, ['integer', 'string']],
    [{ const: true }, ['boolean']],
    [{ description: 'Anything' }, ANY],
    [{ anyOf: [{ type: 'object' }, {}] }, ANY],
    [undefined, undefined],
  ])('reads %j', (schema, types) => {
    expect(typesOf(schema as Record<string, unknown> | undefined)).toEqual(types);
  });
});
