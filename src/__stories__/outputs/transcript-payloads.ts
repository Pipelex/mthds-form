/**
 * Payloads for `transcripts.transcript`, a `native.Transcript`, shared by
 * `Outputs/Transcript` and the transcript view's tests: one per state of the
 * Studio canvas's `TranscriptStates` board, with its words.
 *
 * **Hand-built, and they have to be.** The descriptor they are drawn against
 * is the corpus's own, generated like every other, but a transcript comes
 * from a recording, and each state is what a different model gives for one:
 * speakers and times (MAI-Transcribe-2), times alone (Gradium), neither
 * (`gpt-transcribe`), speakers without times, some segments timed and others
 * not, and silence. One carrier cannot be asked for all of them, and the
 * stories play a recording made in the browser (`recording-samples.ts`), whose
 * length the segments' times must fall within. So each payload is written in
 * the shape the runtime serializes a transcript in: every member present, the
 * ones a model did not give as `null`.
 */

/** A segment, as the runtime writes one. */
export interface SegmentPayload {
  text: string;
  speaker: string | null;
  start_seconds: number | null;
  end_seconds: number | null;
}

/** A transcript, as the runtime writes one. */
export interface TranscriptPayload {
  text: string;
  segments: SegmentPayload[];
  language: string | null;
  duration_seconds: number | null;
}

type Said = [start: number | null, end: number | null, speaker: string | null, text: string];

/**
 * A transcript from its segments, `text` being their texts joined with
 * nothing between them, as the standard says: each but the first opens on
 * the space that separates it from the one before.
 */
function transcriptOf(
  said: readonly Said[],
  options: { language?: string; durationSeconds?: number } = {},
): TranscriptPayload {
  const segments = said.map(([start, end, speaker, text], index) => ({
    text: index === 0 ? text : ` ${text}`,
    speaker,
    start_seconds: start,
    end_seconds: end,
  }));
  return {
    text: segments.map((segment) => segment.text).join(''),
    segments,
    language: options.language ?? null,
    duration_seconds: options.durationSeconds ?? null,
  };
}

/** How long the recordings the stories make are, in seconds: past the last segment of each. */
export const MEETING_SECONDS = 120;
export const INTERVIEW_SECONDS = 60;

const MEETING: readonly Said[] = [
  [
    4,
    11,
    'Speaker 1',
    'Good morning everyone. Three points today: the Nordline renewal, the Lyon showroom and the hiring plan.',
  ],
  [
    12,
    18,
    'Speaker 1',
    'Let’s start with Nordline, because it ends on the thirty-first of January.',
  ],
  [
    19,
    29,
    'Speaker 2',
    'I spoke with their buyer yesterday. They want to renew for two years, but they ask for four percent off the list price.',
  ],
  [30, 36, 'Speaker 2', 'My view is that we can do three if they commit to the volumes.'],
  [37, 44, 'Speaker 1', 'Three is fine with me. Can you send them the offer by Friday?'],
  [45, 48, 'Speaker 2', 'Yes, it will go out on Thursday.'],
  [
    50,
    61,
    'Speaker 3',
    'For the showroom, the electrician can only come on the fourteenth, so the opening moves by one week, to the twenty-first of January.',
  ],
  [
    62,
    70,
    'Speaker 1',
    'All right. We keep the guest list as it is and we tell them this week. Who writes to them?',
  ],
  [71, 76, 'Speaker 3', 'I do. I’ll also ask the caterer to move the date.'],
  [
    78,
    89,
    'Speaker 1',
    'Last point, hiring. We said one person for after-sales, and I would like us to decide today whether it is full time.',
  ],
  [
    90,
    101,
    'Speaker 2',
    'With the requests we had in November, half a person is not enough. I would go for full time from February.',
  ],
  [102, 108, 'Speaker 3', 'I agree. Part time would only move the problem to the spring.'],
  [
    109,
    116,
    'Speaker 1',
    'Then it’s decided: full time, from the first of February. I’ll open the position on Monday.',
  ],
];

/** Speakers and times: turns, every line plays its moment. */
export const SPEAKERS_AND_TIMES = transcriptOf(MEETING, {
  language: 'en',
  durationSeconds: MEETING_SECONDS,
});

/** Times, no speakers: paragraphs with their time. */
export const TIMES_ONLY = transcriptOf(
  [
    [
      3,
      14,
      null,
      'We are in the main hall at Castel Packaging. The second line stopped twice this week, both times at the sealing station.',
    ],
    [
      15,
      27,
      null,
      'The operator says the film tears when the temperature goes over one hundred and eighty degrees. The setting has not been changed since September.',
    ],
    [
      29,
      38,
      null,
      'The spare parts are on site, so the repair can be done on Monday morning before the first shift.',
    ],
    [
      40,
      49,
      null,
      'Until then they run the line at eighty percent of its speed, which keeps the temperature under the limit.',
    ],
  ],
  { language: 'en' },
);

/** Neither speakers nor times: paragraphs, no line to click, no subtitles. */
export const NEITHER = transcriptOf([
  [
    null,
    null,
    null,
    'I’m just leaving Delmar Freight. I met Sofia Renard, the operations director, and her colleague from purchasing, who did not say much.',
  ],
  [
    null,
    null,
    null,
    'They want to replace their packing line in Grenoble. The budget is around eighty-five thousand euros and it is approved, but they also have a quote from Arvo.',
  ],
  [
    null,
    null,
    null,
    'What matters to her is the delivery date: it has to run before the end of March. She asked for two references in freight and a proposal by next Wednesday.',
  ],
  [
    null,
    null,
    null,
    'So I need to send her the proposal, call Paul about the references, and go back for a technical visit, probably the week of the fourteenth.',
  ],
]);

/** Speakers, no times: turns with no time and nothing to click. */
export const SPEAKERS_ONLY = transcriptOf(
  MEETING.slice(0, 7).map(([, , speaker, text]): Said => [null, null, speaker, text]),
  { language: 'en' },
);

/** Some segments timed and others not: read as no times, so nothing to click and no subtitles. */
export const MIXED_TIMES = transcriptOf(
  MEETING.slice(0, 6).map(([start, end, speaker, text], index): Said =>
    index % 2 === 0 ? [start, end, speaker, text] : [null, null, speaker, text],
  ),
  { language: 'en' },
);

/** No speech found: an empty text and no segment. */
export const NO_SPEECH: TranscriptPayload = {
  text: '',
  segments: [],
  language: null,
  duration_seconds: null,
};

/** How many segments the long transcript has, and how long each lasts. */
export const LONG_SEGMENTS = 3000;
export const LONG_SEGMENT_SECONDS = 0.4;
export const LONG_SECONDS = LONG_SEGMENTS * LONG_SEGMENT_SECONDS;

/**
 * A long transcript: several thousand lines, three speakers taking turns of a
 * few lines each, every line timed. Its lines say where they are, so a story
 * can find one.
 */
export const LONG = transcriptOf(
  Array.from({ length: LONG_SEGMENTS }, (_, index): Said => {
    const start = Math.round(index * LONG_SEGMENT_SECONDS * 10) / 10;
    return [
      start,
      Math.round((start + LONG_SEGMENT_SECONDS) * 10) / 10,
      `Speaker ${(Math.floor(index / 4) % 3) + 1}`,
      `Line ${index + 1} of the board meeting, on the budget, the hiring plan and the spring calendar.`,
    ];
  }),
  { language: 'en', durationSeconds: LONG_SECONDS },
);
