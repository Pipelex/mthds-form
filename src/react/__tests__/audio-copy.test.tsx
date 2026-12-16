/**
 * Another source of a recording the browser refuses, which the player asks its
 * host for (`askCopy`): when it asks, what it says meanwhile, a copy the
 * browser refuses too, where the asking ends, and how a transcript and an audio
 * result reach the host through `ResultEnvProvider` (`resolveAudioCopy`). That
 * an audio input never does is pinned in `audio-input.test.tsx`. jsdom loads no
 * media, so the browser's refusals are dispatched by hand; the asking itself is
 * `useHostAnswer`'s, pinned in `document-pdf.test.tsx`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/speech';
import {
  CONTRACTS as COMPOSITE_CONTRACTS,
  OUTPUT_FORM as COMPOSITE_OUTPUT_FORM,
} from '../../__stories__/_generated/composites';
import {
  CONTRACTS as TRANSCRIPT_CONTRACTS,
  OUTPUT_FORM as TRANSCRIPT_OUTPUT_FORM,
} from '../../__stories__/_generated/transcripts';
import { SPEAKERS_AND_TIMES } from '../../__stories__/outputs/transcript-payloads';
import { resultFieldFor } from '../../__stories__/result-view';
import { AUDIO_COPY_LIMIT, AudioPlayer, type AudioPlayerHandle } from '../audio-player';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import {
  ResultEnvProvider,
  type AskAudioCopy,
  type AudioCopyAnswer,
  type ResolveAudioCopy,
} from '../result-env';
import { ResultField } from '../result-field';
import { ResultRoot } from '../result-location';

const AMR = 'https://files.example.com/memo.amr';
const OGG = '/copies/memo?format=ogg';
const MP3 = '/copies/memo?format=mp3';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Lets `ms` pass, and what it set off settle. */
const elapse = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

const audioIn = (container: HTMLElement) => container.querySelector('audio');
const playing = (container: HTMLElement) => audioIn(container)?.getAttribute('src');

/** The browser gives up on what the player is playing, for a reason (`MediaError.code`) or none. */
async function refuse(container: HTMLElement, code?: number) {
  const audio = audioIn(container)!;
  if (code !== undefined) Object.defineProperty(audio, 'error', { value: { code } });
  fireEvent.error(audio);
  await elapse();
}

/** A host giving each of `answers` in turn, then the last one again. */
function answering(...answers: AudioCopyAnswer[]) {
  let next = 0;
  return vi.fn<AskAudioCopy>(() => Promise.resolve(answers[Math.min(next++, answers.length - 1)]!));
}

/** A host with two formats: an Ogg, an MP3 once that is refused, then nothing. */
const twoFormats = () =>
  vi.fn<AskAudioCopy>(async ({ refused }) =>
    refused.length < 2
      ? { state: 'ready', url: refused.length === 0 ? OGG : MP3 }
      : { state: 'unavailable' },
  );

