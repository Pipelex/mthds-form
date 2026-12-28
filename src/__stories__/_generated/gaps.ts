/**
 * Generated from src/__stories__/_structures/gaps.mthds - DO NOT EDIT.
 *
 * One case per layout a list with gaps takes: a table, cards in an app, pictures, files, texts and numbers, each `X?[]` and made as the language makes one, by a batch over a pipe declared `X??`, which is a whole output that may be absent. No pipe here is run: a gap is what a failed item leaves, and no run can be asked for each of them, so the payloads are composed in `src/__stories__/outputs/gap-payloads.ts` from items in the shapes real runs return and the standard's absence documents. Projecting this case needs a pipelex that reads `X?[]`: point PIPELEX_PYTHON at one while the sibling checkout's does not.
 *
 * Regenerate with `make fixtures`. The pipes below are synthesized carriers:
 * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.
 */
import type { InputForm, OutputForm } from 'mthds/protocol';
import type { PipeIOContracts } from '../../core';

/** Every pipe_ref this case projects, in sorted order. */
export const PIPE_REFS = [
  'gaps.file',
  'gaps.files',
  'gaps.finding',
  'gaps.findings',
  'gaps.note',
  'gaps.notes',
  'gaps.picture',
  'gaps.pictures',
  'gaps.repair',
  'gaps.repairs',
  'gaps.width',
  'gaps.widths',
] as const;

