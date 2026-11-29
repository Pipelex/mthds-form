import { describe, expect, it } from 'vitest';
import { CORPUS_SHELL, HEROES, selectVariants, variantsOf, type Variant } from '../heroes';

/**
 * What the paid fixture sweep (`make fixtures-specs`) spends on, narrowed by
 * its `FRAME=`. The sweep reads it through `selectVariants`, so these hold
 * the filter without running it: each variant left is a designer run on the
 * hosted API.
 */

const ALL: readonly Variant[] = HEROES.flatMap((hero) => variantsOf(hero));

describe('the sweep’s variant filter', () => {
  it('keeps every variant with no frame set', () => {
    expect(selectVariants(ALL, {})).toEqual(ALL);
    expect(selectVariants(ALL, { frame: '' })).toEqual(ALL);
  });

  it('keeps the variants of one frame', () => {
    const composers = selectVariants(ALL, { frame: 'composer' });
    expect(composers.length).toBeGreaterThan(0);
    expect(composers.every((v) => v.frame === 'composer')).toBe(true);
  });

  it('designs each moment once, in the corpus shell, and a whole page in none', () => {
    for (const variant of ALL) {
      expect(variant.shell).toBe(variant.frame === 'page' ? undefined : CORPUS_SHELL);
    }
  });

  it('refuses a frame that is not one', () => {
    expect(() => selectVariants(ALL, { frame: 'composers' })).toThrow(
      'FRAME=composers is no frame; it is one of page, composer, result.',
    );
  });
});
