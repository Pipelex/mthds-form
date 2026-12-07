/**
 * `native.Transcript`, read and laid out with no DOM: which layout a
 * transcript is drawn in, which line is spoken at a moment, the `.txt` and the
 * subtitles' times. The payloads are the transcript stories' own.
 */
import { describe, expect, it } from 'vitest';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/transcripts';
import {
  MIXED_TIMES,
  NEITHER,
  NO_SPEECH,
  SPEAKERS_AND_TIMES,
  SPEAKERS_ONLY,
  TIMES_ONLY,
} from '../../__stories__/outputs/transcript-payloads';
import { getPipeIOContract } from '../contracts';
import { buildResultField } from '../derive';
import { isNativeTranscriptNode, isNativeValueNode } from '../native-content';
import { getPipeOutputForm } from '../output-form';
import {
  LAST_CUE_SECONDS,
  readTranscriptContent,
  transcriptClock,
  transcriptCopyText,
  transcriptIsEmpty,
  transcriptLineAt,
  transcriptPlainText,
  transcriptShape,
  transcriptSpeakerCount,
  transcriptSubtitles,
  transcriptTurns,
  type TranscriptContentView,
} from '../transcript';

const read = (value: unknown): TranscriptContentView => {
  const transcript = readTranscriptContent(value);
  if (!transcript) throw new Error('not a transcript');
  return transcript;
};

describe('the transcript concept', () => {
  const descriptor = getPipeOutputForm(OUTPUT_FORM, 'transcripts', 'transcript')!;
  const contract = getPipeIOContract(CONTRACTS, 'transcripts', 'transcript')!;
  const field = buildResultField(descriptor, contract.output.json_schema);

  it('is keyed by the concept the descriptor states, its node an object', () => {
    expect(field.kind).toBe('object');
    expect(isNativeTranscriptNode(field)).toBe(true);
    expect(isNativeTranscriptNode({ kind: 'object', refines: ['native.Transcript'] })).toBe(true);
    expect(isNativeTranscriptNode({ kind: 'list', conceptRef: 'native.Transcript' })).toBe(false);
    expect(isNativeValueNode(field)).toBe(true);
  });
});

describe('readTranscriptContent', () => {
  it('reads the model, setting only what the model gave', () => {
    const transcript = read(SPEAKERS_AND_TIMES);
    expect(transcript.text).toBe(SPEAKERS_AND_TIMES.text);
    expect(transcript.language).toBe('en');
    expect(transcript.durationSeconds).toBe(120);
    expect(transcript.segments[0]).toEqual({
      text: SPEAKERS_AND_TIMES.segments[0]!.text,
      speaker: 'Speaker 1',
      startSeconds: 4,
      endSeconds: 11,
    });
    expect(read(NEITHER).segments[0]).toEqual({ text: NEITHER.segments[0]!.text });
  });

  it('refuses what is not the model, so the result view falls back', () => {
    expect(readTranscriptContent('words')).toBeUndefined();
    expect(readTranscriptContent({ segments: [] })).toBeUndefined();
    expect(readTranscriptContent({ text: '', segments: 'none' })).toBeUndefined();
    expect(readTranscriptContent({ text: 'a', segments: [{ speaker: 'x' }] })).toBeUndefined();
  });

  it('reads a missing list as none, and words with no segment as one', () => {
    expect(read({ text: '' }).segments).toEqual([]);
    expect(read({ text: 'Hello there.', segments: [] }).segments).toEqual([
      { text: 'Hello there.' },
    ]);
  });

  it('drops a time that is not a finite, non-negative number', () => {
    const transcript = read({
      text: 'a',
      segments: [{ text: 'a', start_seconds: -1, end_seconds: 'soon', speaker: '  ' }],
    });
    expect(transcript.segments[0]).toEqual({ text: 'a' });
  });
});