describe('a player whose host may hold another source', () => {
  it('asks nothing of the host while the browser plays the recording', async () => {
    const askCopy = twoFormats();
    const { container } = render(<AudioPlayer src={AMR} askCopy={askCopy} />);
    fireEvent.loadedMetadata(audioIn(container)!);
    await elapse(60_000);
    expect(askCopy).not.toHaveBeenCalled();
    expect(playing(container)).toBe(AMR);
  });

  it('plays the copy the host answers once the browser refuses the recording', async () => {
    const askCopy = twoFormats();
    const onUnplayable = vi.fn();
    const { container } = render(
      <AudioPlayer src={AMR} name="memo.amr" askCopy={askCopy} onUnplayable={onUnplayable} />,
    );
    await refuse(container);
    expect(askCopy.mock.calls).toEqual([[{ refused: [] }]]);
    expect(playing(container)).toBe(OGG);
    // The recording's own name, whatever plays.
    expect(screen.getByRole('group', { name: S.playerFor('memo.amr') })).toBeInTheDocument();
    expect(onUnplayable).not.toHaveBeenCalled();
  });

  it('goes back to the host when the browser refuses the copy too, and ends when there is no more', async () => {
    const askCopy = twoFormats();
    const onUnplayable = vi.fn();
    const { container } = render(
      <AudioPlayer src={AMR} askCopy={askCopy} onUnplayable={onUnplayable} />,
    );
    await refuse(container);
    await refuse(container);
    expect(askCopy).toHaveBeenLastCalledWith({ refused: [OGG] });
    expect(playing(container)).toBe(MP3);
    await refuse(container);
    expect(askCopy).toHaveBeenLastCalledWith({ refused: [OGG, MP3] });
    expect(audioIn(container)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyUnavailable);
    expect(screen.queryByRole('button')).toBeNull();
    expect(onUnplayable).toHaveBeenCalledTimes(1);
    await elapse(60_000);
    expect(askCopy).toHaveBeenCalledTimes(3);
  });

  it('says it is preparing the copy, and asks again until it is ready', async () => {
    const askCopy = answering(
      { state: 'preparing' },
      { state: 'preparing' },
      { state: 'ready', url: MP3 },
    );
    const onSourceState = vi.fn();
    const { container } = render(
      <AudioPlayer src={AMR} askCopy={askCopy} onSourceState={onSourceState} sticky />,
    );
    await refuse(container);
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyPreparing);
    expect(screen.queryByRole('slider')).toBeNull();
    await elapse(1_500);
    await elapse(2_250);
    expect(playing(container)).toBe(MP3);
    expect(onSourceState.mock.calls).toEqual([['ready'], ['preparing'], ['ready']]);
  });

  it('offers to try again after a failure, and keeps the focus in the player', async () => {
    const askCopy = answering({ state: 'failed' }, { state: 'ready', url: MP3 });
    const onUnplayable = vi.fn();
    const { container } = render(
      <AudioPlayer src={AMR} askCopy={askCopy} onUnplayable={onUnplayable} sticky />,
    );
    await refuse(container);
    expect(screen.getByRole('alert')).toHaveTextContent(S.audioCopyFailed);
    expect(onUnplayable).not.toHaveBeenCalled();
    const group = container.querySelector('[data-audio-player]')!;
    // A sentence with nothing to play does not follow the page.
    expect(group).not.toHaveClass('sticky');
    const again = screen.getByRole('button', { name: S.tryAgain });
    again.focus();
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    fireEvent.click(again);
    // Wherever the reader has scrolled to, the page stays there.
    expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyPreparing);
    await elapse();
    expect(playing(container)).toBe(MP3);
    expect(group).toHaveFocus();
    expect(group).toHaveClass('sticky');
  });

  it('shows the host’s own sentence, with no Try again when the failure is final', async () => {
    const onUnplayable = vi.fn();
    const askCopy = answering({ state: 'failed', message: 'This file is damaged.', final: true });
    const { container } = render(
      <AudioPlayer src={AMR} askCopy={askCopy} onUnplayable={onUnplayable} />,
    );
    await refuse(container);
    expect(screen.getByRole('alert')).toHaveTextContent('This file is damaged.');
    expect(screen.queryByRole('button')).toBeNull();
    expect(onUnplayable).toHaveBeenCalledTimes(1);
  });

  it('takes no copy the URL gate refuses, nor one the browser already refused', async () => {
    const stored = answering({ state: 'ready', url: 'pipelex-storage://team/memo.mp3' });
    const gated = render(<AudioPlayer src={AMR} askCopy={stored} />);
    await refuse(gated.container);
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyUnavailable);
    gated.unmount();

    const same = answering({ state: 'ready', url: OGG });
    const { container } = render(<AudioPlayer src={AMR} askCopy={same} />);
    await refuse(container);
    expect(playing(container)).toBe(OGG);
    await refuse(container);
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyUnavailable);
  });

  it('stops asking a host that answers one copy under a link signed afresh each time', async () => {
    let signature = 0;
    const askCopy = vi.fn<AskAudioCopy>(async () => ({
      state: 'ready',
      url: `${OGG}&signature=${++signature}`,
    }));
    const { container } = render(<AudioPlayer src={AMR} askCopy={askCopy} />);
    for (let refusals = 0; refusals <= AUDIO_COPY_LIMIT; refusals += 1) await refuse(container);
    expect(screen.getByRole('status')).toHaveTextContent(S.audioCopyUnavailable);
    expect(askCopy).toHaveBeenCalledTimes(AUDIO_COPY_LIMIT);
  });

  it('asks for no copy of a recording that stopped arriving, and loads it again where it was', async () => {
    const askCopy = twoFormats();
    const { container } = render(<AudioPlayer src={AMR} durationSeconds={94} askCopy={askCopy} />);
    const audio = audioIn(container)!;
    audio.currentTime = 40;
    fireEvent.timeUpdate(audio);
    await refuse(container, 2);
    expect(askCopy).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(S.audioCopyFailed);
    fireEvent.click(screen.getByRole('button', { name: S.tryAgain }));
    await elapse();
    expect(playing(container)).toBe(AMR);
    expect(audioIn(container)).not.toBe(audio);
    fireEvent.loadedMetadata(audioIn(container)!);
    expect(audioIn(container)!.currentTime).toBe(40);
    expect(askCopy).not.toHaveBeenCalled();
  });

  it('keeps offering to try again while a source it has read does not load', async () => {
    const askCopy = twoFormats();
    const { container } = render(<AudioPlayer src={AMR} askCopy={askCopy} />);
    const again = async () => {
      fireEvent.click(screen.getByRole('button', { name: S.tryAgain }));
      await elapse();
    };
    // The recording, then its copy: read, dropped, and out of reach when tried again.
    fireEvent.loadedMetadata(audioIn(container)!);
    await refuse(container, 2);
    await again();
    await refuse(container, 4);
    expect(askCopy).not.toHaveBeenCalled();
    await again();
    expect(playing(container)).toBe(AMR);

    await refuse(container, 3);
    fireEvent.loadedMetadata(audioIn(container)!);
    await refuse(container, 2);
    await again();
    await refuse(container, 4);
    await again();
    expect(playing(container)).toBe(OGG);
    expect(askCopy.mock.calls.every(([ask]) => ask.refused.length === 0)).toBe(true);
  });

  it('asks afresh for the address of a copy that stopped arriving, not for another format', async () => {
    const askCopy = twoFormats();
    const { container } = render(<AudioPlayer src={AMR} askCopy={askCopy} />);
    await refuse(container);
    await refuse(container, 2);
    fireEvent.click(screen.getByRole('button', { name: S.tryAgain }));
    await elapse();
    expect(askCopy.mock.calls).toEqual([[{ refused: [] }], [{ refused: [] }]]);
    expect(playing(container)).toBe(OGG);
  });

  it('starts over with a new recording, dropping the answer about the last one', async () => {
    let answerFirst: (answer: AudioCopyAnswer) => void = () => {};
    const askCopy = vi.fn<AskAudioCopy>(
      () => new Promise<AudioCopyAnswer>((settle) => (answerFirst = settle)),
    );
    const { container, rerender } = render(<AudioPlayer src={AMR} askCopy={askCopy} />);
    await refuse(container);
    const next = 'https://files.example.com/next.m4a';
    rerender(<AudioPlayer src={next} askCopy={askCopy} />);
    expect(playing(container)).toBe(next);
    answerFirst({ state: 'ready', url: OGG });
    await elapse();
    expect(playing(container)).toBe(next);
  });

  it('does nothing when its handle is used with no source to play', async () => {
    const ref = createRef<AudioPlayerHandle>();
    const { container } = render(
      <AudioPlayer ref={ref} src={AMR} askCopy={answering({ state: 'unavailable' })} />,
    );
    await refuse(container);
    ref.current!.seek(12, { play: true });
    ref.current!.pause();
    expect(ref.current!.currentTime()).toBe(0);
  });

  it('reports no source, and says so once, for an address the gate refuses', () => {
    const onSourceState = vi.fn();
    const onUnplayable = vi.fn();
    const askCopy = twoFormats();
    render(
      <AudioPlayer
        src="pipelex-storage://run/memo.amr"
        askCopy={askCopy}
        onSourceState={onSourceState}
        onUnplayable={onUnplayable}
      />,
    );
    expect(onSourceState.mock.calls).toEqual([['unavailable']]);
    expect(onUnplayable).toHaveBeenCalledTimes(1);
    expect(askCopy).not.toHaveBeenCalled();
  });

  it('is what it was without the seam: no state of its own, and no new attribute', () => {
    const { container } = render(<AudioPlayer src={AMR} />);
    const group = container.querySelector('[data-audio-player]')!;
    expect(group).not.toHaveAttribute('tabindex');
    expect(group).not.toHaveClass('outline-none');
    // Refused with nobody to ask, it stays until its host drops it.
    fireEvent.error(audioIn(container)!);
    expect(playing(container)).toBe(AMR);
  });
});

