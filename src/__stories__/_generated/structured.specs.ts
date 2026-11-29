/**
 * Specs captured for the heroes of src/__stories__/_structures/structured.mthds - DO NOT EDIT.
 *
 * Regenerate the designer method's entries with `make fixtures-specs`, which runs
 * `methods/layout-design.mthds` on the hosted API through `@pipelex/sdk` over
 * each hero's brief (MODEL=, SEED= and TEMPERATURE= choose the run) and validates
 * what came back against the catalog. Take in another producer's JSONL with the
 * `--capture` command of scripts/generate-fixtures.mjs, which validates it the same
 * way. Both cost inference budget, which is why neither is implied by `make fixtures`.
 *
 * **A spec is a payload's twin: the one artifact no projection can produce.** Each
 * entry records WHO produced it (the method on the hosted API, a coding agent in a
 * fresh context, or the session working in this repo, by hand), on which model, with
 * which seed and critic loop when there was one, and the hash of the prompt it was
 * produced against - the designer method and the catalog data, together; the corpus
 * test compares that hash with the current one, so a prompt change that invalidates a
 * spec is a failing test rather than a stale page. An entry the method produced also
 * carries the planner's `plan`, read from the run's working memory: the intermediate
 * the builder was handed, which is where a page got its shape.
 */
import type { SpecFixture } from '../../generative/fixture';

