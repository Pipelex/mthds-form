import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  AudioPlayer,
  DEFAULT_FIELD_STRINGS as S,
  type AskAudioCopy,
  type AudioCopyAnswer,
  type AudioPlayerHandle,
} from '../../react';
import { amrRecording, unreadableRecording, wavRecording } from '../recording-samples';

/**
 * The one player for a recording, shared by the audio input and the result
 * view: play and pause, a bar that can be dragged, the position and the
 * length, and the speed. Under 480 pixels of its own width it lays out on two
 * rows. A view that follows it, a transcript, moves it through its handle
 * (`seek`) and reads where it is (`onTimeUpdate`, `currentTime`), and a page
 * whose subject is the recording keeps it in view (`sticky`).
 *
 * The recording is a WAV made in the browser (`recording-samples.ts`), played
 * from a `blob:` address, and the one a browser refuses an AMR voice memo made the
 * same way, whose host answers where another source stands (`askCopy`).
 */
type CopyHost = 'second-format' | 'failed' | 'explained' | 'none';

const always = (answer: AudioCopyAnswer) => (): AskAudioCopy => () => Promise.resolve(answer);

/** What each host answers about the memo, as a new player asks it. */
const COPY_HOSTS: Record<CopyHost, () => AskAudioCopy> = {
  // Prepares its first copy for a moment; the browser refuses that one, so it gives a second.
  'second-format': () => {
    let asked = 0;
    return async ({ refused }) => {
      asked += 1;
      if (asked === 1) return { state: 'preparing' };
      const copy = refused.length
        ? wavRecording('voice-note-delmar.wav', 94)
        : unreadableRecording('voice-note-delmar.mp3', 40);
      return { state: 'ready', url: URL.createObjectURL(copy) };
    };
  },
  failed: always({ state: 'failed' }),
  explained: always({
    state: 'failed',
    message: 'This recording is damaged, so no copy of it can be made.',
    final: true,
  }),
  none: always({ state: 'unavailable' }),
};

function Player({
  width,
  sticky,
  withSeek,
  host,
}: {
  width?: number;
  sticky?: boolean;
  withSeek?: boolean;
  /** The recording is an `.amr` voice memo, which the browser refuses, and this its host. */
  host?: CopyHost;
}) {
  const src = React.useMemo(
    () =>
      URL.createObjectURL(
        host
          ? amrRecording('voice-note-delmar.amr', 94)
          : wavRecording('voice-note-delmar.wav', 94),
      ),
    [host],
  );
  React.useEffect(() => () => URL.revokeObjectURL(src), [src]);
  const askCopy = React.useMemo(() => host && COPY_HOSTS[host](), [host]);
  const player = React.useRef<AudioPlayerHandle>(null);
  const [at, setAt] = React.useState(0);
  const element = (
    <AudioPlayer
      ref={player}
      src={src}
      name={host ? 'voice-note-delmar.amr' : 'voice-note-delmar.wav'}
      {...(askCopy ? { askCopy } : {})}
      sticky={sticky}
      onTimeUpdate={setAt}
    />
  );
  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: width ?? 640 }}>
      {sticky ? (
        <div
          data-testid="scroller"
          tabIndex={0}
          aria-label="The page under the player"
          style={{ height: 220, overflow: 'auto' }}
        >
          {element}
          {Array.from({ length: 12 }, (_, line) => (
            <p key={line} className="py-2 text-[13px] text-muted-foreground">
              Line {line + 1} of what was said, long enough to scroll under the player.
            </p>
          ))}
        </div>
      ) : (
        element
      )}
      {withSeek && (
        <div className="flex items-center gap-3 text-[13px] text-foreground">
          <button
            type="button"
            className="rounded-md border border-border px-2 py-1"
            onClick={() => player.current?.seek(30)}
          >
            Go to 0:30
          </button>
          <output data-testid="reported">{Math.floor(at)}</output>
        </div>
      )}
    </div>
  );
}

