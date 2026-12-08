/**
 * `allowUrl` as a boolean or a list of file kinds: what a field of each kind
 * reads from it, and the key that lets `MethodForm` hold one environment for a
 * list a host writes inline on every render.
 */
import { describe, expect, it } from 'vitest';
import { allowUrlKey, allowUrlOfKey, urlAllowedFor } from '../allow-url';

describe('urlAllowedFor', () => {
  it('reads absent as true and a boolean as itself, for every kind', () => {
    for (const kind of ['document', 'image', 'audio'] as const) {
      expect(urlAllowedFor(undefined, kind)).toBe(true);
      expect(urlAllowedFor(true, kind)).toBe(true);
      expect(urlAllowedFor(false, kind)).toBe(false);
    }
  });

  it('reads a list as the kinds it names', () => {
    expect(urlAllowedFor(['document'], 'document')).toBe(true);
    expect(urlAllowedFor(['document'], 'image')).toBe(false);
    expect(urlAllowedFor([], 'audio')).toBe(false);
  });
});

describe('allowUrlKey', () => {
  it('is the same for two lists that say the same thing', () => {
    expect(allowUrlKey(['image', 'document'])).toBe(allowUrlKey(['document', 'image', 'image']));
    expect(allowUrlKey(undefined)).toBe(allowUrlKey(true));
  });

  it('turns back into the value it stands for', () => {
    for (const allowUrl of [true, false, [], ['document'], ['audio', 'image']] as const) {
      const back = allowUrlOfKey(allowUrlKey(allowUrl));
      for (const kind of ['document', 'image', 'audio'] as const) {
        expect(urlAllowedFor(back, kind)).toBe(urlAllowedFor(allowUrl, kind));
      }
    }
  });
});