/** Every pipe_ref a spec was captured for, in sorted order. */
export const SPEC_PIPE_REFS = ['structured.invoice_with_source'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'structured.invoice_with_source',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/structured.invoice_with_source.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["header","invoice-workspace"]}}\n{"op":"add","path":"/elements/header","value":{"type":"Stack","props":{"direction":"vertical","gap":"none"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Describe an invoice"},"children":[]}}\n{"op":"add","path":"/elements/invoice-workspace","value":{"type":"Workspace","props":{"rail":"right"},"children":["invoice-work","source-rail"]}}\n{"op":"add","path":"/elements/invoice-work","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["invoice-details","billing-address","billable-lines","payment-notes"]}}\n{"op":"add","path":"/elements/invoice-details","value":{"type":"Section","props":{"title":"Invoice details"},"children":["identity-grid","total-due","invoice-status"]}}\n{"op":"add","path":"/elements/identity-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["invoice-reference","issue-date"]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Input","props":{"label":"Invoice reference","name":"invoice-reference","value":{"$bindState":"/inputs/invoice/reference"},"checks":[{"type":"required","message":"Enter the invoice reference."}]},"children":[]}}\n{"op":"add","path":"/elements/issue-date","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/issued_on","label":"Issued on"},"children":[]}}\n{"op":"add","path":"/elements/total-due","value":{"type":"NumberInput","props":{"label":"Total due","name":"invoice-total","value":{"$bindState":"/inputs/invoice/total"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-status","value":{"type":"Segmented","props":{"label":"Status","name":"invoice-status","options":["draft","sent","paid","void"],"value":{"$bindState":"/inputs/invoice/status"}},"children":[]}}\n{"op":"add","path":"/elements/billing-address","value":{"type":"Section","props":{"title":"Bill to"},"children":["billing-street","address-grid"]}}\n{"op":"add","path":"/elements/billing-street","value":{"type":"Input","props":{"label":"Street and number","name":"billing-street","value":{"$bindState":"/inputs/invoice/billed_to/street"},"checks":[{"type":"required","message":"Enter the street and number."}]},"children":[]}}\n{"op":"add","path":"/elements/address-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["billing-city","billing-country"]}}\n{"op":"add","path":"/elements/billing-city","value":{"type":"Input","props":{"label":"City","name":"billing-city","value":{"$bindState":"/inputs/invoice/billed_to/city"},"checks":[{"type":"required","message":"Enter the city."}]},"children":[]}}\n{"op":"add","path":"/elements/billing-country","value":{"type":"Select","props":{"label":"Country","name":"billing-country","options":["France","Germany","Spain","United Kingdom"],"value":{"$bindState":"/inputs/invoice/billed_to/country"}},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["line-items"]}}\n{"op":"add","path":"/elements/line-items","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/lines","label":"Line items"},"children":[]}}\n{"op":"add","path":"/elements/payment-notes","value":{"type":"Collapsible","props":{"title":"Payment & notes","defaultOpen":false},"children":["payment-notes-controls"]}}\n{"op":"add","path":"/elements/payment-notes-controls","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["payment-cleared","payment-date","invoice-notes"]}}\n{"op":"add","path":"/elements/payment-cleared","value":{"type":"Checkbox","props":{"label":"Payment has cleared","name":"payment-cleared","checked":{"$bindState":"/inputs/invoice/paid"}},"children":[]}}\n{"op":"add","path":"/elements/payment-date","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/settled_at","label":"Payment cleared on"},"children":[]}}\n{"op":"add","path":"/elements/invoice-notes","value":{"type":"Input","props":{"label":"Notes","name":"invoice-notes","value":{"$bindState":"/inputs/invoice/notes"}},"children":[]}}\n{"op":"add","path":"/elements/source-rail","value":{"type":"Rail","props":{"title":"Source document"},"children":["original-document","save-invoice"]}}\n{"op":"add","path":"/elements/original-document","value":{"type":"MthdsField","props":{"path":"/inputs/source","label":"Original document"},"children":[]}}\n{"op":"add","path":"/elements/save-invoice","value":{"type":"Cta","props":{"label":"Save invoice with source","hint":"Invoice details and a source document are required."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['header', 'invoice-workspace'],
        },
        header: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'none',
          },
          children: ['hero'],
        },
        hero: {
          type: 'Hero',
          props: {
            headline: 'Describe an invoice',
          },
          children: [],
        },
        'invoice-workspace': {
          type: 'Workspace',
          props: {
            rail: 'right',
          },
          children: ['invoice-work', 'source-rail'],
        },
        'invoice-work': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['invoice-details', 'billing-address', 'billable-lines', 'payment-notes'],
        },
        'invoice-details': {
          type: 'Section',
          props: {
            title: 'Invoice details',
          },
          children: ['identity-grid', 'total-due', 'invoice-status'],
        },
        'identity-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['invoice-reference', 'issue-date'],
        },
        'invoice-reference': {
          type: 'Input',
          props: {
            label: 'Invoice reference',
            name: 'invoice-reference',
            value: {
              $bindState: '/inputs/invoice/reference',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the invoice reference.',
              },
            ],
          },
          children: [],
        },
        'issue-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/issued_on',
            label: 'Issued on',
          },
          children: [],
        },
        'total-due': {
          type: 'NumberInput',
          props: {
            label: 'Total due',
            name: 'invoice-total',
            value: {
              $bindState: '/inputs/invoice/total',
            },
          },
          children: [],
        },
        'invoice-status': {
          type: 'Segmented',
          props: {
            label: 'Status',
            name: 'invoice-status',
            options: ['draft', 'sent', 'paid', 'void'],
            value: {
              $bindState: '/inputs/invoice/status',
            },
          },
          children: [],
        },
        'billing-address': {
          type: 'Section',
          props: {
            title: 'Bill to',
          },
          children: ['billing-street', 'address-grid'],
        },
        'billing-street': {
          type: 'Input',
          props: {
            label: 'Street and number',
            name: 'billing-street',
            value: {
              $bindState: '/inputs/invoice/billed_to/street',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the street and number.',
              },
            ],
          },
          children: [],
        },
        'address-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['billing-city', 'billing-country'],
        },
        'billing-city': {
          type: 'Input',
          props: {
            label: 'City',
            name: 'billing-city',
            value: {
              $bindState: '/inputs/invoice/billed_to/city',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the city.',
              },
            ],
          },
          children: [],
        },
        'billing-country': {
          type: 'Select',
          props: {
            label: 'Country',
            name: 'billing-country',
            options: ['France', 'Germany', 'Spain', 'United Kingdom'],
            value: {
              $bindState: '/inputs/invoice/billed_to/country',
            },
          },
          children: [],
        },
        'billable-lines': {
          type: 'Section',
          props: {
            title: 'Billable lines',
          },
          children: ['line-items'],
        },
        'line-items': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/lines',
            label: 'Line items',
          },
          children: [],
        },
        'payment-notes': {
          type: 'Collapsible',
          props: {
            title: 'Payment & notes',
            defaultOpen: false,
          },
          children: ['payment-notes-controls'],
        },
        'payment-notes-controls': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['payment-cleared', 'payment-date', 'invoice-notes'],
        },
        'payment-cleared': {
          type: 'Checkbox',
          props: {
            label: 'Payment has cleared',
            name: 'payment-cleared',
            checked: {
              $bindState: '/inputs/invoice/paid',
            },
          },
          children: [],
        },
        'payment-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/settled_at',
            label: 'Payment cleared on',
          },
          children: [],
        },
        'invoice-notes': {
          type: 'Input',
          props: {
            label: 'Notes',
            name: 'invoice-notes',
            value: {
              $bindState: '/inputs/invoice/notes',
            },
          },
          children: [],
        },
        'source-rail': {
          type: 'Rail',
          props: {
            title: 'Source document',
          },
          children: ['original-document', 'save-invoice'],
        },
        'original-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/source',
            label: 'Original document',
          },
          children: [],
        },
        'save-invoice': {
          type: 'Cta',
          props: {
            label: 'Save invoice with source',
            hint: 'Invoice details and a source document are required.',
          },
          children: [],
          on: {
            press: [
              {
                action: 'validateForm',
              },
              {
                action: 'run',
              },
            ],
          },
        },
      },
    },
    plan: {
      purpose:
        'Help someone recording a commercial invoice capture its details and attach the original document in one clear workspace.',
      title: 'Describe an invoice',
      composition:
        'Open with a Hero, then a Workspace with the invoice work on the left and a narrower sticky source-document Rail on the right. The work is a Stack of flat Sections: invoice details, billing address, and billable lines; optional payment details and notes sit in a Collapsible at the end. The Rail contains the document control and the only Cta, keeping the attachment and the run together without duplicating invoice values. On narrow screens, stack the invoice work before the Rail; two-column field Grids become single-column. Use no nested cards, no invented currency, and no state changes beyond editing the inputs.',
      regions: [
        {
          title: null,
          purpose: 'Name the job without an explanatory introduction.',
          container: 'Stack',
          elements: ['Hero — headline "Describe an invoice"; the page\'s only h1.'],
        },
        {
          title: 'Invoice details',
          purpose:
            "Establish the invoice's identity, issue date, amount, and current status before the supporting detail.",
          container: 'Section',
          elements: [
            'Grid — two columns, holding Input for reference and MthdsField for issue date.',
            'Input — $bindState /inputs/invoice/reference; label "Invoice reference"; required.',
            'MthdsField — path /inputs/invoice/issued_on; label "Issued on".',
            'NumberInput — $bindState /inputs/invoice/total; label "Total due"; required; no unit, min, max, or step.',
            'Segmented — $bindState /inputs/invoice/status; label "Status"; options exactly "draft", "sent", "paid", "void"; required.',
          ],
        },
        {
          title: 'Bill to',
          purpose: 'Collect the required billing address as one compact group.',
          container: 'Section',
          elements: [
            'Input — $bindState /inputs/invoice/billed_to/street; label "Street and number"; required; full width.',
            'Grid — two columns, holding city and country.',
            'Input — $bindState /inputs/invoice/billed_to/city; label "City"; required.',
            'Select — $bindState /inputs/invoice/billed_to/country; label "Country"; options exactly "France", "Germany", "Spain", "United Kingdom"; optional; dropdown keeps the four long names out of the narrow address row.',
          ],
        },
        {
          title: 'Billable lines',
          purpose: "Give the invoice's required line items their own full-width working area.",
          container: 'Section',
          elements: ['MthdsField — path /inputs/invoice/lines; label "Line items".'],
        },
        {
          title: 'Payment & notes',
          purpose:
            'Keep optional settlement information and notes available without distracting from the required invoice details.',
          container: 'Collapsible',
          elements: [
            'Collapsible — trigger "Payment & notes"; initially closed; holds a Stack of the following three controls; open state belongs to the component.',
            'Checkbox — $bindState /inputs/invoice/paid; label "Payment has cleared"; optional; does not hide or change other controls.',
            'MthdsField — path /inputs/invoice/settled_at; label "Payment cleared on"; optional; remains available independently of the checkbox.',
            'Input — $bindState /inputs/invoice/notes; label "Notes"; optional; full width.',
          ],
        },
        {
          title: 'Source document',
          purpose:
            'Keep the required original document beside the invoice and place the single run control directly beneath it.',
          container: 'Rail',
          elements: [
            'MthdsField — path /inputs/source; label "Original document".',
            'Cta — label "Save invoice with source"; on.press: validateForm then run; hint "Invoice details and a source document are required."',
          ],
        },
      ],
      call_to_action:
        'Save invoice with source — Invoice details and a source document are required.',
      defaults: [],
      delegated: [
        '/inputs/invoice/issued_on — required date; brief delegates to MthdsField.',
        '/inputs/invoice/settled_at — optional date with time; brief delegates to MthdsField.',
        '/inputs/invoice/lines — required structured line-item list; brief delegates to MthdsField.',
        '/inputs/source — required document file; brief delegates to MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'structured.invoice_with_source',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'cfm8lcelN2bwd6Rsn2tTxCCxzUKB7XiR',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/structured.invoice_with_source.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-composer"}\n{"op":"add","path":"/elements/invoice-composer","value":{"type":"Composer","props":{"headline":"Describe an invoice","lede":"Pair the invoice details with the original document.","columns":"1","runLabel":"Describe the invoice","notes":["A text response."]},"children":["document-details-grid","line-items-group","billing-payment-grid","notes-group"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/document-details-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["source-document-group","invoice-details-group"]}}\n{"op":"add","path":"/elements/source-document-group","value":{"type":"FieldGroup","props":{"title":"Source document"},"children":["source-document"]}}\n{"op":"add","path":"/elements/source-document","value":{"type":"MthdsField","props":{"path":"/inputs/source","label":"Original document"},"children":[]}}\n{"op":"add","path":"/elements/invoice-details-group","value":{"type":"FieldGroup","props":{"title":"Invoice details"},"children":["invoice-reference","invoice-issued-on","invoice-total","invoice-status"]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Input","props":{"label":"Reference","name":"invoice-reference","value":{"$bindState":"/inputs/invoice/reference"},"checks":[{"type":"required","message":"Enter the invoice reference."}]},"children":[]}}\n{"op":"add","path":"/elements/invoice-issued-on","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/issued_on","label":"Issued on"},"children":[]}}\n{"op":"add","path":"/elements/invoice-total","value":{"type":"NumberInput","props":{"label":"Total due","name":"invoice-total","value":{"$bindState":"/inputs/invoice/total"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-status","value":{"type":"Segmented","props":{"label":"Status","name":"invoice-status","options":["draft","sent","paid","void"],"value":{"$bindState":"/inputs/invoice/status"}},"children":[]}}\n{"op":"add","path":"/elements/line-items-group","value":{"type":"FieldGroup","props":{"title":"Line items"},"children":["invoice-lines"]}}\n{"op":"add","path":"/elements/invoice-lines","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/lines","label":"Billable lines"},"children":[]}}\n{"op":"add","path":"/elements/billing-payment-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["billed-to-group","payment-group"]}}\n{"op":"add","path":"/elements/billed-to-group","value":{"type":"FieldGroup","props":{"title":"Billed to"},"children":["billing-street","billing-city","billing-country"]}}\n{"op":"add","path":"/elements/billing-street","value":{"type":"Input","props":{"label":"Street and number","name":"billing-street","value":{"$bindState":"/inputs/invoice/billed_to/street"},"checks":[{"type":"required","message":"Enter the street and number."}]},"children":[]}}\n{"op":"add","path":"/elements/billing-city","value":{"type":"Input","props":{"label":"City","name":"billing-city","value":{"$bindState":"/inputs/invoice/billed_to/city"},"checks":[{"type":"required","message":"Enter the city."}]},"children":[]}}\n{"op":"add","path":"/elements/billing-country","value":{"type":"Segmented","props":{"label":"Country (optional)","name":"billing-country","options":["France","Germany","Spain","United Kingdom"],"value":{"$bindState":"/inputs/invoice/billed_to/country"}},"children":[]}}\n{"op":"add","path":"/elements/payment-group","value":{"type":"FieldGroup","props":{"title":"Payment"},"children":["payment-settled","payment-cleared-at"]}}\n{"op":"add","path":"/elements/payment-settled","value":{"type":"Checkbox","props":{"label":"Payment settled","name":"payment-settled","checked":{"$bindState":"/inputs/invoice/paid"}},"children":[]}}\n{"op":"add","path":"/elements/payment-cleared-at","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/settled_at","label":"Payment cleared at (optional)"},"children":[]}}\n{"op":"add","path":"/elements/notes-group","value":{"type":"FieldGroup","props":{"title":"Notes"},"children":["invoice-notes"]}}\n{"op":"add","path":"/elements/invoice-notes","value":{"type":"Input","props":{"label":"Notes (optional)","name":"invoice-notes","value":{"$bindState":"/inputs/invoice/notes"}},"children":[]}}',
    spec: {
      root: 'invoice-composer',
      elements: {
        'invoice-composer': {
          type: 'Composer',
          props: {
            headline: 'Describe an invoice',
            lede: 'Pair the invoice details with the original document.',
            columns: '1',
            runLabel: 'Describe the invoice',
            notes: ['A text response.'],
          },
          children: [
            'document-details-grid',
            'line-items-group',
            'billing-payment-grid',
            'notes-group',
          ],
          on: {
            press: [
              {
                action: 'validateForm',
              },
              {
                action: 'run',
              },
            ],
          },
        },
        'document-details-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['source-document-group', 'invoice-details-group'],
        },
        'source-document-group': {
          type: 'FieldGroup',
          props: {
            title: 'Source document',
          },
          children: ['source-document'],
        },
        'source-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/source',
            label: 'Original document',
          },
          children: [],
        },
        'invoice-details-group': {
          type: 'FieldGroup',
          props: {
            title: 'Invoice details',
          },
          children: ['invoice-reference', 'invoice-issued-on', 'invoice-total', 'invoice-status'],
        },
        'invoice-reference': {
          type: 'Input',
          props: {
            label: 'Reference',
            name: 'invoice-reference',
            value: {
              $bindState: '/inputs/invoice/reference',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the invoice reference.',
              },
            ],
          },
          children: [],
        },
        'invoice-issued-on': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/issued_on',
            label: 'Issued on',
          },
          children: [],
        },
        'invoice-total': {
          type: 'NumberInput',
          props: {
            label: 'Total due',
            name: 'invoice-total',
            value: {
              $bindState: '/inputs/invoice/total',
            },
          },
          children: [],
        },
        'invoice-status': {
          type: 'Segmented',
          props: {
            label: 'Status',
            name: 'invoice-status',
            options: ['draft', 'sent', 'paid', 'void'],
            value: {
              $bindState: '/inputs/invoice/status',
            },
          },
          children: [],
        },
        'line-items-group': {
          type: 'FieldGroup',
          props: {
            title: 'Line items',
          },
          children: ['invoice-lines'],
        },
        'invoice-lines': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/lines',
            label: 'Billable lines',
          },
          children: [],
        },
        'billing-payment-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['billed-to-group', 'payment-group'],
        },
        'billed-to-group': {
          type: 'FieldGroup',
          props: {
            title: 'Billed to',
          },
          children: ['billing-street', 'billing-city', 'billing-country'],
        },
        'billing-street': {
          type: 'Input',
          props: {
            label: 'Street and number',
            name: 'billing-street',
            value: {
              $bindState: '/inputs/invoice/billed_to/street',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the street and number.',
              },
            ],
          },
          children: [],
        },
        'billing-city': {
          type: 'Input',
          props: {
            label: 'City',
            name: 'billing-city',
            value: {
              $bindState: '/inputs/invoice/billed_to/city',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the city.',
              },
            ],
          },
          children: [],
        },
        'billing-country': {
          type: 'Segmented',
          props: {
            label: 'Country (optional)',
            name: 'billing-country',
            options: ['France', 'Germany', 'Spain', 'United Kingdom'],
            value: {
              $bindState: '/inputs/invoice/billed_to/country',
            },
          },
          children: [],
        },
        'payment-group': {
          type: 'FieldGroup',
          props: {
            title: 'Payment',
          },
          children: ['payment-settled', 'payment-cleared-at'],
        },
        'payment-settled': {
          type: 'Checkbox',
          props: {
            label: 'Payment settled',
            name: 'payment-settled',
            checked: {
              $bindState: '/inputs/invoice/paid',
            },
          },
          children: [],
        },
        'payment-cleared-at': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/settled_at',
            label: 'Payment cleared at (optional)',
          },
          children: [],
        },
        'notes-group': {
          type: 'FieldGroup',
          props: {
            title: 'Notes',
          },
          children: ['invoice-notes'],
        },
        'invoice-notes': {
          type: 'Input',
          props: {
            label: 'Notes (optional)',
            name: 'invoice-notes',
            value: {
              $bindState: '/inputs/invoice/notes',
            },
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone recording a commercial invoice describe its details alongside the original document in one focused workspace.',
      title: 'Describe an invoice',
      composition:
        'Use one centred Composer with the headline and the line “Pair the invoice details with the original document.” Its single panel uses columns="1" and contains two two-column Grids separated by a full-width line-items group, followed by a full-width notes group. The first Grid puts the source document on the left and invoice essentials on the right; the second puts the billing address on the left and payment details on the right. Grids stack left-first on narrow screens. Keep every group visible, with short h2 titles and no nested cards. The Composer alone supplies the persistent host action row, with runLabel="Describe the invoice" and on.press bound to validateForm then run; its single note is “A text response.” Leave all appearance and surrounding chrome to the shell.',
      regions: [
        {
          title: null,
          purpose:
            "Carry the page headline, input panel and sole run control within the host's frame.",
          container: 'Composer',
          elements: [
            'Composer: title="Describe an invoice"; lede="Pair the invoice details with the original document."; columns="1"; runLabel="Describe the invoice"; on.press: validateForm then run; notes=["A text response."]. Holds the first Grid, the Line items FieldGroup, the second Grid and the Notes FieldGroup in that order.',
            'Grid: two columns; holds Source document FieldGroup on the left and Invoice details FieldGroup on the right; stacks left-first on narrow screens.',
            'Grid: two columns; holds Billed to FieldGroup on the left and Payment FieldGroup on the right; stacks left-first on narrow screens.',
          ],
        },
        {
          title: 'Source document',
          purpose:
            "Put the original document in the first visible row beside the invoice's identifying details.",
          container: 'FieldGroup',
          elements: [
            'MthdsField: /inputs/source; label="Original document"; required; render the delegated document control only.',
          ],
        },
        {
          title: 'Invoice details',
          purpose:
            'Collect the reference, issue date, amount and current status together beside the source.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/invoice/reference; label="Reference"; required.',
            'MthdsField: /inputs/invoice/issued_on; label="Issued on"; required; render the delegated date control only.',
            'NumberInput: value binds /inputs/invoice/total; label="Total due"; required; no unit, bounds or step supplied.',
            'Segmented: value binds /inputs/invoice/status; label="Status"; options=["draft","sent","paid","void"]; required.',
          ],
        },
        {
          title: 'Line items',
          purpose:
            'Give the required billable lines the full panel width, directly after the identifying details.',
          container: 'FieldGroup',
          elements: [
            'MthdsField: /inputs/invoice/lines; label="Billable lines"; required; render the delegated list control only.',
          ],
        },
        {
          title: 'Billed to',
          purpose: 'Keep the address together in the left half of the second Grid.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/invoice/billed_to/street; label="Street and number"; required.',
            'Input: value binds /inputs/invoice/billed_to/city; label="City"; required.',
            'Segmented: value binds /inputs/invoice/billed_to/country; label="Country (optional)"; options=["France","Germany","Spain","United Kingdom"].',
          ],
        },
        {
          title: 'Payment',
          purpose:
            'Keep the optional settlement flag and timestamp together without hiding either or treating them as settings.',
          container: 'FieldGroup',
          elements: [
            'Checkbox: checked binds /inputs/invoice/paid; label="Payment settled"; optional; does not change visibility.',
            'MthdsField: /inputs/invoice/settled_at; label="Payment cleared at (optional)"; render the delegated date-with-time control only.',
          ],
        },
        {
          title: 'Notes',
          purpose: "Leave optional free-form context last, across the panel's full width.",
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/invoice/notes; label="Notes (optional)"; optional.',
          ],
        },
      ],
      call_to_action: 'Describe the invoice',
      defaults: [],
      delegated: [
        '/inputs/source — document; explicitly delegated to MthdsField.',
        '/inputs/invoice/issued_on — date; explicitly delegated to MthdsField.',
        '/inputs/invoice/settled_at — date with time; explicitly delegated to MthdsField.',
        '/inputs/invoice/lines — list of line-item structures; explicitly delegated to MthdsField.',
      ],
    },
  },
];
