/**
 * The audio player: its controls and their names, the clock, the speeds, and
 * the handle a transcript uses, seeking to a moment and reading where the
 * player is. jsdom loads no media, so the element's events are dispatched by
 * hand and `play` and `pause` are stood in for, firing the events a browser
 * would.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AudioPlayer, formatClock, type AudioPlayerHandle } from '../audio-player';
import { EN_FIELD_STRINGS as S } from '../locales/en';

const SRC = 'https://files.example.com/weekly-sales-meeting.m4a';

beforeEach(() => {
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
});

afterEach(() => vi.restoreAllMocks());

const audioOf = (container: HTMLElement) => {
  const audio = container.querySelector('audio');
  if (!audio) throw new Error('no audio element');
  return audio;
};

describe('the audio player', () => {
  it('is a named group with a play button, a progress bar, the clock and the speeds', () => {
    render(<AudioPlayer src={SRC} name="weekly-sales-meeting.m4a" durationSeconds={2832} />);
    expect(
      screen.getByRole('group', { name: S.playerFor('weekly-sales-meeting.m4a') }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: S.play })).toBeInTheDocument();
    const bar = screen.getByRole('slider', { name: S.playerPosition });
    expect(bar).toHaveAttribute('max', '2832');
    expect(bar).toHaveAttribute('aria-valuetext', S.playerPositionText('0:00', '47:12'));
    expect(screen.getByText('47:12', { exact: false })).toBeInTheDocument();
    const speeds = screen.getByRole('group', { name: S.playerSpeed });
    expect(speeds.querySelectorAll('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: S.playerSpeedOption('1×') })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('plays and pauses from its button, which says what it will do', async () => {
    const user = userEvent.setup();
    render(<AudioPlayer src={SRC} durationSeconds={60} />);
    await user.click(screen.getByRole('button', { name: S.play }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: S.pause }));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: S.play })).toBeInTheDocument();
  });

  it('seeks through its handle, reports the position, and plays from there when asked', () => {
    const ref = createRef<AudioPlayerHandle>();
    const onTimeUpdate = vi.fn();
    const { container } = render(
      <AudioPlayer ref={ref} src={SRC} durationSeconds={2832} onTimeUpdate={onTimeUpdate} />,
    );
    act(() => ref.current!.seek(125));
    expect(audioOf(container).currentTime).toBe(125);
    expect(ref.current!.currentTime()).toBe(125);
    expect(onTimeUpdate).toHaveBeenLastCalledWith(125);
    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      S.playerPositionText('2:05', '47:12'),
    );
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();

    act(() => ref.current!.seek(600, { play: true }));
    expect(audioOf(container).currentTime).toBe(600);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: S.pause })).toBeInTheDocument();

    // A moment past the end is the end.
    act(() => ref.current!.seek(9999));
    expect(audioOf(container).currentTime).toBe(2832);
  });

  it('reports the position as the recording plays', () => {
    const onTimeUpdate = vi.fn();
    const { container } = render(
      <AudioPlayer src={SRC} durationSeconds={94} onTimeUpdate={onTimeUpdate} />,
    );
    const audio = audioOf(container);
    audio.currentTime = 33.5;
    fireEvent.timeUpdate(audio);
    expect(onTimeUpdate).toHaveBeenLastCalledWith(33.5);
    expect(screen.getByText('0:33')).toBeInTheDocument();
  });

  it('is moved by its bar, by the keyboard as by the pointer', () => {
    const onTimeUpdate = vi.fn();
    const { container } = render(
      <AudioPlayer src={SRC} durationSeconds={94} onTimeUpdate={onTimeUpdate} />,
    );
    fireEvent.change(screen.getByRole('slider'), { target: { value: '40' } });
    expect(audioOf(container).currentTime).toBe(40);
    expect(onTimeUpdate).toHaveBeenLastCalledWith(40);
  });

  it('changes speed, the button pressed saying which', async () => {
    const user = userEvent.setup();
    const { container } = render(<AudioPlayer src={SRC} durationSeconds={94} />);
    await user.click(screen.getByRole('button', { name: S.playerSpeedOption('1.5×') }));
    expect(audioOf(container).playbackRate).toBe(1.5);
    expect(screen.getByRole('button', { name: S.playerSpeedOption('1.5×') })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: S.playerSpeedOption('1×') })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('shows the length the browser reads when the host states none, and says it is ready', () => {
    const onReady = vi.fn();
    const { container } = render(<AudioPlayer src={SRC} onReady={onReady} />);
    expect(screen.getByRole('slider')).toBeDisabled();
    const audio = audioOf(container);
    Object.defineProperty(audio, 'duration', { value: 94.4, configurable: true });
    fireEvent.loadedMetadata(audio);
    expect(onReady).toHaveBeenCalledWith(94.4);
    expect(screen.getByRole('slider')).not.toBeDisabled();
    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      S.playerPositionText('0:00', '1:34'),
    );
  });

  it('says when the browser cannot play its address', () => {
    const onUnplayable = vi.fn();
    const { container } = render(<AudioPlayer src={SRC} onUnplayable={onUnplayable} />);
    fireEvent.error(audioOf(container));
    expect(onUnplayable).toHaveBeenCalledTimes(1);
  });

  it('draws nothing for an address the URL gate refuses', () => {
    const onUnplayable = vi.fn();
    const { container } = render(
      <AudioPlayer src="pipelex-storage://team/memo.m4a" onUnplayable={onUnplayable} />,
    );
    expect(container.querySelector('[data-audio-player]')).toBeNull();
    expect(onUnplayable).toHaveBeenCalledTimes(1);
  });

  it('stays in view when it is the subject of the page', () => {
    const { container } = render(<AudioPlayer src={SRC} durationSeconds={94} sticky />);
    // At the host's offset, `--mthds-audio-sticky-top`, `0px` when unset.
    expect(container.querySelector('[data-audio-player]')).toHaveClass(
      'sticky',
      'top-[var(--mthds-audio-sticky-top,0px)]',
    );
  });
});

describe('the player’s clock', () => {
  it('writes minutes and seconds, and hours when there are some', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(94.9)).toBe('1:34');
    expect(formatClock(2832)).toBe('47:12');
    expect(formatClock(3930)).toBe('1:05:30');
    expect(formatClock(Number.NaN)).toBe('0:00');
  });
});
