import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AudioPlayer, DEFAULT_FIELD_STRINGS as S, type AudioPlayerHandle } from '../../react';
import { wavRecording } from '../recording-samples';

/**
 * The one player for a recording, shared by the audio input and the result
 * view: play and pause, a bar that can be dragged, the position and the
 * length, and the speed. Under 480 pixels of its own width it lays out on two
 * rows. A view that follows it, a transcript, moves it through its handle
 * (`seek`) and reads where it is (`onTimeUpdate`, `currentTime`), and a page
 * whose subject is the recording keeps it in view (`sticky`).
 *
 * The recording is a WAV made in the browser (`recording-samples.ts`), played
 * from a `blob:` address.
 */
function Player({
  width,
  sticky,
  withSeek,
}: {
  width?: number;
  sticky?: boolean;
  withSeek?: boolean;
}) {
  const src = React.useMemo(
    () => URL.createObjectURL(wavRecording('voice-note-delmar.wav', 94)),
    [],
  );
  React.useEffect(() => () => URL.revokeObjectURL(src), [src]);
  const player = React.useRef<AudioPlayerHandle>(null);
  const [at, setAt] = React.useState(0);
  const element = (
    <AudioPlayer
      ref={player}
      src={src}
      name="voice-note-delmar.wav"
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
