'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Loader2, Pause, Play, TriangleAlert } from 'lucide-react';
// Value imports come from the specific module, never the `../core` barrel.
import { viewableUrl } from '../core/native-content';
import { useFieldStrings } from './field-strings';
import { useHostAnswer } from './host-answer';
import { finiteLength } from './recording-length';
import type { AskAudioCopy, AudioCopyAnswer } from './result-env';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

/**
 * What keeps a recording's player in view: `position: sticky`, at
 * `--mthds-audio-sticky-top` below the top of the scroll container, the
 * height of a host's own sticky header, `0px` when the host sets none. The
 * spoken result's band sticks by the same rule. See docs/result-view.md,
 * "The audio player".
 */
export const STICKY_CLASS = 'sticky top-[var(--mthds-audio-sticky-top,0px)] z-10';

/**
 * The fill behind what sticks, so the text scrolling under it does not show
 * through: the spoken result's band and a transcript's player sheet. It is
 * `--mthds-audio-band-bg` when a host sets it, for a host whose pane is tinted
 * rather than the card's colour, and the card's colour otherwise, with
 * `theme.css`'s light value as the last fallback, as every token read outside
 * the mapping spells it. See docs/result-view.md, "Under a host's own sticky
 * header".
 */
export const BAND_BG_CLASS = 'bg-[var(--mthds-audio-band-bg,var(--card,hsl(0_0%_100%)))]';

/** The speeds a person can pick, as the canvas offers them. */
const SPEEDS = [1, 1.5, 2] as const;

/**
 * How many copies the browser may refuse before the player stops asking. A host
 * is expected to answer `unavailable` once it has nothing more; this is what
 * ends the asking for one that goes on answering the same copy under links
 * signed afresh, which cannot be told apart.
 */
export const AUDIO_COPY_LIMIT = 3;

/** `MediaError.MEDIA_ERR_NETWORK`: the source stopped arriving, and was not refused. */
const NETWORK_ERROR = 2;
/** `MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED`: a format refused, or an address that did not load at all. */
const SOURCE_ERROR = 4;

/**
 * What a host or a neighbouring view can ask of a player through its `ref`:
 * a transcript moves it to a line's moment and reads where it is.
 */
export interface AudioPlayerHandle {
  /**
   * Moves the player to `seconds` into the recording, clamped to its length.
   * With `{ play: true }` it also starts playing from there, as a click on a
   * transcript's line does; otherwise it keeps playing or stays paused as it
   * was.
   */
  seek: (seconds: number, options?: { play?: boolean }) => void;
  /** Where the player is, in seconds from the start of the recording. */
  currentTime: () => number;
  /** Starts playing. A browser that refuses (no gesture yet) leaves it paused. */
  play: () => void;
  pause: () => void;
}

