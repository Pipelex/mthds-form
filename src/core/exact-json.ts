/**
 * JSON whose integers keep every digit.
 *
 * `JSON.parse` reads every number as a double, so an integer past
 * `Number.MAX_SAFE_INTEGER` comes back rounded: `12345678901234567891` reads
 * as `12345678901234567000`. A box of JSON text may well hold such an integer
 * (an identifier from another system), and a run on another number is a wrong
 * run that nothing reports. So here such an integer is a `bigint`, read and
 * written digit for digit. Everything else is what `JSON.parse` and
 * `JSON.stringify` make of it, because both are still what does the work: a
 * number with a fraction or an exponent stays a double.
 *
 * It asks nothing of the runtime beyond ES2020. The JSON source-text proposal
 * (`context.source`, `JSON.rawJSON`) would do this in two lines, and a form
 * runs in a person's browser, where it may be missing.
 *
 * Pure module: no React.
 */

/** A string or a number of a JSON text already known to be valid. */
const TOKEN = /"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

/** An integer as JSON spells one, with no fraction and no exponent. */
const INTEGER = /^-?\d+$/;

/** Every integer past the safe range spells at least 16 digits, so a text without such a run holds none. */
const LONG_DIGITS = /\d{16}/;

/** A mark that occurs in no string of `text`, which must be `JSON.stringify`'s own output. */
function freeMark(text: string): string {
  // Plain ASCII, which `JSON.stringify` never escapes, so it is found as it is.
  for (let n = 0; ; n += 1) {
    const mark = `int${n}:`;
    if (!text.includes(mark)) return mark;
  }
}

/**
 * `JSON.parse`, with each integer past the safe range as a `bigint`. Throws
 * the `SyntaxError` `JSON.parse` throws for a text that is not JSON.
 */
export function parseJsonExactly(text: string): unknown {
  const plain = JSON.parse(text) as unknown;
  if (!LONG_DIGITS.test(text)) return plain;
  // Each such integer goes through the parser as a marked string, the mark
  // being one no string of the text reads as, whatever escapes spell it.
  const mark = freeMark(JSON.stringify(plain));
  const marked = text.replace(TOKEN, (token) =>
    INTEGER.test(token) && !Number.isSafeInteger(Number(token)) ? `"${mark}${token}"` : token,
  );
  return JSON.parse(marked, (_key, value: unknown) =>
    typeof value === 'string' && value.startsWith(mark) ? BigInt(value.slice(mark.length)) : value,
  );
}

/** The JSON a value `JSON.stringify` has no spelling for is written as; `undefined` leaves it to `JSON.stringify`. */
type Spell = (value: unknown) => string | undefined;

const spellBigInt: Spell = (value) => (typeof value === 'bigint' ? String(value) : undefined);

/** An infinity as a number no double holds, which reads back as that infinity. */
const spellOverflow: Spell = (value) => {
  if (value === Infinity) return '1e999';
  return value === -Infinity ? '-1e999' : spellBigInt(value);
};

function stringifySpelling(
  value: unknown,
  spell: Spell,
  space: number | undefined,
): string | undefined {
  let held = false;
  const write = (mark: string | undefined): string | undefined =>
    JSON.stringify(
      value,
      function (this: unknown, key: string, member: unknown): unknown {
        // Read off its holder: a page that gave `BigInt` a `toJSON` has already
        // made a string of `member`.
        const spelt = spell((this as Record<string, unknown>)[key]);
        if (spelt === undefined) return member;
        held = true;
        return mark === undefined ? null : `${mark}${spelt}`;
      },
      space,
    );
  const text = write(undefined);
  if (!held || text === undefined) return text;
  const mark = freeMark(text);
  return write(mark)?.replace(new RegExp(`"${mark}([^"]+)"`, 'g'), '$1');
}

/**
 * `JSON.stringify`, with each `bigint` written as its digits, where
 * `JSON.stringify` throws on one. Throws what `JSON.stringify` throws for
 * anything else, a cycle for instance.
 */
export function stringifyJsonExactly(value: unknown, space?: number): string | undefined {
  return stringifySpelling(value, spellBigInt, space);
}

/**
 * The same for text a person reads and edits: a number too large for a double
 * is written as one still (`1e999`), where `JSON.stringify` writes `null`. As
 * `null` it would be a value of another type, which nothing then refuses.
 */
export function stringifyForEditing(value: unknown, space?: number): string | undefined {
  return stringifySpelling(value, spellOverflow, space);
}
