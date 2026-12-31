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

import type { ListRunField, JsonType, RunField, UnknownRunField } from './descriptor';
import { parseJsonExactly, stringifyJsonExactly } from './exact-json';
import { isJsonFilled } from './filled';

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
 * Whether a value holds a number JSON has no spelling for. `1e309` is valid
 * JSON that a double cannot hold: it reads as `Infinity`, which is written back
 * as `null`. Walks without recursion, since the gate asks it of a caller's data.
 */
export function holdsNonFinite(value: unknown): boolean {
  const seen = new Set<object>();
  const left: unknown[] = [value];
  while (left.length > 0) {
    const next = left.pop();
    if (typeof next === 'number' && !Number.isFinite(next)) return true;
    if (typeof next !== 'object' || next === null || seen.has(next)) continue;
    seen.add(next);
    for (const child of Object.values(next)) left.push(child);
  }
  return false;
}

/**
 * The text a value is shown as in its box: the inverse of `jsonBoxValue`.
 * `undefined` for no value, and for one JSON cannot write.
 *
 * A `null` is the value `null` where one must be there and may be null, as in a
 * list whose items take anything. In a field that may be left out it is how a
 * run records that it was, so the box is blank.
 *
 * A string is shown as it is, but where the box would read that text as
 * another value: in a box that takes anything, the string `7` is shown with
 * its quotes, so it does not become the number, and so is one of spaces alone,
 * which the box would read as blank.
 */
export function jsonBoxText(
  field: Pick<UnknownRunField, 'jsonTypes' | 'required'>,
  value: unknown,
): string | undefined {
  const types = field.jsonTypes;
  if (value === undefined) return undefined;
  if (value === null) return field.required && types?.includes('null') ? 'null' : undefined;
  if (typeof value === 'string') {
    const blank = value !== '' && value.trim() === '';
    const misread =
      readsJson(types) && types.includes('string') && (blank || parsed(value) !== undefined);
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
  /** Whether the value written holds something. */
  filled: boolean;
  /** Whether it holds a number too large to be one. */
  nonFinite: boolean;
}

/**
 * The last texts read. Several predicates ask about the same text on every
 * keystroke, and it may be long. Never the value itself, which a run is sent
 * and a host may change.
 */
const readings = new Map<string, JsonReading>();
const READING_CACHE_LIMIT = 16;

/** What `text` says. */
export function readJsonText(text: string): JsonReading {
  let reading = readings.get(text);
  if (reading === undefined) {
    const read = parsed(text);
    reading = {
      type: read && jsonTypeOf(read.value),
      filled: read !== undefined && isJsonFilled(read.value),
      nonFinite: read !== undefined && holdsNonFinite(read.value),
    };
    if (readings.size >= READING_CACHE_LIMIT) readings.clear();
    readings.set(text, reading);
  }
  return reading;
}

/** Whether a box's text stands for something, the text being read as `jsonBoxValue` reads it. */
export function jsonBoxFilled(types: readonly JsonType[], text: string): boolean {
  if (text.trim() === '') return false;
  const { type, filled } = readJsonText(text);
  return takes(types, type) ? filled : true;
}

/** Whether a box may hold a string among other values. */
function takesStrings(types: JsonTypes): boolean {
  return readsJson(types) && types.includes('string');
}

/**
 * The text of one row in a list of boxes. A blank row is one nobody wrote, so
 * the empty string, which may be an item given on purpose, is shown as `""`.
 */
export function jsonRowText(field: UnknownRunField, value: unknown): string | undefined {
  return value === '' && takesStrings(field.jsonTypes) ? '""' : jsonBoxText(field, value);
}

/** `value` with `at` applied to the rows of each list of boxes in it. */
function mapRows(
  field: RunField,
  value: unknown,
  at: (list: ListRunField, item: UnknownRunField, rows: unknown[]) => unknown[],
): unknown {
  if (field.kind === 'list' && Array.isArray(value)) {
    const { item } = field;
    if (item.kind === 'unknown') return at(field, item, value);
    return value.map((row) => mapRows(item, row, at));
  }
  if (field.kind === 'object' && jsonTypeOf(value) === 'object') {
    const members = new Map(field.fields.map((member) => [member.name, member]));
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([name, held]) => {
        const member = members.get(name);
        return [name, member ? mapRows(member, held, at) : held];
      }),
    );
  }
  return value;
}

function isBlankRow(value: unknown): boolean {
  return (
    value === null || value === undefined || (typeof value === 'string' && value.trim() === '')
  );
}

/**
 * A form's value without the rows left blank in a list of boxes: a person who
 * adds a row and leaves it says there is no item there, and to a schema that
 * takes anything `''` would be one. A list that states a count keeps its rows,
 * as the gate's own prune has it (`pruneEmptyOptionals`).
 */
export function withoutBlankBoxes(field: RunField, value: unknown): unknown {
  return mapRows(field, value, (list, _item, rows) => {
    const counted = list.itemCount !== undefined || list.maxItemCount !== undefined;
    return counted ? rows : rows.filter((row) => !isBlankRow(row));
  });
}

