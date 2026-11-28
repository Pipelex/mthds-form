/**
 * Which method patterns the form runs in the browser (docs/run-gate.md, "A
 * pattern the form does not run"): a pattern whose backtracking can grow
 * exponentially is never run, and a polynomial one only on a value short
 * enough for its bound. The form must never freeze the tab on an author's
 * expression.
 */
import { describe, expect, it } from 'vitest';
import type { TextRunField } from '..';
import { computeReadiness, gateRefusal, patternBreaches, valueProblem } from '..';
import { judgesPattern, patternCost, PATTERN_JUDGED_LENGTH } from '../pattern-safety';

const text = (pattern: string): TextRunField => ({
  kind: 'text',
  name: 't',
  required: true,
  pattern,
});

describe('a pattern whose backtracking can grow exponentially', () => {
  it.each([
    '^(a+)+$',
    '(a|aa)*',
    '^(\\w+\\s?)*$',
    '^([a-z]+)*$',
    '(?:a*)*',
    '^(a|b)+$',
    '(.*a){1,20}',
  ])('is refused outright: %s', (pattern) => {
    expect(patternCost(pattern)).toBeNull();
  });

  it.each(['(a)\\1', '(?<x>a)\\k<x>', '(?=a)a*', '(?<!b)a', '(?i:a)', '(', 'a{', 'a{3,1}'])(
    'is refused when it carries a back-reference, a lookaround or something unread: %s',
    (pattern) => {
      expect(patternCost(pattern)).toBeNull();
    },
  );

  it('is never run, and takes no time at the attempt', () => {
    const field = text('^(a+)+$');
    const slow = 'a'.repeat(40) + 'b';
    const started = Date.now();
    expect(valueProblem(field, slow)).toBeUndefined();
    expect(gateRefusal(field, slow, true)).toBeUndefined();
    expect(patternBreaches([field], { t: slow })).toEqual([]);
    expect(computeReadiness([field], { t: slow }).missing).toEqual([]);
    expect(Date.now() - started).toBeLessThan(200);
  });
});

describe('a pattern the form can bound', () => {
  it('reads its cost off its shape', () => {
    expect(patternCost('^[A-Z]{2}\\d{2}[A-Z0-9]{11,30}$')).toEqual({
      degree: 0,
      constant: 20,
      anchored: true,
    });
    expect(patternCost('^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$')).toEqual({
      degree: 3,
      constant: 1,
      anchored: true,
    });
    expect(patternCost('(?:\\d{3})+')).toEqual({ degree: 1, constant: 1, anchored: false });
    expect(patternCost('^(?:foo|bar)-\\d+$')).toEqual({ degree: 1, constant: 2, anchored: true });
    expect(patternCost('^\\p{Lu}+$')?.degree).toBe(1);
  });

  it('is judged on a value its bound allows', () => {
    expect(valueProblem(text('^[A-Z]{3}$'), 'abc')).toEqual({ code: 'pattern' });
    expect(valueProblem(text('^[A-Z]{3}$'), 'ABC')).toBeUndefined();
    const email = '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$';
    expect(judgesPattern(email, 'ada@example.org')).toBe(true);
    expect(valueProblem(text(email), 'ada@example')).toEqual({ code: 'pattern' });
  });

  it('is left to the gate on a value too long for its bound', () => {
    const email = '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$';
    const long = 'a'.repeat(300) + '@example';
    expect(judgesPattern(email, long)).toBe(false);
    expect(valueProblem(text(email), long)).toBeUndefined();
  });

  it('is never run on a value past the length the form judges', () => {
    const tooLong = 'A'.repeat(PATTERN_JUDGED_LENGTH + 1);
    expect(judgesPattern('^[A-Z]+$', tooLong)).toBe(false);
    expect(judgesPattern('^[A-Z]+$', 'A'.repeat(PATTERN_JUDGED_LENGTH))).toBe(true);
  });
});
