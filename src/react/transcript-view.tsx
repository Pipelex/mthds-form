'use client';

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Check, Copy, Download, Loader2, TriangleAlert } from 'lucide-react';
// Value imports come from the specific module, never the `../core` barrel.
import type { RunField } from '../core/descriptor';
import { isNativeTranscriptNode, viewableUrl } from '../core/native-content';
import { splitFileName } from '../core/save-plan';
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
import { AudioPlayer, type AudioPlayerHandle } from './audio-player';
import { useFieldStrings } from './field-strings';
import { useFileNamePrompt } from './file-name-dialog';
import {
  useFileDownloadShown,
  useResolveUrl,
  useSaveFiles,
  useTranscriptRecordingFor,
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
/** A block's height before it has been drawn once: a line and a turn's padding, guessed. */
const LINE_HEIGHT_GUESS = 32;
const TURN_HEIGHT_GUESS = 20;

export interface TranscriptViewProps {
  /** The transcript, read with `readTranscriptContent`. */
  transcript: TranscriptContentView;
  /**
   * The recording the transcript was made from, which the view plays beside
   * the text. Without it, or when the browser cannot play it, the transcript
   * is drawn with no player, and its lines cannot be clicked.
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
 * when every segment has one; plain paragraphs otherwise. Only with times and
 * a player can a line be clicked, which plays its moment, and the line being
 * spoken is highlighted. A recording with no speech says so, with no Copy and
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
  const player = useRef<AudioPlayerHandle>(null);
  const shape = useMemo(() => transcriptShape(transcript), [transcript]);
  const turns = useMemo(() => transcriptTurns(transcript, shape), [transcript, shape]);
  const empty = useMemo(() => transcriptIsEmpty(transcript), [transcript]);

  // The address the player plays: the host's resolver's answer, when it gives
  // one the gate admits, else the address as given, which the player judges.
  const src = recording ? (viewableUrl(resolve?.(recording.src)) ?? recording.src) : undefined;
  const [unplayable, setUnplayable] = useState<string | undefined>(undefined);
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
  const hasPlayer = src !== undefined && unplayable !== src && viewableUrl(src) !== undefined;
  const seekable = shape.times && hasPlayer;
  const current = seekable && at !== undefined ? transcriptLineAt(transcript, at) : -1;

  const seek = useCallback((seconds: number) => {
    setAt(seconds);
    player.current?.seek(seconds, { play: true });
  }, []);

  const speakers = transcriptSpeakerCount(transcript);
  const meta = [
    recording?.name,
    transcript.language ? s.transcriptLanguage(transcript.language) : undefined,
    speakers > 0 ? s.transcriptSpeakers(speakers) : undefined,
  ].filter((part): part is string => Boolean(part));

  const stem =
    fileName ?? (recording?.name ? splitFileName(recording.name).stem : undefined) ?? 'transcript';
  const recordingSeconds = recording?.durationSeconds ?? readLength;

  return (
    <div data-transcript="" className={cn('@container/transcript text-foreground', className)}>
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
          onUnplayable={() => setUnplayable(src)}
          // The sheet behind it, so the lines scrolling under it do not show
          // through, and a rule under it where the text starts.
          className="border-b border-border bg-card py-3"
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

/**
 * The transcript a result node holds, when its concept is `native.Transcript`
 * (or refines it) and its value is the model; `undefined` otherwise, so the
 * result view falls through to its structural arms. Keyed by the concept the
 * descriptor states, never by the keys the value holds.
 */
export function transcriptOf(field: RunField, value: unknown): TranscriptContentView | undefined {
  return isNativeTranscriptNode(field) ? readTranscriptContent(value) : undefined;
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
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  if (typeof navigator === 'undefined' || !navigator.clipboard) return null;
  return (
    <button
      type="button"
      aria-label={s.transcriptCopyAria}
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))}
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
          const result = await save([
            { name: chosen, mimeType, kind: 'transcript', path, text: write() },
          ]);
          setState(result.failed.length > 0 ? 'failed' : 'saved');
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

/** A run of turns drawn or held together: at least `BLOCK_LINES` lines, never a turn split. */
interface TurnBlock {
  turns: TranscriptTurn[];
  /** The first and last segment index the block holds. */
  first: number;
  last: number;
  /** What the block is guessed to measure before it has been drawn. */
  guess: number;
}

function blocksOf(turns: readonly TranscriptTurn[]): TurnBlock[] {
  const blocks: TurnBlock[] = [];
  let open: TranscriptTurn[] = [];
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
    open.push(turn);
    lines += turn.lines.length;
    if (lines >= BLOCK_LINES) close();
  }
  close();
  return blocks;
}

/** The element whose content scrolls the transcript, or `null` for the page itself. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') return node;
  }
  return null;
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
  const windowed = segments > WINDOWED_FROM_SEGMENTS && typeof IntersectionObserver === 'function';
  const container = useRef<HTMLDivElement>(null);
  const heights = useRef(new Map<number, number>());
  const [near, setNear] = useState<ReadonlySet<number>>(() => new Set([0, 1]));

  useEffect(() => {
    heights.current = new Map();
    setNear(new Set([0, 1]));
  }, [blocks]);

  useEffect(() => {
    const root = container.current;
    if (!windowed || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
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
      },
      { root: scrollParent(root), rootMargin: BLOCK_MARGIN },
    );
    for (const element of root.querySelectorAll('[data-transcript-block]')) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [windowed, blocks]);

  return (
    <div
      ref={container}
      role="group"
      aria-label={s.transcriptLabel}
      data-transcript-shape={shape.speakers ? 'turns' : shape.times ? 'times' : 'plain'}
      className="max-w-[860px] pt-3"
    >
      {blocks.map((block, index) =>
        !windowed || near.has(index) ? (
          <Block
            key={index}
            index={index}
            block={block}
            shape={shape}
            active={current >= block.first && current <= block.last ? current : -1}
            seek={seek}
          />
        ) : (
          <div
            key={index}
            data-transcript-block={index}
            aria-hidden="true"
            style={{ height: heights.current.get(index) ?? block.guess }}
          />
        ),
      )}
    </div>
  );
}

/**
 * One block of turns. Memoized, so the player's position, which moves a few
 * times a second, redraws only the block holding the line being spoken.
 */
const Block = memo(function Block({
  index,
  block,
  shape,
  active,
  seek,
}: {
  index: number;
  block: TurnBlock;
  shape: TranscriptShape;
  active: number;
  seek: ((seconds: number) => void) | undefined;
}) {
  const s = useFieldStrings();
  return (
    <div data-transcript-block={index}>
      {block.turns.map((turn) => {
        const side = turn.speaker !== undefined || turn.startSeconds !== undefined;
        return (
          <div
            key={turn.lines[0]!.index}
            data-transcript-turn=""
            className={cn(
              'grid gap-x-5 py-2.5',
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
                  '-ml-2.5 block max-w-full rounded-[7px] px-2.5 py-1 text-left text-[15px] leading-6 text-pretty text-foreground';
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
    </div>
  );
});
