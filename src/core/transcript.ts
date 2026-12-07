/**
 * `native.Transcript` (MTHDS standard `10.0.0`), read, laid out and written
 * out, with no DOM.
 *
 * A transcript is what a transcription step heard in a recording: the whole
 * `text`, a list of `segments` that is always present, and the `language` and
 * `duration_seconds` when the model gives them. Each segment has its `text`
 * and, when the model gives them, a `speaker`, a `start_seconds` and an
 * `end_seconds`. The segments' texts joined with nothing between them give
 * `text` exactly, and silence gives an empty `text` and an empty list.
 *
 * What a model gives differs by model: one names speakers and times every
 * segment, another gives the words alone. So everything here reads what the
 * payload holds and invents nothing: a transcript is drawn as turns only when
 * a segment names a speaker, and its lines are clickable, highlighted and
 * written as subtitles only when EVERY segment has a start time. A transcript
 * whose segments have some times and not others is read as one without times.
 *
 * It lives in core, beside the other readers, because a host drawing a
 * transcript its own way, or writing its subtitles on a server, needs the same
 * answers the result view uses. See docs/result-view.md, "A transcript".
 */

import { ownProp } from './own-property';

/** One segment of a transcript, read. Only what the model gave is set. */
export interface TranscriptSegmentView {
  text: string;
  speaker?: string;
  startSeconds?: number;
  endSeconds?: number;
}

