import type * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CONTRACTS, OUTPUT_FORM } from '../_generated/transcripts';
import {
  DEFAULT_FIELD_STRINGS,
  ResultEnvProvider,
  type ResolveAudioCopy,
  type TranscriptRecording,
  type TranscriptRecordingFor,
} from '../../react';
import { amrRecording, wavRecording } from '../recording-samples';
import { ResultView } from '../result-view';
import { atWidth, expectTouchTarget, pinnedTo } from '../touch-target';
import {
  INTERVIEW_SECONDS,
  LONG,
  LONG_SECONDS,
  MEETING_SECONDS,
  MIXED_TIMES,
  NEITHER,
  NO_SPEECH,
  SPEAKERS_AND_TIMES,
  SPEAKERS_ONLY,
  TIMES_ONLY,
  type TranscriptPayload,
} from './transcript-payloads';

/**
 * A transcript, a `native.Transcript`, beside the player of its recording:
 * every state of the canvas's `TranscriptStates` board, in both themes, with
 * the phone twin of `AppRecordingPhoneTranscript`.
 *
 * The descriptor is the corpus's `transcripts.transcript`, and the payloads
 * are hand-built in the runtime's shape (see `transcript-payloads.ts` for
 * why). The host's `transcriptRecording` answers a WAV made in the browser
 * (`recording-samples.ts`), long enough for the segments' times, played from
 * a `blob:` address. Each story's result sits in a box of its own height that
 * scrolls, as a result panel does, so the player can be seen staying in view.
 */

/** The recordings the stories play, made once each and shared by both themes. */
const RECORDINGS = new Map<string, string>();

function recordingAt(name: string, seconds: number): TranscriptRecording {
  let src = RECORDINGS.get(name);
  if (!src) {
    src = URL.createObjectURL(wavRecording(name, seconds));
    RECORDINGS.set(name, src);
  }
  return { src, name };
}

/** A voice memo the browser refuses, and the copy its host plays instead. */
function memoRecording(): TranscriptRecording {
  const name = 'weekly-sales-meeting.amr';
  const src = RECORDINGS.get(name) ?? URL.createObjectURL(amrRecording(name, MEETING_SECONDS));
  RECORDINGS.set(name, src);
  return { src, name };
}

const copyOfTheMemo: ResolveAudioCopy = (url) =>
  url === RECORDINGS.get('weekly-sales-meeting.amr')
    ? async () => ({
        state: 'ready',
        url: recordingAt('weekly-sales-meeting.wav', MEETING_SECONDS).src,
      })
    : undefined;

type Recording = 'memo' | 'meeting' | 'interview' | 'voice-note' | 'board' | 'none';

const RECORDING_FOR: Record<Recording, TranscriptRecordingFor | undefined> = {
  memo: memoRecording,
  meeting: () => recordingAt('weekly-sales-meeting.wav', MEETING_SECONDS),
  interview: () => recordingAt('site-visit-castel.wav', INTERVIEW_SECONDS),
  'voice-note': () => recordingAt('voice-note-delmar.wav', 94),
  board: () => recordingAt('board-meeting-november.wav', LONG_SECONDS),
  none: undefined,
};

interface TranscriptStoryProps {
  value: TranscriptPayload;
  recording: Recording;
  /** The height of the box the result scrolls in. */
  height?: number;
  /**
   * The height of a host's own sticky header at the top of that box, which the
   * host hands the player as `--mthds-audio-sticky-top`, as a run page does.
   */
  header?: number;
  locale?: string;
}

function TranscriptStory({ value, recording, height = 520, header, locale }: TranscriptStoryProps) {
  const recordingFor = RECORDING_FOR[recording];
  const view = (
    <ResultView
      contracts={CONTRACTS}
      outputForm={OUTPUT_FORM}
      domain="transcripts"
      pipeCode="transcript"
      value={value}
      presentation="app"
      maxWidth={1064}
      {...(locale ? { locale } : {})}
    />
  );
  return (
    <div
      data-testid="scroller"
      tabIndex={0}
      aria-label="The result panel"
      style={{
        height,
        overflow: 'auto',
        ...(header !== undefined
          ? ({ '--mthds-audio-sticky-top': `${header}px` } as React.CSSProperties)
          : {}),
      }}
    >
      {header !== undefined && (
        <div
          data-testid="host-header"
          className="sticky top-0 z-20 border-b border-border bg-card px-4 text-[13px] leading-[1] text-foreground"
          style={{ height: header, display: 'flex', alignItems: 'center' }}
        >
          The host’s header
        </div>
      )}
      {recordingFor ? (
        <ResultEnvProvider transcriptRecording={recordingFor} resolveAudioCopy={copyOfTheMemo}>
          {view}
        </ResultEnvProvider>
      ) : (
        view
      )}
    </div>
  );
}