export interface AudioPlayerProps {
  /**
   * The recording's address. The player streams it as the browser does any
   * `<audio>` source, asking for the parts it needs with range requests, so
   * the address must answer `Range` with `206 Partial Content` for seeking to
   * work (and for Safari to play it at all). It passes the URL gate every
   * painted address passes (`viewableUrl`): `http`, `https`, `blob:` and a
   * path on the host's own origin play; anything else, a `pipelex-storage://`
   * reference above all, draws no player. A host turns a stored reference
   * into an address with its resolver first.
   */
  src: string;
  /** The recording's name, which names the player: "Player for weekly-sales-meeting.m4a". */
  name?: string;
  /**
   * The length the host already knows, in seconds: the server's own measure,
   * which wins over the browser's. Absent, the player shows the length the
   * browser reads once the recording's metadata arrives.
   */
  durationSeconds?: number;
  /**
   * Keeps the player in view while the page under it scrolls: `position:
   * sticky` at the top of its scroll container. For a page whose subject is
   * the recording, a transcript or a spoken result. It sticks
   * `--mthds-audio-sticky-top` below that top (`0px` unset), so a host whose
   * page has a sticky header of its own sets the header's height there.
   */
  sticky?: boolean;
  /**
   * Drawn inside a card that already has the player's fill, under the line
   * naming its recording, as the audio input draws it: no fill of its own and
   * no space above.
   */
  inset?: boolean;
  /** Called as the position moves, while it plays and when it is moved, in seconds. */
  onTimeUpdate?: (seconds: number) => void;
  /** Called once the browser has read the recording: its length in seconds, when it reads one. */
  onReady?: (durationSeconds: number | undefined) => void;
  /**
   * Called when the browser cannot play the address. With an `askCopy`, called
   * only once the host has nothing more to give: it answered `unavailable`, or
   * a `failed` that is final.
   */
  onUnplayable?: () => void;
  /**
   * The host's way to another source of this recording, asked once the browser
   * refuses `src`, and again when it refuses the copy. The player then says
   * itself that a copy is being prepared, that preparing it failed, with Try
   * again, or that there is none, so a host that gives it need not replace the
   * player on `onUnplayable`. Unset, the player asks nobody. See
   * {@link AskAudioCopy}.
   */
  askCopy?: AskAudioCopy;
  /**
   * Called with whether the player has a source to play, for a view whose
   * controls need one, as a transcript's lines do: `ready` as it mounts, and
   * again once another source plays, and `preparing`, `failed` or
   * `unavailable` as the host's answer stands in between. An address the URL
   * gate refuses is `unavailable` from the start.
   */
  onSourceState?: (state: AudioCopyAnswer['state']) => void;
  /** The player's handle: seek, current time, play and pause. */
  ref?: Ref<AudioPlayerHandle>;
  className?: string;
}

/**
 * A position or a length as a clock: "0:00", "47:12", "1:05:30". Seconds are
 * floored, so the clock never shows a second that has not been reached.
 */