describe('choosing the layout', () => {
  it('draws turns when a segment names a speaker, with times when every one has one', () => {
    expect(transcriptShape(read(SPEAKERS_AND_TIMES))).toEqual({ speakers: true, times: true });
    expect(transcriptShape(read(SPEAKERS_ONLY))).toEqual({ speakers: true, times: false });
    expect(transcriptShape(read(TIMES_ONLY))).toEqual({ speakers: false, times: true });
    expect(transcriptShape(read(NEITHER))).toEqual({ speakers: false, times: false });
  });

  it('reads some times and not others as no times', () => {
    expect(transcriptShape(read(MIXED_TIMES)).times).toBe(false);
    for (const turn of transcriptTurns(read(MIXED_TIMES))) {
      expect(turn.startSeconds).toBeUndefined();
      for (const line of turn.lines) expect(line.startSeconds).toBeUndefined();
    }
  });

  it('groups consecutive lines of one speaker into a turn, timed by its first', () => {
    const turns = transcriptTurns(read(SPEAKERS_AND_TIMES));
    expect(turns.map((turn) => turn.speaker)).toEqual([
      'Speaker 1',
      'Speaker 2',
      'Speaker 1',
      'Speaker 2',
      'Speaker 3',
      'Speaker 1',
      'Speaker 3',
      'Speaker 1',
      'Speaker 2',
      'Speaker 3',
      'Speaker 1',
    ]);
    expect(turns[0]!.startSeconds).toBe(4);
    expect(turns[0]!.lines.map((line) => line.index)).toEqual([0, 1]);
    expect(transcriptSpeakerCount(read(SPEAKERS_AND_TIMES))).toBe(3);
  });

  it('makes each segment its own paragraph without speakers', () => {
    const turns = transcriptTurns(read(TIMES_ONLY));
    expect(turns).toHaveLength(TIMES_ONLY.segments.length);
    expect(turns[1]).toMatchObject({ startSeconds: 15, lines: [{ index: 1, startSeconds: 15 }] });
    expect(turns[1]!.speaker).toBeUndefined();
  });

  it('leaves a segment with no words out of the turns, keeping the others’ indexes', () => {
    const turns = transcriptTurns(
      read({
        text: 'Hello Bye',
        segments: [
          { text: 'Hello', speaker: 'A', start_seconds: 0 },
          { text: '  ', speaker: 'B', start_seconds: 3 },
          { text: 'Bye', speaker: 'A', start_seconds: 5 },
        ],
      }),
    );
    expect(turns).toHaveLength(1);
    expect(turns[0]).toMatchObject({ speaker: 'A', startSeconds: 0 });
    expect(turns[0]!.lines.map((line) => [line.index, line.text])).toEqual([
      [0, 'Hello'],
      [2, 'Bye'],
    ]);
  });

  it('lets a segment with no words decide neither the times nor the speakers', () => {
    const transcript = read({
      text: 'Hi Bye',
      segments: [
        { text: 'Hi', speaker: 'A', start_seconds: 0 },
        { text: ' ', speaker: 'B' },
        { text: 'Bye', speaker: 'A', start_seconds: 3 },
      ],
    });
    expect(transcriptShape(transcript)).toEqual({ speakers: true, times: true });
    expect(transcriptSpeakerCount(transcript)).toBe(1);
    // The cue before the untimed blank ends at the next start, not with the recording.
    expect(transcriptSubtitles(transcript, 'srt')).toContain('00:00:00,000 --> 00:00:03,000');
  });

  it('says a recording with no speech is empty', () => {
    expect(transcriptIsEmpty(read(NO_SPEECH))).toBe(true);
    expect(transcriptIsEmpty(read({ text: ' ', segments: [{ text: ' ' }] }))).toBe(true);
    expect(transcriptIsEmpty(read(NEITHER))).toBe(false);
  });
});

describe('the line being spoken', () => {
  const transcript = read(SPEAKERS_AND_TIMES);

  it('is the last one begun at the moment, none before the first', () => {
    expect(transcriptLineAt(transcript, 0)).toBe(-1);
    expect(transcriptLineAt(transcript, 4)).toBe(0);
    expect(transcriptLineAt(transcript, 11.5)).toBe(0);
    expect(transcriptLineAt(transcript, 38)).toBe(4);
    expect(transcriptLineAt(transcript, 500)).toBe(12);
  });

  it('is none for a transcript without times', () => {
    expect(transcriptLineAt(read(NEITHER), 30)).toBe(-1);
  });

  it('passes over a segment with no words, which is never drawn', () => {
    const paused = read({
      text: 'Hi Next',
      segments: [
        { text: 'Hi', start_seconds: 10 },
        { text: '', start_seconds: 10 },
        { text: ' Next', start_seconds: 20 },
      ],
    });
    expect(transcriptLineAt(paused, 15)).toBe(0);
    expect(transcriptLineAt(paused, 20)).toBe(2);
  });
});

describe('the clock', () => {
  it('writes minutes and seconds, and hours past one', () => {
    expect(transcriptClock(4.9)).toBe('0:04');
    expect(transcriptClock(2832)).toBe('47:12');
    expect(transcriptClock(3930)).toBe('1:05:30');
  });
});

