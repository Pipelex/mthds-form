/**
 * The transcript view, drawn by the result view for a `native.Transcript`:
 * which layout it chooses, the player it takes from the host, seeking from a
 * line and the line it highlights, Copy and the downloads, the recording with
 * no speech, and a long transcript drawn by blocks. jsdom loads no media, so
 * the player's events are dispatched by hand, as the player's own tests do.
 */
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { act } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as transcripts from '../../__stories__/_generated/transcripts';
import {
  LONG,
  MIXED_TIMES,
  NEITHER,
  NO_SPEECH,
  SPEAKERS_AND_TIMES,
  SPEAKERS_ONLY,
  TIMES_ONLY,
} from '../../__stories__/outputs/transcript-payloads';
import { getPipeIOContract } from '../../core/contracts';
import type { SaveFile, SaveFiles } from '../../core/save-plan';
import { buildResultField } from '../../core/derive';
import { getPipeOutputForm } from '../../core/output-form';
import {
  readTranscriptContent,
  transcriptPlainText,
  transcriptSubtitles,
} from '../../core/transcript';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';
import { FieldStringsProvider } from '../field-strings';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { FR_FIELD_STRINGS as FR } from '../locales/fr';
import {
  ResultEnvProvider,
  type DownloadDisplay,
  type TranscriptRecording,
  type TranscriptRecordingFor,
} from '../result-env';
import { ResultField } from '../result-field';
import { ResultRoot } from '../result-location';

const RECORDING: TranscriptRecording = {
  src: 'https://files.example.com/weekly-sales-meeting.m4a',
  name: 'weekly-sales-meeting.m4a',
  durationSeconds: 120,
};

const field = (() => {
  const descriptor = getPipeOutputForm(transcripts.OUTPUT_FORM, 'transcripts', 'transcript')!;
  const contract = getPipeIOContract(transcripts.CONTRACTS, 'transcripts', 'transcript')!;
  return buildResultField(descriptor, contract.output.json_schema);
})();

function draw(
  value: unknown,
  {
    recording,
    saveFiles,
    downloads,
    presentation = 'app',
    locale,
    into,
  }: {
    recording?: TranscriptRecordingFor;
    saveFiles?: SaveFiles;
    downloads?: DownloadDisplay;
    presentation?: FieldPresentation;
    locale?: string;
    into?: HTMLElement;
  } = {},
) {
  const tree = (
    <FieldPresentationProvider presentation={presentation}>
      <ResultEnvProvider
        {...(recording ? { transcriptRecording: recording } : {})}
        {...(saveFiles ? { saveFiles } : {})}
        {...(downloads ? { downloads } : {})}
      >
        <ResultRoot baseName="minutes" path={[field.name]}>
          <ResultField field={field} value={value} />
        </ResultRoot>
      </ResultEnvProvider>
    </FieldPresentationProvider>
  );
  return render(
    locale ? <FieldStringsProvider locale={locale}>{tree}</FieldStringsProvider> : tree,
    into ? { container: into } : {},
  );
}

const withRecording: TranscriptRecordingFor = () => RECORDING;