export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = whole % 60;
  const two = (n: number) => (n < 10 ? '0' : '') + n;
  return hours > 0 ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`;
}

/**
 * The host's answer as the player takes it: a copy the URL gate refuses, or one
 * the browser already refused, is none, and so is any past `AUDIO_COPY_LIMIT`.
 */
function copySource(answer: AudioCopyAnswer, refused: readonly string[]): AudioCopyAnswer {
  if (refused.length >= AUDIO_COPY_LIMIT) return { state: 'unavailable' };
  if (answer.state !== 'ready') return answer;
  const url = viewableUrl(answer.url);
  return url !== undefined && !refused.includes(answer.url)
    ? { state: 'ready', url }
    : { state: 'unavailable' };
}

/**
 * The one player for a recording, the same on an input and in a result: play
 * and pause, a progress bar that can be dragged, the position and the length,
 * and the speed (1×, 1.5×, 2×). There is no waveform. It takes the page's
 * button colour (`--primary`), so inside an app it wears the app's brand.
 * Under 480 pixels of its own width it lays out on two rows, the button and
 * the bar above, the clock and the speeds below, and on a touch-sized screen
 * its buttons grow to a finger's size; below `sm` every control, the bar's
 * hit area included, is at least 44 by 44 pixels.
 *
 * Everything is a native control: the button, a range input for the bar,
 * whose arrow keys move by a second and Page keys by ten, and toggle buttons
 * for the speeds. The bar is drawn over an invisible range input, so it
 * keeps the input's keyboard and pointer behaviour and its accessible value
 * ("12:04 of 47:12"). See docs/result-view.md, "The audio player".
 *
 * Given an `askCopy`, a recording the browser refuses is not the end of it: the
 * host is asked for another source, the player's place says where that stands,
 * and the copy plays in the same player, from where the recording had got to.
 * A source that stops arriving is not refused: it offers Try again, which loads
 * the recording again, or asks for the copy's address afresh.
 */
export function AudioPlayer({
  src,
  name,
  durationSeconds,
  sticky,
  inset,
  onTimeUpdate,
  onReady,
  onUnplayable,
  askCopy,
  onSourceState,
  ref,
  className,
}: AudioPlayerProps) {
  const s = useFieldStrings();
  const audioRef = useRef<HTMLAudioElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const url = viewableUrl(src);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<number>(1);
  const [readLength, setReadLength] = useState<number | undefined>(undefined);
  // The latest callbacks, read by the element's listeners and the handle
  // without making either change identity on every render.
  const callbacks = useRef({ onTimeUpdate, onReady, onUnplayable, onSourceState });
  callbacks.current = { onTimeUpdate, onReady, onUnplayable, onSourceState };
  // The copies the browser refused, `undefined` until it has refused the
  // recording itself, and whether the source it was playing stopped arriving.
  // `arrived` is whether the browser has read this source before: one it has
  // read is a format it knows, so an address that then does not load at all,
  // which it reports as it does a format it refuses, is a drop too.
  const [refused, setRefused] = useState<readonly string[] | undefined>(undefined);
  const [dropped, setDropped] = useState(false);
  const [arrived, setArrived] = useState(false);

  // A new address is a new recording: back to its start, paused.
  const [shownUrl, setShownUrl] = useState(url);
  if (shownUrl !== url) {
    setShownUrl(url);
    setAt(0);
    setPlaying(false);
    setReadLength(undefined);
    setRefused(undefined);
    setDropped(false);
    setArrived(false);
  }

  const asking =
    askCopy !== undefined && refused !== undefined && refused.length < AUDIO_COPY_LIMIT && !dropped;
  const { answer, restart } = useHostAnswer(asking ? () => askCopy({ refused }) : undefined);
  let source: AudioCopyAnswer;
  // An address the gate refuses plays nothing, and there is nothing to ask about.
  if (url === undefined) source = { state: 'unavailable' };
  else if (!askCopy || (refused === undefined && !dropped)) source = { state: 'ready', url };
  else if (dropped) source = { state: 'failed' };
  else source = copySource(answer, refused ?? []);

  // Both are said again for each new recording, whatever the last one came to.
  useEffect(() => {
    callbacks.current.onSourceState?.(source.state);
  }, [source.state, url]);
  const ended =
    source.state === 'unavailable' || (source.state === 'failed' && source.final === true);
  useEffect(() => {
    if (ended) callbacks.current.onUnplayable?.();
  }, [ended, url]);

  // The control a reader was on goes with the player it belongs to, so focus
  // stays on the group, which is there throughout, rather than on the page's body.
  // The page does not scroll back to it: a reader may have gone on down the page.
  const keepFocus = () => {
    if (groupRef.current?.contains(document.activeElement))
      groupRef.current.focus({ preventScroll: true });
  };
  const sourceFailed = (error: MediaError | null) => {
    setPlaying(false);
    if (!askCopy) {
      callbacks.current.onUnplayable?.();
      return;
    }
    keepFocus();
    if (error?.code === NETWORK_ERROR || (error?.code === SOURCE_ERROR && arrived)) {
      setDropped(true);
      return;
    }
    setArrived(false);
    setRefused(
      refused === undefined ? [] : answer.state === 'ready' ? [...refused, answer.url] : refused,
    );
    restart();
  };
  const tryAgain = () => {
    keepFocus();
    setDropped(false);
    restart();
  };

  const length = finiteLength(durationSeconds) ?? readLength;

  const tell = useCallback((seconds: number) => {
    setAt(seconds);
    callbacks.current.onTimeUpdate?.(seconds);
  }, []);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // A recording played to its end starts again from the top.
    if (audio.ended) audio.currentTime = 0;
    audio.playbackRate = rate;
    const started = audio.play() as Promise<void> | undefined;
    // A browser that refuses to play (no gesture yet, or a source it gave up
    // on) rejects, and the button stays on Play.
    if (started && typeof started.catch === 'function') started.catch(() => setPlaying(false));
  }, [rate]);

  const moveTo = useCallback(
    (seconds: number, options?: { play?: boolean }) => {
      const audio = audioRef.current;
      if (!audio) return;
      const bound = length ?? finiteLength(audio.duration);
      const target = Math.max(0, bound !== undefined ? Math.min(seconds, bound) : seconds);
      audio.currentTime = target;
      tell(target);
      if (options?.play) start();
    },
    [length, start, tell],
  );

  useImperativeHandle(
    ref,
    () => ({
      seek: moveTo,
      currentTime: () => audioRef.current?.currentTime ?? 0,
      play: start,
      pause: () => audioRef.current?.pause(),
    }),
    [moveTo, start],
  );

  if (url === undefined) return null;

  const total = length ?? 0;
  const shown = Math.min(at, total || at);
  const percent = total > 0 ? Math.min(100, (shown / total) * 100) : 0;
  const position = formatClock(shown);
  const lengthText = length !== undefined ? formatClock(length) : '–:––';
  const playLabel = playing ? s.pause : s.play;

  return (
    <div
      ref={groupRef}
      role="group"
      {...(askCopy ? { tabIndex: -1 } : {})}
      aria-label={name ? s.playerFor(name) : s.playerForRecording}
      data-audio-player=""
      className={cn(
        'w-full @container/player text-foreground',
        askCopy && 'outline-none',
        // What says there is nothing to play does not follow the page.
        sticky && (source.state === 'ready' || source.state === 'preparing') && STICKY_CLASS,
        className,
      )}
    >
      {source.state === 'ready' ? (
        <>
          <audio
            ref={audioRef}
            src={source.url}
            preload="metadata"
            onLoadedMetadata={(event) => {
              const read = finiteLength(event.currentTarget.duration);
              setReadLength(read);
              setArrived(true);
              event.currentTarget.playbackRate = rate;
              // Another source of the same recording goes on from where the last one got to.
              if (askCopy && at > 0 && event.currentTarget.currentTime === 0)
                event.currentTarget.currentTime = at;
              callbacks.current.onReady?.(read);
            }}
            onDurationChange={(event) => {
              const read = finiteLength(event.currentTarget.duration);
              if (read !== undefined) setReadLength(read);
            }}
            onTimeUpdate={(event) => tell(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={(event) => sourceFailed(event.currentTarget.error)}
          />
          <div
            data-player-row=""
            className={cn(
              'grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-[10px] px-2.5 py-2',
              inset ? 'pt-0' : 'bg-input',
              '@max-[480px]/player:grid-cols-[auto_minmax(0,1fr)_auto] @max-[480px]/player:gap-x-3 @max-[480px]/player:gap-y-1.5',
            )}
          >
            <button
              type="button"
              aria-label={playLabel}
              title={playLabel}
              onClick={() => (playing ? audioRef.current?.pause() : start())}
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-[filter] hover:brightness-110 max-md:size-12',
                '@max-[480px]/player:col-start-1 @max-[480px]/player:row-start-1',
                focusOutlineClass,
              )}
            >
              {playing ? (
                <Pause className="size-[18px] fill-current" strokeWidth={0} aria-hidden="true" />
              ) : (
                <Play className="size-[18px] fill-current" strokeWidth={0} aria-hidden="true" />
              )}
            </button>
            <div
              className={cn(
                // On a phone the bar's hit area is a finger's height, its track
                // still drawn thin in the middle of it.
                'relative h-6 min-w-0 rounded-full max-sm:h-11',
                '@max-[480px]/player:col-span-2 @max-[480px]/player:col-start-2 @max-[480px]/player:row-start-1',
                // The input that takes focus is invisible, so the bar draws its outline.
                'has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
              )}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--muted-foreground,hsl(240_3.8%_46.1%))_30%,transparent)]"
              >
                <span className="block h-full bg-primary" style={{ width: `${percent}%` }} />
              </span>
              <span
                aria-hidden="true"
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_0_2px_var(--card,hsl(0_0%_100%))]"
                // Kept inside the track at both ends, as a native range's thumb is.
                style={{ left: `calc(7px + (100% - 14px) * ${percent / 100})` }}
              />
              <input
                type="range"
                min={0}
                max={Math.max(total, 0)}
                step={1}
                value={Math.floor(shown)}
                disabled={length === undefined}
                aria-label={s.playerPosition}
                aria-valuetext={s.playerPositionText(position, lengthText)}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  moveTo(Number(event.currentTarget.value))
                }
                className="absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
              />
            </div>
            <span
              className={cn(
                'font-mono text-[12.5px] leading-[18px] whitespace-nowrap text-muted-foreground tabular-nums',
                '@max-[480px]/player:col-span-2 @max-[480px]/player:col-start-1 @max-[480px]/player:row-start-2',
              )}
            >
              <b className="font-medium text-foreground">{position}</b> / {lengthText}
            </span>
            <span
              role="group"
              aria-label={s.playerSpeed}
              className={cn(
                'flex gap-0.5 rounded-lg bg-card p-0.5 shadow-[0_0_0_1px_var(--border,hsl(240_5.9%_90%))]',
                '@max-[480px]/player:col-start-3 @max-[480px]/player:row-start-2',
              )}
            >
              {SPEEDS.map((speed) => {
                const label = `${speed}×`;
                const on = rate === speed;
                return (
                  <button
                    key={speed}
                    type="button"
                    aria-pressed={on}
                    aria-label={s.playerSpeedOption(label)}
                    onClick={() => {
                      setRate(speed);
                      if (audioRef.current) audioRef.current.playbackRate = speed;
                    }}
                    className={cn(
                      'h-7 min-w-9 rounded-md px-1.5 text-[12px] leading-4 font-medium transition-colors max-md:h-9 max-md:min-w-[42px] max-sm:h-11 max-sm:min-w-11',
                      on
                        ? 'bg-input font-semibold text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                      focusOutlineClass,
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </span>
          </div>
        </>
      ) : (
        <SourceNotice source={source} inset={inset} onTryAgain={tryAgain} />
      )}
    </div>
  );
}

/**
 * What stands in the player's place while it has nothing to play, in its well
 * and at its height: the copy being prepared, one that did not come, with Try
 * again unless the host says asking cannot help, or that there is none.
 */
function SourceNotice({
  source,
  inset,
  onTryAgain,
}: {
  source: Exclude<AudioCopyAnswer, { state: 'ready' }>;
  inset: boolean | undefined;
  onTryAgain: () => void;
}) {
  const s = useFieldStrings();
  let icon: ReactNode = null;
  let words = s.audioCopyUnavailable;
  if (source.state === 'preparing') {
    icon = <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" />;
    words = s.audioCopyPreparing;
  } else if (source.state === 'failed') {
    icon = <TriangleAlert aria-hidden className="size-4 shrink-0" />;
    words = source.message ?? s.audioCopyFailed;
  }
  return (
    <div
      data-audio-copy={source.state}
      className={cn(
        'flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[10px] px-3.5 py-2 text-[13px] leading-[18px] text-muted-foreground',
        inset ? 'pt-0' : 'bg-input',
      )}
    >
      <p
        role={source.state === 'failed' ? 'alert' : 'status'}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {icon}
        <span className="min-w-0 wrap-anywhere">{words}</span>
      </p>
      {source.state === 'failed' && !source.final && (
        <button
          type="button"
          onClick={onTryAgain}
          className={cn(
            'inline-flex h-8 shrink-0 items-center rounded-lg border border-border bg-card px-3 text-[12.5px] leading-4 font-medium whitespace-nowrap text-foreground hover:bg-muted max-md:h-11',
            focusOutlineClass,
          )}
        >
          {s.tryAgain}
        </button>
      )}
    </div>
  );
}
