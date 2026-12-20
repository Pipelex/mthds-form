/**
 * Playback as a browser reports it, for the suites that drive an audio player.
 * jsdom plays no media: `play` and `pause` are stood in for on every media
 * element, each firing the event a browser would. `vi.restoreAllMocks` puts
 * them back.
 */
import { vi } from 'vitest';

export function standInForPlayback() {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event('pause'));
  });
}