describe('the host reached through the result environment', () => {
  const STORED = 'pipelex-storage://run/memo.amr';
  const served = () => AMR;
  const speech = {
    url: STORED,
    mime_type: 'audio/amr',
    filename: 'memo.amr',
    source_text: 'What was said.',
  };
  const field = resultFieldFor(CONTRACTS, OUTPUT_FORM, 'speech', 'spoken_summary_result');
  const fileLink = (container: HTMLElement) => container.querySelector('[data-spoken-file] a');

  it('asks about an audio result by its stored address, and links its file when no copy came', async () => {
    const askCopy = twoFormats();
    const resolveAudioCopy = vi.fn<ResolveAudioCopy>(() => askCopy);
    const { container } = render(
      <ResultEnvProvider resolveUrl={served} resolveAudioCopy={resolveAudioCopy}>
        <ResultField field={field} value={speech} />
      </ResultEnvProvider>,
    );
    expect(resolveAudioCopy).toHaveBeenCalledWith(STORED, {
      filename: 'memo.amr',
      mimeType: 'audio/amr',
    });
    expect(askCopy).not.toHaveBeenCalled();
    await refuse(container);
    expect(playing(container)).toBe(OGG);
    expect(fileLink(container)).toBeNull();
    const band = container.querySelector('[data-spoken-band]');
    expect(band).toHaveClass('sticky');
    await refuse(container);
    await refuse(container);
    expect(band).not.toHaveClass('sticky');
    expect(screen.getByText(S.audioCopyUnavailable)).toBeInTheDocument();
    expect(fileLink(container)).toHaveAttribute('href', AMR);
    expect(screen.getByText(S.voiceGeneratedByAi)).toBeInTheDocument();
  });

  it('asks about a composite’s recording too', async () => {
    const report = resultFieldFor(
      COMPOSITE_CONTRACTS,
      COMPOSITE_OUTPUT_FORM,
      'composites',
      'launch_report',
    );
    const askCopy = twoFormats();
    const { container } = render(
      <ResultEnvProvider resolveUrl={served} resolveAudioCopy={() => askCopy}>
        <ResultField field={report} value={{ summary_audio: speech }} />
      </ResultEnvProvider>,
    );
    await refuse(container);
    expect(playing(container)).toBe(OGG);
  });

  it('drops the player of a recording the host has no other source for, as without the seam', async () => {
    const { container } = render(
      <ResultEnvProvider resolveUrl={served} resolveAudioCopy={() => undefined}>
        <ResultField field={field} value={speech} />
      </ResultEnvProvider>,
    );
    await refuse(container);
    expect(container.querySelector('[data-audio-player]')).toBeNull();
    expect(fileLink(container)).toHaveAttribute('href', AMR);
  });

  it('plays the copy beside a transcript, whose lines are clicked only while there is a source', async () => {
    const transcript = resultFieldFor(
      TRANSCRIPT_CONTRACTS,
      TRANSCRIPT_OUTPUT_FORM,
      'transcripts',
      'transcript',
    );
    const askCopy = answering({ state: 'preparing' }, { state: 'ready', url: MP3 });
    const resolveAudioCopy = vi.fn<ResolveAudioCopy>(() => askCopy);
    const { container } = render(
      <ResultEnvProvider
        resolveUrl={served}
        transcriptRecording={() => ({ src: STORED, name: 'memo.amr' })}
        resolveAudioCopy={resolveAudioCopy}
      >
        <ResultRoot baseName="minutes" path={[transcript.name]}>
          <ResultField field={transcript} value={SPEAKERS_AND_TIMES} />
        </ResultRoot>
      </ResultEnvProvider>,
    );
    const line = () => screen.queryByRole('button', { name: /^Three is fine with me/ });
    expect(resolveAudioCopy).toHaveBeenCalledWith(STORED, { filename: 'memo.amr' });
    // The line a reader was on is no longer a control, so focus goes to the player.
    line()!.focus();
    await refuse(container);
    expect(screen.getByText(S.audioCopyPreparing)).toBeInTheDocument();
    expect(line()).toBeNull();
    expect(container.querySelector('[data-audio-player]')).toHaveFocus();
    await elapse(1_500);
    expect(playing(container)).toBe(MP3);
    fireEvent.click(line()!);
    expect(audioIn(container)!.currentTime).toBe(37);
  });

  it('makes a transcript’s lines clickable again when a recording taken away comes back and plays', async () => {
    const transcript = resultFieldFor(
      TRANSCRIPT_CONTRACTS,
      TRANSCRIPT_OUTPUT_FORM,
      'transcripts',
      'transcript',
    );
    const askCopy = answering({ state: 'unavailable' });
    const tree = (given: boolean) => (
      <ResultEnvProvider
        resolveUrl={served}
        transcriptRecording={() => (given ? { src: STORED } : undefined)}
        resolveAudioCopy={() => askCopy}
      >
        <ResultRoot baseName="minutes" path={[transcript.name]}>
          <ResultField field={transcript} value={SPEAKERS_AND_TIMES} />
        </ResultRoot>
      </ResultEnvProvider>
    );
    const line = () => screen.queryByRole('button', { name: /^Three is fine with me/ });
    const { container, rerender } = render(tree(true));
    await refuse(container);
    expect(line()).toBeNull();
    rerender(tree(false));
    rerender(tree(true));
    expect(playing(container)).toBe(AMR);
    expect(line()).not.toBeNull();
  });

  it('follows the recording again when its host stops offering a copy', async () => {
    const transcript = resultFieldFor(
      TRANSCRIPT_CONTRACTS,
      TRANSCRIPT_OUTPUT_FORM,
      'transcripts',
      'transcript',
    );
    const askCopy = answering({ state: 'failed' });
    const tree = (offered: boolean) => (
      <ResultEnvProvider
        resolveUrl={served}
        transcriptRecording={() => ({ src: STORED })}
        resolveAudioCopy={() => (offered ? askCopy : undefined)}
      >
        <ResultField field={field} value={speech} />
        <ResultRoot baseName="minutes" path={[transcript.name]}>
          <ResultField field={transcript} value={SPEAKERS_AND_TIMES} />
        </ResultRoot>
      </ResultEnvProvider>
    );
    const line = () => screen.queryByRole('button', { name: /^Three is fine with me/ });
    const { container, rerender } = render(tree(true));
    for (const audio of container.querySelectorAll('audio')) fireEvent.error(audio);
    await elapse();
    expect(fileLink(container)).not.toBeNull();
    expect(line()).toBeNull();
    rerender(tree(false));
    expect(container.querySelectorAll('audio')).toHaveLength(2);
    expect(fileLink(container)).toBeNull();
    expect(line()).not.toBeNull();
  });
});
