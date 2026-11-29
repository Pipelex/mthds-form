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
    seed: 'HdlCcLv3C1bpSSLvcKyourtD0moW3B1z',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/structured.invoice_with_source.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["hero","workspace"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Record an invoice"},"children":[]}}\n{"op":"add","path":"/elements/workspace","value":{"type":"Workspace","props":{"rail":"right"},"children":["invoice-work","source-rail"]}}\n{"op":"add","path":"/elements/invoice-work","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["invoice-details","billing-address","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-details","value":{"type":"Section","props":{"number":"01","title":"Invoice details"},"children":["invoice-fields","payment-details"]}}\n{"op":"add","path":"/elements/invoice-fields","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["reference","issued-on","total","status"]}}\n{"op":"add","path":"/elements/reference","value":{"type":"Input","props":{"label":"Reference","name":"invoice.reference","value":{"$bindState":"/inputs/invoice/reference"},"checks":[{"type":"required","message":"Enter an invoice reference."}]},"children":[]}}\n{"op":"add","path":"/elements/issued-on","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/issued_on","label":"Issued on"},"children":[]}}\n{"op":"add","path":"/elements/total","value":{"type":"NumberInput","props":{"label":"Total amount due","name":"invoice.total","value":{"$bindState":"/inputs/invoice/total"}},"children":[]}}\n{"op":"add","path":"/elements/status","value":{"type":"Segmented","props":{"label":"Status","name":"invoice.status","options":["draft","sent","paid","void"],"value":{"$bindState":"/inputs/invoice/status"}},"children":[]}}\n{"op":"add","path":"/elements/payment-details","value":{"type":"Collapsible","props":{"title":"Payment details","defaultOpen":false},"children":["payment-settled","settled-at"]}}\n{"op":"add","path":"/elements/payment-settled","value":{"type":"Checkbox","props":{"label":"Payment settled","name":"invoice.paid","checked":{"$bindState":"/inputs/invoice/paid"}},"children":[]}}\n{"op":"add","path":"/elements/settled-at","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/settled_at","label":"Payment cleared at"},"children":[]}}\n{"op":"add","path":"/elements/billing-address","value":{"type":"Section","props":{"number":"02","title":"Bill to"},"children":["street","address-fields"]}}\n{"op":"add","path":"/elements/street","value":{"type":"Input","props":{"label":"Street and number","name":"invoice.billed_to.street","value":{"$bindState":"/inputs/invoice/billed_to/street"},"checks":[{"type":"required","message":"Enter a street and number."}]},"children":[]}}\n{"op":"add","path":"/elements/address-fields","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["city","country"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"invoice.billed_to.city","value":{"$bindState":"/inputs/invoice/billed_to/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"invoice.billed_to.country","options":["France","Germany","Spain","United Kingdom"],"value":{"$bindState":"/inputs/invoice/billed_to/country"}},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"number":"03","title":"Billable lines"},"children":["line-items","notes"]}}\n{"op":"add","path":"/elements/line-items","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/lines","label":"Line items"},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Input","props":{"label":"Notes (optional)","name":"invoice.notes","value":{"$bindState":"/inputs/invoice/notes"}},"children":[]}}\n{"op":"add","path":"/elements/source-rail","value":{"type":"Rail","props":{"title":"Source document"},"children":["original-document","record-invoice"]}}\n{"op":"add","path":"/elements/original-document","value":{"type":"MthdsField","props":{"path":"/inputs/source","label":"Original document"},"children":[]}}\n{"op":"add","path":"/elements/record-invoice","value":{"type":"Cta","props":{"label":"Record invoice","hint":"Invoice details and a source document are required."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['hero', 'workspace'],
        },
        hero: {
          type: 'Hero',
          props: {
            headline: 'Record an invoice',
          },
          children: [],
        },
        workspace: {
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
            gap: 'xl',
          },
          children: ['invoice-details', 'billing-address', 'billable-lines'],
        },
        'invoice-details': {
          type: 'Section',
          props: {
            number: '01',
            title: 'Invoice details',
          },
          children: ['invoice-fields', 'payment-details'],
        },
        'invoice-fields': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['reference', 'issued-on', 'total', 'status'],
        },
        reference: {
          type: 'Input',
          props: {
            label: 'Reference',
            name: 'invoice.reference',
            value: {
              $bindState: '/inputs/invoice/reference',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter an invoice reference.',
              },
            ],
          },
          children: [],
        },
        'issued-on': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/issued_on',
            label: 'Issued on',
          },
          children: [],
        },
        total: {
          type: 'NumberInput',
          props: {
            label: 'Total amount due',
            name: 'invoice.total',
            value: {
              $bindState: '/inputs/invoice/total',
            },
          },
          children: [],
        },
        status: {
          type: 'Segmented',
          props: {
            label: 'Status',
            name: 'invoice.status',
            options: ['draft', 'sent', 'paid', 'void'],
            value: {
              $bindState: '/inputs/invoice/status',
            },
          },
          children: [],
        },
        'payment-details': {
          type: 'Collapsible',
          props: {
            title: 'Payment details',
            defaultOpen: false,
          },
          children: ['payment-settled', 'settled-at'],
        },
        'payment-settled': {
          type: 'Checkbox',
          props: {
            label: 'Payment settled',
            name: 'invoice.paid',
            checked: {
              $bindState: '/inputs/invoice/paid',
            },
          },
          children: [],
        },
        'settled-at': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/settled_at',
            label: 'Payment cleared at',
          },
          children: [],
        },
        'billing-address': {
          type: 'Section',
          props: {
            number: '02',
            title: 'Bill to',
          },
          children: ['street', 'address-fields'],
        },
        street: {
          type: 'Input',
          props: {
            label: 'Street and number',
            name: 'invoice.billed_to.street',
            value: {
              $bindState: '/inputs/invoice/billed_to/street',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter a street and number.',
              },
            ],
          },
          children: [],
        },
        'address-fields': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['city', 'country'],
        },
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'invoice.billed_to.city',
            value: {
              $bindState: '/inputs/invoice/billed_to/city',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter a city.',
              },
            ],
          },
          children: [],
        },
        country: {
          type: 'Select',
          props: {
            label: 'Country',
            name: 'invoice.billed_to.country',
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
            number: '03',
            title: 'Billable lines',
          },
          children: ['line-items', 'notes'],
        },
        'line-items': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/lines',
            label: 'Line items',
          },
          children: [],
        },
        notes: {
          type: 'Input',
          props: {
            label: 'Notes (optional)',
            name: 'invoice.notes',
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
          children: ['original-document', 'record-invoice'],
        },
        'original-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/source',
            label: 'Original document',
          },
          children: [],
        },
        'record-invoice': {
          type: 'Cta',
          props: {
            label: 'Record invoice',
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
        'Help a person recording a commercial invoice capture its billable details and attach the original document in one focused workspace.',
      title: 'Record an invoice',
      composition:
        "Open with a compact Hero, then a Workspace with the invoice work on the left and a narrow, sticky source-document Rail on the right. The work is three flat, numbered Sections: invoice details, billing address, and billable lines; use compact two-column field grids that become single columns on narrow screens. Keep optional payment details in a Collapsible after the invoice's required fields. The Rail is the only boxed surface and holds the document attachment followed by the sole run control; on narrow screens it follows all three work sections. Use short labels, generous separation between stages, and theme-aware text and surfaces that remain legible in light and dark themes.",
      regions: [
        {
          title: null,
          purpose: 'Name the task without introducing a separate explanatory panel.',
          container: 'Hero',
          elements: [
            'Hero — headline "Record an invoice"; the page\'s only h1; no lede or eyebrow.',
          ],
        },
        {
          title: 'Invoice details',
          purpose:
            "Establish the invoice's identity, amount and current status before collecting its supporting details.",
          container: 'Section',
          elements: [
            'Section — number "01", title "Invoice details"; holds the required-field Grid and optional-payment Collapsible.',
            'Grid — two columns on wide screens, one on narrow screens; holds reference, issued date, total and status in that order.',
            'Input — $bindState /inputs/invoice/reference; label "Reference"; required.',
            'MthdsField — path /inputs/invoice/issued_on; label "Issued on"; required date delegated whole.',
            'NumberInput — $bindState /inputs/invoice/total; label "Total amount due"; required; no unit, min, max or step specified.',
            'Segmented — $bindState /inputs/invoice/status; label "Status"; options exactly ["draft", "sent", "paid", "void"]; required.',
            'Collapsible — trigger "Payment details"; initially closed; holds Checkbox then MthdsField; open state belongs to the component.',
            'Checkbox — $bindState /inputs/invoice/paid on checked; label "Payment settled"; optional; does not hide or change other inputs.',
            'MthdsField — path /inputs/invoice/settled_at; label "Payment cleared at"; optional date with time delegated whole.',
          ],
        },
        {
          title: 'Bill to',
          purpose: "Collect the recipient's billing address as a single compact stage.",
          container: 'Section',
          elements: [
            'Section — number "02", title "Bill to"; holds street Input followed by an address Grid.',
            'Input — $bindState /inputs/invoice/billed_to/street; label "Street and number"; required; full width.',
            'Grid — two columns on wide screens, one on narrow screens; holds city Input and country Select.',
            'Input — $bindState /inputs/invoice/billed_to/city; label "City"; required.',
            'Select — $bindState /inputs/invoice/billed_to/country; label "Country"; options exactly ["France", "Germany", "Spain", "United Kingdom"]; optional; use a dropdown because the full choices are too long for the half-width row.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            "Give the invoice's line items their own full-width working area, with an optional note beneath.",
          container: 'Section',
          elements: [
            'Section — number "03", title "Billable lines"; holds delegated line editor and notes Input.',
            'MthdsField — path /inputs/invoice/lines; label "Line items"; required list delegated whole.',
            'Input — $bindState /inputs/invoice/notes; label "Notes (optional)"; optional text.',
          ],
        },
        {
          title: 'Source document',
          purpose:
            'Keep the required original document and the single action together beside the invoice work.',
          container: 'Rail',
          elements: [
            'Rail — title "Source document"; the second child of Workspace; holds document MthdsField and Cta in order.',
            'MthdsField — path /inputs/source; label "Original document"; required file delegated whole.',
            'Cta — label "Record invoice"; hint "Invoice details and a source document are required."; on.press runs validateForm then run; the page\'s only run control.',
          ],
        },
      ],
      call_to_action: 'Record invoice — Invoice details and a source document are required.',
      defaults: [],
      delegated: [
        '/inputs/invoice/issued_on — required date; explicitly delegated to MthdsField.',
        '/inputs/invoice/settled_at — optional date with time; explicitly delegated to MthdsField.',
        '/inputs/invoice/lines — required line-item list; explicitly delegated to MthdsField.',
        '/inputs/source — required document file; explicitly delegated to MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'structured.invoice_with_source',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: '10Yd9EAsnGlnJySUDdPPSnuFG0SF2jaT',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/structured.invoice_with_source.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-composer"}\n{"op":"add","path":"/elements/invoice-composer","value":{"type":"Composer","props":{"headline":"Describe an invoice","lede":"Pair the invoice details with the original document.","columns":"1","runLabel":"Describe my invoice","notes":["A text result."]},"children":["invoice-document-grid","billing-payment-grid","line-items-group"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/invoice-document-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["invoice-group","document-group"]}}\n{"op":"add","path":"/elements/invoice-group","value":{"type":"FieldGroup","props":{"title":"Invoice"},"children":["invoice-reference","invoice-issued-on","invoice-total","invoice-status"]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Input","props":{"label":"Invoice reference","name":"invoice-reference","value":{"$bindState":"/inputs/invoice/reference"},"checks":[{"type":"required","message":"Enter the invoice reference."}]},"children":[]}}\n{"op":"add","path":"/elements/invoice-issued-on","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/issued_on"},"children":[]}}\n{"op":"add","path":"/elements/invoice-total","value":{"type":"NumberInput","props":{"label":"Total due","name":"invoice-total","value":{"$bindState":"/inputs/invoice/total"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-status","value":{"type":"Segmented","props":{"label":"Status","name":"invoice-status","options":["draft","sent","paid","void"],"value":{"$bindState":"/inputs/invoice/status"}},"children":[]}}\n{"op":"add","path":"/elements/document-group","value":{"type":"FieldGroup","props":{"title":"Original document"},"children":["source-document"]}}\n{"op":"add","path":"/elements/source-document","value":{"type":"MthdsField","props":{"path":"/inputs/source"},"children":[]}}\n{"op":"add","path":"/elements/billing-payment-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["billed-to-group","payment-group"]}}\n{"op":"add","path":"/elements/billed-to-group","value":{"type":"FieldGroup","props":{"title":"Billed to"},"children":["billing-street","billing-city","billing-country"]}}\n{"op":"add","path":"/elements/billing-street","value":{"type":"Input","props":{"label":"Street and number","name":"billing-street","value":{"$bindState":"/inputs/invoice/billed_to/street"},"checks":[{"type":"required","message":"Enter the street and number."}]},"children":[]}}\n{"op":"add","path":"/elements/billing-city","value":{"type":"Input","props":{"label":"City","name":"billing-city","value":{"$bindState":"/inputs/invoice/billed_to/city"},"checks":[{"type":"required","message":"Enter the city."}]},"children":[]}}\n{"op":"add","path":"/elements/billing-country","value":{"type":"Select","props":{"label":"Country","name":"billing-country","options":["France","Germany","Spain","United Kingdom"],"value":{"$bindState":"/inputs/invoice/billed_to/country"}},"children":[]}}\n{"op":"add","path":"/elements/payment-group","value":{"type":"FieldGroup","props":{"title":"Payment"},"children":["payment-settled","payment-cleared-at"]}}\n{"op":"add","path":"/elements/payment-settled","value":{"type":"Checkbox","props":{"label":"Payment settled","name":"payment-settled","checked":{"$bindState":"/inputs/invoice/paid"}},"children":[]}}\n{"op":"add","path":"/elements/payment-cleared-at","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/settled_at"},"children":[]}}\n{"op":"add","path":"/elements/line-items-group","value":{"type":"FieldGroup","props":{"title":"Line items"},"children":["billable-lines","invoice-notes"]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"MthdsField","props":{"path":"/inputs/invoice/lines"},"children":[]}}\n{"op":"add","path":"/elements/invoice-notes","value":{"type":"Input","props":{"label":"Notes","name":"invoice-notes","value":{"$bindState":"/inputs/invoice/notes"}},"children":[]}}',
    spec: {
      root: 'invoice-composer',
      elements: {
        'invoice-composer': {
          type: 'Composer',
          props: {
            headline: 'Describe an invoice',
            lede: 'Pair the invoice details with the original document.',
            columns: '1',
            runLabel: 'Describe my invoice',
            notes: ['A text result.'],
          },
          children: ['invoice-document-grid', 'billing-payment-grid', 'line-items-group'],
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
        'invoice-document-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['invoice-group', 'document-group'],
        },
        'invoice-group': {
          type: 'FieldGroup',
          props: {
            title: 'Invoice',
          },
          children: ['invoice-reference', 'invoice-issued-on', 'invoice-total', 'invoice-status'],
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
        'invoice-issued-on': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/issued_on',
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
        'document-group': {
          type: 'FieldGroup',
          props: {
            title: 'Original document',
          },
          children: ['source-document'],
        },
        'source-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/source',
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
          },
          children: [],
        },
        'line-items-group': {
          type: 'FieldGroup',
          props: {
            title: 'Line items',
          },
          children: ['billable-lines', 'invoice-notes'],
        },
        'billable-lines': {
          type: 'MthdsField',
          props: {
            path: '/inputs/invoice/lines',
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
      },
    },
    plan: {
      purpose:
        'Help someone handling an invoice describe its details alongside the original document and get a text result.',
      title: 'Describe an invoice',
      composition:
        "Use one Composer in the host's centred column, with the headline and the line “Pair the invoice details with the original document.” above its input panel. Set Composer columns to 1; inside it, place a two-column Grid holding Invoice on the left and Original document on the right, followed by another two-column Grid holding Billed to on the left and Payment on the right. Both grids become single columns on narrow screens, preserving that order. Finish with a full-width Line items group containing the delegated list and optional notes. Keep all inputs visible, with no nested cards or folds. The Composer's persistent action row is the only place to run the method; leave timing to the host and appearance to the shell.",
      regions: [
        {
          title: null,
          purpose:
            "Carry the single headline, the input panel and the host's persistent run action without adding surrounding chrome.",
          container: 'Composer',
          elements: [
            'Composer — title “Describe an invoice”; lede “Pair the invoice details with the original document.”; columns 1; runLabel “Describe my invoice”; on.press: validateForm then run; notes: “A text result.”',
            'Grid — two columns, holding the Invoice FieldGroup then the Original document FieldGroup; one column on narrow screens.',
            'Grid — two columns, holding the Billed to FieldGroup then the Payment FieldGroup; one column on narrow screens.',
            'FieldGroup — full-width Line items group.',
          ],
        },
        {
          title: 'Invoice',
          purpose:
            "Start with the invoice's identity, date, amount and lifecycle status, beside its source document.",
          container: 'FieldGroup',
          elements: [
            'Input — /inputs/invoice/reference; label “Invoice reference”; required validation.',
            'MthdsField — /inputs/invoice/issued_on; label “Issue date”.',
            'NumberInput — /inputs/invoice/total; label “Total due”; required validation; no unit, bounds or step.',
            'Segmented — /inputs/invoice/status; label “Status”; options exactly ["draft", "sent", "paid", "void"]; required validation.',
          ],
        },
        {
          title: 'Original document',
          purpose:
            'Make the required source document immediately visible alongside the first invoice details.',
          container: 'FieldGroup',
          elements: ['MthdsField — /inputs/source; label “Source document”.'],
        },
        {
          title: 'Billed to',
          purpose: 'Collect the billing address as a compact group below the invoice essentials.',
          container: 'FieldGroup',
          elements: [
            'Input — /inputs/invoice/billed_to/street; label “Street and number”; required validation.',
            'Input — /inputs/invoice/billed_to/city; label “City”; required validation.',
            'Select — /inputs/invoice/billed_to/country; label “Country”; options exactly ["France", "Germany", "Spain", "United Kingdom"]; optional; use a dropdown because the options do not fit comfortably on one line in this column.',
          ],
        },
        {
          title: 'Payment',
          purpose:
            'Keep the optional settlement details together, separate from the required invoice status.',
          container: 'FieldGroup',
          elements: [
            'Checkbox — /inputs/invoice/paid; label “Payment settled”; optional; no conditional visibility.',
            'MthdsField — /inputs/invoice/settled_at; label “Payment cleared at”.',
          ],
        },
        {
          title: 'Line items',
          purpose:
            'Give the structured billable lines the full panel width and leave room for optional invoice notes beneath them.',
          container: 'FieldGroup',
          elements: [
            'MthdsField — /inputs/invoice/lines; label “Billable lines”.',
            'Input — /inputs/invoice/notes; label “Notes”; optional.',
          ],
        },
      ],
      call_to_action: 'Describe my invoice',
      defaults: [],
      delegated: [
        '/inputs/invoice/issued_on — date; explicitly delegated to MthdsField.',
        '/inputs/invoice/settled_at — date with time; explicitly delegated to MthdsField.',
        '/inputs/invoice/lines — structured line-item list; explicitly delegated to MthdsField.',
        '/inputs/source — document file; explicitly delegated to MthdsField.',
      ],
    },
  },
];
