'use client';

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Check, Copy, Download, Loader2, TriangleAlert } from 'lucide-react';
// Value imports come from the specific module, never the `../core` barrel.
import type { RunField } from '../core/descriptor';
import { isNativeTranscriptNode, viewableUrl } from '../core/native-content';
import { safeName, splitFileName } from '../core/save-plan';
import {
  TRANSCRIPT_MEDIA_TYPES,
  transcriptClock,
  transcriptCopyText,
  transcriptIsEmpty,
  readTranscriptContent,
  transcriptLineAt,
  transcriptPlainText,
  transcriptShape,
  transcriptSpeakerCount,
  transcriptSubtitles,
  transcriptTurns,
  type SubtitleFormat,
  type TranscriptContentView,
  type TranscriptShape,
  type TranscriptTurn,
} from '../core/transcript';
import { AudioPlayer, BAND_BG_CLASS, type AudioPlayerHandle } from './audio-player';
import { useFieldStrings } from './field-strings';
import { useFileNamePrompt } from './file-name-dialog';
import {
  useFileDownloadShown,
  useResolveAudioCopy,
  useResolveUrl,
  useSaveFiles,
  useTranscriptRecordingFor,
  type AudioCopyAnswer,
  type TranscriptRecording,
} from './result-env';
import { useResultLocation } from './result-location';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

/**
 * Past this many segments the lines are drawn by blocks, only those in view
 * and a margin around them; under it every line is drawn, which a browser
 * lays out at once.
 */
const WINDOWED_FROM_SEGMENTS = 200;
/** The fewest lines in one block of a windowed transcript. */
const BLOCK_LINES = 40;
/** How far past the visible part a block is drawn before it scrolls in, in pixels. */
const BLOCK_MARGIN = '900px 0px';
/**
 * The player's height, set on the transcript's root as the player is measured:
 * with `--mthds-audio-sticky-top`, where the player sticks, it is the line's
 * scroll margin, so a line brought into view lands below the player.
 */
const PLAYER_HEIGHT_VAR = '--mthds-transcript-player-height';
/**
 * Where a line stops when it is brought into view, by `bringIntoView` or by the
 * browser as it takes focus: below the sticky player, with a little air, and
 * clear of the bottom edge.
 */
// Written out whole, with the variable's name, because Tailwind reads the
// class from the source's text.
const LINE_SCROLL_MARGIN =
  'scroll-mt-[calc(var(--mthds-audio-sticky-top,0px)+var(--mthds-transcript-player-height,0px)+8px)] scroll-mb-4';
/** A block's height before it has been drawn once: a line and a turn's padding, guessed. */
const LINE_HEIGHT_GUESS = 32;
const TURN_HEIGHT_GUESS = 20;

/**
 * What the browser offers never changes while a page is open, so nothing is
 * subscribed to. Each is read through `useSyncExternalStore` with `false` for
 * the server and the hydrating pass: read while rendering, the Copy button and
 * the long transcript's placeholders were drawn on the client alone, a
 * hydration mismatch in a host that renders on its server.
 */
const noSubscription = () => () => {};
const hasClipboard = () => typeof navigator !== 'undefined' && Boolean(navigator.clipboard);
const hasIntersectionObserver = () => typeof IntersectionObserver === 'function';
const onServer = () => false;

export interface TranscriptViewProps {
  /** The transcript, read with `readTranscriptContent`. */
  transcript: TranscriptContentView;
  /**
   * The recording the transcript was made from, which the view plays beside
   * the text. Without it, or when the browser cannot play it, the transcript
   * is drawn with no player, and its lines cannot be clicked. When the host
   * answers another source of it (`ResolveAudioCopy`), the player stays,
   * saying where the copy stands, and the lines are clicked again once it plays.
   */
  recording?: TranscriptRecording;
  /**
   * The downloads' name, without an extension: the recording's name without
   * its extension when unset, else `transcript`.
   */
  fileName?: string;
  /** Where the transcript sits in the result, for the save plan's `path`. */
  path?: string;
  className?: string;
}

