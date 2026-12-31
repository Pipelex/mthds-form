/**
 * The box of JSON text an `unknown` field is drawn as: what its text says, and
 * the text a value is shown as.
 *
 * The box holds text, and the run takes the value that text writes. Between
 * the two stands one question the text cannot answer: whether `abc` is a
 * mistake, in a box where an object goes, or the string a person means, in one
 * that takes anything. `jsonTypes`, which `buildRunFields` reads off the
 * contract's schema, answers it:
 *
 * - where the schema takes no string, the text is JSON or it is refused;
 * - where it takes a string among other types, the text is the value it writes
 *   as JSON, and otherwise the string itself;
 * - where it takes a string alone, or nothing is known of it, the text is the
 *   value.
 *
 * Integers past the safe range keep their digits, as `bigint`s (`./exact-json`).
 *
 * Pure module: no React.
 */

import type { JsonType, RunField } from './descriptor';
import { parseJsonExactly, stringifyJsonExactly } from './exact-json';

type JsonTypes = readonly JsonType[] | undefined;

/** The JSON type of a value, an integer told from a number. `undefined` for what JSON cannot write. */
export function jsonTypeOf(value: unknown): JsonType | undefined {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  switch (typeof value) {
    case 'bigint':
      return 'integer';
    case 'number':
      return Number.isInteger(value) ? 'integer' : 'number';
    case 'string':
    case 'boolean':
    case 'object':
      return typeof value as JsonType;
    default:
      return undefined;
  }
}

function takes(types: readonly JsonType[], type: JsonType | undefined): boolean {
  if (type === undefined) return false;
  return types.includes(type) || (type === 'integer' && types.includes('number'));
}

/** Whether the box's text is read as JSON at all: its schema takes something other than a string. */
export function readsJson(types: JsonTypes): types is readonly JsonType[] {
  return types !== undefined && types.some((type) => type !== 'string');
}

function parsed(text: string): { value: unknown } | undefined {
  try {
    return { value: parseJsonExactly(text) };
  } catch {
    return undefined;
  }
}

/**
 * The value the box's text stands for. A text the box refuses comes back as
 * the text, which the gate then refuses too: the refusal is `jsonBoxProblem`'s
 * to name.
 */
export function jsonBoxValue(types: JsonTypes, text: string): unknown {
  if (!readsJson(types)) return text;
  if (text.trim() === '') return '';
  const read = parsed(text);
  return read && takes(types, jsonTypeOf(read.value)) ? read.value : text;
}

/**
 * The text a value is shown as in its box: the inverse of `jsonBoxValue`.
 * `undefined` for no value, and for one JSON cannot write.
 *
 * A string is shown as it is, but where the box would read that text as
 * another value: in a box that takes anything, the string `7` is shown with
 * its quotes, so it does not become the number.
 */
export function jsonBoxText(types: JsonTypes, value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') {
    const misread = readsJson(types) && types.includes('string') && parsed(value) !== undefined;
    return misread ? JSON.stringify(value) : value;
  }
  try {
    return stringifyJsonExactly(value, 2);
  } catch {
    return undefined;
  }
}

/** What a text says, without the value: enough for every question asked on a keystroke. */
interface JsonReading {
  /** The JSON type written, `undefined` when the text is not JSON. */
  type: JsonType | undefined;
  /** Whether the value written holds something, by the caller's measure. */
  filled: boolean;
}

/**
 * The last texts read. Several predicates ask about the same text on every
 * keystroke, and it may be long. Never the value itself, which a run is sent
 * and a host may change.
 */
const readings = new Map<string, JsonReading>();
const READING_CACHE_LIMIT = 16;

/** What `text` says. `isFilled` is `./readiness`'s own, given rather than imported: it reads this module. */
export function readJsonText(text: string, isFilled: (value: unknown) => boolean): JsonReading {
  let reading = readings.get(text);
  if (reading === undefined) {
    const read = parsed(text);
    reading = {
      type: read && jsonTypeOf(read.value),
      filled: read !== undefined && isFilled(read.value),
    };
    if (readings.size >= READING_CACHE_LIMIT) readings.clear();
    readings.set(text, reading);
  }
  return reading;
}

/** Why the box refuses what it holds. `undefined` for a blank box, and for one that takes a string. */
export function jsonBoxProblem(
  types: JsonTypes,
  value: unknown,
  isFilled: (value: unknown) => boolean,
): { code: 'not_json' } | { code: 'json_type'; types: readonly JsonType[] } | undefined {
  if (!readsJson(types) || value === null || value === undefined) return undefined;
  let type: JsonType | undefined;
  if (typeof value === 'string') {
    if (types.includes('string') || value.trim() === '') return undefined;
    type = readJsonText(value, isFilled).type;
    if (type === undefined) return { code: 'not_json' };
  } else {
    type = jsonTypeOf(value);
  }
  return takes(types, type) ? undefined : { code: 'json_type', types };
}

/** `value` with `at` applied at each `unknown` field of it, and `elsewhere` at every other leaf. */
function mapBoxes(
  field: RunField,
  value: unknown,
  at: (types: JsonTypes, value: unknown) => unknown,
  elsewhere: (value: unknown) => unknown,
): unknown {
  if (field.kind === 'unknown') return at(field.jsonTypes, value);
  if (field.kind === 'list' && Array.isArray(value)) {
    return value.map((item) => mapBoxes(field.item, item, at, elsewhere));
  }
  if (field.kind === 'object' && jsonTypeOf(value) === 'object') {
    const members = new Map(field.fields.map((member) => [member.name, member]));
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([name, held]) => {
        const member = members.get(name);
        return [name, member ? mapBoxes(member, held, at, elsewhere) : elsewhere(held)];
      }),
    );
  }
  return elsewhere(value);
}

/** A form's value as the JSON it stands for: each box's text read. What Paste JSON opens on. */
export function withJsonBoxesRead(field: RunField, value: unknown): unknown {
  return mapBoxes(
    field,
    value,
    (types, held) => (typeof held === 'string' ? jsonBoxValue(types, held) : held),
    (held) => held,
  );
}

/**
 * The inverse, for JSON read exactly: each box's value as its text, and
 * everywhere else a number, since every other control holds a double.
 */
export function withJsonBoxesWritten(field: RunField, value: unknown): unknown {
  return mapBoxes(field, value, jsonBoxText, asDoubles);
}

function asDoubles(value: unknown): unknown {
  if (typeof value === 'bigint') return Number(value);
  if (Array.isArray(value)) return value.map(asDoubles);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([name, held]) => [name, asDoubles(held)]));
}
