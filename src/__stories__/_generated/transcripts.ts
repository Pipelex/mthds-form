/**
 * Generated from src/__stories__/_structures/transcripts.mthds - DO NOT EDIT.
 *
 * A pipe whose RESULT is a transcript, a `native.Transcript`: the whole text, its segments, and the language and length when the model gives them. The carrier is a `PipeTranscribe` reading one recording and asking for the speakers, which is what the result view's transcript arm reads.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = ['transcripts.transcript'] as const;

export const CONTRACTS: PipeIOContracts = {
  'transcripts.transcript': {
    inputs: {
      recording: {
        concept_ref: 'native.Audio',
        item_count: null,
        json_schema: {
          description: 'An audio recording',
          properties: {
            duration_seconds: {
              anyOf: [
                {
                  minimum: 0,
                  type: 'number',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The length of the recording, in seconds',
              title: 'Duration Seconds',
            },
            filename: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The original filename of the audio file',
              title: 'Filename',
            },
            mime_type: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The MIME type of the audio file',
              title: 'Mime Type',
            },
            public_url: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The public HTTPS URL of the audio file',
              title: 'Public Url',
            },
            source_text: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description:
                'The text that was spoken to generate the audio, present only on generated speech',
              title: 'Source Text',
            },
            title: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The title of the recording',
              title: 'Title',
            },
            url: {
              description:
                'The audio file URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
          },
          required: ['url'],
          title: 'native.Audio',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
      concept_ref: 'native.Transcript',
      item_count: null,
      json_schema: {
        $defs: {
          TranscriptSegmentContent: {
            description: 'A stretch of a transcript',
            properties: {
              end_seconds: {
                anyOf: [
                  {
                    minimum: 0,
                    type: 'number',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description:
                  'When the segment ends, in seconds from the start of the recording, when the producer reports it',
                title: 'End Seconds',
              },
              speaker: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description:
                  'Who speaks in the segment: a label such as Speaker 1, or a name, when the producer tells speakers apart',
                title: 'Speaker',
              },
              start_seconds: {
                anyOf: [
                  {
                    minimum: 0,
                    type: 'number',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description:
                  'When the segment starts, in seconds from the start of the recording, when the producer reports it',
                title: 'Start Seconds',
              },
              text: {
                description: 'The words of the segment',
                title: 'Text',
                type: 'string',
              },
            },
            required: ['text'],
            title: 'TranscriptSegmentContent',
            type: 'object',
          },
        },
        description: 'The text of a recording, in segments',
        properties: {
          duration_seconds: {
            anyOf: [
              {
                minimum: 0,
                type: 'number',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description: 'The length of the recording, in seconds, when the producer reports one',
            title: 'Duration Seconds',
          },
          language: {
            anyOf: [
              {
                type: 'string',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description:
              'The language spoken in the recording, as a BCP 47 language tag such as fr or en-US, when the producer reports or was given one',
            title: 'Language',
          },
          segments: {
            description:
              'The segments of the transcript, in the order spoken, keeping the spaces and punctuation around their words, so that their texts concatenated with nothing between them give text exactly',
            items: {
              $ref: '#/$defs/TranscriptSegmentContent',
            },
            title: 'Segments',
            type: 'array',
          },
          text: {
            description: 'The whole transcript',
            title: 'Text',
            type: 'string',
          },
        },
        required: ['text', 'segments'],
        title: 'native.Transcript',
        type: 'object',
      },
      multiplicity: 'single',
      optional: false,
    },
  },
};

export const INPUT_FORM: InputForm = {
  'transcripts.transcript': {
    fields: [
      {
        concept_ref: 'native.Audio',
        description: 'An audio recording',
        gating: true,
        kind: 'audio',
        name: 'recording',
        presence: 'plain',
        required: true,
      },
    ],
  },
};

/**
 * The output half - a standard artifact, keyed by the same pipe_ref set as the
 * two above because all three builders iterate one pipe sequence. The payload
 * SCHEMA is not here: it rides `CONTRACTS[ref].output.json_schema`, where the
 * standard puts it, beside the input schemas.
 */
export const OUTPUT_FORM: OutputForm = {
  'transcripts.transcript': {
    field: {
      concept_ref: 'native.Transcript',
      description: 'The text of a recording, in segments',
      fields: [
        {
          description: 'The whole transcript',
          kind: 'text',
          name: 'text',
          required: true,
        },
        {
          concept_ref: 'native.TranscriptSegment',
          description:
            'The segments of the transcript, in the order spoken, keeping the spaces and punctuation around their words, so that their texts concatenated with nothing between them give text exactly',
          item: {
            concept_ref: 'native.TranscriptSegment',
            description: 'A stretch of a transcript',
            fields: [
              {
                description: 'The words of the segment',
                kind: 'text',
                name: 'text',
                required: true,
              },
              {
                description:
                  'Who speaks in the segment: a label such as Speaker 1, or a name, when the producer tells speakers apart',
                kind: 'text',
                name: 'speaker',
                required: false,
              },
              {
                description:
                  'When the segment starts, in seconds from the start of the recording, when the producer reports it',
                integer: false,
                kind: 'number',
                minimum: 0,
                name: 'start_seconds',
                required: false,
              },
              {
                description:
                  'When the segment ends, in seconds from the start of the recording, when the producer reports it',
                integer: false,
                kind: 'number',
                minimum: 0,
                name: 'end_seconds',
                required: false,
              },
            ],
            kind: 'object',
            required: true,
          },
          kind: 'list',
          name: 'segments',
          required: true,
        },
        {
          description:
            'The language spoken in the recording, as a BCP 47 language tag such as fr or en-US, when the producer reports or was given one',
          kind: 'text',
          name: 'language',
          required: false,
        },
        {
          description: 'The length of the recording, in seconds, when the producer reports one',
          integer: false,
          kind: 'number',
          minimum: 0,
          name: 'duration_seconds',
          required: false,
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
};

/**
 * What the author wrote about each pipe - its `description` - and about the
 * bundle. No validate artifact carries either, and an authored method's brief
 * opens with the pipe's: it is what a host would have. On a structures case
 * every entry is the synthesized carrier's line, and the hero states its own.
 */
export const PIPE_DESCRIPTIONS: Record<string, string> = {
  'transcripts.transcript':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  'A result that is what was said in a recording: the whole text and its segments, each with the speaker and the times the model gave.';
