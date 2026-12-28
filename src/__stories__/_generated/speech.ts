/**
 * Generated from src/__stories__/_structures/speech.mthds - DO NOT EDIT.
 *
 * A pipe whose RESULT is a recording, so the result view's audio arm has a descriptor to draw: a speech generator reading a text aloud, its output refining `native.Audio`. It carries no 'run' block: a run's audio is a storage reference a browser cannot fetch, so the stories supply a recording the browser makes, as a generated speech that carries the text it read (`source_text`) and as a recording that carries none, under this one descriptor.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = ['speech.spoken_summary_result'] as const;

export const CONTRACTS: PipeIOContracts = {
  'speech.spoken_summary_result': {
    inputs: {
      summary: {
        concept_ref: 'native.Text',
        item_count: null,
        json_schema: {
          description: 'A text',
          properties: {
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
              description: 'The MIME type of the stored text: text/plain or text/markdown',
              title: 'Mime Type',
            },
            preview: {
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
                'The first few hundred characters of the stored text, always its true start',
              title: 'Preview',
            },
            size: {
              anyOf: [
                {
                  type: 'integer',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The length of the stored text, in bytes as stored',
              title: 'Size',
            },
            text: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The text',
              title: 'Text',
            },
            url: {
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
                'The URL of the stored text: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
            },
          },
          title: 'native.Text',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
      concept_ref: 'speech.SpokenSummary',
      item_count: null,
      json_schema: {
        description: 'A summary, read aloud by an AI voice',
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
            description: 'The audio file URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
            title: 'Url',
            type: 'string',
          },
        },
        required: ['url'],
        title: 'speech.SpokenSummary',
        type: 'object',
      },
      multiplicity: 'single',
      optional: false,
    },
  },
};

export const INPUT_FORM: InputForm = {
  'speech.spoken_summary_result': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'summary',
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
  'speech.spoken_summary_result': {
    field: {
      concept_ref: 'speech.SpokenSummary',
      description: 'A summary, read aloud by an AI voice',
      kind: 'audio',
      name: 'output',
      refines: ['native.Audio'],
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
  'speech.spoken_summary_result':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  'A result that is spoken: an audio file a method generated from a text.';
