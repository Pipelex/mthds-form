/**
 * Generated from src/__stories__/_structures/boards.mthds - DO NOT EDIT.
 *
 * The Pipelex Studio canvas's input gallery boards, one carrier pipe per board, each slot carrying its board's own label (the slot's name in words), description, options and bounds. The stories under App inputs draw each board's labelled states with the board's own values.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = [
  'boards.app_clauses',
  'boards.app_speech',
  'boards.app_supplier',
  'boards.input_audio',
  'boards.input_audio_many',
  'boards.input_choice',
  'boards.input_date',
  'boards.input_document',
  'boards.input_image',
  'boards.input_list',
  'boards.input_nested',
  'boards.input_number',
  'boards.input_object',
  'boards.input_optional',
  'boards.input_prose',
  'boards.input_text',
  'boards.input_unknown',
  'boards.input_yes_no',
] as const;

export const CONTRACTS: PipeIOContracts = {
  'boards.app_clauses': {
    inputs: {
      contract: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          description: 'A document',
          properties: {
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
              description: 'The original filename of the document',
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
              description: 'The MIME type of the document',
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
              description: 'The public HTTPS URL of the document',
              title: 'Public Url',
            },
            snippet: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'A text snippet or excerpt from the document',
              title: 'Snippet',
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
              description: 'The title of the document or source',
              title: 'Title',
            },
            url: {
              description: 'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
          },
          required: ['url'],
          title: 'native.Document',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.app_speech': {
    inputs: {
      the_document: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          description: 'A document',
          properties: {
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
              description: 'The original filename of the document',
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
              description: 'The MIME type of the document',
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
              description: 'The public HTTPS URL of the document',
              title: 'Public Url',
            },
            snippet: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'A text snippet or excerpt from the document',
              title: 'Snippet',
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
              description: 'The title of the document or source',
              title: 'Title',
            },
            url: {
              description: 'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
          },
          required: ['url'],
          title: 'native.Document',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.app_supplier': {
    inputs: {
      company: {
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
      data_room: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          items: {
            description: 'A document',
            properties: {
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
                description: 'The original filename of the document',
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
                description: 'The MIME type of the document',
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
                description: 'The public HTTPS URL of the document',
                title: 'Public Url',
              },
              snippet: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'A text snippet or excerpt from the document',
                title: 'Snippet',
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
                description: 'The title of the document or source',
                title: 'Title',
              },
              url: {
                description:
                  'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
                title: 'Url',
                type: 'string',
              },
            },
            required: ['url'],
            title: 'native.Document',
            type: 'object',
          },
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
      deep_check: {
        concept_ref: 'native.YesNo',
        item_count: null,
        json_schema: {
          description: 'The answer to a yes/no question',
          properties: {
            yes_no: {
              description: 'Whether the answer is yes (true) or no (false).',
              title: 'Yes No',
              type: 'boolean',
            },
          },
          required: ['yes_no'],
          title: 'native.YesNo',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      filings: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          description: 'A document',
          properties: {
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
              description: 'The original filename of the document',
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
              description: 'The MIME type of the document',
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
              description: 'The public HTTPS URL of the document',
              title: 'Public Url',
            },
            snippet: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'A text snippet or excerpt from the document',
              title: 'Snippet',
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
              description: 'The title of the document or source',
              title: 'Title',
            },
            url: {
              description: 'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
          },
          required: ['url'],
          title: 'native.Document',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
      registration_number: {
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
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_audio': {
    inputs: {
      the_recording: {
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
  'boards.input_audio_many': {
    inputs: {
      voice_notes: {
        concept_ref: 'native.Audio',
        item_count: null,
        json_schema: {
          items: {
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
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
    },
    output: {
      concept_ref: 'native.Transcript',
      item_count: null,
      json_schema: {
        $defs: {
          TranscriptContent: {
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
                description:
                  'The length of the recording, in seconds, when the producer reports one',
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
            title: 'TranscriptContent',
            type: 'object',
          },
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
        properties: {
          items: {
            items: {
              $ref: '#/$defs/TranscriptContent',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[TranscriptContent]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
  'boards.input_choice': {
    inputs: {
      cover: {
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
                  enum: ['third_party', 'third_party_fire_theft', 'comprehensive'],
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
      energy_rating: {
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
                  enum: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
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
      written_for: {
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
                  enum: ['first_time_buyers', 'families', 'investors'],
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
      your_side: {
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
                  enum: ['mutual', 'we_disclose', 'we_receive'],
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
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_date': {
    inputs: {
      closing: {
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
                  format: 'date-time',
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
      start_date: {
        concept_ref: 'native.Date',
        item_count: null,
        json_schema: {
          description:
            'A calendar date, optionally with a time of day — as precise as its source states.',
          properties: {
            date: {
              description: 'The calendar date, in ISO 8601 (e.g. 2026-07-07). Always required.',
              format: 'date',
              title: 'Date',
              type: 'string',
            },
            time: {
              anyOf: [
                {
                  format: 'time',
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description:
                'The time of day, in ISO 8601 (e.g. 15:40:00, or 15:40:00+02:00 with a UTC offset). Include it only when the source states a time — never invent a time. Keep the UTC offset exactly when the source states one.',
              title: 'Time',
            },
          },
          required: ['date'],
          title: 'native.Date',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_document': {
    inputs: {
      data_room: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          items: {
            description: 'A document',
            properties: {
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
                description: 'The original filename of the document',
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
                description: 'The MIME type of the document',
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
                description: 'The public HTTPS URL of the document',
                title: 'Public Url',
              },
              snippet: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'A text snippet or excerpt from the document',
                title: 'Snippet',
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
                description: 'The title of the document or source',
                title: 'Title',
              },
              url: {
                description:
                  'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
                title: 'Url',
                type: 'string',
              },
            },
            required: ['url'],
            title: 'native.Document',
            type: 'object',
          },
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
      the_nda: {
        concept_ref: 'native.Document',
        item_count: null,
        json_schema: {
          description: 'A document',
          properties: {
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
              description: 'The original filename of the document',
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
              description: 'The MIME type of the document',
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
              description: 'The public HTTPS URL of the document',
              title: 'Public Url',
            },
            snippet: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'A text snippet or excerpt from the document',
              title: 'Snippet',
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
              description: 'The title of the document or source',
              title: 'Title',
            },
            url: {
              description: 'The document URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
          },
          required: ['url'],
          title: 'native.Document',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_image': {
    inputs: {
      cover_photo: {
        concept_ref: 'native.Image',
        item_count: null,
        json_schema: {
          description: 'An image',
          properties: {
            caption: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The caption of the image',
              title: 'Caption',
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
              description: 'The original filename of the image',
              title: 'Filename',
            },
            height: {
              anyOf: [
                {
                  exclusiveMinimum: 0,
                  type: 'integer',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The height of the image, in pixels',
              title: 'Height',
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
              description: 'The MIME type of the image',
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
              description: 'The public URL of the image',
              title: 'Public Url',
            },
            source_negative_prompt: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The source negative prompt of the image',
              title: 'Source Negative Prompt',
            },
            source_prompt: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The source prompt of the image',
              title: 'Source Prompt',
            },
            url: {
              description: 'The image URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
            width: {
              anyOf: [
                {
                  exclusiveMinimum: 0,
                  type: 'integer',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The width of the image, in pixels',
              title: 'Width',
            },
          },
          required: ['url'],
          title: 'native.Image',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      damage_photos: {
        concept_ref: 'native.Image',
        item_count: null,
        json_schema: {
          items: {
            description: 'An image',
            properties: {
              caption: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The caption of the image',
                title: 'Caption',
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
                description: 'The original filename of the image',
                title: 'Filename',
              },
              height: {
                anyOf: [
                  {
                    exclusiveMinimum: 0,
                    type: 'integer',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The height of the image, in pixels',
                title: 'Height',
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
                description: 'The MIME type of the image',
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
                description: 'The public URL of the image',
                title: 'Public Url',
              },
              source_negative_prompt: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The source negative prompt of the image',
                title: 'Source Negative Prompt',
              },
              source_prompt: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The source prompt of the image',
                title: 'Source Prompt',
              },
              url: {
                description: 'The image URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
                title: 'Url',
                type: 'string',
              },
              width: {
                anyOf: [
                  {
                    exclusiveMinimum: 0,
                    type: 'integer',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The width of the image, in pixels',
                title: 'Width',
              },
            },
            required: ['url'],
            title: 'native.Image',
            type: 'object',
          },
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
      logo: {
        concept_ref: 'native.Image',
        item_count: null,
        json_schema: {
          description: 'An image',
          properties: {
            caption: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The caption of the image',
              title: 'Caption',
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
              description: 'The original filename of the image',
              title: 'Filename',
            },
            height: {
              anyOf: [
                {
                  exclusiveMinimum: 0,
                  type: 'integer',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The height of the image, in pixels',
              title: 'Height',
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
              description: 'The MIME type of the image',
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
              description: 'The public URL of the image',
              title: 'Public Url',
            },
            source_negative_prompt: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The source negative prompt of the image',
              title: 'Source Negative Prompt',
            },
            source_prompt: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The source prompt of the image',
              title: 'Source Prompt',
            },
            url: {
              description: 'The image URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
              title: 'Url',
              type: 'string',
            },
            width: {
              anyOf: [
                {
                  exclusiveMinimum: 0,
                  type: 'integer',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'The width of the image, in pixels',
              title: 'Width',
            },
          },
          required: ['url'],
          title: 'native.Image',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      photos: {
        concept_ref: 'native.Image',
        item_count: null,
        json_schema: {
          items: {
            description: 'An image',
            properties: {
              caption: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The caption of the image',
                title: 'Caption',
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
                description: 'The original filename of the image',
                title: 'Filename',
              },
              height: {
                anyOf: [
                  {
                    exclusiveMinimum: 0,
                    type: 'integer',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The height of the image, in pixels',
                title: 'Height',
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
                description: 'The MIME type of the image',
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
                description: 'The public URL of the image',
                title: 'Public Url',
              },
              source_negative_prompt: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The source negative prompt of the image',
                title: 'Source Negative Prompt',
              },
              source_prompt: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The source prompt of the image',
                title: 'Source Prompt',
              },
              url: {
                description: 'The image URL: a storage URI, an HTTP(S) URL, or a base64 data URL',
                title: 'Url',
                type: 'string',
              },
              width: {
                anyOf: [
                  {
                    exclusiveMinimum: 0,
                    type: 'integer',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The width of the image, in pixels',
                title: 'Width',
              },
            },
            required: ['url'],
            title: 'native.Image',
            type: 'object',
          },
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_list': {
    inputs: {
      bids: {
        concept_ref: 'boards.Bid',
        item_count: 3,
        json_schema: {
          items: {
            description: "One supplier's bid.",
            properties: {
              price: {
                description: 'Price',
                title: 'Price',
                type: 'number',
              },
              supplier: {
                description: 'Supplier',
                title: 'Supplier',
                type: 'string',
              },
            },
            required: ['supplier', 'price'],
            title: 'boards.Bid',
            type: 'object',
          },
          maxItems: 3,
          minItems: 3,
          type: 'array',
        },
        multiplicity: 'fixed',
        presence: 'plain',
      },
      clauses_to_find: {
        concept_ref: 'boards.ClauseToFind',
        item_count: null,
        json_schema: {
          items: {
            description: 'One clause type to look for.',
            properties: {
              clause_type: {
                description: 'Clause type',
                title: 'Clause Type',
                type: 'string',
              },
              must_have: {
                description: 'Must have',
                title: 'Must Have',
                type: 'boolean',
              },
              what_to_look_for: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'What to look for',
                title: 'What To Look For',
              },
            },
            required: ['clause_type', 'must_have'],
            title: 'boards.ClauseToFind',
            type: 'object',
          },
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
      keywords: {
        concept_ref: 'native.Text',
        item_count: null,
        json_schema: {
          items: {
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
          type: 'array',
        },
        multiplicity: 'variable',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_nested': {
    inputs: {
      claim_record: {
        concept_ref: 'boards.ClaimRecord',
        item_count: null,
        json_schema: {
          $defs: {
            boards__DamagedItem: {
              description: 'Damaged item',
              properties: {
                damage: {
                  description: 'Damage',
                  title: 'Damage',
                  type: 'string',
                },
                part: {
                  description: 'Part',
                  title: 'Part',
                  type: 'string',
                },
                quoted: {
                  description: "The repairer's quote, in euros.",
                  title: 'Quoted',
                  type: 'number',
                },
              },
              required: ['part', 'damage', 'quoted'],
              title: 'boards__DamagedItem',
              type: 'object',
            },
            boards__Incident: {
              description: 'Incident',
              properties: {
                date: {
                  description: 'Date',
                  format: 'date',
                  title: 'Date',
                  type: 'string',
                },
                parties: {
                  description: 'Parties',
                  items: {
                    $ref: '#/$defs/boards__Party',
                  },
                  title: 'Parties',
                  type: 'array',
                },
                place: {
                  description: 'Place',
                  title: 'Place',
                  type: 'string',
                },
                time: {
                  anyOf: [
                    {
                      format: 'time',
                      type: 'string',
                    },
                    {
                      type: 'null',
                    },
                  ],
                  default: null,
                  description: 'As the driver remembers it.',
                  title: 'Time',
                },
              },
              required: ['date', 'place', 'parties'],
              title: 'boards__Incident',
              type: 'object',
            },
            boards__Party: {
              description: 'Parties',
              properties: {
                insurer: {
                  anyOf: [
                    {
                      type: 'string',
                    },
                    {
                      type: 'null',
                    },
                  ],
                  default: null,
                  description: 'Insurer',
                  title: 'Insurer',
                },
                name: {
                  description: 'Name',
                  title: 'Name',
                  type: 'string',
                },
                plate: {
                  anyOf: [
                    {
                      type: 'string',
                    },
                    {
                      type: 'null',
                    },
                  ],
                  default: null,
                  description: 'Plate',
                  title: 'Plate',
                },
                role: {
                  description: 'Role',
                  enum: ['policyholder', 'third_party', 'witness'],
                  title: 'Role',
                  type: 'string',
                },
              },
              required: ['name', 'role'],
              title: 'boards__Party',
              type: 'object',
            },
            boards__Policy: {
              description: 'Policy',
              properties: {
                cover: {
                  description: 'Cover',
                  enum: ['third_party', 'third_party_fire_theft', 'comprehensive'],
                  title: 'Cover',
                  type: 'string',
                },
                holder: {
                  description: 'Holder',
                  title: 'Holder',
                  type: 'string',
                },
                policy_number: {
                  description: 'Policy number',
                  title: 'Policy Number',
                  type: 'string',
                },
              },
              required: ['holder', 'policy_number', 'cover'],
              title: 'boards__Policy',
              type: 'object',
            },
          },
          description: 'The claim as your claims system holds it.',
          properties: {
            adjuster_notes: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Adjuster notes',
              title: 'Adjuster Notes',
            },
            claim_number: {
              description: 'Claim number',
              title: 'Claim Number',
              type: 'string',
            },
            damaged_items: {
              description: 'Damaged items',
              items: {
                $ref: '#/$defs/boards__DamagedItem',
              },
              title: 'Damaged Items',
              type: 'array',
            },
            extra_data: {
              anyOf: [
                {
                  additionalProperties: {
                    type: 'string',
                  },
                  type: 'object',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'A dict: any keys the claims system adds.',
              title: 'Extra Data',
            },
            incident: {
              $ref: '#/$defs/boards__Incident',
            },
            police_report_filed: {
              description: 'Police report filed',
              title: 'Police Report Filed',
              type: 'boolean',
            },
            policy: {
              $ref: '#/$defs/boards__Policy',
            },
          },
          required: ['claim_number', 'policy', 'incident', 'damaged_items', 'police_report_filed'],
          title: 'boards.ClaimRecord',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      property: {
        concept_ref: 'boards.Property',
        item_count: null,
        json_schema: {
          $defs: {
            boards__Address: {
              description: 'Address',
              properties: {
                city: {
                  description: 'City',
                  title: 'City',
                  type: 'string',
                },
                postcode: {
                  description: 'Postcode',
                  title: 'Postcode',
                  type: 'string',
                },
                street: {
                  description: 'Street',
                  title: 'Street',
                  type: 'string',
                },
              },
              required: ['street', 'postcode', 'city'],
              title: 'boards__Address',
              type: 'object',
            },
            boards__Room: {
              description: 'Room',
              properties: {
                features: {
                  anyOf: [
                    {
                      type: 'string',
                    },
                    {
                      type: 'null',
                    },
                  ],
                  default: null,
                  description: 'Features',
                  title: 'Features',
                },
                room: {
                  description: 'Room',
                  title: 'Room',
                  type: 'string',
                },
                surface: {
                  description: 'Surface',
                  title: 'Surface',
                  type: 'number',
                },
              },
              required: ['room', 'surface'],
              title: 'boards__Room',
              type: 'object',
            },
          },
          description: 'What the visit taught you.',
          properties: {
            address: {
              $ref: '#/$defs/boards__Address',
            },
            energy_rating: {
              description: 'Energy rating',
              enum: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
              title: 'Energy Rating',
              type: 'string',
            },
            lift: {
              description: 'Lift',
              title: 'Lift',
              type: 'boolean',
            },
            price: {
              description: 'Price',
              title: 'Price',
              type: 'number',
            },
            rooms: {
              description: 'Rooms',
              items: {
                $ref: '#/$defs/boards__Room',
              },
              title: 'Rooms',
              type: 'array',
            },
            surface: {
              description: 'In square metres.',
              title: 'Surface',
              type: 'number',
            },
          },
          required: ['address', 'surface', 'price', 'energy_rating', 'lift', 'rooms'],
          title: 'boards.Property',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_number': {
    inputs: {
      rating: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  maximum: 5,
                  minimum: 1,
                  type: 'integer',
                },
                {
                  maximum: 5,
                  minimum: 1,
                  type: 'number',
                },
              ],
              description: 'The number',
              title: 'Number',
            },
          },
          required: ['number'],
          title: 'native.Number',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      score: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  maximum: 5,
                  minimum: 1,
                  type: 'integer',
                },
                {
                  maximum: 5,
                  minimum: 1,
                  type: 'number',
                },
              ],
              description: 'The number',
              title: 'Number',
            },
          },
          required: ['number'],
          title: 'native.Number',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      tolerance: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  type: 'integer',
                },
                {
                  type: 'number',
                },
              ],
              description: 'The number',
              title: 'Number',
            },
          },
          required: ['number'],
          title: 'native.Number',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      validity: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  minimum: 1,
                  type: 'integer',
                },
                {
                  minimum: 1,
                  type: 'number',
                },
              ],
              description: 'The number',
              title: 'Number',
            },
          },
          required: ['number'],
          title: 'native.Number',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_object': {
    inputs: {
      contact: {
        concept_ref: 'boards.Contact',
        item_count: null,
        json_schema: {
          description: 'Who the quote goes to.',
          properties: {
            email: {
              description: 'Email',
              title: 'Email',
              type: 'string',
            },
            name: {
              description: 'Name',
              title: 'Name',
              type: 'string',
            },
            phone: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Phone',
              title: 'Phone',
            },
          },
          required: ['name', 'email'],
          title: 'boards.Contact',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_optional': {
    inputs: {
      language: {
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
                  enum: ['english', 'french', 'german'],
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
        presence: 'optional',
      },
      registration_number: {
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
        presence: 'optional',
      },
      supplier: {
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
      terms: {
        concept_ref: 'boards.Terms',
        item_count: null,
        json_schema: {
          description: 'Terms',
          properties: {
            discount: {
              anyOf: [
                {
                  type: 'number',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Percent off the total.',
              title: 'Discount',
            },
            payment_terms: {
              default: '30_days',
              description: 'Payment terms',
              enum: ['30_days', '45_days', '60_days'],
              title: 'Payment Terms',
              type: 'string',
            },
            po_reference: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'PO reference',
              title: 'Po Reference',
            },
          },
          title: 'boards.Terms',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_prose': {
    inputs: {
      job_description: {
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
      playbook: {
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
      question: {
        concept_ref: 'native.Markdown',
        item_count: null,
        json_schema: {
          description: 'A text written in Markdown',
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
              description: 'The text, written in Markdown',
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
          title: 'native.Markdown',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_text': {
    inputs: {
      city: {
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
      cut_off_time: {
        concept_ref: 'native.Time',
        item_count: null,
        json_schema: {
          description:
            'A time of day, optionally with a UTC offset — as precise as its source states.',
          properties: {
            time: {
              description:
                'The time of day, in ISO 8601 (e.g. 15:40:00, or 15:40:00+02:00 with a UTC offset).',
              format: 'time',
              title: 'Time',
              type: 'string',
            },
          },
          required: ['time'],
          title: 'native.Time',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      headline: {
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
      registration_number: {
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
        presence: 'optional',
      },
      supplier: {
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
      optional: false,
    },
  },
  'boards.input_unknown': {
    inputs: {
      anything_else: {
        concept_ref: 'native.Dynamic',
        item_count: null,
        json_schema: {
          description: 'A dynamic concept',
          properties: {},
          title: 'native.Dynamic',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
  'boards.input_yes_no': {
    inputs: {
      deep_search: {
        concept_ref: 'native.YesNo',
        item_count: null,
        json_schema: {
          description: 'The answer to a yes/no question',
          properties: {
            yes_no: {
              description: 'Whether the answer is yes (true) or no (false).',
              title: 'Yes No',
              type: 'boolean',
            },
          },
          required: ['yes_no'],
          title: 'native.YesNo',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      urgent: {
        concept_ref: 'native.YesNo',
        item_count: null,
        json_schema: {
          description: 'The answer to a yes/no question',
          properties: {
            yes_no: {
              description: 'Whether the answer is yes (true) or no (false).',
              title: 'Yes No',
              type: 'boolean',
            },
          },
          required: ['yes_no'],
          title: 'native.YesNo',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
    },
    output: {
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
      optional: false,
    },
  },
};

export const INPUT_FORM: InputForm = {
  'boards.app_clauses': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'A document',
        file_formats: ['pdf', 'docx', 'xlsx'],
        gating: true,
        kind: 'document',
        name: 'contract',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.app_speech': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'What you would like to hear about.',
        file_formats: ['pdf', 'docx', 'xlsx'],
        gating: true,
        kind: 'document',
        name: 'the_document',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.app_supplier': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'Accounts, statutes, contracts, anything relevant.',
        gating: false,
        item: {
          concept_ref: 'native.Document',
          description: 'Accounts, statutes, contracts, anything relevant.',
          file_formats: ['pdf', 'docx', 'xlsx'],
          kind: 'document',
          required: true,
        },
        kind: 'list',
        name: 'data_room',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'Its registered name, as on its statutes.',
        gating: true,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'company',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.YesNo',
        description: 'Takes longer and costs more.',
        gating: true,
        kind: 'boolean',
        name: 'deep_check',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'Speeds up the register look-up.',
        gating: false,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'registration_number',
        presence: 'optional',
        required: false,
      },
      {
        concept_ref: 'native.Document',
        description: 'Its last filed accounts.',
        file_formats: ['pdf', 'docx', 'xlsx'],
        gating: false,
        kind: 'document',
        name: 'filings',
        presence: 'optional',
        required: false,
      },
    ],
  },
  'boards.input_audio': {
    fields: [
      {
        concept_ref: 'native.Audio',
        description: 'Of the whole meeting, from a phone or a computer.',
        gating: true,
        kind: 'audio',
        name: 'the_recording',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_audio_many': {
    fields: [
      {
        concept_ref: 'native.Audio',
        description: 'The notes of the week, one per visit.',
        gating: false,
        item: {
          concept_ref: 'native.Audio',
          description: 'The notes of the week, one per visit.',
          kind: 'audio',
          required: true,
        },
        kind: 'list',
        name: 'voice_notes',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_choice': {
    fields: [
      {
        choices: ['mutual', 'we_disclose', 'we_receive'],
        concept_ref: 'native.Text',
        description: 'Who discloses what under this NDA.',
        gating: false,
        kind: 'enum',
        name: 'your_side',
        presence: 'optional',
        required: false,
      },
      {
        choices: ['third_party', 'third_party_fire_theft', 'comprehensive'],
        concept_ref: 'native.Text',
        description: 'As written on the policy.',
        gating: true,
        kind: 'enum',
        name: 'cover',
        presence: 'plain',
        required: true,
      },
      {
        choices: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
        concept_ref: 'native.Text',
        description: 'Energy rating.',
        gating: true,
        kind: 'enum',
        name: 'energy_rating',
        presence: 'plain',
        required: true,
      },
      {
        choices: ['first_time_buyers', 'families', 'investors'],
        concept_ref: 'native.Text',
        description: 'Sets the tone and what comes first.',
        gating: true,
        kind: 'enum',
        name: 'written_for',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_date': {
    fields: [
      {
        concept_ref: 'native.Date',
        description: 'Candidates with a longer notice are flagged.',
        fields: [
          {
            datetime: false,
            description: 'The calendar date, in ISO 8601 (e.g. 2026-07-07). Always required.',
            kind: 'date',
            name: 'date',
            required: true,
          },
          {
            description:
              'The time of day, in ISO 8601 (e.g. 15:40:00, or 15:40:00+02:00 with a UTC offset). Include it only when the source states a time — never invent a time. Keep the UTC offset exactly when the source states one.',
            format: 'time',
            kind: 'text',
            name: 'time',
            required: false,
          },
        ],
        gating: false,
        kind: 'object',
        name: 'start_date',
        presence: 'optional',
        required: false,
      },
      {
        concept_ref: 'native.Text',
        description: 'When the offer closes.',
        format: 'date-time',
        gating: true,
        kind: 'prose',
        name: 'closing',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_document': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'As you received it, PDF or Word.',
        file_formats: ['pdf', 'docx', 'xlsx'],
        gating: true,
        kind: 'document',
        name: 'the_nda',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Document',
        description: 'Accounts, statutes, contracts, anything relevant.',
        gating: false,
        item: {
          concept_ref: 'native.Document',
          description: 'Accounts, statutes, contracts, anything relevant.',
          file_formats: ['pdf', 'docx', 'xlsx'],
          kind: 'document',
          required: true,
        },
        kind: 'list',
        name: 'data_room',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_image': {
    fields: [
      {
        concept_ref: 'native.Image',
        description: 'Shown at the top of the report.',
        gating: true,
        kind: 'image',
        name: 'logo',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Image',
        description: 'The one the listing opens on.',
        gating: true,
        kind: 'image',
        name: 'cover_photo',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Image',
        description: 'As many as you have, from any angle.',
        gating: false,
        item: {
          concept_ref: 'native.Image',
          description: 'As many as you have, from any angle.',
          kind: 'image',
          required: true,
        },
        kind: 'list',
        name: 'damage_photos',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Image',
        description: 'All of them: the method picks the best.',
        gating: false,
        item: {
          concept_ref: 'native.Image',
          description: 'All of them: the method picks the best.',
          kind: 'image',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_list': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'Words the summary must cover.',
        gating: false,
        hints: {
          intent: 'label',
        },
        item: {
          concept_ref: 'native.Text',
          description: 'Words the summary must cover.',
          hints: {
            intent: 'label',
          },
          kind: 'text',
          required: true,
        },
        kind: 'list',
        name: 'keywords',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'boards.Bid',
        description: 'Exactly three suppliers to compare.',
        gating: true,
        item: {
          concept_ref: 'boards.Bid',
          description: 'Exactly three suppliers to compare.',
          fields: [
            {
              description: 'Supplier',
              kind: 'text',
              name: 'supplier',
              required: true,
            },
            {
              description: 'Price',
              integer: false,
              kind: 'number',
              name: 'price',
              required: true,
            },
          ],
          kind: 'object',
          required: true,
        },
        item_count: 3,
        kind: 'list',
        name: 'bids',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'boards.ClauseToFind',
        description: 'Each clause type, and whether every contract must have it.',
        gating: false,
        item: {
          concept_ref: 'boards.ClauseToFind',
          description: 'Each clause type, and whether every contract must have it.',
          fields: [
            {
              description: 'Clause type',
              kind: 'text',
              name: 'clause_type',
              required: true,
            },
            {
              description: 'Must have',
              kind: 'boolean',
              name: 'must_have',
              required: true,
            },
            {
              description: 'What to look for',
              kind: 'text',
              name: 'what_to_look_for',
              required: false,
            },
          ],
          kind: 'object',
          required: true,
        },
        kind: 'list',
        name: 'clauses_to_find',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_nested': {
    fields: [
      {
        concept_ref: 'boards.Property',
        description: 'What the visit taught you.',
        fields: [
          {
            concept_ref: 'boards.Address',
            description: 'Address',
            fields: [
              {
                description: 'Street',
                kind: 'text',
                name: 'street',
                required: true,
              },
              {
                description: 'Postcode',
                kind: 'text',
                name: 'postcode',
                required: true,
              },
              {
                description: 'City',
                kind: 'text',
                name: 'city',
                required: true,
              },
            ],
            kind: 'object',
            name: 'address',
            required: true,
          },
          {
            description: 'In square metres.',
            integer: false,
            kind: 'number',
            name: 'surface',
            required: true,
          },
          {
            description: 'Price',
            integer: false,
            kind: 'number',
            name: 'price',
            required: true,
          },
          {
            choices: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
            description: 'Energy rating',
            kind: 'enum',
            name: 'energy_rating',
            required: true,
          },
          {
            description: 'Lift',
            kind: 'boolean',
            name: 'lift',
            required: true,
          },
          {
            concept_ref: 'boards.Room',
            description: 'Rooms',
            item: {
              concept_ref: 'boards.Room',
              description: 'Room',
              fields: [
                {
                  description: 'Room',
                  kind: 'text',
                  name: 'room',
                  required: true,
                },
                {
                  description: 'Surface',
                  integer: false,
                  kind: 'number',
                  name: 'surface',
                  required: true,
                },
                {
                  description: 'Features',
                  kind: 'text',
                  name: 'features',
                  required: false,
                },
              ],
              kind: 'object',
              required: true,
            },
            kind: 'list',
            name: 'rooms',
            required: true,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'property',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'boards.ClaimRecord',
        description: 'The claim as your claims system holds it.',
        fields: [
          {
            description: 'Claim number',
            kind: 'text',
            name: 'claim_number',
            required: true,
          },
          {
            concept_ref: 'boards.Policy',
            description: 'Policy',
            fields: [
              {
                description: 'Holder',
                kind: 'text',
                name: 'holder',
                required: true,
              },
              {
                description: 'Policy number',
                kind: 'text',
                name: 'policy_number',
                required: true,
              },
              {
                choices: ['third_party', 'third_party_fire_theft', 'comprehensive'],
                description: 'Cover',
                kind: 'enum',
                name: 'cover',
                required: true,
              },
            ],
            kind: 'object',
            name: 'policy',
            required: true,
          },
          {
            concept_ref: 'boards.Incident',
            description: 'Incident',
            fields: [
              {
                datetime: false,
                description: 'Date',
                kind: 'date',
                name: 'date',
                required: true,
              },
              {
                description: 'As the driver remembers it.',
                format: 'time',
                kind: 'text',
                name: 'time',
                required: false,
              },
              {
                description: 'Place',
                kind: 'text',
                name: 'place',
                required: true,
              },
              {
                concept_ref: 'boards.Party',
                description: 'Parties',
                item: {
                  concept_ref: 'boards.Party',
                  description: 'Parties',
                  fields: [
                    {
                      description: 'Name',
                      kind: 'text',
                      name: 'name',
                      required: true,
                    },
                    {
                      choices: ['policyholder', 'third_party', 'witness'],
                      description: 'Role',
                      kind: 'enum',
                      name: 'role',
                      required: true,
                    },
                    {
                      description: 'Insurer',
                      kind: 'text',
                      name: 'insurer',
                      required: false,
                    },
                    {
                      description: 'Plate',
                      kind: 'text',
                      name: 'plate',
                      required: false,
                    },
                  ],
                  kind: 'object',
                  required: true,
                },
                kind: 'list',
                name: 'parties',
                required: true,
              },
            ],
            kind: 'object',
            name: 'incident',
            required: true,
          },
          {
            concept_ref: 'boards.DamagedItem',
            description: 'Damaged items',
            item: {
              concept_ref: 'boards.DamagedItem',
              description: 'Damaged item',
              fields: [
                {
                  description: 'Part',
                  kind: 'text',
                  name: 'part',
                  required: true,
                },
                {
                  description: 'Damage',
                  kind: 'text',
                  name: 'damage',
                  required: true,
                },
                {
                  description: "The repairer's quote, in euros.",
                  integer: false,
                  kind: 'number',
                  name: 'quoted',
                  required: true,
                },
              ],
              kind: 'object',
              required: true,
            },
            kind: 'list',
            name: 'damaged_items',
            required: true,
          },
          {
            description: 'Police report filed',
            kind: 'boolean',
            name: 'police_report_filed',
            required: true,
          },
          {
            description: 'Adjuster notes',
            kind: 'text',
            name: 'adjuster_notes',
            required: false,
          },
          {
            description: 'A dict: any keys the claims system adds.',
            kind: 'unknown',
            name: 'extra_data',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'claim_record',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_number': {
    fields: [
      {
        concept_ref: 'native.Number',
        description: 'Differences below it count as a match.',
        gating: true,
        integer: false,
        kind: 'number',
        name: 'tolerance',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Number',
        description: 'How well the candidate fits, 1 to 5.',
        gating: true,
        integer: false,
        kind: 'number',
        maximum: 5,
        minimum: 1,
        name: 'score',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Number',
        description: 'Days the quote stays valid.',
        gating: true,
        integer: false,
        kind: 'number',
        minimum: 1,
        name: 'validity',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Number',
        description: 'A number',
        gating: true,
        hints: {
          intent: 'rating',
        },
        integer: false,
        kind: 'number',
        maximum: 5,
        minimum: 1,
        name: 'rating',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_object': {
    fields: [
      {
        concept_ref: 'boards.Contact',
        description: 'Who the quote goes to.',
        fields: [
          {
            description: 'Name',
            kind: 'text',
            name: 'name',
            required: true,
          },
          {
            description: 'Email',
            kind: 'text',
            name: 'email',
            required: true,
          },
          {
            description: 'Phone',
            kind: 'text',
            name: 'phone',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'contact',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_optional': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: "The company's legal name.",
        gating: true,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'supplier',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'Speeds up the register look-up.',
        gating: false,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'registration_number',
        presence: 'optional',
        required: false,
      },
      {
        choices: ['english', 'french', 'german'],
        concept_ref: 'native.Text',
        description: "The report's language.",
        gating: false,
        kind: 'enum',
        name: 'language',
        presence: 'optional',
        required: false,
      },
      {
        concept_ref: 'boards.Terms',
        description: 'Terms',
        fields: [
          {
            choices: ['30_days', '45_days', '60_days'],
            default_value: '30_days',
            description: 'Payment terms',
            kind: 'enum',
            name: 'payment_terms',
            required: false,
          },
          {
            description: 'Percent off the total.',
            integer: false,
            kind: 'number',
            name: 'discount',
            required: false,
          },
          {
            description: 'PO reference',
            kind: 'text',
            name: 'po_reference',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'terms',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_prose': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: "Your company's positions, numbered: what it accepts, negotiates or refuses.",
        gating: true,
        kind: 'prose',
        name: 'playbook',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Markdown',
        description: 'Anything the report must answer.',
        gating: false,
        kind: 'prose',
        name: 'question',
        presence: 'optional',
        required: false,
      },
      {
        concept_ref: 'native.Text',
        description: 'The post as advertised.',
        gating: true,
        kind: 'prose',
        name: 'job_description',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_text': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: "The company's legal name, as on its registration.",
        gating: true,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'supplier',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'Speeds up the register look-up.',
        gating: false,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'registration_number',
        presence: 'optional',
        required: false,
      },
      {
        concept_ref: 'native.Text',
        description: 'The city.',
        gating: true,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'city',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Time',
        description: 'Orders after it ship the next day.',
        format: 'time',
        gating: true,
        kind: 'text',
        name: 'cut_off_time',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: "One line for the listing's title.",
        gating: true,
        hints: {
          intent: 'label',
        },
        kind: 'text',
        name: 'headline',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'boards.input_unknown': {
    fields: [
      {
        concept_ref: 'native.Dynamic',
        description: 'Material with no set shape: paste JSON or plain text.',
        gating: false,
        kind: 'unknown',
        name: 'anything_else',
        presence: 'optional',
        required: false,
      },
    ],
  },
  'boards.input_yes_no': {
    fields: [
      {
        concept_ref: 'native.YesNo',
        description: 'Also reads the press and court records, which takes longer.',
        gating: true,
        kind: 'boolean',
        name: 'deep_search',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.YesNo',
        description: 'Urgent.',
        gating: false,
        kind: 'boolean',
        name: 'urgent',
        presence: 'optional',
        required: false,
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
  'boards.app_clauses': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.app_speech': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.app_supplier': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_audio': {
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
  'boards.input_audio_many': {
    field: {
      concept_ref: 'native.Transcript',
      description: 'The text of a recording, in segments',
      item: {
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
        required: true,
      },
      kind: 'list',
      name: 'output',
      required: true,
    },
  },
  'boards.input_choice': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_date': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_document': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_image': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_list': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_nested': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_number': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_object': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_optional': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_prose': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_text': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_unknown': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'boards.input_yes_no': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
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
  'boards.app_clauses':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.app_speech': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.app_supplier':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_audio':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_audio_many':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_choice':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_date': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_document':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_image':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_list': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_nested':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_number':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_object':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_optional':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_prose':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_text': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_unknown':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'boards.input_yes_no':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  "The Pipelex Studio canvas's input gallery boards, one carrier pipe per board, with each board's own labels, descriptions, options, bounds and values, so a story and its board compare one to one. A field the board draws with no description carries its label as its description, which the form hides because it only repeats the label.";