const meta = {
  title: 'Outputs/Audio player',
  component: Player,
} satisfies Meta<typeof Player>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One row: the button, the bar, the clock and the speeds. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getAllByRole('slider', { name: S.playerPosition })[0]).toHaveAttribute(
        'aria-valuetext',
        S.playerPositionText('0:00', '1:34'),
      ),
    );
  },
};

/** Narrower than 480 pixels: the button and the bar, then the clock and the speeds. */
export const TwoRows: Story = {
  args: { width: 360 },
  play: async ({ canvasElement }) => {
    for (const row of canvasElement.querySelectorAll<HTMLElement>('[data-player-row]')) {
      const play = row.querySelector('button')!.getBoundingClientRect();
      const speeds = row.querySelector('[role="group"]')!.getBoundingClientRect();
      await expect(speeds.top).toBeGreaterThan(play.top);
    }
  },
};

/** Told to go to a moment through its handle, it reports where it is. */
export const SeekAndReport: Story = {
  args: { withSeek: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getAllByRole('slider')[0]).toHaveAttribute(
        'aria-valuetext',
        S.playerPositionText('0:00', '1:34'),
      ),
    );
    const [go] = canvas.getAllByRole('button', { name: 'Go to 0:30' });
    await userEvent.click(go!);
    await waitFor(() => expect(canvas.getAllByTestId('reported')[0]).toHaveTextContent('30'));
    await expect(canvas.getAllByRole('slider')[0]).toHaveAttribute(
      'aria-valuetext',
      S.playerPositionText('0:30', '1:34'),
    );
  },
};

/** The subject of the page: it stays at the top while what is under it scrolls. */
export const StaysInView: Story = {
  args: { sticky: true },
  play: async ({ canvasElement }) => {
    const [scroller] = within(canvasElement).getAllByTestId('scroller');
    scroller!.scrollTop = 200;
    const player = scroller!.querySelector('[data-audio-player]')!;
    await waitFor(() =>
      expect(player.getBoundingClientRect().top).toBe(scroller!.getBoundingClientRect().top),
    );
  },
};

/**
 * An `.amr` voice memo the browser refuses. The player says its host is
 * preparing a copy, the browser refuses that copy too, and the second one plays,
 * under the memo's own name.
 */
export const AskedForACopy: Story = {
  name: 'Refused by the browser → preparing, then the copy',
  args: { host: 'second-format' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getAllByText(S.audioCopyPreparing)).toHaveLength(2));
    await waitFor(
      () => {
        const bars = canvas.getAllByRole('slider', { name: S.playerPosition });
        expect(bars).toHaveLength(2);
        for (const bar of bars)
          expect(bar).toHaveAttribute('aria-valuetext', S.playerPositionText('0:00', '1:34'));
      },
      { timeout: 8_000 },
    );
    await expect(
      canvas.getAllByRole('group', { name: S.playerFor('voice-note-delmar.amr') }),
    ).toHaveLength(2);
  },
};

/** No copy came: the player says so and offers to try again. */
export const CopyFailed: Story = {
  name: 'Refused, and no copy came → Try again',
  args: { host: 'failed' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getAllByText(S.audioCopyFailed)).toHaveLength(2));
    await expect(canvas.getAllByRole('button', { name: S.tryAgain })).toHaveLength(2);
  },
};

/** The same on a phone's width, with the host's own sentence and no second try. */
export const CopyFailedForGood: Story = {
  name: 'Refused, and the host says why → its sentence alone',
  args: { host: 'explained', width: 320 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getAllByText(/^This recording is damaged/)).toHaveLength(2));
    await expect(canvas.queryByRole('button', { name: S.tryAgain })).toBeNull();
  },
};

/** The host has no other source. */
export const NoCopy: Story = {
  name: 'Refused, with no copy to be had → says so',
  args: { host: 'none' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getAllByText(S.audioCopyUnavailable)).toHaveLength(2));
    await expect(canvasElement.querySelector('audio')).toBeNull();
  },
};