/**
 * A transcript beside the player of its recording, as the canvas draws it.
 *
 * It opens on a line naming the recording, the language and the number of
 * speakers, each when known, with Copy and the downloads beside it; then the
 * player, which stays in view while the text scrolls; then the text. The
 * layout follows the segments and invents nothing: turns, each with its
 * speaker, when a segment names one; a time beside each turn or paragraph
 * when every segment holding words has one; plain paragraphs otherwise. Only with times and
 * a player can a line be clicked, which plays its moment, and the line being
 * spoken is highlighted and, when it is out of view or under the player,
 * scrolled into view below the player. The player sticks
 * `--mthds-audio-sticky-top` below the top of its scroll container, for a
 * host whose page has a sticky header of its own. A recording with no speech says so, with no Copy and
 * no download.
 *
 * A long transcript draws only the blocks of lines in view and a margin
 * around them, and the rest as the person scrolls; Copy, the downloads, the
 * clicks and the highlighting all read the whole transcript, never the DOM.
 * See docs/result-view.md, "A transcript".
 */
export function TranscriptView({
  transcript,
  recording,
  fileName,
  path = 'transcript',
  className,
}: TranscriptViewProps) {
  const s = useFieldStrings();
  const resolve = useResolveUrl();
  const resolveAudioCopy = useResolveAudioCopy();
  const player = useRef<AudioPlayerHandle>(null);
  const shape = useMemo(() => transcriptShape(transcript), [transcript]);
  const turns = useMemo(() => transcriptTurns(transcript, shape), [transcript, shape]);
  const empty = useMemo(() => transcriptIsEmpty(transcript), [transcript]);

  // The address the player plays: the host's resolver's answer, when it gives
  // one the gate admits, else the address as given, which the player judges.
  const src = recording ? (viewableUrl(resolve?.(recording.src)) ?? recording.src) : undefined;
  const askCopy = recording
    ? resolveAudioCopy?.(recording.src, recording.name ? { filename: recording.name } : {})
    : undefined;
  const [unplayable, setUnplayable] = useState<string | undefined>(undefined);
  // Whether the player has a source, when a host is asked for another one.
  const [source, setSource] = useState<
    { src: string; state: AudioCopyAnswer['state'] } | undefined
  >(undefined);
  const [readLength, setReadLength] = useState<number | undefined>(undefined);
  // Where the player is, `undefined` until it has moved: at rest, no line is
  // being spoken.
  const [at, setAt] = useState<number | undefined>(undefined);
  const [shownSrc, setShownSrc] = useState(src);
  if (shownSrc !== src) {
    setShownSrc(src);
    setAt(undefined);
    setReadLength(undefined);
  }
  const hasPlayer =
    src !== undefined &&
    (askCopy !== undefined || unplayable !== src) &&
    viewableUrl(src) !== undefined;
  const playable =
    hasPlayer && (askCopy === undefined || source?.src !== src || source.state === 'ready');
  const seekable = shape.times && playable;
  const current = seekable && at !== undefined ? transcriptLineAt(transcript, at) : -1;

  const seek = useCallback((seconds: number) => {
    setAt(seconds);
    player.current?.seek(seconds, { play: true });
  }, []);

  const root = useRef<HTMLDivElement>(null);
  const takeSourceState = (state: AudioCopyAnswer['state']) => {
    // With no source the lines are text, not buttons, so focus on one goes to
    // the player, which says why, rather than to the page's body.
    const focused = document.activeElement;
    if (
      state !== 'ready' &&
      focused?.matches('button[data-segment]') &&
      root.current?.contains(focused)
    ) {
      root.current
        .querySelector<HTMLElement>('[data-audio-player]')
        ?.focus({ preventScroll: true });
    }
    setSource(src === undefined ? undefined : { src, state });
  };

  // The player's height, kept on the root for the lines' scroll margin.
  useEffect(() => {
    const element = root.current;
    const bar = hasPlayer ? element?.querySelector<HTMLElement>('[data-audio-player]') : null;
    if (!element || !bar) return;
    const measure = () =>
      element.style.setProperty(PLAYER_HEIGHT_VAR, `${bar.getBoundingClientRect().height}px`);
    measure();
    const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    sizes?.observe(bar);
    return () => {
      sizes?.disconnect();
      element.style.removeProperty(PLAYER_HEIGHT_VAR);
    };
  }, [hasPlayer]);

  const speakers = transcriptSpeakerCount(transcript);
  const meta = [
    recording?.name,
    transcript.language ? s.transcriptLanguage(transcript.language) : undefined,
    speakers > 0 ? s.transcriptSpeakers(speakers) : undefined,
  ].filter((part): part is string => Boolean(part));

  // A bare name, whoever gave it: the host's save bridge may write it to disk
  // as given, and a recording's name is the payload's say (`safeName`).
  const stem =
    safeName(fileName ?? (recording?.name ? splitFileName(recording.name).stem : '')) ||
    'transcript';
  const recordingSeconds = recording?.durationSeconds ?? readLength;

  return (
    <div
      ref={root}
      data-transcript=""
      className={cn('@container/transcript text-foreground', className)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3">
        <span className="min-w-[220px] flex-[1_1_220px] text-[13px] leading-[18px] text-muted-foreground">
          {meta.join(' · ')}
        </span>
        {!empty && (
          <div className="flex flex-wrap gap-1.5">
            <CopyAction text={transcriptCopyText(transcript)} />
            <DownloadAction
              label={s.transcriptText}
              title={s.transcriptDownloadText}
              name={`${stem}.txt`}
              mimeType={TRANSCRIPT_MEDIA_TYPES.txt}
              path={path}
              write={() => transcriptPlainText(transcript)}
            />
            {shape.times &&
              (['srt', 'vtt'] as const satisfies readonly SubtitleFormat[]).map((format) => (
                <DownloadAction
                  key={format}
                  label={s.transcriptSubtitles(format)}
                  title={s.transcriptDownloadSubtitles(format)}
                  name={`${stem}.${format}`}
                  mimeType={TRANSCRIPT_MEDIA_TYPES[format]}
                  path={path}
                  write={() =>
                    transcriptSubtitles(transcript, format, {
                      ...(recordingSeconds === undefined ? {} : { recordingSeconds }),
                    }) ?? ''
                  }
                />
              ))}
          </div>
        )}
      </div>
      {hasPlayer && (
        <AudioPlayer
          ref={player}
          src={src}
          {...(recording?.name ? { name: recording.name } : {})}
          {...(recording?.durationSeconds === undefined
            ? {}
            : { durationSeconds: recording.durationSeconds })}
          sticky
          onTimeUpdate={setAt}
          onReady={setReadLength}
          {...(askCopy
            ? { askCopy, onSourceState: takeSourceState }
            : { onUnplayable: () => setUnplayable(src) })}
          // The sheet behind it, so the lines scrolling under it do not show
          // through, and a rule under it where the text starts. It reaches
          // left past the text's column by the lines' own inset, the one side
          // a line sticks out (`-ml-2.5`, at most the column wide), so a
          // highlighted line passing under it is covered whole, never left as
          // a sliver beside it, and nothing passes the column's right edge to
          // scroll a host's panel sideways. Its fill is the band's: the card's,
          // or the host's `--mthds-audio-band-bg` on a tinted pane.
          className={cn('-ml-2.5 w-auto border-b border-border py-3 pl-2.5', BAND_BG_CLASS)}
        />
      )}
      {empty ? (
        <p className="pt-7 pb-2 text-[15px] leading-[22px] text-muted-foreground">
          {s.transcriptNoSpeech}
        </p>
      ) : (
        <TranscriptLines
          turns={turns}
          shape={shape}
          segments={transcript.segments.length}
          current={current}
          seek={seekable ? seek : undefined}
        />
      )}
    </div>
  );
}

/** Each value read once, so a re-render hands the view the same transcript. */
const readTranscripts = new WeakMap<object, TranscriptContentView | undefined>();

/**
 * The transcript a result node holds, when its concept is `native.Transcript`
 * (or refines it) and its value is the model; `undefined` otherwise, so the
 * result view falls through to its structural arms. Keyed by the concept the
 * descriptor states, never by the keys the value holds.
 *
 * The same value reads as the same object every time: the result view calls
 * this on every render, and a new object each time reset a long transcript's
 * drawn blocks and measured heights whenever anything above it re-rendered.
 */
export function transcriptOf(field: RunField, value: unknown): TranscriptContentView | undefined {
  if (!isNativeTranscriptNode(field)) return undefined;
  if (typeof value !== 'object' || value === null) return readTranscriptContent(value);
  if (!readTranscripts.has(value)) readTranscripts.set(value, readTranscriptContent(value));
  return readTranscripts.get(value);
}

/**
 * The transcript arm of the result view: the view, with the recording the
 * host answers for this transcript's place, and its downloads named after the
 * recording or the result's base name. Internal to the result view.
 */
export function TranscriptResult({
  transcript,
  header,
}: {
  transcript: TranscriptContentView;
  header: ReactNode;
}) {
  const location = useResultLocation();
  const recordingFor = useTranscriptRecordingFor();
  const recording = location && recordingFor ? recordingFor(location.path) : undefined;
  // Named as a file the result holds is when it has no name of its own: the
  // base name, then the transcript's place below the root.
  const place = location ? location.path.slice(1) : [];
  const fileName = recording?.name
    ? undefined
    : location
      ? [location.baseName, ...place].join('-')
      : undefined;
  return (
    <div className="space-y-2">
      {header}
      <TranscriptView
        transcript={transcript}
        {...(recording ? { recording } : {})}
        {...(fileName ? { fileName } : {})}
        {...(location ? { path: location.path.join('.') } : {})}
      />
    </div>
  );
}

/** A button of the transcript's head: its icon and its word, 44 pixels tall on a phone. */
const ACTION =
  'inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[12.5px] leading-4 font-medium whitespace-nowrap text-foreground hover:bg-muted disabled:opacity-60 max-md:h-11';

/** Copy: the whole text, then "Copied" for a moment. */
function CopyAction({ text }: { text: string }) {
  const s = useFieldStrings();
  const [copied, setCopied] = useState(false);
  const canCopy = useSyncExternalStore(noSubscription, hasClipboard, onServer);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  if (!canCopy) return null;
  return (
    <button
      type="button"
      aria-label={s.transcriptCopyAria}
      // A refused write (no permission, the page not focused) leaves the button
      // as it was rather than an unhandled rejection.
      onClick={() =>
        void navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => undefined,
        )
      }
      className={cn(ACTION, focusOutlineClass)}
    >
      {copied ? (
        <Check aria-hidden className="size-3.5" />
      ) : (
        <Copy aria-hidden className="size-3.5" />
      )}
      {copied ? s.transcriptCopied : s.transcriptCopy}
    </button>
  );
}

