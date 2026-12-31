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
  // The text is read once: it may hold any number of marks.
  const taken = new Set(text.match(/int\d+:/g));
  let n = 0;
  while (taken.has(`int${n}:`)) n += 1;
  return `int${n}:`;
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

/**
 * The number `value` is, as JSON text, where `JSON.stringify` has no spelling
 * for it. An infinity is spelt as a number no double holds, which reads back as
 * that infinity.
 */
function spelling(value: unknown): string | undefined {
  if (typeof value === 'bigint') return String(value);
  if (value === Infinity) return '1e999';
  return value === -Infinity ? '-1e999' : undefined;
}

/**
 * `JSON.stringify`, with each `bigint` written as its digits, where
 * `JSON.stringify` throws on one, and an infinity as `1e999`, where it writes
 * `null`: a draft holding a number too large is refused, and as `null` it would
 * read back as a value nothing refuses. Throws what `JSON.stringify` throws for
 * anything else, a cycle for instance.
 */
export function stringifyJsonExactly(value: unknown, space?: number): string | undefined {
  let held = false;
  const write = (mark: string | undefined): string | undefined =>
    JSON.stringify(
      value,
      function (this: unknown, key: string, member: unknown): unknown {
        // Read off its holder: a page that gave `BigInt` a `toJSON` has already
        // made a string of `member`.
        const spelt = spelling((this as Record<string, unknown>)[key]);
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
