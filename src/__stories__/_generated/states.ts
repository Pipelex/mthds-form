/**
 * Generated from src/__stories__/_structures/states.mthds - DO NOT EDIT.
 *
 * The state axis, factored out of the per-kind catalog: defaults, optionality, presence.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = ['states.defaults', 'states.presence'] as const;

export const CONTRACTS: PipeIOContracts = {
  'states.defaults': {
    inputs: {
      preferences: {
        concept_ref: 'states.Preferences',
        item_count: null,
        json_schema: {
          description: 'How a report should be produced',
          properties: {
            copies: {
              default: 1,
              description: 'How many copies to produce',
              title: 'Copies',
              type: 'integer',
            },
            footnote: {
              anyOf: [
                {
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
              title: 'Recipient',
              type: 'string',
            },
          },
          required: ['recipient'],
          title: 'states.Preferences',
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
  'states.presence': {
    inputs: {
      forced_slot: {
        concept_ref: 'states.Preferences',
        item_count: null,
        json_schema: {
          description: 'How a report should be produced',
          properties: {
            copies: {
              default: 1,
              description: 'How many copies to produce',
              title: 'Copies',
              type: 'integer',
            },
            footnote: {
              anyOf: [
                {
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
              title: 'Recipient',
              type: 'string',
            },
          },
          required: ['recipient'],
          title: 'states.Preferences',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'force',
      },
      optional_slot: {
        concept_ref: 'states.Preferences',
        item_count: null,
        json_schema: {
          description: 'How a report should be produced',
          properties: {
            copies: {
              default: 1,
              description: 'How many copies to produce',
              title: 'Copies',
              type: 'integer',
            },
            footnote: {
              anyOf: [
                {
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
              title: 'Recipient',
              type: 'string',
            },
          },
          required: ['recipient'],
          title: 'states.Preferences',
          type: 'object',
        },
        multiplicity: 'single',
        presence: 'optional',
      },
      plain_slot: {
        concept_ref: 'states.Preferences',
        item_count: null,
        json_schema: {
          description: 'How a report should be produced',
          properties: {
            copies: {
              default: 1,
              description: 'How many copies to produce',
              title: 'Copies',
              type: 'integer',
            },
            footnote: {
              anyOf: [
                {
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
              title: 'Recipient',
              type: 'string',
            },
          },
          required: ['recipient'],
          title: 'states.Preferences',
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
};

export const INPUT_FORM: InputForm = {
  'states.defaults': {
    fields: [
      {
        concept_ref: 'states.Preferences',
        description: 'How a report should be produced',
        fields: [
          {
            description: 'Who the report goes to',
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
            required: false,
          },
          {
            default_value: 1,
            description: 'How many copies to produce',
            integer: true,
            kind: 'number',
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
  'states.presence': {
    fields: [
      {
        concept_ref: 'states.Preferences',
        description: 'How a report should be produced',
        fields: [
          {
            description: 'Who the report goes to',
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
            required: false,
          },
          {
            default_value: 1,
            description: 'How many copies to produce',
            integer: true,
            kind: 'number',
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
            name: 'footnote',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'plain_slot',
        presence: 'plain',
        required: true,
      },
      {
        concept_ref: 'states.Preferences',
        description: 'How a report should be produced',
        fields: [
          {
            description: 'Who the report goes to',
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
            required: false,
          },
          {
            default_value: 1,
            description: 'How many copies to produce',
            integer: true,
            kind: 'number',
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
            name: 'footnote',
            required: false,
          },
        ],
        gating: true,
        kind: 'object',
        name: 'forced_slot',
        presence: 'force',
        required: true,
      },
      {
        concept_ref: 'states.Preferences',
        description: 'How a report should be produced',
        fields: [
          {
            description: 'Who the report goes to',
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
            required: false,
          },
          {
            default_value: 1,
            description: 'How many copies to produce',
            integer: true,
            kind: 'number',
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
            name: 'footnote',
            required: false,
          },
        ],
        gating: false,
        kind: 'object',
        name: 'optional_slot',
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
  'states.defaults': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'states.presence': {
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
  'states.defaults': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'states.presence': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  'A concept exercising the field-level state axis: defaults, choices, optionality.';