const meta = {
  title: 'Outputs/Transcript',
  component: TranscriptStory,
  args: { value: SPEAKERS_AND_TIMES, recording: 'meeting' },
} satisfies Meta<typeof TranscriptStory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every story renders twice - the `ThemePair` decorator shows both themes. */
const BOTH_THEMES = 2;

const s = DEFAULT_FIELD_STRINGS;

/** The transcript's text in each theme. */
function texts(root: HTMLElement): HTMLElement[] {
  return within(root).getAllByRole('group', { name: s.transcriptLabel });
}

function scrollers(root: HTMLElement): HTMLElement[] {
  return within(root).getAllByTestId('scroller');
}

/** The player's length once the browser has read the recording. */
async function playerReady(root: HTMLElement, length: string) {
  await waitFor(() => {
    const bars = within(root).getAllByRole('slider', { name: s.playerPosition });
    expect(bars).toHaveLength(BOTH_THEMES);
    for (const bar of bars) {
      expect(bar).toHaveAttribute('aria-valuetext', s.playerPositionText('0:00', length));
    }
  });
}

/**
 * Speakers and times: turns, each with its speaker and the time of its first
 * line. A click on a line plays its moment and highlights it, and the player
 * stays at the top while the text scrolls under it.
 */
export const SpeakersAndTimes: Story = {
  name: 'Speakers and times',
  ...pinnedTo('desktop'),
  play: async ({ canvasElement }) => {
    await atWidth('desktop');
    await playerReady(canvasElement, '2:00');
    for (const text of texts(canvasElement)) {
      await expect(text).toHaveAttribute('data-transcript-shape', 'turns');
      await expect(within(text).getAllByText('Speaker 3')).toHaveLength(3);
    }
    await expect(
      within(canvasElement).getAllByText(`weekly-sales-meeting.wav · English · 3 speakers`),
    ).toHaveLength(BOTH_THEMES);
    const [text] = texts(canvasElement);
    const line = within(text!).getByRole('button', { name: /^Three is fine with me/ });
    await userEvent.click(line);
    await waitFor(() => expect(line).toHaveAttribute('aria-current', 'true'));
    const audio = scrollers(canvasElement)[0]!.querySelector('audio')!;
    await waitFor(() => expect(audio.currentTime).toBeGreaterThanOrEqual(37));
    audio.pause();
    // Scrolled: the player stays at the top of the panel.
    const [scroller] = scrollers(canvasElement);
    scroller!.scrollTop = 400;
    const player = scroller!.querySelector('[data-audio-player]')!;
    await waitFor(() =>
      expect(
        Math.abs(player.getBoundingClientRect().top - scroller!.getBoundingClientRect().top),
      ).toBeLessThanOrEqual(1),
    );
    for (const name of [
      s.transcriptCopyAria,
      s.transcriptDownloadText,
      s.transcriptDownloadSubtitles('srt'),
      s.transcriptDownloadSubtitles('vtt'),
    ]) {
      await expect(within(canvasElement).getAllByRole('button', { name })).toHaveLength(
        BOTH_THEMES,
      );
    }
  },
};

/** Times, no speakers: paragraphs with their time, every one playing its moment. */
export const TimesOnly: Story = {
  name: 'Times, no speakers',
  args: { value: TIMES_ONLY, recording: 'interview' },
  play: async ({ canvasElement }) => {
    await playerReady(canvasElement, '1:00');
    for (const text of texts(canvasElement)) {
      await expect(text).toHaveAttribute('data-transcript-shape', 'times');
      await expect(within(text).getAllByRole('button')).toHaveLength(TIMES_ONLY.segments.length);
      await expect(within(text).getByText('0:29')).toBeTruthy();
    }
  },
};

