import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CORPUS_SHELL, HEROES, selectVariants, variantsOf, type Variant } from '../heroes';

/**
 * What the paid fixture sweep (`make fixtures-specs`) spends on, narrowed by
 * its `FRAME=`. The sweep reads it through `selectVariants`, so these hold
 * the filter without running it: each variant left is a designer run on the
 * hosted API.
 */

/** The repo's root, where the fixture harness runs from. */
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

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

describe('the sweep’s dry run', () => {
  it('lists what it would design and starts nothing, asking for no credentials', () => {
    // No key and no deployment: a pass that reached the hosted API would die
    // asking for one, and a run could not start.
    const env = { ...process.env };
    delete env.PIPELEX_API_KEY;
    delete env.PIPELEX_BASE_URL;
    const out = execFileSync(
      'npx',
      ['tsx', 'scripts/generate-fixtures.mjs', '--specs', '--only', 'nested_result', '--dry-run'],
      { cwd: REPO, env: { ...env, FRAME: 'result' }, encoding: 'utf8' },
    );
    expect(out).toContain('a dry run of the specs pass - nothing is run or written');
    expect(out).toContain('results.nested_result.result: would design with');
    expect(out).not.toContain('designing with');
  }, 60_000);
});