const segmentElement = (container: HTMLElement, index: number) =>
  container.querySelector<HTMLElement>(`[data-segment="${index}"]`);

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

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('choosing the layout', () => {
  it('draws turns with their speaker and time, never a record of the members', () => {
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(text).toHaveAttribute('data-transcript-shape', 'turns');
    expect(container.querySelectorAll('[data-transcript-turn]')).toHaveLength(11);
    expect(within(text).getAllByText('Speaker 1')).toHaveLength(5);
    expect(within(text).getByText('0:37')).toBeInTheDocument();
    expect(container.querySelector('table')).toBeNull();
    expect(
      screen.getByText(`weekly-sales-meeting.m4a · English · ${S.transcriptSpeakers(3)}`),
    ).toBeInTheDocument();
  });

  it('draws paragraphs with their time when there are times and no speakers', () => {
    draw(TIMES_ONLY, { recording: withRecording });
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(text).toHaveAttribute('data-transcript-shape', 'times');
    expect(within(text).getByText('0:15')).toBeInTheDocument();
    expect(within(text).getAllByRole('button')).toHaveLength(TIMES_ONLY.segments.length);
  });

  it('draws plain paragraphs, nothing to click and no subtitles, without either', () => {
    const { container } = draw(NEITHER, { recording: withRecording });
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(text).toHaveAttribute('data-transcript-shape', 'plain');
    expect(within(text).queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelectorAll('p[data-segment]')).toHaveLength(NEITHER.segments.length);
    expect(screen.getByRole('button', { name: S.transcriptDownloadText })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: S.transcriptDownloadSubtitles('srt') })).toBeNull();
    // The player still works.
    expect(
      screen.getByRole('group', { name: S.playerFor('weekly-sales-meeting.m4a') }),
    ).toBeInTheDocument();
  });

  it('draws turns without times for speakers alone', () => {
    draw(SPEAKERS_ONLY, { recording: withRecording });
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(text).toHaveAttribute('data-transcript-shape', 'turns');
    expect(within(text).queryAllByRole('button')).toHaveLength(0);
    expect(within(text).queryByText(/\d:\d\d/)).toBeNull();
  });

  it('offers no clickable line, no time and no subtitles when some segments are not timed', () => {
    draw(MIXED_TIMES, { recording: withRecording });
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(within(text).queryAllByRole('button')).toHaveLength(0);
    expect(within(text).queryByText(/\d:\d\d/)).toBeNull();
    expect(screen.queryByRole('button', { name: S.transcriptDownloadSubtitles('vtt') })).toBeNull();
  });

  it('draws the transcript view in studio too', () => {
    draw(SPEAKERS_AND_TIMES, { presentation: 'studio' });
    expect(screen.getByRole('group', { name: S.transcriptLabel })).toBeInTheDocument();
  });

  it('falls back to the record for a value that is not the model', () => {
    const { container } = draw({ text: 'Hello', segments: 'none' });
    expect(container.querySelector('[data-transcript]')).toBeNull();
  });
});

describe('the recording', () => {
  it('is asked of the host by the transcript’s place, and played beside the text', () => {
    const recording = vi.fn<TranscriptRecordingFor>(() => RECORDING);
    draw(SPEAKERS_AND_TIMES, { recording });
    expect(recording).toHaveBeenCalledWith([field.name]);
    expect(
      screen.getByRole('group', { name: S.playerFor('weekly-sales-meeting.m4a') }),
    ).toBeInTheDocument();
  });

  it('is left out when the host has none: no player, and no line to click', () => {
    draw(SPEAKERS_AND_TIMES);
    expect(screen.queryByRole('slider', { name: S.playerPosition })).toBeNull();
    const text = screen.getByRole('group', { name: S.transcriptLabel });
    expect(within(text).queryAllByRole('button')).toHaveLength(0);
    // Subtitles do not need the player.
    expect(
      screen.getByRole('button', { name: S.transcriptDownloadSubtitles('srt') }),
    ).toBeInTheDocument();
  });

  it('is left out when its address is not one the browser may play', () => {
    draw(SPEAKERS_AND_TIMES, { recording: () => ({ src: 'pipelex-storage://bucket/a.m4a' }) });
    expect(screen.queryByRole('slider', { name: S.playerPosition })).toBeNull();
  });
});