/** Whether `text` is the empty string, or that string quoted as JSON any number of times. */
function isQuotedEmpty(text: string): boolean {
  let inner: unknown = text;
  while (typeof inner === 'string' && inner !== '') inner = parsed(inner)?.value;
  return inner === '';
}

/**
 * A form's value as the store is to hold it. The store keeps a blank row, as
 * `''`, or a host that stores each change would lose the row as it is added. So
 * an empty string given as an item is stored with its quotes, `""`, and a string
 * that is itself such a text one level deeper. `withStoredRowsRead` is the
 * inverse.
 */
export function withRowsToStore(field: RunField, value: unknown): unknown {
  return mapRows(field, value, (_list, item, rows) =>
    rows.map((row) => {
      if (typeof row !== 'string' || isBlankRow(row) || !takesStrings(item.jsonTypes)) return row;
      const held = jsonBoxValue(item.jsonTypes, row);
      return typeof held === 'string' && isQuotedEmpty(held)
        ? JSON.stringify(JSON.stringify(held))
        : row;
    }),
  );
}

/** The inverse of `withRowsToStore`, for the texts a stored value was read as. */
export function withStoredRowsRead(field: RunField, value: unknown): unknown {
  return mapRows(field, value, (_list, item, rows) =>
    rows.map((row) => {
      if (typeof row !== 'string' || !takesStrings(item.jsonTypes)) return row;
      const held = jsonBoxValue(item.jsonTypes, row);
      if (typeof held !== 'string' || !isQuotedEmpty(held)) return row;
      return held === '' ? undefined : held;
    }),
  );
}

/** A held JSON value of its own: the gate's validator coerces what it is given in place. */
export function copyOfJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(copyOfJson);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([name, held]) => [name, copyOfJson(held)]));
}

/** Why the box refuses what it holds. `undefined` for a blank box. */
export function jsonBoxProblem(
  types: JsonTypes,
  value: unknown,
):
  | { code: 'not_json' }
  | { code: 'not_finite' }
  | { code: 'json_type'; types: readonly JsonType[] }
  | undefined {
  if (!readsJson(types) || value === null || value === undefined) return undefined;
  let type: JsonType | undefined;
  let nonFinite: boolean;
  if (typeof value === 'string') {
    if (value.trim() === '') return undefined;
    const reading = readJsonText(value);
    // Where a string goes, a text that is no JSON is that string.
    if (types.includes('string') && !(reading.nonFinite && takes(types, reading.type)))
      return undefined;
    ({ type, nonFinite } = reading);
    if (type === undefined) return { code: 'not_json' };
  } else {
    type = jsonTypeOf(value);
    nonFinite = holdsNonFinite(value);
  }
  if (!takes(types, type)) return { code: 'json_type', types };
  return nonFinite ? { code: 'not_finite' } : undefined;
}

/** `value` with `at` applied at each `unknown` field of it, and `elsewhere` at every other leaf. */
function mapBoxes(
  field: RunField,
  value: unknown,
  at: (field: UnknownRunField, value: unknown, row: boolean) => unknown,
  elsewhere: (value: unknown) => unknown,
): unknown {
  if (field.kind === 'unknown') return at(field, value, false);
  if (field.kind === 'list' && Array.isArray(value)) {
    const { item } = field;
    return value.map((held) =>
      item.kind === 'unknown' ? at(item, held, true) : mapBoxes(item, held, at, elsewhere),
    );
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

function boxText(field: UnknownRunField, value: unknown, row: boolean): string | undefined {
  return row ? jsonRowText(field, value) : jsonBoxText(field, value);
}

/** A form's value as the JSON it stands for: each box's text read. What Paste JSON opens on. */
export function withJsonBoxesRead(field: RunField, value: unknown): unknown {
  return mapBoxes(
    field,
    value,
    (box, held) => (typeof held === 'string' ? jsonBoxValue(box.jsonTypes, held) : held),
    (held) => held,
  );
}

/**
 * The inverse, for JSON read exactly: each box's value as its text, and
 * everywhere else a number, since every other control holds a double.
 */
export function withJsonBoxesWritten(field: RunField, value: unknown): unknown {
  return mapBoxes(field, value, boxText, asDoubles);
}

/**
 * An authored default as a form holds it: a string in a box that takes anything
 * is written so that it stays one, `7` as `"7"`, and a `null` so that it is not
 * a blank row. Every other value is kept.
 */
export function withStringsQuoted(field: RunField, value: unknown): unknown {
  return mapBoxes(
    field,
    value,
    (box, held, row) =>
      typeof held === 'string' || held === null ? boxText(box, held, row) : held,
    (held) => held,
  );
}

function asDoubles(value: unknown): unknown {
  if (typeof value === 'bigint') return Number(value);
  if (Array.isArray(value)) return value.map(asDoubles);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([name, held]) => [name, asDoubles(held)]));
}
