/**
 * Generated from src/__stories__/_structures/tables.mthds - DO NOT EDIT.
 *
 * Record lists whose values press on the table's own rules rather than on the choice of a table. A link checker's report is a table whose name column holds web addresses: each one a single token, and some of them longer than any panel is wide, which is the value the name cell has to wrap without widening the table. A services contract's clauses are a table of four columns of full sentences, run once in English and once in French, whose long words are what a column that wraps must still fit. Every pipe runs for real. An invoice's lines checked against their purchase order are a table whose finding is a toned choice, each option drawn as a badge in its tone, and the longest option's words are wider than the column a narrow panel leaves it.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = [
  'tables.clauses',
  'tables.clauses_fr',
  'tables.line_checks',
  'tables.links',
] as const;

export const CONTRACTS: PipeIOContracts = {
  'tables.clauses': {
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
      concept_ref: 'tables.Clause',
      item_count: null,
      json_schema: {
        $defs: {
          tables__Clause: {
            description:
              'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
            properties: {
              exception: {
                description: 'When the obligation does not apply, in one full sentence',
                title: 'Exception',
                type: 'string',
              },
              obligation: {
                description: 'What the clause obliges a party to do, in one or two full sentences',
                title: 'Obligation',
                type: 'string',
              },
              remedy: {
                description:
                  'What happens when the obligation is not met, in one or two full sentences',
                title: 'Remedy',
                type: 'string',
              },
              subject: {
                description: 'What the clause is about, in a few words',
                title: 'Subject',
                type: 'string',
              },
            },
            required: ['subject', 'obligation', 'exception', 'remedy'],
            title: 'tables__Clause',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              $ref: '#/$defs/tables__Clause',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[tables__Clause]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
  'tables.clauses_fr': {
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
      concept_ref: 'tables.Clause',
      item_count: null,
      json_schema: {
        $defs: {
          tables__Clause: {
            description:
              'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
            properties: {
              exception: {
                description: 'When the obligation does not apply, in one full sentence',
                title: 'Exception',
                type: 'string',
              },
              obligation: {
                description: 'What the clause obliges a party to do, in one or two full sentences',
                title: 'Obligation',
                type: 'string',
              },
              remedy: {
                description:
                  'What happens when the obligation is not met, in one or two full sentences',
                title: 'Remedy',
                type: 'string',
              },
              subject: {
                description: 'What the clause is about, in a few words',
                title: 'Subject',
                type: 'string',
              },
            },
            required: ['subject', 'obligation', 'exception', 'remedy'],
            title: 'tables__Clause',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              $ref: '#/$defs/tables__Clause',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[tables__Clause]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
  'tables.line_checks': {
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
      concept_ref: 'tables.LineCheck',
      item_count: null,
      json_schema: {
        $defs: {
          tables__LineCheck: {
            description:
              "One line of a supplier's invoice checked against its purchase order — a record whose finding is a toned choice, some of whose options' words are longer than a narrow column is wide",
            properties: {
              amount: {
                description: 'What the line bills, in euros',
                title: 'Amount',
                type: 'number',
              },
              finding: {
                description: 'What the check found',
                enum: ['matches', 'price_differs', 'not_ordered'],
                title: 'Finding',
                type: 'string',
              },
              item: {
                description: 'What the line bills for, in a few words',
                maxLength: 60,
                title: 'Item',
                type: 'string',
              },
            },
            required: ['item', 'amount', 'finding'],
            title: 'tables__LineCheck',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              $ref: '#/$defs/tables__LineCheck',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[tables__LineCheck]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
  'tables.links': {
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
      concept_ref: 'tables.Link',
      item_count: null,
      json_schema: {
        $defs: {
          tables__Link: {
            description:
              'One checked link — a record whose name is a full web address, one long token with no space to wrap at',
            properties: {
              checked_on: {
                description: 'When it was checked',
                format: 'date',
                title: 'Checked On',
                type: 'string',
              },
              response_ms: {
                description: 'How long the page took to answer, in milliseconds',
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
                title: 'Url',
                type: 'string',
              },
            },
            required: ['url', 'status', 'checked_on', 'response_ms'],
            title: 'tables__Link',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              $ref: '#/$defs/tables__Link',
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[tables__Link]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
    },
  },
};

export const INPUT_FORM: InputForm = {
  'tables.clauses': {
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
  'tables.clauses_fr': {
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
  'tables.line_checks': {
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
  'tables.links': {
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
};

/**
 * The output half - a standard artifact, keyed by the same pipe_ref set as the
 * two above because all three builders iterate one pipe sequence. The payload
 * SCHEMA is not here: it rides `CONTRACTS[ref].output.json_schema`, where the
 * standard puts it, beside the input schemas.
 */