/** Neither: paragraphs, no line to click, no subtitles; the player still plays. */
export const Neither: Story = {
  name: 'Neither speakers nor times',
  args: { value: NEITHER, recording: 'voice-note' },
  play: async ({ canvasElement }) => {
    await playerReady(canvasElement, '1:34');
    for (const text of texts(canvasElement)) {
      await expect(text).toHaveAttribute('data-transcript-shape', 'plain');
      await expect(within(text).queryAllByRole('button')).toHaveLength(0);
    }
    await expect(
      within(canvasElement).queryAllByRole('button', {
        name: s.transcriptDownloadSubtitles('srt'),
      }),
    ).toHaveLength(0);
  },
};

/** Speakers, no times: turns with no time and nothing to click. */
export const SpeakersOnly: Story = {
  name: 'Speakers, no times',
  args: { value: SPEAKERS_ONLY },
  play: async ({ canvasElement }) => {
    await playerReady(canvasElement, '2:00');
    for (const text of texts(canvasElement)) {
      await expect(text).toHaveAttribute('data-transcript-shape', 'turns');
      await expect(within(text).queryAllByRole('button')).toHaveLength(0);
      await expect(within(text).queryByText(/^\d+:\d\d$/)).toBeNull();
    }
  },
};

/**
 * Some segments timed and others not: drawn as a transcript without times, so
 * no line to click, nothing highlighted and no subtitles.
 */
export const MixedTimes: Story = {
  name: 'Some times, not all',
  args: { value: MIXED_TIMES },
  play: async ({ canvasElement }) => {
    for (const text of texts(canvasElement)) {
      await expect(within(text).queryAllByRole('button')).toHaveLength(0);
      await expect(within(text).queryByText(/^\d+:\d\d$/)).toBeNull();
    }
    await expect(
      within(canvasElement).queryAllByRole('button', {
        name: s.transcriptDownloadSubtitles('vtt'),
      }),
    ).toHaveLength(0);
  },
};

/** No speech found: one sentence says so, with no Copy and no download. */
export const NoSpeech: Story = {
  name: 'No speech',
  args: { value: NO_SPEECH, height: 260 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText(s.transcriptNoSpeech)).toHaveLength(
      BOTH_THEMES,
    );
    await expect(
      within(canvasElement).queryAllByRole('button', { name: s.transcriptCopyAria }),
    ).toHaveLength(0);
    await expect(
      within(canvasElement).queryAllByRole('button', { name: s.transcriptDownloadText }),
    ).toHaveLength(0);
  },
};

/** How many lines a theme's panel has drawn. */
const drawnLines = (scroller: HTMLElement) => scroller.querySelectorAll('[data-segment]').length;

/**
 * A long transcript, several thousand lines: only the lines near the view are
 * drawn, and the rest as the panel scrolls; a line far down still plays its
 * moment once it is reached.
 */
export const Long: Story = {
  name: 'A long transcript',
  args: { value: LONG, recording: 'board' },
  play: async ({ canvasElement }) => {
    const [scroller] = scrollers(canvasElement);
    await waitFor(() => expect(drawnLines(scroller!)).toBeGreaterThan(0));
    await expect(drawnLines(scroller!)).toBeLessThan(LONG.segments.length / 4);
    // Line 2000 opens block 50: turns of four lines, ten turns to a block.
    // Scrolled to that block itself, since a fraction of the height lands
    // past it, beyond the margin the blocks are drawn within.
    const holding = scroller!.querySelector<HTMLElement>('[data-transcript-block="50"]')!;
    scroller!.scrollTop +=
      holding.getBoundingClientRect().top - scroller!.getBoundingClientRect().top;
    await waitFor(() => expect(scroller!.querySelector('[data-segment="2000"]')).not.toBeNull());
    await expect(drawnLines(scroller!)).toBeLessThan(LONG.segments.length / 4);
    await expect(scroller!.querySelector('[data-segment="0"]')).toBeNull();
  },
};

/**
 * On a phone, the canvas's `AppRecordingPhoneTranscript`: the speaker above
 * the line, the player on two rows and in view, every action a target a finger
 * can take, and nothing wider than the screen.
 */
export const SpeakersAndTimesOnAPhone: Story = {
  name: 'Speakers and times, on a phone',
  ...pinnedTo('phone'),
  args: { height: 640 },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await playerReady(canvasElement, '2:00');
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    const [scroller] = scrollers(canvasElement);
    const turn = scroller!.querySelector<HTMLElement>('[data-transcript-turn]')!;
    const [who, says] = [...turn.children] as HTMLElement[];
    await expect(says!.getBoundingClientRect().top).toBeGreaterThan(
      who!.getBoundingClientRect().top,
    );
    for (const name of [s.transcriptCopyAria, s.transcriptDownloadText]) {
      await expectTouchTarget(within(scroller!).getByRole('button', { name }));
    }
  },
};