/** `native.Transcript`, read. */
export interface TranscriptContentView {
  /** The whole text, as the model wrote it. */
  text: string;
  segments: TranscriptSegmentView[];
  /** The language, a BCP 47 tag such as `fr`, when the model gave one. */
  language?: string;
  /** The recording's length, in seconds, when the model gave one. */
  durationSeconds?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A time the standard declares as seconds from the start: a finite number, never negative. */
function readSeconds(record: Record<string, unknown>, key: string): number | undefined {
  const value = ownProp(record, key);
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/** A member declared as text, when it holds more than spaces. */
function readWords(record: Record<string, unknown>, key: string): string | undefined {
  const value = ownProp(record, key);
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

/**
 * Read a `native.Transcript` value. `undefined` when it is not the model (no
 * string `text`, a `segments` that is not a list, a segment that is not a
 * record with a string `text`), so the caller falls back to the structural
 * arms, as it does for any value that disagrees with its descriptor.
 *
 * A missing `segments` reads as none. A transcript with words in `text` and no
 * segment is read as one segment holding that text, which is the text and
 * nothing more: without it, the words would be drawn as no speech at all.
 */
export function readTranscriptContent(value: unknown): TranscriptContentView | undefined {
  if (!isRecord(value)) return undefined;
  const text = ownProp(value, 'text');
  if (typeof text !== 'string') return undefined;
  const given = ownProp(value, 'segments');
  if (given !== undefined && given !== null && !Array.isArray(given)) return undefined;
  const segments: TranscriptSegmentView[] = [];
  for (const entry of (given ?? []) as unknown[]) {
    if (!isRecord(entry)) return undefined;
    const said = ownProp(entry, 'text');
    if (typeof said !== 'string') return undefined;
    const speaker = readWords(entry, 'speaker');
    const startSeconds = readSeconds(entry, 'start_seconds');
    const endSeconds = readSeconds(entry, 'end_seconds');
    segments.push({
      text: said,
      ...(speaker === undefined ? {} : { speaker }),
      ...(startSeconds === undefined ? {} : { startSeconds }),
      ...(endSeconds === undefined ? {} : { endSeconds }),
    });
  }
  if (segments.length === 0 && text.trim() !== '') segments.push({ text });
  const language = readWords(value, 'language');
  const duration = readSeconds(value, 'duration_seconds');
  return {
    text,
    segments,
    ...(language === undefined ? {} : { language: language.trim() }),
    ...(duration !== undefined && duration > 0 ? { durationSeconds: duration } : {}),
  };
}

/**
 * Whether a segment holds words. One that does not, such as a pause a model
 * writes as a blank segment, is never drawn, copied as a line or written as a
 * cue, so it decides nothing about the layout, the speakers or the line
 * being spoken either.
 */
function spoken(segment: TranscriptSegmentView): boolean {
  return segment.text.trim() !== '';
}

/** Whether the recording held no speech: no segment has a word in it. */
export function transcriptIsEmpty(transcript: TranscriptContentView): boolean {
  return !transcript.segments.some(spoken);
}

/**
 * Which layout a transcript is drawn in, decided from its segments that hold
 * words: `speakers` when one names a speaker (turns), `times` when every one
 * has a start time (clickable lines, highlighting and subtitles).
 */
export interface TranscriptShape {
  speakers: boolean;
  times: boolean;
}

export function transcriptShape(transcript: TranscriptContentView): TranscriptShape {
  const segments = transcript.segments.filter(spoken);
  return {
    speakers: segments.some((segment) => segment.speaker !== undefined),
    times: segments.length > 0 && segments.every((segment) => segment.startSeconds !== undefined),
  };
}

/** How many speakers a transcript's segments that hold words name, each counted once. */
export function transcriptSpeakerCount(transcript: TranscriptContentView): number {
  return new Set(
    transcript.segments
      .filter(spoken)
      .map((segment) => segment.speaker)
      .filter(Boolean),
  ).size;
}

/** One line of a turn: a segment, by its index in the transcript. */
export interface TranscriptLine {
  /** The segment's index in `segments`, which seeking and highlighting are keyed by. */
  index: number;
  text: string;
  /** The segment's start, set only when the transcript has times. */
  startSeconds?: number;
}

/**
 * A turn: the lines one speaker said one after the other, with the speaker
 * and the time of its first line. Without speakers, every segment is a turn
 * of its own, a paragraph.
 */
export interface TranscriptTurn {
  speaker?: string;
  /** The first line's start, set only when the transcript has times. */
  startSeconds?: number;
  lines: TranscriptLine[];
}

/**
 * The transcript as turns: consecutive segments of one speaker form one turn
 * when the transcript names speakers, and each segment is its own paragraph
 * when it does not. A time is carried only when every segment has one. A
 * segment with no words, such as a pause a model writes as a blank segment,
 * is left out, as Copy, the `.txt` and the subtitles leave it out, so no
 * line or turn is drawn empty; the other lines keep their segment's index.
 */
export function transcriptTurns(
  transcript: TranscriptContentView,
  shape: TranscriptShape = transcriptShape(transcript),
): TranscriptTurn[] {
  const turns: TranscriptTurn[] = [];
  transcript.segments.forEach((segment, index) => {
    if (!spoken(segment)) return;
    const line: TranscriptLine = {
      index,
      text: segment.text,
      ...(shape.times && segment.startSeconds !== undefined
        ? { startSeconds: segment.startSeconds }
        : {}),
    };
    const last = turns[turns.length - 1];
    if (shape.speakers && last && last.speaker === segment.speaker) {
      last.lines.push(line);
      return;
    }
    turns.push({
      ...(shape.speakers && segment.speaker !== undefined ? { speaker: segment.speaker } : {}),
      ...(line.startSeconds === undefined ? {} : { startSeconds: line.startSeconds }),
      lines: [line],
    });
  });
  return turns;
}

/**
 * The segment being spoken at `seconds`: the last one holding words begun at
 * or before it, or `-1` before the first begins. A segment with no words is
 * passed over, as `transcriptTurns` passes over it, so the answer is always a
 * line that is drawn. Only meaningful when the transcript has times; one
 * without answers `-1`.
 */
export function transcriptLineAt(transcript: TranscriptContentView, seconds: number): number {
  let at = -1;
  transcript.segments.forEach((segment, index) => {
    if (spoken(segment) && segment.startSeconds !== undefined && segment.startSeconds <= seconds) {
      at = index;
    }
  });
  return at;
}

/**
 * A moment as a clock, "0:04", "47:12", "1:05:30", floored to the second, as
 * the player writes its position.
 */
export function transcriptClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = whole % 60;
  const two = (n: number) => (n < 10 ? '0' : '') + n;
  return hours > 0 ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`;
}

/**
 * What Copy puts on the clipboard: the whole text, as the model wrote it. A
 * payload whose `text` is empty while its segments hold words gives their
 * texts, one per line.
 */
export function transcriptCopyText(transcript: TranscriptContentView): string {
  if (transcript.text.trim() !== '') return transcript.text.trim();
  return transcript.segments
    .map((segment) => segment.text.trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * The `.txt` download: the text with the speakers and times it has. A turn
 * opens on a line naming its speaker and its time ("Speaker 1 · 0:04", "0:04",
 * "Speaker 1"), when it has either, and its lines follow, one per segment;
 * turns are separated by a blank line. A transcript with neither is its
 * paragraphs. Empty for a recording with no speech.
 */
export function transcriptPlainText(transcript: TranscriptContentView): string {
  if (transcriptIsEmpty(transcript)) return '';
  const blocks = transcriptTurns(transcript).flatMap((turn) => {
    const body = turn.lines
      .map((line) => line.text.trim())
      .filter(Boolean)
      .join('\n');
    if (body === '') return [];
    const head = [
      turn.speaker,
      turn.startSeconds === undefined ? undefined : transcriptClock(turn.startSeconds),
    ]
      .filter((part): part is string => part !== undefined)
      .join(' · ');
    return [head ? `${head}\n${body}` : body];
  });
  return `${blocks.join('\n\n')}\n`;
}

/** The two subtitle formats a transcript with times is written in. */
export type SubtitleFormat = 'srt' | 'vtt';

/** The media type each download of a transcript is saved under. */
export const TRANSCRIPT_MEDIA_TYPES = {
  txt: 'text/plain',
  srt: 'application/x-subrip',
  vtt: 'text/vtt',
} as const;

/**
 * How long the last cue lasts when nothing says how long the recording is:
 * neither its end time, nor the host, nor the transcript give a length.
 */
export const LAST_CUE_SECONDS = 5;

export interface SubtitleOptions {
  /**
   * The recording's length, in seconds, which the last cue ends with when its
   * segment has no end time. Unset, the transcript's own `duration_seconds` is
   * used, and with neither the last cue lasts {@link LAST_CUE_SECONDS}.
   */
  recordingSeconds?: number;
}

/** A moment as a subtitle time: `00:01:04,250` for SRT, `00:01:04.250` for WebVTT. */
function cueTime(seconds: number, format: SubtitleFormat): string {
  const millis = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(millis / 3_600_000);
  const minutes = Math.floor(millis / 60_000) % 60;
  const rest = Math.floor(millis / 1000) % 60;
  const fraction = millis % 1000;
  const pad = (n: number, width = 2) => String(n).padStart(width, '0');
  const separator = format === 'srt' ? ',' : '.';
  return `${pad(hours)}:${pad(minutes)}:${pad(rest)}${separator}${pad(fraction, 3)}`;
}

/** A cue's text on lines of their own, with no blank line, which would end the cue. */
function cueLines(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
    .replace(/-->/g, '->');
}

/** WebVTT reads `&`, `<` and `>` as markup in a cue's text and a voice's name. */
function escapeVtt(text: string): string {
  // `replace` with a global pattern rather than `replaceAll`, which is past the
  // package's ES2020 baseline.
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * The transcript as subtitles, or `undefined` when it cannot be: subtitles are
 * written only when every segment that holds words has a start time.
 *
 * One cue per segment that holds words, starting at its start. It ends at its
 * own end time; a segment without one ends when the next one starts, and the
 * last one ends with the recording (`recordingSeconds`, else the transcript's
 * `duration_seconds`). An end that is not after the start counts as none. A
 * speaker is written as WebVTT's voice (`<v Speaker 1>`) and as a prefix in
 * SRT (`Speaker 1: `), which has no such tag.
 */
export function transcriptSubtitles(
  transcript: TranscriptContentView,
  format: SubtitleFormat,
  options: SubtitleOptions = {},
): string | undefined {
  if (!transcriptShape(transcript).times || transcriptIsEmpty(transcript)) return undefined;
  const { segments } = transcript;
  const recordingEnd = options.recordingSeconds ?? transcript.durationSeconds;
  const cues: string[] = [];
  segments.forEach((segment, index) => {
    const text = cueLines(segment.text);
    if (text === '' || segment.startSeconds === undefined) return;
    const start = segment.startSeconds;
    // The next start given, a blank segment's included: an untimed blank one
    // does not end this cue with the recording.
    const next = segments
      .slice(index + 1)
      .find((later) => later.startSeconds !== undefined)?.startSeconds;
    const end =
      [segment.endSeconds, next, next === undefined ? recordingEnd : undefined].find(
        (candidate): candidate is number => candidate !== undefined && candidate > start,
      ) ?? start + LAST_CUE_SECONDS;
    const timing = `${cueTime(start, format)} --> ${cueTime(end, format)}`;
    if (format === 'vtt') {
      const voice = segment.speaker ? `<v ${escapeVtt(segment.speaker.trim())}>` : '';
      cues.push(`${timing}\n${voice}${escapeVtt(text)}`);
    } else {
      const prefix = segment.speaker ? `${segment.speaker.trim()}: ` : '';
      cues.push(`${cues.length + 1}\n${timing}\n${prefix}${text}`);
    }
  });
  const body = cues.join('\n\n');
  return format === 'vtt' ? `WEBVTT\n\n${body}\n` : `${body}\n`;
}
