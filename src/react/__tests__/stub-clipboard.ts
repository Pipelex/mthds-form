/**
 * A clipboard for every test of the `describe` that calls this: jsdom has none,
 * and without one a copy control draws nothing, so a suite that looks for the
 * control, or asserts there is none, would answer about the missing clipboard.
 */
import { afterEach, beforeEach, vi } from 'vitest';

export function stubClipboard(): void {
  beforeEach(() => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
}