export const CONTRACTS: PipeIOContracts = {
  'gaps.file': {
    inputs: {
      photo: {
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
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.files': {
    inputs: {
      photos: {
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
      concept_ref: 'native.Document',
      item_count: null,
      json_schema: {
        $defs: {
          DocumentContent: {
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
            title: 'DocumentContent',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/DocumentContent',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[DocumentContent]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
  'gaps.finding': {
    inputs: {
      photo: {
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
      concept_ref: 'gaps.Finding',
      item_count: null,
      json_schema: {
        description: 'What one photo shows',
        properties: {
          reason: {
            description: 'Why it is that serious',
            title: 'Reason',
            type: 'string',
          },
          severity: {
            description: 'How serious it is',
            enum: ['high', 'medium', 'low'],
            title: 'Severity',
            type: 'string',
          },
          title: {
            description: 'What was found, in a few words',
            title: 'Title',
            type: 'string',
          },
        },
        required: ['title', 'severity', 'reason'],
        title: 'gaps.Finding',
        type: 'object',
      },
      multiplicity: 'single',
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.findings': {
    inputs: {
      photos: {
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
      concept_ref: 'gaps.Finding',
      item_count: null,
      json_schema: {
        $defs: {
          gaps__Finding: {
            description: 'What one photo shows',
            properties: {
              reason: {
                description: 'Why it is that serious',
                title: 'Reason',
                type: 'string',
              },
              severity: {
                description: 'How serious it is',
                enum: ['high', 'medium', 'low'],
                title: 'Severity',
                type: 'string',
              },
              title: {
                description: 'What was found, in a few words',
                title: 'Title',
                type: 'string',
              },
            },
            required: ['title', 'severity', 'reason'],
            title: 'gaps__Finding',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/gaps__Finding',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[gaps__Finding]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
  'gaps.note': {
    inputs: {
      photo: {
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
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.notes': {
    inputs: {
      photos: {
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
        $defs: {
          TextContent: {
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
            title: 'TextContent',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/TextContent',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[TextContent]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
  'gaps.picture': {
    inputs: {
      photo: {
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
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.pictures': {
    inputs: {
      photos: {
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
      concept_ref: 'native.Image',
      item_count: null,
      json_schema: {
        $defs: {
          ImageContent: {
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
            title: 'ImageContent',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/ImageContent',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[ImageContent]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
  'gaps.repair': {
    inputs: {
      photo: {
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
      concept_ref: 'gaps.Repair',
      item_count: null,
      json_schema: {
        description: 'One repair to make on the building',
        properties: {
          cost: {
            description: 'The estimated cost',
            title: 'Cost',
            type: 'number',
          },
          place: {
            description: 'Where on the building',
            maxLength: 40,
            title: 'Place',
            type: 'string',
          },
          urgency: {
            description: 'How soon it has to be done',
            enum: ['now', 'soon', 'later'],
            title: 'Urgency',
            type: 'string',
          },
          width: {
            anyOf: [
              {
                type: 'number',
              },
              {
                type: 'null',
              },
            ],
            default: null,
            description: 'The width of the crack',
            title: 'Width',
          },
        },
        required: ['place', 'urgency', 'cost'],
        title: 'gaps.Repair',
        type: 'object',
      },
      multiplicity: 'single',
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.repairs': {
    inputs: {
      photos: {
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
      concept_ref: 'gaps.Repair',
      item_count: null,
      json_schema: {
        $defs: {
          gaps__Repair: {
            description: 'One repair to make on the building',
            properties: {
              cost: {
                description: 'The estimated cost',
                title: 'Cost',
                type: 'number',
              },
              place: {
                description: 'Where on the building',
                maxLength: 40,
                title: 'Place',
                type: 'string',
              },
              urgency: {
                description: 'How soon it has to be done',
                enum: ['now', 'soon', 'later'],
                title: 'Urgency',
                type: 'string',
              },
              width: {
                anyOf: [
                  {
                    type: 'number',
                  },
                  {
                    type: 'null',
                  },
                ],
                default: null,
                description: 'The width of the crack',
                title: 'Width',
              },
            },
            required: ['place', 'urgency', 'cost'],
            title: 'gaps__Repair',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/gaps__Repair',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[gaps__Repair]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
  'gaps.width': {
    inputs: {
      photo: {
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
      optional: true,
      presence: 'tolerant',
    },
  },
  'gaps.widths': {
    inputs: {
      photos: {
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
      concept_ref: 'native.Number',
      item_count: null,
      json_schema: {
        $defs: {
          NumberContent: {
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
            title: 'NumberContent',
            type: 'object',
          },
        },
        properties: {
          items: {
            items: {
              anyOf: [
                {
                  $ref: '#/$defs/NumberContent',
                },
                {
                  properties: {
                    _absent: {
                      const: true,
                    },
                    kind: {
                      type: 'string',
                    },
                    reason: {
                      type: 'string',
                    },
                    variable_name: {
                      type: 'string',
                    },
                  },
                  required: ['_absent', 'variable_name', 'kind', 'reason'],
                  type: 'object',
                },
              ],
            },
            title: 'Items',
            type: 'array',
          },
        },
        required: ['items'],
        title: 'ListContent[NumberContent]',
        type: 'object',
      },
      multiplicity: 'variable',
      optional: false,
      optional_items: true,
      presence: 'plain',
    },
  },
};

export const INPUT_FORM: InputForm = {
  'gaps.file': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.files': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.finding': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.findings': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.note': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.notes': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.picture': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.pictures': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.repair': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.repairs': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.width': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: true,
        kind: 'prose',
        name: 'photo',
        presence: 'plain',
        required: true,
      },
    ],
  },
  'gaps.widths': {
    fields: [
      {
        concept_ref: 'native.Text',
        description: 'A text',
        gating: false,
        item: {
          concept_ref: 'native.Text',
          description: 'A text',
          kind: 'prose',
          required: true,
        },
        kind: 'list',
        name: 'photos',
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
  'gaps.file': {
    field: {
      concept_ref: 'native.Document',
      description: 'A document',
      kind: 'document',
      name: 'output',
      required: true,
    },
  },
  'gaps.files': {
    field: {
      concept_ref: 'native.Document',
      description: 'A document',
      item: {
        concept_ref: 'native.Document',
        description: 'A document',
        kind: 'document',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
      required: true,
    },
  },
  'gaps.finding': {
    field: {
      concept_ref: 'gaps.Finding',
      description: 'What one photo shows',
      fields: [
        {
          description: 'What was found, in a few words',
          hints: {
            part: 'title',
          },
          kind: 'text',
          name: 'title',
          required: true,
        },
        {
          choices: ['high', 'medium', 'low'],
          description: 'How serious it is',
          hints: {
            part: 'verdict',
          },
          kind: 'enum',
          name: 'severity',
          options: [
            {
              label: 'High',
              tone: 'negative',
              value: 'high',
            },
            {
              label: 'Medium',
              tone: 'caution',
              value: 'medium',
            },
            {
              label: 'Low',
              tone: 'neutral',
              value: 'low',
            },
          ],
          required: true,
        },
        {
          description: 'Why it is that serious',
          hints: {
            intent: 'prose',
            part: 'summary',
          },
          kind: 'prose',
          name: 'reason',
          required: true,
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
  'gaps.findings': {
    field: {
      concept_ref: 'gaps.Finding',
      description: 'What one photo shows',
      item: {
        concept_ref: 'gaps.Finding',
        description: 'What one photo shows',
        fields: [
          {
            description: 'What was found, in a few words',
            hints: {
              part: 'title',
            },
            kind: 'text',
            name: 'title',
            required: true,
          },
          {
            choices: ['high', 'medium', 'low'],
            description: 'How serious it is',
            hints: {
              part: 'verdict',
            },
            kind: 'enum',
            name: 'severity',
            options: [
              {
                label: 'High',
                tone: 'negative',
                value: 'high',
              },
              {
                label: 'Medium',
                tone: 'caution',
                value: 'medium',
              },
              {
                label: 'Low',
                tone: 'neutral',
                value: 'low',
              },
            ],
            required: true,
          },
          {
            description: 'Why it is that serious',
            hints: {
              intent: 'prose',
              part: 'summary',
            },
            kind: 'prose',
            name: 'reason',
            required: true,
          },
        ],
        kind: 'object',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
      required: true,
    },
  },
  'gaps.note': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      kind: 'prose',
      name: 'output',
      required: true,
    },
  },
  'gaps.notes': {
    field: {
      concept_ref: 'native.Text',
      description: 'A text',
      item: {
        concept_ref: 'native.Text',
        description: 'A text',
        kind: 'prose',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
      required: true,
    },
  },
  'gaps.picture': {
    field: {
      concept_ref: 'native.Image',
      description: 'An image',
      kind: 'image',
      name: 'output',
      required: true,
    },
  },
  'gaps.pictures': {
    field: {
      concept_ref: 'native.Image',
      description: 'An image',
      item: {
        concept_ref: 'native.Image',
        description: 'An image',
        kind: 'image',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
      required: true,
    },
  },
  'gaps.repair': {
    field: {
      concept_ref: 'gaps.Repair',
      description: 'One repair to make on the building',
      fields: [
        {
          description: 'Where on the building',
          kind: 'text',
          max_length: 40,
          name: 'place',
          required: true,
        },
        {
          choices: ['now', 'soon', 'later'],
          description: 'How soon it has to be done',
          kind: 'enum',
          name: 'urgency',
          options: [
            {
              label: 'Now',
              tone: 'negative',
              value: 'now',
            },
            {
              label: 'Soon',
              tone: 'caution',
              value: 'soon',
            },
            {
              label: 'Later',
              tone: 'neutral',
              value: 'later',
            },
          ],
          required: true,
        },
        {
          aggregate: 'average',
          description: 'The width of the crack',
          integer: false,
          kind: 'number',
          name: 'width',
          required: false,
          unit: 'mm',
        },
        {
          aggregate: 'sum',
          description: 'The estimated cost',
          integer: false,
          kind: 'number',
          name: 'cost',
          required: true,
          unit: 'EUR',
        },
      ],
      kind: 'object',
      name: 'output',
      required: true,
    },
  },
  'gaps.repairs': {
    field: {
      concept_ref: 'gaps.Repair',
      description: 'One repair to make on the building',
      item: {
        concept_ref: 'gaps.Repair',
        description: 'One repair to make on the building',
        fields: [
          {
            description: 'Where on the building',
            kind: 'text',
            max_length: 40,
            name: 'place',
            required: true,
          },
          {
            choices: ['now', 'soon', 'later'],
            description: 'How soon it has to be done',
            kind: 'enum',
            name: 'urgency',
            options: [
              {
                label: 'Now',
                tone: 'negative',
                value: 'now',
              },
              {
                label: 'Soon',
                tone: 'caution',
                value: 'soon',
              },
              {
                label: 'Later',
                tone: 'neutral',
                value: 'later',
              },
            ],
            required: true,
          },
          {
            aggregate: 'average',
            description: 'The width of the crack',
            integer: false,
            kind: 'number',
            name: 'width',
            required: false,
            unit: 'mm',
          },
          {
            aggregate: 'sum',
            description: 'The estimated cost',
            integer: false,
            kind: 'number',
            name: 'cost',
            required: true,
            unit: 'EUR',
          },
        ],
        kind: 'object',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
      required: true,
    },
  },
  'gaps.width': {
    field: {
      concept_ref: 'native.Number',
      description: 'A number',
      integer: false,
      kind: 'number',
      name: 'output',
      required: true,
    },
  },
  'gaps.widths': {
    field: {
      concept_ref: 'native.Number',
      description: 'A number',
      item: {
        concept_ref: 'native.Number',
        description: 'A number',
        integer: false,
        kind: 'number',
        required: true,
      },
      kind: 'list',
      name: 'output',
      optional_items: true,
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
  'gaps.file': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.files': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.finding': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.findings': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.note': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.notes': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.picture': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.pictures': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.repair': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.repairs': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.width': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
  'gaps.widths': 'Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored.',
};

export const DOMAIN_DESCRIPTION: string | null =
  'Lists whose items may be absent (MTHDS 14.0.0): one element shape per layout the result view gives a list, so a missing item is seen in the place each layout keeps for it.';