describe('seeking and highlighting', () => {
  it('plays a line’s moment when it is clicked, and highlights it', async () => {
    const user = userEvent.setup();
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    const line = screen.getByRole('button', { name: /^Three is fine with me/ });
    expect(line).toHaveAttribute('title', S.transcriptPlayFrom('0:37'));
    await user.click(line);
    expect(container.querySelector('audio')!.currentTime).toBe(37);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(line).toHaveAttribute('aria-current', 'true');
    expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(1);
  });

  it('highlights the line being spoken as the player moves, and none at rest', () => {
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    expect(container.querySelector('[aria-current="true"]')).toBeNull();
    const audio = container.querySelector('audio')!;
    act(() => {
      audio.currentTime = 55;
      fireEvent.timeUpdate(audio);
    });
    expect(container.querySelector('[aria-current="true"]')).toBe(segmentElement(container, 6));
    act(() => {
      audio.currentTime = 2;
      fireEvent.timeUpdate(audio);
    });
    expect(container.querySelector('[aria-current="true"]')).toBeNull();
  });

  it('keeps the player in view while the text scrolls, at the host’s offset', () => {
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    const player = container.querySelector('[data-audio-player]');
    expect(player).toHaveClass('sticky', 'top-[var(--mthds-audio-sticky-top,0px)]');
    // Its sheet reaches left past the text's column by the lines' own inset,
    // so a highlighted line passing under it shows no sliver beside it, and
    // not past its right edge, so the panel does not scroll sideways.
    // Its fill is the band's, a host's `--mthds-audio-band-bg` over the card's.
    expect(player).toHaveClass(
      '-ml-2.5',
      'pl-2.5',
      'bg-[var(--mthds-audio-band-bg,var(--card,hsl(0_0%_100%)))]',
    );
    expect(player).not.toHaveClass('-mx-2.5');
  });

  it('brings the line being spoken into view, below the player, as it changes', () => {
    const scrolled: { segment: string | undefined; options: unknown }[] = [];
    // jsdom lays nothing out and has no `scrollIntoView`: the test records the calls.
    const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value(this: HTMLElement, options?: boolean | ScrollIntoViewOptions) {
        scrolled.push({ segment: this.dataset.segment, options });
      },
    });
    onTestFinished(() => {
      if (own) Object.defineProperty(Element.prototype, 'scrollIntoView', own);
      else delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    });
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    // At rest nothing is spoken, and nothing is scrolled.
    expect(scrolled).toHaveLength(0);
    const audio = container.querySelector('audio')!;
    act(() => {
      audio.currentTime = 55;
      fireEvent.timeUpdate(audio);
    });
    expect(scrolled).toEqual([
      { segment: '6', options: expect.objectContaining({ block: 'nearest' }) },
    ]);
    // The same line, a moment later: no second scroll.
    act(() => {
      audio.currentTime = 55.5;
      fireEvent.timeUpdate(audio);
    });
    expect(scrolled).toHaveLength(1);
    // The line's scroll margin is where the player ends: its offset and its height.
    const line = segmentElement(container, 6)!;
    expect(line.className).toContain(
      'scroll-mt-[calc(var(--mthds-audio-sticky-top,0px)+var(--mthds-transcript-player-height,0px)+8px)]',
    );
    const root = container.querySelector<HTMLElement>('[data-transcript]')!;
    expect(root.style.getPropertyValue('--mthds-transcript-player-height')).toMatch(/px$/);
  });

  it('shows a tall line from its start, and stops following once the reader has scrolled past the text', () => {
    const scrolled: { segment: string | undefined; options: unknown }[] = [];
    const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value(this: HTMLElement, options?: boolean | ScrollIntoViewOptions) {
        scrolled.push({ segment: this.dataset.segment, options });
      },
    });
    onTestFinished(() => {
      if (own) Object.defineProperty(Element.prototype, 'scrollIntoView', own);
      else delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    });
    const { container } = draw(SPEAKERS_AND_TIMES, { recording: withRecording });
    const audio = container.querySelector('audio')!;
    const playAt = (seconds: number) =>
      act(() => {
        audio.currentTime = seconds;
        fireEvent.timeUpdate(audio);
      });
    // jsdom lays nothing out: the boxes are given. A line taller than the
    // window, its start above it and its end below: `nearest` would leave it
    // where it is, so it is aligned by its start, below the player.
    segmentElement(container, 6)!.getBoundingClientRect = () => new DOMRect(0, -40, 300, 2000);
    playAt(55);
    expect(scrolled).toEqual([
      { segment: '6', options: expect.objectContaining({ block: 'start' }) },
    ]);
    // The reader scrolls past the whole text to read on while it plays: a new
    // line does not pull them back.
    const lines = screen.getByRole('group', { name: S.transcriptLabel });
    lines.getBoundingClientRect = () => new DOMRect(0, -3000, 300, 1000);
    playAt(63);
    expect(container.querySelector('[aria-current="true"]')).not.toBe(segmentElement(container, 6));
    expect(scrolled).toHaveLength(1);
  });
});