/**
 * One download of the transcript: written from its segments at the click,
 * then handed to the host's save function, or the browser tab's, as every
 * download of the result view is, under the name the reader chose when the
 * host asks for one. A file that did not arrive turns the button into a
 * warning, described to assistive technology, until the reader tries again.
 */
function DownloadAction({
  label,
  title,
  name,
  mimeType,
  path,
  write,
}: {
  label: string;
  title: string;
  name: string;
  mimeType: string;
  path: string;
  write: () => string;
}) {
  const s = useFieldStrings();
  const shown = useFileDownloadShown('transcript');
  const save = useSaveFiles();
  const { ask, dialog } = useFileNamePrompt();
  const statusId = useId();
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  useEffect(() => {
    if (state !== 'saved') return;
    const timer = window.setTimeout(() => setState('idle'), 1500);
    return () => window.clearTimeout(timer);
  }, [state]);
  if (!shown) return null;
  const failed = state === 'failed';
  return (
    <>
      <button
        type="button"
        aria-label={title}
        title={failed ? s.downloadFileFailed : title}
        {...(failed ? { 'aria-describedby': statusId } : {})}
        disabled={state === 'saving'}
        onClick={async () => {
          const { stem, extension } = splitFileName(name);
          const chosen = await ask(stem, extension);
          if (chosen === null) return;
          setState('saving');
          try {
            // The reader's name is made bare too, and an empty one keeps the planned name.
            const result = await save([
              { name: safeName(chosen) || name, mimeType, kind: 'transcript', path, text: write() },
            ]);
            setState(result.failed.length > 0 ? 'failed' : 'saved');
          } catch {
            // Writing the file threw, or the host's save did: the reader can try again.
            setState('failed');
          }
        }}
        className={cn(ACTION, focusOutlineClass, failed && 'text-destructive')}
      >
        {state === 'saving' ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
        ) : state === 'saved' ? (
          <Check aria-hidden className="size-3.5" />
        ) : failed ? (
          <TriangleAlert aria-hidden className="size-3.5" />
        ) : (
          <Download aria-hidden className="size-3.5" />
        )}
        {label}
      </button>
      <span id={statusId} role="status" className="sr-only">
        {failed ? s.downloadFileFailed : ''}
      </span>
      {dialog}
    </>
  );
}

