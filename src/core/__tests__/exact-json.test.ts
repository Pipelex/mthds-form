import { describe, expect, it } from 'vitest';
import { parseJsonExactly, stringifyJsonExactly } from '../exact-json';

const LARGE = '12345678901234567891';

describe('parseJsonExactly', () => {
  it('keeps every digit of an integer past the safe range', () => {
    expect(parseJsonExactly(`{"id": ${LARGE}, "low": -9007199254740993}`)).toEqual({
      id: BigInt(LARGE),
      low: BigInt('-9007199254740993'),
    });
    expect(parseJsonExactly(LARGE)).toBe(BigInt(LARGE));
  });

  it('reads everything else as JSON.parse does', () => {
    const text = `{"safe": 9007199254740991, "float": 1.5e3, "wide": 12345678901234567891.5, "exp": 12345678901234567e3, "text": "${LARGE}", "${LARGE}": 1, "list": [true, null]}`;
    expect(parseJsonExactly(text)).toEqual(JSON.parse(text));
  });

  it('is not misled by a string that spells its own mark, escaped or not', () => {
    expect(parseJsonExactly(`[${LARGE}, "int0:${LARGE}", "\\u0069nt1:1", "a\\"${LARGE}"]`)).toEqual(
      [BigInt(LARGE), `int0:${LARGE}`, 'int1:1', `a"${LARGE}`],
    );
  });

  it('keeps an own __proto__ key and the last of a repeated one', () => {
    const read = parseJsonExactly(`{"__proto__": {"x": ${LARGE}}, "a": 1, "a": ${LARGE}}`);
    expect(Object.keys(read as object)).toEqual(['__proto__', 'a']);
    expect((read as { a: unknown }).a).toBe(BigInt(LARGE));
  });

  it('throws for a text that is not JSON', () => {
    expect(() => parseJsonExactly(`{"id": ${LARGE}`)).toThrow(SyntaxError);
  });
});

describe('stringifyJsonExactly', () => {
  it('writes a bigint as its digits, and a text back as it was read', () => {
    const text = `{"id":${LARGE},"text":"int0:${LARGE}","list":[-9007199254740993,1.5]}`;
    expect(stringifyJsonExactly(parseJsonExactly(text))).toBe(text);
    expect(stringifyJsonExactly({ a: BigInt(1) }, 2)).toBe('{\n  "a": 1\n}');
  });

  it('writes digits under a page that gave BigInt a toJSON', () => {
    const proto = BigInt.prototype as { toJSON?: unknown };
    proto.toJSON = function (this: bigint) {
      return this.toString();
    };
    try {
      expect(stringifyJsonExactly({ id: BigInt(LARGE) })).toBe(`{"id":${LARGE}}`);
    } finally {
      delete proto.toJSON;
    }
  });

  it('answers as JSON.stringify for undefined and for a cycle', () => {
    expect(stringifyJsonExactly(undefined)).toBeUndefined();
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    expect(() => stringifyJsonExactly(cyclic)).toThrow(TypeError);
  });

  it('reads and writes a text full of its own marks in one pass', () => {
    // Looked for one by one, these took minutes.
    const marks = Array.from({ length: 200_000 }, (_, n) => `int${n}:`).join('');
    const value = { marks, id: BigInt('12345678901234567891') };
    expect(parseJsonExactly(stringifyJsonExactly(value)!)).toEqual(value);
  });
});
