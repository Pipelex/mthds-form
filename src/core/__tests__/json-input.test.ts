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
  parseJsonExactly,
  sameRunValues,
  stringifyJsonExactly,
  seedObjectValue,
  storeInputDataFromRunValues,
} from '..';
import { waitingFields } from '../readiness';
import type { ObjectRunField, PipeInputContract, PipeIOContract, RunField } from '..';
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

describe('a value JSON can write and a careless reading would change', () => {
  const order = pipe('json_inputs', ['order']);
  const extra = pipe('json_inputs', ['extra']);
  const record = pipe('json_inputs', ['record']);
  const settings = pipe('unknown_inputs');

  it('refuses a number too large to be one, on both sides', () => {
    const problem = { code: 'not_finite' };
    const large = { order: box('{"n": 1e309, "keep": 1}') };
    expect(waitingFields(order.fields, large)).toMatchObject([{ problem: { problem } }]);
    expect(order.gate(large)).toMatchObject({ ok: false, errors: [{ property: '.order' }] });
    const item = { record: { entries: ['1e309', '7'] } };
    expect(record.ready(item)).toBe(false);
    expect(record.gate(item).ok).toBe(false);
  });

  it('keeps a member called __proto__', () => {
    const verdict = settings.gate({ settings: '{"__proto__": 42, "keep": 1}' });
    const { settings: sent } = verdict.ok ? verdict.inputs : {};
    const { content } = sent as { content: object };
    expect(Object.entries(content)).toEqual([
      ['__proto__', 42],
      ['keep', 1],
    ]);
  });

  it('keeps a null item through a save, a run and back', () => {
    const values = { record: { entries: ['7', 'null'] } };
    const inputs = record.sent(values);
    expect(inputs).toMatchObject({ record: { content: { entries: [7, null] } } });
    expect(record.sent(runValuesFromInputs(inputs, record.fields))).toEqual(inputs);
    const stored = storeInputDataFromRunValues(values, record.fields, record.inputs);
    expect(record.sent(runValuesFromStore(stored, record.fields, record.inputs))).toEqual(inputs);
  });

  it.each(['{"url": null, "id": 5}', '{"id": 5, "url": ""}'])(
    'finds the rest of %s, whose url is a member like any other',
    (text) => {
      const json_obj = JSON.parse(text) as unknown;
      expect(order.ready({ order: box(text) })).toBe(true);
      expect(order.gate({ order: box(text) })).toMatchObject({
        inputs: { order: { content: { json_obj } } },
      });
      expect(extra.gate({ extra: box(text) })).toMatchObject({
        inputs: { extra: { content: { json_obj } } },
      });
      expect(extra.sent({ extra: box(text) })).toMatchObject({ extra: { content: { json_obj } } });
      expect(settings.gate({ settings: text })).toMatchObject({
        inputs: { settings: { content: json_obj } },
      });
    },
  );

  it('keeps an authored string a string in a list that takes anything', () => {
    // The runtime projects a list's default beside it; the fixture's has none.
    const [field] = record.fields as [ObjectRunField];
    const authored = ['7', 'true', LARGE, 'abc', 8];
    const defaulted: ObjectRunField = {
      ...field,
      fields: field.fields.map((member) =>
        member.name === 'entries' ? { ...member, defaultValue: authored } : member,
      ),
    };
    const sent = rjsfDataFromRunValues({ record: seedObjectValue(defaulted) }, [defaulted]);
    expect(sent).toMatchObject({ record: { entries: authored } });
  });

  it('reads one stored value where a list goes, and takes off one envelope only', () => {
    const [single] = settings.fields as [RunField];
    const list = { ...single, kind: 'list', item: single } as RunField;
    const concept = 'native.Dynamic';
    const load = (field: RunField, stored: unknown) =>
      rjsfDataFromRunValues(runValuesFromStore({ settings: stored }, [field], settings.inputs), [
        field,
      ]).settings;
    expect(load(list, { a: 1 })).toEqual([{ a: 1 }]);
    expect(load(list, { concept, content: { a: 1 } })).toEqual([{ a: 1 }]);
    for (const own of [
      { concept: 'a', content: { b: 1 } },
      { concept, content: { b: 1 } },
    ]) {
      expect(load(single, { concept, content: own })).toEqual(own);
      expect(load(list, [{ concept, content: own }])).toEqual([own]);
    }
  });

  it('still refuses a number too large once it is stored and read back', () => {
    const values = { order: box('{"n": 1e309, "m": -1e309}') };
    const stored = storeInputDataFromRunValues(values, order.fields, order.inputs);
    const kept = parseJsonExactly(stringifyJsonExactly(stored)!) as typeof stored;
    const read = runValuesFromStore(kept, order.fields, order.inputs);
    expect(read).toEqual({ order: box('{\n  "n": 1e999,\n  "m": -1e999\n}') });
    expect(order.gate(read).ok).toBe(false);
  });

  it('sends no row left blank in a list of boxes, and every empty string given', () => {
    const values = { record: { entries: ['a', undefined, '""', '" "'] } };
    const entries = ['a', '', ' '];
    expect(record.gate(values)).toMatchObject({ inputs: { record: { content: { entries } } } });
    expect(record.sent(values)).toMatchObject({ record: { content: { entries } } });
    expect(record.gate(runValuesFromInputs(record.sent(values), record.fields))).toMatchObject({
      inputs: { record: { content: { entries } } },
    });

    const [single] = settings.fields as [RunField];
    const objects = {
      ...single,
      kind: 'list',
      item: { ...single, jsonTypes: ['object'] },
    } as RunField;
    const rows = { settings: ['{"a": 1}', '', undefined] };
    expect(rjsfDataFromRunValues(rows, [objects])).toEqual({ settings: [{ a: 1 }] });
  });

  it('tells a blank row from an empty string in the store, in a structure and in a list', () => {
    const [single] = settings.fields as [RunField];
    const list = {
      ...single,
      kind: 'list',
      item: { ...single, required: true, jsonTypes: ['object', 'number', 'string', 'null'] },
    } as RunField;
    const rows = ['a', undefined, '""', '"\\"\\""', '" "', '"7"', '7', 'null', '{\n  "a": 1\n}'];
    const throughText = <T>(stored: T) => parseJsonExactly(stringifyJsonExactly(stored)!) as T;
    const structure = { record: { entries: rows, counts: undefined } };
    const kept = throughText(storeInputDataFromRunValues(structure, record.fields, record.inputs));
    // The blank row stays in the store, so a host that stores each change does not lose it.
    const entries = ['a', { blank_row: true }, '', '""', ' ', '7', 7, null, { a: 1 }];
    expect(kept).toMatchObject({ record: { content: { entries } } });
    expect(runValuesFromStore(kept, record.fields, record.inputs)).toMatchObject({
      record: { entries: rows },
    });
    const listed = throughText(
      storeInputDataFromRunValues({ settings: rows }, [list], settings.inputs),
    );
    expect(runValuesFromStore(listed, [list], settings.inputs)).toEqual({ settings: rows });
  });

  it('reads the strings of a past run as they were', () => {
    const entries = ['', '""', 5];
    const ran = { record: { concept: 'inputs.JsonRecord', content: { entries } } };
    const read = runValuesFromStore(ran, record.fields, record.inputs);
    expect(record.sent(read)).toMatchObject({ record: { content: { entries } } });
  });

  it('gives a number control its number back from a draft read exactly', () => {
    const [field] = settings.fields as [RunField];
    const amount = { ...field, kind: 'number' } as unknown as RunField;
    const inputs = { settings: { ...settings.inputs.settings!, concept_ref: 'native.Number' } };
    for (const held of [2 ** 53, 1e20, -(2 ** 60)]) {
      const stored = storeInputDataFromRunValues({ settings: held }, [amount], inputs);
      const kept = parseJsonExactly(stringifyJsonExactly(stored)!) as typeof stored;
      expect(runValuesFromStore(kept, [amount], inputs)).toEqual({ settings: held });
    }
  });

  it('reads and stores an input whose contract entry names no concept', () => {
    const partial = { settings: { json_schema: {} } } as unknown as typeof settings.inputs;
    const stored = storeInputDataFromRunValues({ settings: '{"a":1}' }, settings.fields, partial);
    expect(stored).toEqual({ settings: { concept: '', content: { a: 1 } } });
    expect(runValuesFromStore(stored, settings.fields, partial)).toEqual({
      settings: '{\n  "a": 1\n}',
    });
  });

  it('compares JSON nested too deep to write out without throwing', () => {
    const deep = '['.repeat(100_000) + ']'.repeat(100_000);
    expect(sameRunValues({ settings: deep }, {}, settings.fields)).toBe(false);
  });

  it('counts a text sent as text as something, whatever JSON it would be', () => {
    const [field] = settings.fields as [RunField];
    const words = { ...field, jsonTypes: ['string', 'number'] } as RunField;
    expect(computeReadiness([words], { settings: '{}' }).missing).toEqual([]);
    expect(computeReadiness([words], { settings: '""' }).missing).toEqual(['settings']);
  });

  it('leaves a held value as the form has it, where the gate coerces', () => {
    const counts = Object.freeze({ n: '5' });
    const verdict = record.gate({ record: { entries: ['a'], counts } });
    expect(verdict).toMatchObject({ inputs: { record: { content: { counts: { n: 5 } } } } });
    expect(counts).toEqual({ n: '5' });
  });
});