describe('Copy and the .txt', () => {
  it('copies the whole text', () => {
    expect(transcriptCopyText(read(SPEAKERS_AND_TIMES))).toBe(SPEAKERS_AND_TIMES.text.trim());
    expect(transcriptCopyText(read({ text: '', segments: [{ text: 'a' }, { text: 'b' }] }))).toBe(
      'a\nb',
    );
  });

  it('writes each turn under its speaker and its time', () => {
    const text = transcriptPlainText(read(SPEAKERS_AND_TIMES));
    expect(
      text.startsWith(
        'Speaker 1 · 0:04\nGood morning everyone. Three points today: the Nordline renewal, the Lyon showroom and the hiring plan.\nLet’s start with Nordline, because it ends on the thirty-first of January.\n\nSpeaker 2 · 0:19\n',
      ),
    ).toBe(true);
    expect(text.endsWith('I’ll open the position on Monday.\n')).toBe(true);
  });

  it('writes what it has: a time alone, a speaker alone, or paragraphs', () => {
    expect(transcriptPlainText(read(TIMES_ONLY))).toMatch(/^0:03\nWe are in the main hall/);
    expect(transcriptPlainText(read(SPEAKERS_ONLY))).toMatch(/^Speaker 1\nGood morning/);
    expect(transcriptPlainText(read(NEITHER))).toBe(
      `${NEITHER.segments.map((segment) => segment.text.trim()).join('\n\n')}\n`,
    );
    expect(transcriptPlainText(read(MIXED_TIMES))).not.toMatch(/\d:\d\d/);
    expect(transcriptPlainText(read(NO_SPEECH))).toBe('');
  });
});

describe('the subtitles', () => {
  it('are written only when every segment has a time', () => {
    expect(transcriptSubtitles(read(NEITHER), 'srt')).toBeUndefined();
    expect(transcriptSubtitles(read(SPEAKERS_ONLY), 'vtt')).toBeUndefined();
    expect(transcriptSubtitles(read(MIXED_TIMES), 'srt')).toBeUndefined();
    expect(transcriptSubtitles(read(NO_SPEECH), 'srt')).toBeUndefined();
  });

  it('writes SRT cues, numbered, with a comma before the milliseconds', () => {
    const srt = transcriptSubtitles(read(SPEAKERS_AND_TIMES), 'srt')!;
    expect(
      srt.startsWith('1\n00:00:04,000 --> 00:00:11,000\nSpeaker 1: Good morning everyone.'),
    ).toBe(true);
    expect(srt).toContain('\n\n13\n00:01:49,000 --> 00:01:56,000\nSpeaker 1: Then it’s decided');
  });

  it('writes WebVTT with its header, a point before the milliseconds and the voice', () => {
    const vtt = transcriptSubtitles(read(SPEAKERS_AND_TIMES), 'vtt')!;
    expect(
      vtt.startsWith('WEBVTT\n\n00:00:04.000 --> 00:00:11.000\n<v Speaker 1>Good morning'),
    ).toBe(true);
    expect(transcriptSubtitles(read(TIMES_ONLY), 'vtt')).toContain(
      '00:00:03.000 --> 00:00:14.000\nWe are in the main hall',
    );
  });

  it('ends a cue at the next start without an end, and the last with the recording', () => {
    const transcript = read({
      text: 'a b c',
      segments: [
        { text: 'a', start_seconds: 1.25 },
        { text: ' b', start_seconds: 3 },
        { text: ' c', start_seconds: 7 },
      ],
      duration_seconds: 9,
    });
    const srt = transcriptSubtitles(transcript, 'srt')!;
    expect(srt).toContain('00:00:01,250 --> 00:00:03,000');
    expect(srt).toContain('00:00:03,000 --> 00:00:07,000');
    expect(srt).toContain('00:00:07,000 --> 00:00:09,000');
    // The host's measure of the recording wins over the transcript's own.
    expect(transcriptSubtitles(transcript, 'srt', { recordingSeconds: 12 })).toContain(
      '00:00:07,000 --> 00:00:12,000',
    );
    // With no length anywhere, the last cue lasts a few seconds.
    const unmeasured = read({ text: 'a', segments: [{ text: 'a', start_seconds: 2 }] });
    expect(transcriptSubtitles(unmeasured, 'vtt')).toContain(
      `00:00:02.000 --> 00:00:0${2 + LAST_CUE_SECONDS}.000`,
    );
  });

  it('keeps markup out of a WebVTT cue and no blank line inside one', () => {
    const transcript = read({
      text: 'x',
      segments: [
        { text: 'a <b> & c\n\nd --> e', speaker: 'A&B', start_seconds: 0, end_seconds: 1 },
      ],
    });
    expect(transcriptSubtitles(transcript, 'vtt')).toContain(
      '<v A&amp;B>a &lt;b&gt; &amp; c\nd -&gt; e',
    );
    expect(transcriptSubtitles(transcript, 'srt')).toContain('A&B: a <b> & c\nd -> e');
  });
});