describe('Copy and the downloads', () => {
  it('copies the whole text', async () => {
    const user = userEvent.setup();
    draw(SPEAKERS_AND_TIMES);
    await user.click(screen.getByRole('button', { name: S.transcriptCopyAria }));
    expect(await navigator.clipboard.readText()).toBe(SPEAKERS_AND_TIMES.text.trim());
    expect(await screen.findByText(S.transcriptCopied)).toBeInTheDocument();
  });

  it('saves the .txt and the subtitles, named after the recording, through the host', async () => {
    const user = userEvent.setup();
    const saved: SaveFile[] = [];
    const saveFiles: SaveFiles = async (files) => {
      saved.push(...files);
      return { failed: [] };
    };
    draw(SPEAKERS_AND_TIMES, { recording: withRecording, saveFiles });
    const transcript = readTranscriptContent(SPEAKERS_AND_TIMES)!;
    await user.click(screen.getByRole('button', { name: S.transcriptDownloadText }));
    await user.click(screen.getByRole('button', { name: S.transcriptDownloadSubtitles('srt') }));
    await user.click(screen.getByRole('button', { name: S.transcriptDownloadSubtitles('vtt') }));
    expect(saved).toEqual([
      {
        name: 'weekly-sales-meeting.txt',
        mimeType: 'text/plain',
        kind: 'transcript',
        path: field.name,
        text: transcriptPlainText(transcript),
      },
      {
        name: 'weekly-sales-meeting.srt',
        mimeType: 'application/x-subrip',
        kind: 'transcript',
        path: field.name,
        text: transcriptSubtitles(transcript, 'srt', { recordingSeconds: 120 }),
      },
      {
        name: 'weekly-sales-meeting.vtt',
        mimeType: 'text/vtt',
        kind: 'transcript',
        path: field.name,
        text: transcriptSubtitles(transcript, 'vtt', { recordingSeconds: 120 }),
      },
    ]);
  });

  it('names the downloads after the result without a recording, and says when one fails', async () => {
    const user = userEvent.setup();
    const saveFiles = vi.fn<SaveFiles>(async (files) => ({
      failed: files.map((file) => ({ file })),
    }));
    draw(TIMES_ONLY, { saveFiles });
    const button = screen.getByRole('button', { name: S.transcriptDownloadText });
    await user.click(button);
    expect(saveFiles.mock.calls[0]![0][0]!.name).toBe('minutes.txt');
    expect(button).toHaveAttribute('title', S.downloadFileFailed);
  });

  it('saves under a bare name when the recording’s name holds a path', async () => {
    const user = userEvent.setup();
    const saveFiles = vi.fn<SaveFiles>(async () => ({ failed: [] }));
    draw(SPEAKERS_AND_TIMES, {
      recording: () => ({ ...RECORDING, name: 'a/../../evil\u0007.m4a' }),
      saveFiles,
    });
    await user.click(screen.getByRole('button', { name: S.transcriptDownloadText }));
    expect(saveFiles.mock.calls[0]![0][0]!.name).toBe('evil.txt');
  });

  it('draws no download when the host turns the transcript’s off', () => {
    draw(SPEAKERS_AND_TIMES, { downloads: { files: ['image'] } });
    expect(screen.queryByRole('button', { name: S.transcriptDownloadText })).toBeNull();
    expect(screen.getByRole('button', { name: S.transcriptCopyAria })).toBeInTheDocument();
  });
});

describe('a recording with no speech', () => {
  it('says so, with no Copy and no download', () => {
    draw(NO_SPEECH, { recording: withRecording });
    expect(screen.getByText(S.transcriptNoSpeech)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: S.transcriptCopyAria })).toBeNull();
    expect(screen.queryByRole('button', { name: S.transcriptDownloadText })).toBeNull();
    expect(screen.getByRole('slider', { name: S.playerPosition })).toBeInTheDocument();
  });
});