export const OUTPUT_FORM: OutputForm = {
  'tables.clauses': {
    field: {
      concept_ref: 'tables.Clause',
      description:
        'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
      item: {
        concept_ref: 'tables.Clause',
        description:
          'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
        fields: [
          {
            description: 'What the clause is about, in a few words',
            kind: 'text',
            name: 'subject',
            required: true,
          },
          {
            description: 'What the clause obliges a party to do, in one or two full sentences',
            kind: 'text',
            name: 'obligation',
            required: true,
          },
          {
            description: 'When the obligation does not apply, in one full sentence',
            kind: 'text',
            name: 'exception',
            required: true,
          },
          {
            description:
              'What happens when the obligation is not met, in one or two full sentences',
            kind: 'text',
            name: 'remedy',
            required: true,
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
  'tables.clauses_fr': {
    field: {
      concept_ref: 'tables.Clause',
      description:
        'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
      item: {
        concept_ref: 'tables.Clause',
        description:
          'One clause of a services contract, summarised for the client who signs it — four columns of full sentences, none of which a cell can hold on one line',
        fields: [
          {
            description: 'What the clause is about, in a few words',
            kind: 'text',
            name: 'subject',
            required: true,
          },
          {
            description: 'What the clause obliges a party to do, in one or two full sentences',
            kind: 'text',
            name: 'obligation',
            required: true,
          },
          {
            description: 'When the obligation does not apply, in one full sentence',
            kind: 'text',
            name: 'exception',
            required: true,
          },
          {
            description:
              'What happens when the obligation is not met, in one or two full sentences',
            kind: 'text',
            name: 'remedy',
            required: true,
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
  'tables.line_checks': {
    field: {
      concept_ref: 'tables.LineCheck',
      description:
        "One line of a supplier's invoice checked against its purchase order — a record whose finding is a toned choice, some of whose options' words are longer than a narrow column is wide",
      item: {
        concept_ref: 'tables.LineCheck',
        description:
          "One line of a supplier's invoice checked against its purchase order — a record whose finding is a toned choice, some of whose options' words are longer than a narrow column is wide",
        fields: [
          {
            description: 'What the line bills for, in a few words',
            kind: 'text',
            max_length: 60,
            name: 'item',
            required: true,
          },
          {
            description: 'What the line bills, in euros',
            integer: false,
            kind: 'number',
            name: 'amount',
            required: true,
          },
          {
            choices: ['matches', 'price_differs', 'not_ordered'],
            description: 'What the check found',
            kind: 'enum',
            name: 'finding',
            options: [
              {
                label: 'Matches the purchase order',
                tone: 'positive',
                value: 'matches',
              },
              {
                label: 'Unit price differs from purchase order',
                tone: 'caution',
                value: 'price_differs',
              },
              {
                label: 'Not on the purchase order',
                tone: 'negative',
                value: 'not_ordered',
              },
            ],
            required: true,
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
  'tables.links': {
    field: {
      concept_ref: 'tables.Link',
      description:
        'One checked link — a record whose name is a full web address, one long token with no space to wrap at',
      item: {
        concept_ref: 'tables.Link',
        description:
          'One checked link — a record whose name is a full web address, one long token with no space to wrap at',
        fields: [
          {
            description: "The page's full address, exactly as it would be pasted into a browser",
            kind: 'text',
            name: 'url',
            required: true,
          },
          {
            choices: ['up', 'redirect', 'down'],
            description: 'What the check found',
            kind: 'enum',
            name: 'status',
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
            description: 'How long the page took to answer, in milliseconds',
            integer: true,
            kind: 'number',
            name: 'response_ms',
            required: true,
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
};

/**
 * What the author wrote about each pipe - its `description` - and about the
 * bundle. No validate artifact carries either, and an authored method's brief
 * opens with the pipe's: it is what a host would have. On a structures case
 * every entry is the synthesized carrier's line, and the hero states its own.
 */
export const PIPE_DESCRIPTIONS: Record<string, string> = {
  'tables.clauses': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'tables.clauses_fr': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'tables.line_checks':
    'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'tables.links': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  'Concepts whose lists exercise the rules of a record TABLE rather than the choice of one — what a cell does with a value that does not fit it.';