/**
 * A turn, or a piece of one: a turn longer than `BLOCK_LINES` is cut into
 * pieces of at most that many lines, the first keeping the speaker and the
 * time, so one speaker talking for an hour is still drawn by blocks.
 */
interface TurnPiece extends TranscriptTurn {
  /** It continues the turn of the piece before it. */
  continued?: boolean;
  /** The piece after it continues its turn. */
  continues?: boolean;
}

/** A run of turns drawn or held together: at least `BLOCK_LINES` lines, a turn split only past that. */
interface TurnBlock {
  turns: TurnPiece[];
  /** The first and last segment index the block holds. */
  first: number;
  last: number;
  /** What the block is guessed to measure before it has been drawn. */
  guess: number;
}

function blocksOf(turns: readonly TranscriptTurn[]): TurnBlock[] {
  const blocks: TurnBlock[] = [];
  let open: TurnPiece[] = [];
  let lines = 0;
  const close = () => {
    if (open.length === 0) return;
    const first = open[0]!.lines[0]!.index;
    const lastTurn = open[open.length - 1]!;
    const last = lastTurn.lines[lastTurn.lines.length - 1]!.index;
    blocks.push({
      turns: open,
      first,
      last,
      guess: lines * LINE_HEIGHT_GUESS + open.length * TURN_HEIGHT_GUESS,
    });
    open = [];
    lines = 0;
  };
  for (const turn of turns) {
    for (let from = 0; from < turn.lines.length; from += BLOCK_LINES) {
      const taken = turn.lines.slice(from, from + BLOCK_LINES);
      const piece: TurnPiece =
        from === 0 ? { ...turn, lines: taken } : { lines: taken, continued: true };
      if (from + BLOCK_LINES < turn.lines.length) piece.continues = true;
      open.push(piece);
      lines += taken.length;
      if (lines >= BLOCK_LINES) close();
    }
  }
  close();
  return blocks;
}

