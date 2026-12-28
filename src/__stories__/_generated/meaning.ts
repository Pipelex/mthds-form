/**
 * Generated from src/__stories__/_structures/meaning.mthds - DO NOT EDIT.
 *
 * What a method's meaning draws (MTHDS 9.2.0), one carrier per control or result element: a slot's unit, bounds, lengths, format and examples, stated on the slot itself in the expanded slot form; options with words and tones, patterns and the part hints, stated on the structures; the intent hints on both; and the role hints on the slots of the two role-layout carriers. The output carriers carry a 'run' block, so `make fixtures-runs ONLY=meaning` buys their payloads; their run notes are the ones the results and tables cases run, so the records come back with the same figures.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = [
  'meaning.amount_in_euros',
  'meaning.area_in_m2',
  'meaning.capped_and_question',
  'meaning.code_input',
  'meaning.described_options',
  'meaning.formats',
  'meaning.identifiers',
  'meaning.invoice',
  'meaning.itinerary',
  'meaning.links_checked',
  'meaning.photo_first',
  'meaning.rating_scale',
  'meaning.roles',
  'meaning.roles_folded',
  'meaning.scan_flow',
  'meaning.screenshot_paste',
  'meaning.sentiment',
  'meaning.share_in_percent',
  'meaning.webpage_link',
  'meaning.webpage_list',
] as const;

export const CONTRACTS: PipeIOContracts = {
  'meaning.amount_in_euros': {
    inputs: {
      amount: {
        concept_ref: 'meaning.Amount',
        item_count: null,
        json_schema: {
          description: 'An amount of money, in euros',
          properties: {
            number: {
              anyOf: [
                {
                  examples: [250, 1200, 4800],
                  maximum: 50000,
                  minimum: 0,
                  type: 'integer',
                },
                {
                  examples: [250, 1200, 4800],
                  maximum: 50000,
                  minimum: 0,
                  type: 'number',
                },
              ],
              description: 'The number',
              title: 'Number',
            },
          },
          required: ['number'],
          title: 'meaning.Amount',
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
  'meaning.area_in_m2': {
    inputs: {
      area: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  exclusiveMinimum: 0,
                  maximum: 500,
                  type: 'integer',
                },
                {
                  exclusiveMinimum: 0,
                  maximum: 500,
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
  'meaning.capped_and_question': {
    inputs: {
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
                  examples: ['Quarterly results beat forecasts', 'New office opens in Lyon'],
                  maxLength: 60,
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
                  minLength: 10,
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
  'meaning.code_input': {
    inputs: {
      snippet: {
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
  'meaning.described_options': {
    inputs: {
      preferences: {
        concept_ref: 'meaning.Preferences',
        item_count: null,
        json_schema: {
          description: 'How a report should be produced',
          properties: {
            copies: {
              default: 1,
              description: 'How many copies to produce',
              maximum: 20,
              minimum: 1,
              title: 'Copies',
              type: 'integer',
            },
            footnote: {
              anyOf: [
                {
                  maxLength: 120,
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'An optional footnote',
              title: 'Footnote',
            },
            format: {
              default: 'pdf',
              description: 'Output format',
              enum: ['pdf', 'html', 'markdown'],
              title: 'Format',
              type: 'string',
            },
            include_raw: {
              default: false,
              description: 'Attach the raw data too',
              title: 'Include Raw',
              type: 'boolean',
            },
            recipient: {
              description: 'Who the report goes to',
              format: 'email',
              title: 'Recipient',
              type: 'string',
            },
          },
          required: ['recipient'],
          title: 'meaning.Preferences',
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
  'meaning.formats': {
    inputs: {
      contact: {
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
                  examples: ['ada@example.org'],
                  format: 'email',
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
      meet_at: {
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
        presence: 'optional',
      },
      website: {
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
                  format: 'uri',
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
        presence: 'force',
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
  'meaning.identifiers': {
    inputs: {
      account: {
        concept_ref: 'meaning.BankDetails',
        item_count: null,
        json_schema: {
          description: 'Where a payment is sent',
          properties: {
            holder: {
              default: 'Boutique Exemple SAS',
              description: 'Who holds the account',
              title: 'Holder',
              type: 'string',
            },
            iban: {
              description: 'The account number',
              examples: ['FR7630006000011234567890189'],
              pattern: '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$',
              title: 'Iban',
              type: 'string',
            },
          },
          required: ['iban'],
          title: 'meaning.BankDetails',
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
  'meaning.invoice': {
    inputs: {
      note: {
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
      concept_ref: 'meaning.Invoice',
      item_count: null,
      json_schema: {
        $defs: {
          meaning__LineItem: {
            description: 'One billable line of an invoice',
            properties: {
              label: {
                description: 'What was sold',
                title: 'Label',
                type: 'string',
              },
              quantity: {
                description: 'How many units',
                title: 'Quantity',
                type: 'integer',
              },
              unit_price: {
                description: 'Price of one unit',
                title: 'Unit Price',
                type: 'number',
              },
            },
            required: ['label', 'quantity', 'unit_price'],
            title: 'meaning__LineItem',
            type: 'object',
          },
        },
        description: 'A commercial invoice',
        properties: {
          issued_on: {
            description: 'The date it was issued',
            format: 'date',
            title: 'Issued On',
            type: 'string',
          },
          lines: {
            description: 'The billable lines',
            items: {
              $ref: '#/$defs/meaning__LineItem',
            },
            title: 'Lines',
            type: 'array',
          },
          paid: {
            anyOf: [
              {
                type: 'boolean',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description: 'Whether it has been settled',
            title: 'Paid',
          },
          reference: {
            description: 'The invoice reference',
            title: 'Reference',
            type: 'string',
          },
          total: {
            description: 'Total amount due',
            title: 'Total',
            type: 'number',
          },
        },
        required: ['reference', 'issued_on', 'total', 'lines'],
        title: 'meaning.Invoice',
        type: 'object',
      },
      multiplicity: 'single',
      optional: false,
    },
  },
  'meaning.itinerary': {
    inputs: {
      request: {
        concept_ref: 'meaning.TripRequest',
        item_count: null,
        json_schema: {
          description: 'What the planner needs to draft an itinerary',
          properties: {
            arriving_on: {
              description: 'The day they arrive',
              format: 'date',
              title: 'Arriving On',
              type: 'string',
            },
            budget: {
              description: 'The total budget for the whole trip',
              minimum: 0,
              title: 'Budget',
              type: 'number',
            },
            city: {
              description: 'The city',
              title: 'City',
              type: 'string',
            },
            leaving_on: {
              description: 'The day they leave',
              format: 'date',
              title: 'Leaving On',
              type: 'string',
            },
            notes: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Anything else the planner should know',
              title: 'Notes',
            },
            pace: {
              description: 'How full the days should be',
              enum: ['slow', 'balanced', 'packed'],
              title: 'Pace',
              type: 'string',
            },
            title: {
              description: 'A name for the trip',
              title: 'Title',
              type: 'string',
            },
            travellers: {
              description: 'How many people are going',
              maximum: 12,
              minimum: 1,
              title: 'Travellers',
              type: 'integer',
            },
          },
          required: ['title', 'city', 'arriving_on', 'leaving_on', 'travellers', 'budget', 'pace'],
          title: 'meaning.TripRequest',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
    },
    output: {
      concept_ref: 'meaning.Itinerary',
      item_count: null,
      json_schema: {
        $defs: {
          meaning__CostLine: {
            description: "One line of the trip's estimated cost",
            properties: {
              amount: {
                description: 'The estimated amount',
                title: 'Amount',
                type: 'number',
              },
              category: {
                description: 'What the money goes on',
                enum: ['stay', 'food', 'tickets', 'transport', 'buffer'],
                title: 'Category',
                type: 'string',
              },
            },
            required: ['category', 'amount'],
            title: 'meaning__CostLine',
            type: 'object',
          },
          meaning__DayPlan: {
            description: 'One day of the trip',
            properties: {
              afternoon: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'What to do in the afternoon',
                title: 'Afternoon',
              },
              day: {
                description: 'The day',
                format: 'date',
                title: 'Day',
                type: 'string',
              },
              evening: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'What to do in the evening',
                title: 'Evening',
              },
              midday: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'Where and what to eat at midday',
                title: 'Midday',
              },
              morning: {
                anyOf: [
                  {
                    type: 'string',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'What to do in the morning',
                title: 'Morning',
              },
              title: {
                description: 'What the day is about, in a few words',
                title: 'Title',
                type: 'string',
              },
            },
            required: ['day', 'title'],
            title: 'meaning__DayPlan',
            type: 'object',
          },
        },
        description: 'A day-by-day plan for a trip, with its estimated cost',
        properties: {
          costs: {
            description: 'The estimated cost, by category',
            items: {
              $ref: '#/$defs/meaning__CostLine',
            },
            title: 'Costs',
            type: 'array',
          },
          currency: {
            description: 'The currency of every amount',
            title: 'Currency',
            type: 'string',
          },
          days: {
            description: 'The plan for each day, in order',
            items: {
              $ref: '#/$defs/meaning__DayPlan',
            },
            title: 'Days',
            type: 'array',
          },
          estimated_total: {
            description: 'The estimated total cost of the trip',
            title: 'Estimated Total',
            type: 'number',
          },
          overview: {
            description: 'The plan in two or three sentences',
            title: 'Overview',
            type: 'string',
          },
          practical_notes: {
            anyOf: [
              {
                items: {
                  type: 'string',
                },
                type: 'array',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description: 'Notes for getting around and staying comfortable',
            title: 'Practical Notes',
          },
          title: {
            description: "The trip's name",
            title: 'Title',
            type: 'string',
          },
        },
        required: ['title', 'overview', 'days', 'costs', 'estimated_total', 'currency'],
        title: 'meaning.Itinerary',
        type: 'object',
      },
      multiplicity: 'single',
      optional: false,
    },
  },
  'meaning.links_checked': {
    inputs: {
      note: {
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
      concept_ref: 'meaning.LinkCheck',
      item_count: null,
      json_schema: {
        $defs: {
          meaning__LinkCheck: {
            description: 'One checked link',
            properties: {
              checked_on: {
                description: 'When it was checked',
                format: 'date',
                title: 'Checked On',
                type: 'string',
              },
              response_ms: {
                description: 'How long the page took to answer',
                title: 'Response Ms',
                type: 'integer',
              },
              status: {
                description: 'What the check found',
                enum: ['up', 'redirect', 'down'],
                title: 'Status',
                type: 'string',
              },
              url: {
                description:
                  "The page's full address, exactly as it would be pasted into a browser",
                format: 'uri',
                title: 'Url',
                type: 'string',
              },
            },
            required: ['url', 'status', 'checked_on', 'response_ms'],
            title: 'meaning__LinkCheck',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              $ref: '#/$defs/meaning__LinkCheck',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[meaning__LinkCheck]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
  'meaning.photo_first': {
    inputs: {
      picture: {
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
  'meaning.rating_scale': {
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
  'meaning.roles': {
    inputs: {
      invoice: {
        concept_ref: 'meaning.Invoice',
        item_count: null,
        json_schema: {
          $defs: {
            meaning__LineItem: {
              description: 'One billable line of an invoice',
              properties: {
                label: {
                  description: 'What was sold',
                  title: 'Label',
                  type: 'string',
                },
                quantity: {
                  description: 'How many units',
                  title: 'Quantity',
                  type: 'integer',
                },
                unit_price: {
                  description: 'Price of one unit',
                  title: 'Unit Price',
                  type: 'number',
                },
              },
              required: ['label', 'quantity', 'unit_price'],
              title: 'meaning__LineItem',
              type: 'object',
            },
          },
          description: 'A commercial invoice',
          properties: {
            issued_on: {
              description: 'The date it was issued',
              format: 'date',
              title: 'Issued On',
              type: 'string',
            },
            lines: {
              description: 'The billable lines',
              items: {
                $ref: '#/$defs/meaning__LineItem',
              },
              title: 'Lines',
              type: 'array',
            },
            paid: {
              anyOf: [
                {
                  type: 'boolean',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Whether it has been settled',
              title: 'Paid',
            },
            reference: {
              description: 'The invoice reference',
              title: 'Reference',
              type: 'string',
            },
            total: {
              description: 'Total amount due',
              title: 'Total',
              type: 'number',
            },
          },
          required: ['reference', 'issued_on', 'total', 'lines'],
          title: 'meaning.Invoice',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'plain',
      },
      source: {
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
  'meaning.roles_folded': {
    inputs: {
      inspiration: {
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
        presence: 'optional',
      },
      request: {
        concept_ref: 'meaning.TripRequest',
        item_count: null,
        json_schema: {
          description: 'What the planner needs to draft an itinerary',
          properties: {
            arriving_on: {
              description: 'The day they arrive',
              format: 'date',
              title: 'Arriving On',
              type: 'string',
            },
            budget: {
              description: 'The total budget for the whole trip',
              minimum: 0,
              title: 'Budget',
              type: 'number',
            },
            city: {
              description: 'The city',
              title: 'City',
              type: 'string',
            },
            leaving_on: {
              description: 'The day they leave',
              format: 'date',
              title: 'Leaving On',
              type: 'string',
            },
            notes: {
              anyOf: [
                {
                  type: 'string',
                },
                {
                  type: 'null',
                },
              ],
              default: null,
              description: 'Anything else the planner should know',
              title: 'Notes',
            },
            pace: {
              description: 'How full the days should be',
              enum: ['slow', 'balanced', 'packed'],
              title: 'Pace',
              type: 'string',
            },
            title: {
              description: 'A name for the trip',
              title: 'Title',
              type: 'string',
            },
            travellers: {
              description: 'How many people are going',
              maximum: 12,
              minimum: 1,
              title: 'Travellers',
              type: 'integer',
            },
          },
          required: ['title', 'city', 'arriving_on', 'leaving_on', 'travellers', 'budget', 'pace'],
          title: 'meaning.TripRequest',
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
  'meaning.scan_flow': {
    inputs: {
      attachment: {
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
  'meaning.screenshot_paste': {
    inputs: {
      picture: {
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
  'meaning.sentiment': {
    inputs: {
      note: {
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
      concept_ref: 'meaning.Sentiment',
      item_count: null,
      json_schema: {
        description: 'How positive a piece of writing is',
        properties: {
          confidence: {
            description: 'How sure the model is, from 0 to 1',
            maximum: 1,
            minimum: 0,
            title: 'Confidence',
            type: 'number',
          },
          label: {
            description: 'The overall verdict',
            enum: ['positive', 'neutral', 'negative'],
            title: 'Label',
            type: 'string',
          },
          rationale: {
            anyOf: [
              {
                type: 'string',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description: 'Why it landed there',
            title: 'Rationale',
          },
        },
        required: ['label', 'confidence'],
        title: 'meaning.Sentiment',
        type: 'object',
      },
      multiplicity: 'single',
      optional: false,
    },
  },
  'meaning.share_in_percent': {
    inputs: {
      share: {
        concept_ref: 'native.Number',
        item_count: null,
        json_schema: {
          description: 'A number',
          properties: {
            number: {
              anyOf: [
                {
                  maximum: 100,
                  minimum: 0,
                  type: 'integer',
                },
                {
                  maximum: 100,
                  minimum: 0,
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
  'meaning.webpage_link': {
    inputs: {
      page: {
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
  'meaning.webpage_list': {
    inputs: {
      pages: {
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
  'meaning.amount_in_euros': {
    fields: [
      {
        concept_ref: 'meaning.Amount',
        description: 'An amount of money, in euros',
        examples: [250, 1200, 4800],
        gating: true,
        integer: false,
        kind: 'number',
        maximum: 50000,
        minimum: 0,
        name: 'amount',
        presence: 'plain',
        refines: ['native.Number'],
        required: true,
        unit: 'EUR',
      },
    ],
  },
  'meaning.area_in_m2': {
    fields: [
      {
        concept_ref: 'native.Number',
        description: 'A number',
        exclusive_minimum: 0,
        gating: true,
        integer: false,
        kind: 'number',
        maximum: 500,
        name: 'area',
        presence: 'plain',
        required: true,
        unit: 'm2',
      },
    ],
  },
  'meaning.capped_and_question': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        examples: ['Quarterly results beat forecasts', 'New office opens in Lyon'],
        gating: true,
        kind: 'prose',
        max_length: 60,
        name: 'headline',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        hints: {
          intent: 'question',
        },
        kind: 'prose',
        min_length: 10,
        name: 'question',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.code_input': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        hints: {
          intent: 'code',
        },
        kind: 'prose',
        name: 'snippet',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.described_options': {
    fields: [
      {
        concept_ref: 'meaning.Preferences',
        description: 'How a report should be produced',
        fields: [
          {
            description: 'Who the report goes to',
            format: 'email',
            kind: 'text',
            name: 'recipient',
            required: true,
          },
          {
            choices: ['pdf', 'html', 'markdown'],
            default_value: 'pdf',
            description: 'Output format',
            kind: 'enum',
            name: 'format',
            options: [
              {
                description: 'A fixed page, ready to print or sign.',
                label: 'PDF',
                value: 'pdf',
              },
              {
                description: 'Opens in any browser; reflows on a phone.',
                label: 'Web page',
                value: 'html',
              },
              {
                description: 'Plain text with light formatting, for an editor.',
                label: 'Markdown',
                tone: 'caution',
                value: 'markdown',
              },
            ],
            required: false,
          },
          {
            default_value: 1,
            description: 'How many copies to produce',
            hints: {
              intent: 'quantity',
            },
            integer: true,
            kind: 'number',
            maximum: 20,
            minimum: 1,
            name: 'copies',
            required: false,
          },
          {
            default_value: false,
            description: 'Attach the raw data too',
            kind: 'boolean',
            name: 'include_raw',
            required: false,
          },
          {
            description: 'An optional footnote',
            kind: 'text',
            max_length: 120,
            name: 'footnote',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'preferences',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.formats': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        examples: ['ada@example.org'],
        format: 'email',
        gating: true,
        kind: 'prose',
        name: 'contact',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Text',
        description: 'A text',
        format: 'uri',
        gating: true,
        kind: 'prose',
        name: 'website',
        presence: 'force',
        required: true,
      },
      {
        concept_ref: 'native.Time',
        description:
          'A time of day, optionally with a UTC offset — as precise as its source states.',
        format: 'time',
        gating: false,
        kind: 'text',
        name: 'meet_at',
        presence: 'optional',
        required: false,
      },
    ],
  },
  'meaning.identifiers': {
    fields: [
      {
        concept_ref: 'meaning.BankDetails',
        description: 'Where a payment is sent',
        fields: [
          {
            default_value: 'Boutique Exemple SAS',
            description: 'Who holds the account',
            kind: 'text',
            name: 'holder',
            required: false,
          },
          {
            description: 'The account number',
            examples: ['FR7630006000011234567890189'],
            hints: {
              intent: 'identifier',
            },
            kind: 'text',
            name: 'iban',
            pattern: '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$',
            required: true,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'account',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.invoice': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'note',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.itinerary': {
    fields: [
      {
        concept_ref: 'meaning.TripRequest',
        description: 'What the planner needs to draft an itinerary',
        fields: [
          {
            description: 'A name for the trip',
            hints: {
              intent: 'label',
            },
            kind: 'text',
            name: 'title',
            required: true,
          },
          {
            description: 'The city',
            hints: {
              intent: 'label',
            },
            kind: 'text',
            name: 'city',
            required: true,
          },
          {
            datetime: false,
            description: 'The day they arrive',
            kind: 'date',
            name: 'arriving_on',
            required: true,
          },
          {
            datetime: false,
            description: 'The day they leave',
            kind: 'date',
            name: 'leaving_on',
            required: true,
          },
          {
            description: 'How many people are going',
            hints: {
              intent: 'quantity',
            },
            integer: true,
            kind: 'number',
            maximum: 12,
            minimum: 1,
            name: 'travellers',
            required: true,
          },
          {
            description: 'The total budget for the whole trip',
            integer: false,
            kind: 'number',
            minimum: 0,
            name: 'budget',
            required: true,
            unit: 'EUR',
          },
          {
            choices: ['slow', 'balanced', 'packed'],
            description: 'How full the days should be',
            kind: 'enum',
            name: 'pace',
            options: [
              {
                description: 'One thing a day, long meals.',
                label: 'Slow',
                value: 'slow',
              },
              {
                description: 'A morning and an afternoon plan.',
                label: 'Balanced',
                value: 'balanced',
              },
              {
                description: 'Every hour used.',
                label: 'Packed',
                value: 'packed',
              },
            ],
            required: true,
          },
          {
            description: 'Anything else the planner should know',
            hints: {
              intent: 'question',
            },
            kind: 'prose',
            name: 'notes',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'request',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.links_checked': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'note',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.photo_first': {
    fields: [
      {
        concept_ref: 'native.Image',
        description: 'An image',
        gating: true,
        hints: {
          intent: 'photo',
        },
        kind: 'image',
        name: 'picture',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.rating_scale': {
    fields: [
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
  'meaning.roles': {
    fields: [
      {
        concept_ref: 'meaning.Invoice',
        description: 'A commercial invoice',
        fields: [
          {
            description: 'The invoice reference',
            hints: {
              part: 'title',
            },
            kind: 'text',
            name: 'reference',
            required: true,
          },
          {
            datetime: false,
            description: 'The date it was issued',
            kind: 'date',
            name: 'issued_on',
            required: true,
          },
          {
            description: 'Total amount due',
            hints: {
              part: 'metric',
            },
            integer: false,
            kind: 'number',
            name: 'total',
            required: true,
            unit: 'EUR',
          },
          {
            description: 'Whether it has been settled',
            kind: 'boolean',
            name: 'paid',
            required: false,
          },
          {
            concept_ref: 'meaning.LineItem',
            description: 'The billable lines',
            item: {
              concept_ref: 'meaning.LineItem',
              description: 'One billable line of an invoice',
              fields: [
                {
                  description: 'What was sold',
                  kind: 'text',
                  name: 'label',
                  required: true,
                },
                {
                  aggregate: 'sum',
                  description: 'How many units',
                  hints: {
                    intent: 'quantity',
                  },
                  integer: true,
                  kind: 'number',
                  name: 'quantity',
                  required: true,
                },
                {
                  description: 'Price of one unit',
                  integer: false,
                  kind: 'number',
                  name: 'unit_price',
                  required: true,
                  unit: 'EUR',
                },
              ],
              kind: 'object',
              required: true,
            },
            kind: 'list',
            name: 'lines',
            required: true,
          },
        ],
        gating: true,
        hints: {
          role: 'context',
        },
        kind: 'object',
        name: 'invoice',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Document',
        description: 'A document',
        gating: true,
        hints: {
          role: 'subject',
        },
        kind: 'document',
        name: 'source',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.roles_folded': {
    fields: [
      {
        concept_ref: 'meaning.TripRequest',
        description: 'What the planner needs to draft an itinerary',
        fields: [
          {
            description: 'A name for the trip',
            hints: {
              intent: 'label',
            },
            kind: 'text',
            name: 'title',
            required: true,
          },
          {
            description: 'The city',
            hints: {
              intent: 'label',
            },
            kind: 'text',
            name: 'city',
            required: true,
          },
          {
            datetime: false,
            description: 'The day they arrive',
            kind: 'date',
            name: 'arriving_on',
            required: true,
          },
          {
            datetime: false,
            description: 'The day they leave',
            kind: 'date',
            name: 'leaving_on',
            required: true,
          },
          {
            description: 'How many people are going',
            hints: {
              intent: 'quantity',
            },
            integer: true,
            kind: 'number',
            maximum: 12,
            minimum: 1,
            name: 'travellers',
            required: true,
          },
          {
            description: 'The total budget for the whole trip',
            integer: false,
            kind: 'number',
            minimum: 0,
            name: 'budget',
            required: true,
            unit: 'EUR',
          },
          {
            choices: ['slow', 'balanced', 'packed'],
            description: 'How full the days should be',
            kind: 'enum',
            name: 'pace',
            options: [
              {
                description: 'One thing a day, long meals.',
                label: 'Slow',
                value: 'slow',
              },
              {
                description: 'A morning and an afternoon plan.',
                label: 'Balanced',
                value: 'balanced',
              },
              {
                description: 'Every hour used.',
                label: 'Packed',
                value: 'packed',
              },
            ],
            required: true,
          },
          {
            description: 'Anything else the planner should know',
            hints: {
              intent: 'question',
            },
            kind: 'prose',
            name: 'notes',
            required: false,
          },
        ],
        gating: true,
        hints: {
          role: 'subject',
        },
        kind: 'object',
        name: 'request',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'native.Image',
        description: 'An image',
        gating: false,
        hints: {
          role: 'reference',
        },
        kind: 'image',
        name: 'inspiration',
        presence: 'optional',
        required: false,
      },
    ],
  },
  'meaning.scan_flow': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'A document',
        gating: true,
        hints: {
          intent: 'scan',
        },
        kind: 'document',
        name: 'attachment',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.screenshot_paste': {
    fields: [
      {
        concept_ref: 'native.Image',
        description: 'An image',
        gating: true,
        hints: {
          intent: 'screenshot',
        },
        kind: 'image',
        name: 'picture',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.sentiment': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'note',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.share_in_percent': {
    fields: [
      {
        concept_ref: 'native.Number',
        description: 'A number',
        gating: true,
        integer: false,
        kind: 'number',
        maximum: 100,
        minimum: 0,
        name: 'share',
        presence: 'plain',
        required: true,
        unit: 'percent',
      },
    ],
  },
  'meaning.webpage_link': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'A document',
        gating: true,
        hints: {
          intent: 'webpage',
        },
        kind: 'document',
        name: 'page',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'meaning.webpage_list': {
    fields: [
      {
        concept_ref: 'native.Document',
        description: 'A document',
        gating: false,
        hints: {
          intent: 'webpage',
        },
        item: {
          concept_ref: 'native.Document',
          description: 'A document',
          hints: {
            intent: 'webpage',
          },
          kind: 'document',
          required: true,
        },
        kind: 'list',
        name: 'pages',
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
  'meaning.amount_in_euros': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.area_in_m2': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.capped_and_question': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.code_input': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.described_options': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.formats': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.identifiers': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.invoice': {
    field: {
      concept_ref: 'meaning.Invoice',
      description: 'A commercial invoice',
      fields: [
        {
          description: 'The invoice reference',
          hints: {
            part: 'title',
          },
          kind: 'text',
          name: 'reference',
          required: true,
        },
        {
          datetime: false,
          description: 'The date it was issued',
          kind: 'date',
          name: 'issued_on',
          required: true,
        },
        {
          description: 'Total amount due',
          hints: {
            part: 'metric',
          },
          integer: false,
          kind: 'number',
          name: 'total',
          required: true,
          unit: 'EUR',
        },
        {
          description: 'Whether it has been settled',
          kind: 'boolean',
          name: 'paid',
          required: false,
        },
        {
          concept_ref: 'meaning.LineItem',
          description: 'The billable lines',
          item: {
            concept_ref: 'meaning.LineItem',
            description: 'One billable line of an invoice',
            fields: [
              {
                description: 'What was sold',
                kind: 'text',
                name: 'label',
                required: true,
              },
              {
                aggregate: 'sum',
                description: 'How many units',
                hints: {
                  intent: 'quantity',
                },
                integer: true,
                kind: 'number',
                name: 'quantity',
                required: true,
              },
              {
                description: 'Price of one unit',
                integer: false,
                kind: 'number',
                name: 'unit_price',
                required: true,
                unit: 'EUR',
              },
            ],
            kind: 'object',
            required: true,
          },
          kind: 'list',
          name: 'lines',
          required: true,
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
  'meaning.itinerary': {
    field: {
      concept_ref: 'meaning.Itinerary',
      description: 'A day-by-day plan for a trip, with its estimated cost',
      fields: [
        {
          description: "The trip's name",
          hints: {
            part: 'title',
          },
          kind: 'text',
          name: 'title',
          required: true,
        },
        {
          description: 'The plan in two or three sentences',
          hints: {
            part: 'summary',
          },
          kind: 'text',
          name: 'overview',
          required: true,
        },
        {
          concept_ref: 'meaning.DayPlan',
          description: 'The plan for each day, in order',
          item: {
            concept_ref: 'meaning.DayPlan',
            description: 'One day of the trip',
            fields: [
              {
                datetime: false,
                description: 'The day',
                kind: 'date',
                name: 'day',
                required: true,
              },
              {
                description: 'What the day is about, in a few words',
                hints: {
                  part: 'title',
                },
                kind: 'text',
                name: 'title',
                required: true,
              },
              {
                description: 'What to do in the morning',
                hints: {
                  part: 'summary',
                },
                kind: 'text',
                name: 'morning',
                required: false,
              },
              {
                description: 'Where and what to eat at midday',
                kind: 'text',
                name: 'midday',
                required: false,
              },
              {
                description: 'What to do in the afternoon',
                kind: 'text',
                name: 'afternoon',
                required: false,
              },
              {
                description: 'What to do in the evening',
                kind: 'text',
                name: 'evening',
                required: false,
              },
            ],
            kind: 'object',
            required: true,
          },
          kind: 'list',
          name: 'days',
          required: true,
        },
        {
          concept_ref: 'meaning.CostLine',
          description: 'The estimated cost, by category',
          item: {
            concept_ref: 'meaning.CostLine',
            description: "One line of the trip's estimated cost",
            fields: [
              {
                choices: ['stay', 'food', 'tickets', 'transport', 'buffer'],
                description: 'What the money goes on',
                kind: 'enum',
                name: 'category',
                required: true,
              },
              {
                aggregate: 'sum',
                description: 'The estimated amount',
                integer: false,
                kind: 'number',
                name: 'amount',
                required: true,
                unit: 'EUR',
              },
            ],
            kind: 'object',
            required: true,
          },
          kind: 'list',
          name: 'costs',
          required: true,
        },
        {
          description: 'The estimated total cost of the trip',
          hints: {
            part: 'metric',
          },
          integer: false,
          kind: 'number',
          name: 'estimated_total',
          required: true,
          unit: 'EUR',
        },
        {
          description: 'The currency of every amount',
          kind: 'text',
          name: 'currency',
          required: true,
        },
        {
          description: 'Notes for getting around and staying comfortable',
          item: {
            kind: 'text',
            required: true,
          },
          kind: 'list',
          name: 'practical_notes',
          required: false,
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
  'meaning.links_checked': {
    field: {
      concept_ref: 'meaning.LinkCheck',
      description: 'One checked link',
      item: {
        concept_ref: 'meaning.LinkCheck',
        description: 'One checked link',
        fields: [
          {
            description: "The page's full address, exactly as it would be pasted into a browser",
            format: 'uri',
            hints: {
              part: 'title',
            },
            kind: 'text',
            name: 'url',
            required: true,
          },
          {
            choices: ['up', 'redirect', 'down'],
            description: 'What the check found',
            hints: {
              part: 'verdict',
            },
            kind: 'enum',
            name: 'status',
            options: [
              {
                label: 'Up',
                tone: 'positive',
                value: 'up',
              },
              {
                label: 'Redirect',
                tone: 'caution',
                value: 'redirect',
              },
              {
                label: 'Down',
                tone: 'negative',
                value: 'down',
              },
            ],
            required: true,
          },
          {
            datetime: false,
            description: 'When it was checked',
            kind: 'date',
            name: 'checked_on',
            required: true,
          },
          {
            aggregate: 'average',
            description: 'How long the page took to answer',
            hints: {
              part: 'metric',
            },
            integer: true,
            kind: 'number',
            name: 'response_ms',
            required: true,
            unit: 'ms',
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
  'meaning.photo_first': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.rating_scale': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.roles': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.roles_folded': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.scan_flow': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.screenshot_paste': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.sentiment': {
    field: {
      concept_ref: 'meaning.Sentiment',
      description: 'How positive a piece of writing is',
      fields: [
        {
          choices: ['positive', 'neutral', 'negative'],
          description: 'The overall verdict',
          hints: {
            part: 'verdict',
          },
          kind: 'enum',
          name: 'label',
          options: [
            {
              label: 'Positive',
              tone: 'positive',
              value: 'positive',
            },
            {
              label: 'Neutral',
              tone: 'neutral',
              value: 'neutral',
            },
            {
              label: 'Negative',
              tone: 'negative',
              value: 'negative',
            },
          ],
          required: true,
        },
        {
          description: 'How sure the model is, from 0 to 1',
          integer: false,
          kind: 'number',
          maximum: 1,
          minimum: 0,
          name: 'confidence',
          required: true,
        },
        {
          description: 'Why it landed there',
          hints: {
            intent: 'prose',
            part: 'summary',
          },
          kind: 'prose',
          name: 'rationale',
          required: false,
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
  'meaning.share_in_percent': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.webpage_link': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'meaning.webpage_list': {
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
  'meaning.amount_in_euros':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.area_in_m2':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.capped_and_question':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.code_input':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.described_options':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.formats': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.identifiers':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.invoice': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.itinerary': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.links_checked':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.photo_first':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.rating_scale':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.roles': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.roles_folded':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.scan_flow': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.screenshot_paste':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.sentiment': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.share_in_percent':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.webpage_link':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'meaning.webpage_list':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  "What a method states about the meaning of its values (MTHDS 9.2.0): units, bounds, formats, lengths, patterns and examples, options with words and tones, and the intent, role and part hints. The facts of a slot are the slot spec's; the facts of a field are written here, on the structures.";