/**
 * On a phone, under a host's own sticky header of 120 pixels, handed to the
 * player as `--mthds-audio-sticky-top`: the player sticks below the header,
 * and a line played while it is out of view, above or under the player, is
 * scrolled into view below the player, never left under it, with the
 * player's sheet covering a highlighted line whole as it passes beneath.
 */
export const PlayedLineBelowThePlayerOnAPhone: Story = {
  name: 'A played line comes into view below the player, under a host’s header, on a phone',
  ...pinnedTo('phone'),
  args: { height: 640, header: 120 },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await playerReady(canvasElement, '2:00');
    for (const scroller of scrollers(canvasElement)) {
      const header = within(scroller).getByTestId('host-header');
      const player = scroller.querySelector<HTMLElement>('[data-audio-player]')!;
      const audio = player.querySelector('audio')!;
      // Scrolled to the end: the player sits under the header, not under the box's top.
      scroller.scrollTop = scroller.scrollHeight;
      await waitFor(() =>
        expect(
          Math.abs(player.getBoundingClientRect().top - header.getBoundingClientRect().bottom),
        ).toBeLessThanOrEqual(1),
      );
      // The first line, far above, is played: it comes into view below the player.
      audio.currentTime = 5;
      const line = scroller.querySelector<HTMLElement>('[data-segment="0"]')!;
      await waitFor(() => expect(line).toHaveAttribute('aria-current', 'true'));
      await waitFor(() => {
        const box = line.getBoundingClientRect();
        expect(box.top).toBeGreaterThanOrEqual(player.getBoundingClientRect().bottom - 1);
        expect(box.bottom).toBeLessThanOrEqual(scroller.getBoundingClientRect().bottom + 1);
      });
      // The player's sheet reaches past the highlighted line's left edge, so a
      // line passing under it leaves no sliver beside it.
      await expect(player.getBoundingClientRect().left).toBeLessThanOrEqual(
        line.getBoundingClientRect().left,
      );
      await expect(player.getBoundingClientRect().right).toBeGreaterThanOrEqual(
        line.getBoundingClientRect().right,
      );
      // And the sheet stops at the column's right edge: the host's panel does
      // not scroll sideways.
      await expect(scroller.scrollWidth).toBeLessThanOrEqual(scroller.clientWidth);
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

/** The long transcript on a phone: still only the lines in view, and quick to scroll. */
export const LongOnAPhone: Story = {
  name: 'A long transcript, on a phone',
  ...pinnedTo('phone'),
  args: { value: LONG, recording: 'board', height: 640 },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    const [scroller] = scrollers(canvasElement);
    await waitFor(() => expect(drawnLines(scroller!)).toBeGreaterThan(0));
    await expect(drawnLines(scroller!)).toBeLessThan(LONG.segments.length / 4);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

/** In French: the sentences, the buttons and the language's name. */
export const InFrench: Story = {
  args: { value: SPEAKERS_AND_TIMES, recording: 'meeting', locale: 'fr' },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getAllByText('weekly-sales-meeting.wav · Anglais · 3 intervenants'),
    ).toHaveLength(BOTH_THEMES);
    await expect(within(canvasElement).getAllByText('Sous-titres (.srt)')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/**
 * The recording is an `.amr` voice memo the browser refuses: the player beside
 * the transcript plays the copy its host answers, and its lines are clicked as
 * they are beside any recording.
 */
export const PlaysTheHostsCopy: Story = {
  name: 'A recording the browser refuses → its host’s copy',
  args: { recording: 'memo' },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const players = [...canvasElement.querySelectorAll('audio')];
      expect(players).toHaveLength(BOTH_THEMES);
      for (const player of players) expect(player.readyState).toBeGreaterThan(0);
    });
    const copy = RECORDINGS.get('weekly-sales-meeting.wav');
    for (const player of canvasElement.querySelectorAll('audio'))
      await expect(player.src).toBe(copy);
    await expect(
      within(canvasElement).getAllByRole('button', { name: /^Three is fine with me/ }),
    ).toHaveLength(BOTH_THEMES);
  },
};