/**
 * The element whose content scrolls the transcript, or `null` for the page
 * itself. An overflow style alone does not make a scroller: the body's and
 * the root's overflow belongs to the viewport, and a box that only scrolls
 * sideways, such as a record table's, computes `overflow-y: auto` while
 * growing to fit its content. Taking either as the observer's root would
 * report every block as near and draw the whole transcript, so the walk
 * stops at the body and passes over a box whose content does not overflow
 * it vertically. A page laid out with none, such as a panel hidden when the
 * view mounts, has nothing overflowing yet, which is why the answer is asked
 * again as the transcript's size changes.
 */
function scrollParent(element: HTMLElement): HTMLElement | null {
  const page = element.ownerDocument;
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node === page.body || node === page.documentElement) return null;
    const { overflowY } = getComputedStyle(node);
    const scrolls = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
    if (scrolls && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/** The top and bottom of the box the transcript scrolls in: its scroll container's, or the window's. */
function scrollport(element: HTMLElement): { top: number; bottom: number } {
  const panel = scrollParent(element);
  if (panel) {
    const { top, bottom } = panel.getBoundingClientRect();
    return { top, bottom };
  }
  return { top: 0, bottom: window.innerHeight };
}

/**
 * Whether any of the transcript's text is in its scrollport: a reader who
 * scrolled past it, to read another part of the result while the recording
 * plays on, is not pulled back to it at every line.
 */
function inView(element: HTMLElement): boolean {
  const view = scrollport(element);
  const box = element.getBoundingClientRect();
  return box.bottom >= view.top && box.top <= view.bottom;
}

/**
 * Scrolls the line being spoken into view when it is out of it, or under the
 * sticky player: `block: 'nearest'` leaves a line already in view where it is,
 * moves one below the scrollport only enough to show it, and, through the
 * line's scroll margin (`LINE_SCROLL_MARGIN`), never leaves one under the
 * player: a line taller than the room under the player is, with its margin,
 * taller than the scrollport, which `nearest` aligns by its start. A line
 * whose start is hidden, under the player or above
 * the scrollport, is aligned by its start (`block: 'start'`), so a line too
 * tall to fit, which `nearest` would leave where it is or align by its end,
 * still shows its first words below the player. Smooth, unless the reader asks
 * for less motion, which `instant` honours even where the host's own
 * `scroll-behavior` is smooth. A browser without `scrollIntoView` (jsdom) is
 * left as it is.
 */
function bringIntoView(target: HTMLElement) {
  if (typeof target.scrollIntoView !== 'function') return;
  const still =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const below =
    scrollport(target).top + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  target.scrollIntoView({
    block: target.getBoundingClientRect().top < below ? 'start' : 'nearest',
    inline: 'nearest',
    behavior: still ? 'instant' : 'smooth',
  });
}

/**
 * The text, by blocks of turns. A short transcript draws every block. A long
 * one draws the first two at once, then only the blocks within
 * `BLOCK_MARGIN` of the visible part of its scroll container, as an
 * `IntersectionObserver` reports them; a block out of range is a placeholder
 * of the height it had when it was last drawn, or of its guess before then,
 * so the scroll bar stays the transcript's. Where the browser has no
 * `IntersectionObserver`, every block is drawn.
 */
function TranscriptLines({
  turns,
  shape,
  segments,
  current,
  seek,
}: {
  turns: readonly TranscriptTurn[];
  shape: TranscriptShape;
  segments: number;
  current: number;
  seek: ((seconds: number) => void) | undefined;
}) {
  const s = useFieldStrings();
  const blocks = useMemo(() => blocksOf(turns), [turns]);
  const canWindow = useSyncExternalStore(noSubscription, hasIntersectionObserver, onServer);
  const windowed = segments > WINDOWED_FROM_SEGMENTS && canWindow;
  const container = useRef<HTMLDivElement>(null);
  const heights = useRef(new Map<number, number>());
  const [near, setNear] = useState<ReadonlySet<number>>(() => new Set([0, 1]));

  useEffect(() => {
    heights.current = new Map();
    setNear(new Set([0, 1]));
  }, [blocks]);

  useEffect(() => {
    const element = container.current;
    if (!windowed || !element) return;
    const onEntries: IntersectionObserverCallback = (entries) => {
      setNear((before) => {
        const next = new Set(before);
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.transcriptBlock);
          if (entry.isIntersecting) {
            next.add(index);
          } else if (next.delete(index)) {
            heights.current.set(index, entry.boundingClientRect.height);
          }
        }
        return next.size === before.size && [...next].every((index) => before.has(index))
          ? before
          : next;
      });
    };
    // The scroll container is read once laid out, and again whenever the
    // transcript's size changes: a view mounted in a hidden panel has no
    // overflowing box yet, and would otherwise watch the page for good,
    // losing the margin inside the panel that really scrolls.
    let observer: IntersectionObserver | undefined;
    let watched: HTMLElement | null = null;
    const watch = () => {
      const root = scrollParent(element);
      if (observer && root === watched) return;
      observer?.disconnect();
      watched = root;
      observer = new IntersectionObserver(onEntries, { root, rootMargin: BLOCK_MARGIN });
      for (const block of element.querySelectorAll('[data-transcript-block]')) {
        observer.observe(block);
      }
    };
    watch();
    const resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(watch);
    resizes?.observe(element);
    return () => {
      resizes?.disconnect();
      observer?.disconnect();
    };
  }, [windowed, blocks]);

  // The block holding the line being spoken, and whether it is drawn: a line
  // in a block held as a placeholder is brought near by its block first, then
  // into view once the block is drawn. Only a change of line scrolls: a block
  // let go because the reader scrolled away from it (`activeDrawn` turning
  // false) never pulls the reader back, paused or playing, and nor does a new
  // line while none of the text is in view (`inView`).
  const activeBlock =
    current < 0 ? -1 : blocks.findIndex((block) => current >= block.first && current <= block.last);
  const activeDrawn = activeBlock >= 0 && (!windowed || near.has(activeBlock));
  // The line brought near by its placeholder, still to be brought into view
  // once its block is drawn.
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => {
    pending.current = undefined;
    const element = container.current;
    if (!element || activeBlock < 0 || !inView(element)) return;
    const line = element.querySelector<HTMLElement>(`[data-segment="${current}"]`);
    if (line) {
      bringIntoView(line);
      return;
    }
    const placeholder = element.querySelector<HTMLElement>(
      `[data-transcript-block="${activeBlock}"]`,
    );
    if (!placeholder) return;
    pending.current = current;
    bringIntoView(placeholder);
  }, [current, activeBlock]);
  useEffect(() => {
    if (!activeDrawn || pending.current !== current) return;
    pending.current = undefined;
    const line = container.current?.querySelector<HTMLElement>(`[data-segment="${current}"]`);
    if (line) bringIntoView(line);
  }, [activeDrawn, current]);

  return (
    <div
      ref={container}
      role="group"
      aria-label={s.transcriptLabel}
      data-transcript-shape={shape.speakers ? 'turns' : shape.times ? 'times' : 'plain'}
      className="max-w-[860px] pt-3"
    >
      {blocks.map((block, index) => {
        // One element per block, drawn or held, so the node the observer
        // watches is the one on the page: swapping a placeholder for the
        // block's own element left the new one unwatched and the old one,
        // detached, reporting the block out of view.
        const drawn = !windowed || near.has(index);
        return (
          <div
            key={index}
            data-transcript-block={index}
            className={LINE_SCROLL_MARGIN}
            {...(drawn
              ? {}
              : {
                  'aria-hidden': 'true' as const,
                  style: { height: heights.current.get(index) ?? block.guess },
                })}
          >
            {drawn && (
              <Block
                block={block}
                shape={shape}
                active={current >= block.first && current <= block.last ? current : -1}
                seek={seek}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * One block of turns. Memoized, so the player's position, which moves a few
 * times a second, redraws only the block holding the line being spoken.
 */
const Block = memo(function Block({
  block,
  shape,
  active,
  seek,
}: {
  block: TurnBlock;
  shape: TranscriptShape;
  active: number;
  seek: ((seconds: number) => void) | undefined;
}) {
  const s = useFieldStrings();
  return (
    <>
      {block.turns.map((turn) => {
        const side = turn.speaker !== undefined || turn.startSeconds !== undefined;
        return (
          <div
            key={turn.lines[0]!.index}
            data-transcript-turn=""
            className={cn(
              'grid gap-x-5',
              turn.continued ? 'pt-0' : 'pt-2.5',
              turn.continues ? 'pb-0' : 'pb-2.5',
              shape.speakers
                ? 'grid-cols-[132px_minmax(0,1fr)] @max-[560px]/transcript:grid-cols-[minmax(0,1fr)]'
                : shape.times
                  ? 'grid-cols-[56px_minmax(0,1fr)] @max-[560px]/transcript:grid-cols-[48px_minmax(0,1fr)] @max-[560px]/transcript:gap-x-3.5'
                  : 'grid-cols-[minmax(0,1fr)]',
            )}
          >
            {side ? (
              <div
                className={cn(
                  'flex flex-col gap-px pt-1',
                  shape.speakers &&
                    '@max-[560px]/transcript:flex-row @max-[560px]/transcript:items-baseline @max-[560px]/transcript:gap-2',
                )}
              >
                {turn.speaker !== undefined && (
                  <b className="text-[13.5px] leading-5 font-semibold">{turn.speaker}</b>
                )}
                {turn.startSeconds !== undefined && (
                  <span
                    className={cn(
                      'font-mono text-[12px] font-medium text-muted-foreground tabular-nums',
                      shape.speakers ? 'leading-[18px]' : 'leading-5',
                    )}
                  >
                    {transcriptClock(turn.startSeconds)}
                  </span>
                )}
              </div>
            ) : shape.speakers ? (
              // A turn with no speaker among turns that have one keeps its column.
              <div aria-hidden="true" className="@max-[560px]/transcript:hidden" />
            ) : null}
            <div className="flex min-w-0 flex-col items-start gap-0.5">
              {turn.lines.map((line) => {
                const lineClass =
                  // `whitespace-pre-line`: a segment's own line breaks are kept,
                  // as the copied and downloaded text keeps them.
                  cn(
                    '-ml-2.5 block max-w-full rounded-[7px] px-2.5 py-1 text-left text-[15px] leading-6 text-pretty whitespace-pre-line text-foreground',
                    LINE_SCROLL_MARGIN,
                  );
                return seek && line.startSeconds !== undefined ? (
                  <button
                    key={line.index}
                    type="button"
                    data-segment={line.index}
                    aria-current={line.index === active ? 'true' : undefined}
                    title={s.transcriptPlayFrom(transcriptClock(line.startSeconds))}
                    onClick={() => seek(line.startSeconds!)}
                    className={cn(
                      lineClass,
                      'cursor-pointer hover:bg-muted aria-[current=true]:bg-primary/15',
                      focusOutlineClass,
                    )}
                  >
                    {line.text.trim()}
                  </button>
                ) : (
                  <p key={line.index} data-segment={line.index} className={lineClass}>
                    {line.text.trim()}
                  </p>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
});
