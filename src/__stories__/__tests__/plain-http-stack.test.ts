import { describe, expect, it } from 'vitest';
import { servesPlainHttp } from '../../../scripts/pipelex/client';

/**
 * The specs pass reads a stored text through the SDK's bounded fetch, which
 * refuses a plain `http:` link unless told otherwise, and a local compose
 * stack's object store hands out exactly such links. So the harness opts in
 * when, and only when, the deployment it talks to is itself plain `http:`:
 * a long brief or page from a local stack was otherwise refused after the
 * run had been paid for.
 */
describe('the deployment the harness reads stored texts from', () => {
  it('allows a plain http link only from a plain http deployment', () => {
    expect(servesPlainHttp('http://localhost:8081')).toBe(true);
    expect(servesPlainHttp(' HTTP://127.0.0.1:8081/ ')).toBe(true);
    expect(servesPlainHttp('https://api-dev.pipelex.com')).toBe(false);
    expect(servesPlainHttp(undefined)).toBe(false);
    expect(servesPlainHttp('')).toBe(false);
  });
});