describe('in French', () => {
  it('speaks French, the language named in French', () => {
    draw(SPEAKERS_AND_TIMES, { locale: 'fr' });
    expect(screen.getByText(`Anglais · ${FR.transcriptSpeakers(3)}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: FR.transcriptDownloadText })).toBeInTheDocument();
    expect(FR.transcriptSpeakers(1)).toBe('1 intervenant');
  });
});

describe('a long transcript', () => {
  /**
   * A stand-in observer the test drives: it reports what it is told is near,
   * on the elements it observes that are still on the page, as a browser does.
   */
  class FakeObserver {
    static last: FakeObserver | undefined;
    readonly observed: Element[] = [];
    constructor(
      readonly callback: IntersectionObserverCallback,
      readonly options: IntersectionObserverInit = {},
    ) {
      FakeObserver.last = this;
    }
    observe(element: Element) {
      this.observed.push(element);
    }
    unobserve() {}
    disconnect() {}
    report(near: (index: number) => boolean) {
      this.callback(
        this.observed
          .filter((target) => target.isConnected)
          .map((target) => {
            const index = Number((target as HTMLElement).dataset.transcriptBlock);
            return {
              target,
              isIntersecting: near(index),
              boundingClientRect: { height: 640 } as DOMRectReadOnly,
            } as IntersectionObserverEntry;
          }),
        this as unknown as IntersectionObserver,
      );
    }
  }

  it('draws only the blocks near the view, and the rest as they come near', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = draw(LONG, { recording: () => ({ src: RECORDING.src }) });
    const drawn = () => container.querySelectorAll('[data-segment]').length;
    // The first two blocks at once, a fraction of the whole.
    expect(drawn()).toBeGreaterThan(0);
    expect(drawn()).toBeLessThan(200);
    expect(segmentElement(container, 2000)).toBeNull();
    const blocks = container.querySelectorAll('[data-transcript-block]');
    expect(blocks.length).toBeGreaterThan(50);
    // Scrolled far down: the block holding line 2000 is near, the first ones are not.
    const holding = [...blocks].findIndex((_, index) => index === 50);
    act(() => FakeObserver.last!.report((index) => index === holding));
    expect(segmentElement(container, 0)).toBeNull();
    expect(drawn()).toBeGreaterThan(0);
    // The block that left keeps the height it had.
    expect(container.querySelector<HTMLElement>('[data-transcript-block="0"]')!.style.height).toBe(
      '640px',
    );
  });

  it('draws a block again when the reader scrolls back to it', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = draw(LONG, { recording: () => ({ src: RECORDING.src }) });
    act(() => FakeObserver.last!.report((index) => index === 50));
    expect(segmentElement(container, 2000)).not.toBeNull();
    expect(segmentElement(container, 0)).toBeNull();
    act(() => FakeObserver.last!.report((index) => index === 0));
    expect(segmentElement(container, 0)).not.toBeNull();
    expect(segmentElement(container, 2000)).toBeNull();
    act(() => FakeObserver.last!.report((index) => index === 50));
    expect(segmentElement(container, 2000)).not.toBeNull();
  });

  it('never pulls the reader back to the line being spoken when its block is let go', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const scrolled: string[] = [];
    const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value(this: HTMLElement) {
        scrolled.push(this.dataset.segment ?? `block ${this.dataset.transcriptBlock}`);
      },
    });
    onTestFinished(() => {
      if (own) Object.defineProperty(Element.prototype, 'scrollIntoView', own);
      else delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    });
    const { container } = draw(LONG, { recording: () => ({ src: RECORDING.src }) });
    const audio = container.querySelector('audio')!;
    const playAt = (seconds: number) =>
      act(() => {
        audio.currentTime = seconds;
        fireEvent.timeUpdate(audio);
      });
    // The first line is spoken, in a block that is drawn: it is brought into view.
    playAt(0.1);
    expect(scrolled).toEqual(['0']);
    // The reader scrolls far away, paused: the block holding it is let go, and
    // nothing pulls the reader back to it.
    act(() => FakeObserver.last!.report((index) => index === 50));
    expect(segmentElement(container, 0)).toBeNull();
    expect(scrolled).toEqual(['0']);
    // A line in a block let go is spoken: its block is brought near first,
    // then the line itself once the block is drawn.
    playAt(0.5);
    expect(scrolled).toEqual(['0', 'block 0']);
    act(() => FakeObserver.last!.report((index) => index === 0));
    expect(scrolled).toEqual(['0', 'block 0', '1']);
    // Let go again: still no pull back.
    act(() => FakeObserver.last!.report((index) => index === 50));
    expect(scrolled).toEqual(['0', 'block 0', '1']);
  });

  it('keeps what is drawn when the result re-renders with the same value', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container, rerender } = draw(LONG);
    act(() => FakeObserver.last!.report((index) => index === 50));
    expect(segmentElement(container, 2000)).not.toBeNull();
    // The tree `draw` renders, rendered again: every node above the view
    // re-renders, and nothing remounts.
    rerender(
      <FieldPresentationProvider presentation="app">
        <ResultEnvProvider>
          <ResultRoot baseName="minutes" path={[field.name]}>
            <ResultField field={field} value={LONG} />
          </ResultRoot>
        </ResultEnvProvider>
      </FieldPresentationProvider>,
    );
    expect(segmentElement(container, 2000)).not.toBeNull();
  });

  it('draws one speaker talking for a long time by blocks too', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const monologue = {
      ...LONG,
      segments: LONG.segments.map((segment) => ({ ...segment, speaker: 'Speaker 1' })),
    };
    const { container } = draw(monologue);
    expect(container.querySelectorAll('[data-segment]').length).toBeLessThan(200);
    expect(container.querySelectorAll('[data-transcript-turn]').length).toBeGreaterThan(1);
    expect(screen.getAllByText('Speaker 1')).toHaveLength(1);
  });

  it('copies and downloads the whole text, whatever is drawn', async () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const user = userEvent.setup();
    const saved: SaveFile[] = [];
    draw(LONG, {
      saveFiles: async (files) => {
        saved.push(...files);
        return { failed: [] };
      },
    });
    await user.click(screen.getByRole('button', { name: S.transcriptCopyAria }));
    expect(await navigator.clipboard.readText()).toBe(LONG.text.trim());
    await user.click(screen.getByRole('button', { name: S.transcriptDownloadSubtitles('srt') }));
    expect(saved[0]!.text).toContain('\n3000\n');
  });

  /** A box of the page, holding the element the transcript is drawn into. */
  function boxAround(
    style: Partial<CSSStyleDeclaration>,
    size?: { scroll: number; client: number },
  ) {
    const box = document.createElement('div');
    Object.assign(box.style, style);
    if (size) {
      Object.defineProperty(box, 'scrollHeight', { configurable: true, value: size.scroll });
      Object.defineProperty(box, 'clientHeight', { configurable: true, value: size.client });
    }
    const into = box.appendChild(document.createElement('div'));
    document.body.appendChild(box);
    return { box, into };
  }

  it('watches the page, not the body or a box that only grows with its content', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    document.body.style.overflowY = 'scroll';
    // A record table's sideways scroller computes overflow-y: auto, and grows to fit.
    const { box, into } = boxAround({ overflowY: 'auto' }, { scroll: 4000, client: 4000 });
    try {
      draw(LONG, { recording: () => ({ src: RECORDING.src }), into });
      expect(FakeObserver.last!.options.root).toBeNull();
    } finally {
      document.body.style.overflowY = '';
      box.remove();
    }
  });

  it('watches the box that scrolls the transcript', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { box, into } = boxAround({ overflowY: 'auto' }, { scroll: 4000, client: 400 });
    try {
      draw(LONG, { recording: () => ({ src: RECORDING.src }), into });
      expect(FakeObserver.last!.options.root).toBe(box);
    } finally {
      box.remove();
    }
  });

  it('watches the box that scrolls once a panel hidden at mount is shown', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    // Every observer's callback: the view measures its player with one too.
    const resized: (() => void)[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    // Hidden: nothing is laid out, so nothing overflows yet.
    const { box, into } = boxAround({ overflowY: 'auto' }, { scroll: 0, client: 0 });
    try {
      draw(LONG, { recording: () => ({ src: RECORDING.src }), into });
      expect(FakeObserver.last!.options.root).toBeNull();
      Object.defineProperty(box, 'scrollHeight', { configurable: true, value: 4000 });
      Object.defineProperty(box, 'clientHeight', { configurable: true, value: 400 });
      act(() => resized.forEach((callback) => callback()));
      expect(FakeObserver.last!.options.root).toBe(box);
      expect(FakeObserver.last!.observed.length).toBeGreaterThan(0);
    } finally {
      box.remove();
    }
  });

  it('draws every line where the browser has no IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = draw(LONG);
    expect(container.querySelectorAll('[data-segment]')).toHaveLength(LONG.segments.length);
  });
});
