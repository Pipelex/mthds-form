/**
 * Specs captured for the heroes of data/methods/extract_invoice/bundle.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = ['invoice_extraction.process_invoice'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'invoice_extraction.process_invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'y0pt2wiEf6BledLfhX6UfJmzx5HxbkUx',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["app-header","extraction-workspace"]}}\n{"op":"add","path":"/elements/app-header","value":{"type":"Stack","props":{"direction":"vertical","gap":"none","align":"stretch"},"children":["invoice-hero"]}}\n{"op":"add","path":"/elements/invoice-hero","value":{"type":"Hero","props":{"eyebrow":"Invoice extraction","headline":"Extract invoice information"},"children":[]}}\n{"op":"add","path":"/elements/extraction-workspace","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["invoice-document","extract-action"]}}\n{"op":"add","path":"/elements/invoice-document","value":{"type":"MthdsField","props":{"path":"/inputs/document","label":"Invoice document"},"children":[]}}\n{"op":"add","path":"/elements/extract-action","value":{"type":"Cta","props":{"label":"Extract invoice information","hint":"Add an invoice document to run extraction."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
            align: 'stretch',
          },
          children: ['app-header', 'extraction-workspace'],
        },
        'app-header': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'none',
            align: 'stretch',
          },
          children: ['invoice-hero'],
        },
        'invoice-hero': {
          type: 'Hero',
          props: {
            eyebrow: 'Invoice extraction',
            headline: 'Extract invoice information',
          },
          children: [],
        },
        'extraction-workspace': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: ['invoice-document', 'extract-action'],
        },
        'invoice-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/document',
            label: 'Invoice document',
          },
          children: [],
        },
        'extract-action': {
          type: 'Cta',
          props: {
            label: 'Extract invoice information',
            hint: 'Add an invoice document to run extraction.',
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
        'Help someone with an invoice provide the document and extract its relevant information in one focused action.',
      title: 'Extract invoice information',
      composition:
        'Use a compact, left-aligned single column, capped at 640px and centered on the page, with generous space around it. A Hero leads with the app name as its eyebrow and the job as its headline; immediately below, an unboxed Stack holds the document control and the full-width run action. Keep everything visible without tabs, folds, a summary, or a side panel; use theme-native text and surfaces for clear light and dark rendering.',
      regions: [
        {
          title: null,
          purpose: 'Identify the app and state the job without additional explanation.',
          container: 'Stack',
          elements: [
            'Hero — eyebrow: “Invoice extraction”; headline: “Extract invoice information”; no supporting line; no state binding.',
          ],
        },
        {
          title: null,
          purpose: 'Collect the required invoice document and run extraction directly beneath it.',
          container: 'Stack',
          elements: [
            'MthdsField — path: /inputs/document; two-way binding; label: “Invoice document”; retain the kernel’s file control and required validation.',
            'Cta — label: “Extract invoice information”; hint: “Add an invoice document to run extraction.”; on.press: validateForm then run; no state binding.',
          ],
        },
      ],
      call_to_action: 'Extract invoice information — Add an invoice document to run extraction.',
      defaults: null,
      delegated: [
        '/inputs/document — required file input, explicitly delegated to MthdsField by the brief.',
      ],
    },
  },
  {
    pipeRef: 'invoice_extraction.process_invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'LtUN7u7THXrlpHpO8SQldjlDahDvbzjn',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-composer"}\n{"op":"add","path":"/elements/invoice-composer","value":{"type":"Composer","props":{"headline":"Extract invoice details","lede":"Get the invoice details and a line-by-line breakdown of purchases.","columns":"1","runLabel":"Extract invoice details","notes":["Invoice identifiers, dates and company details","Purchase lines, tax and totals in the invoice’s currency"]},"children":["invoice-document"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/invoice-document","value":{"type":"MthdsField","props":{"path":"/inputs/document","label":"Invoice document"},"children":[]}}',
    spec: {
      root: 'invoice-composer',
      elements: {
        'invoice-composer': {
          type: 'Composer',
          props: {
            headline: 'Extract invoice details',
            lede: 'Get the invoice details and a line-by-line breakdown of purchases.',
            columns: '1',
            runLabel: 'Extract invoice details',
            notes: [
              'Invoice identifiers, dates and company details',
              'Purchase lines, tax and totals in the invoice’s currency',
            ],
          },
          children: ['invoice-document'],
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
        'invoice-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/document',
            label: 'Invoice document',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone with an invoice extract its identifying details, parties, totals and purchase lines from the document.',
      title: 'Extract invoice details',
      composition:
        "Use one centred Composer with a compact headline and one supporting line above its single-column input panel. Give the document control the full panel width, with no extra group heading for this lone input. Keep the Composer's one run control in its sticky action row and place two short outcome notes beneath the panel; leave all surrounding chrome and visual styling to the host.",
      regions: [
        {
          title: null,
          purpose:
            'Collect the invoice document and run extraction, with a brief indication of what comes back.',
          container: 'Composer',
          elements: [
            'Composer: headline "Extract invoice details"; supporting line "Get the invoice details and a line-by-line breakdown of purchases."; columns "1"; runLabel "Extract invoice details"; on.press validates with validateForm, then calls run.',
            'MthdsField: path /inputs/document; label "Invoice document"; retain the descriptor\'s description and required validation; the only input inside the Composer panel.',
            'Composer notes: "Invoice identifiers, dates and company details" and "Purchase lines, tax and totals in the invoice’s currency".',
          ],
        },
      ],
      call_to_action: 'Extract invoice details',
      defaults: null,
      delegated: ['/inputs/document — required file input; the brief delegates it to MthdsField.'],
    },
  },
  {
    pipeRef: 'invoice_extraction.process_invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'w4EvtTVcx0mGxGs97FW7XmAfW1VMxXGZ',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["result-header","invoices"]}}\n{"op":"add","path":"/elements/result-header","value":{"type":"ResultHeader","props":{"title":"Review extracted invoices"},"children":[]}}\n{"op":"add","path":"/elements/invoices","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"repeat":{"statePath":"/result","key":"invoice_id"},"children":["invoice-overview","purchased-lines","supporting-details"]}}\n{"op":"add","path":"/elements/invoice-overview","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["vendor-heading","purchase-summary","amount-band"]}}\n{"op":"add","path":"/elements/vendor-heading","value":{"type":"Heading","props":{"text":{"$item":"vendor"},"level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/purchase-summary","value":{"type":"Text","props":{"text":{"$item":"description"}},"visible":{"$item":"description"},"children":[]}}\n{"op":"add","path":"/elements/amount-band","value":{"type":"Grid","props":{"columns":3,"gap":"lg"},"children":["total-charged","before-tax","tax"]}}\n{"op":"add","path":"/elements/total-charged","value":{"type":"Amount","props":{"path":"amount_incl_tax","label":"Total charged","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/before-tax","value":{"type":"Amount","props":{"path":"amount_excl_tax","label":"Before tax"},"children":[]}}\n{"op":"add","path":"/elements/tax","value":{"type":"Amount","props":{"path":"vat_amount","label":"Tax"},"children":[]}}\n{"op":"add","path":"/elements/purchased-lines","value":{"type":"Section","props":{"title":"Purchased lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"line_items","columns":[{"path":"label","label":"Item"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price"},{"path":"amount","label":"Amount"}]},"children":[]}}\n{"op":"add","path":"/elements/supporting-details","value":{"type":"Collapsible","props":{"title":"Document details & source","defaultOpen":false},"children":["document-section","seller-section","buyer-section","source-section"]}}\n{"op":"add","path":"/elements/document-section","value":{"type":"Section","props":{"title":"Document"},"children":["issue-date","transaction-time","document-number","document-category","classification-note","vat-rates"]}}\n{"op":"add","path":"/elements/issue-date","value":{"type":"DateText","props":{"value":{"$item":"issue_date"},"style":"long"},"children":[]}}\n{"op":"add","path":"/elements/transaction-time","value":{"type":"Detail","props":{"label":"Time","value":{"$item":"time"}},"children":[]}}\n{"op":"add","path":"/elements/document-number","value":{"type":"Detail","props":{"label":"Document number","value":{"$item":"invoice_number"}},"children":[]}}\n{"op":"add","path":"/elements/document-category","value":{"type":"ToneBadge","props":{"path":"category/category"},"children":[]}}\n{"op":"add","path":"/elements/classification-note","value":{"type":"Detail","props":{"label":"Classification note","value":{"$item":"category/explanation"}},"children":[]}}\n{"op":"add","path":"/elements/vat-rates","value":{"type":"MthdsResult","props":{"path":"vat_rates"},"children":[]}}\n{"op":"add","path":"/elements/seller-section","value":{"type":"Section","props":{"title":"Seller"},"children":["seller-address","seller-siret","seller-vat-registration"]}}\n{"op":"add","path":"/elements/seller-address","value":{"type":"Detail","props":{"label":"Address","value":{"$item":"vendor_address"}},"children":[]}}\n{"op":"add","path":"/elements/seller-siret","value":{"type":"Detail","props":{"label":"SIRET","value":{"$item":"vendor_siret"}},"children":[]}}\n{"op":"add","path":"/elements/seller-vat-registration","value":{"type":"Detail","props":{"label":"VAT registration","value":{"$item":"vendor_vat_number"}},"children":[]}}\n{"op":"add","path":"/elements/buyer-section","value":{"type":"Section","props":{"title":"Buyer"},"children":["buyer-company","buyer-address"]}}\n{"op":"add","path":"/elements/buyer-company","value":{"type":"Detail","props":{"label":"Company","value":{"$item":"company_name"}},"children":[]}}\n{"op":"add","path":"/elements/buyer-address","value":{"type":"Detail","props":{"label":"Address","value":{"$item":"company_address"}},"children":[]}}\n{"op":"add","path":"/elements/source-section","value":{"type":"Section","props":{"title":"Extracted text"},"children":["extracted-text"]}}\n{"op":"add","path":"/elements/extracted-text","value":{"type":"MthdsResult","props":{"path":"text","hideLabel":true},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['result-header', 'invoices'],
        },
        'result-header': {
          type: 'ResultHeader',
          props: {
            title: 'Review extracted invoices',
          },
          children: [],
        },
        invoices: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          repeat: {
            statePath: '/result',
            key: 'invoice_id',
          },
          children: ['invoice-overview', 'purchased-lines', 'supporting-details'],
        },
        'invoice-overview': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['vendor-heading', 'purchase-summary', 'amount-band'],
        },
        'vendor-heading': {
          type: 'Heading',
          props: {
            text: {
              $item: 'vendor',
            },
            level: 'h2',
          },
          children: [],
        },
        'purchase-summary': {
          type: 'Text',
          props: {
            text: {
              $item: 'description',
            },
          },
          visible: {
            $item: 'description',
          },
          children: [],
        },
        'amount-band': {
          type: 'Grid',
          props: {
            columns: 3,
            gap: 'lg',
          },
          children: ['total-charged', 'before-tax', 'tax'],
        },
        'total-charged': {
          type: 'Amount',
          props: {
            path: 'amount_incl_tax',
            label: 'Total charged',
            size: 'lg',
          },
          children: [],
        },
        'before-tax': {
          type: 'Amount',
          props: {
            path: 'amount_excl_tax',
            label: 'Before tax',
          },
          children: [],
        },
        tax: {
          type: 'Amount',
          props: {
            path: 'vat_amount',
            label: 'Tax',
          },
          children: [],
        },
        'purchased-lines': {
          type: 'Section',
          props: {
            title: 'Purchased lines',
          },
          children: ['lines-table'],
        },
        'lines-table': {
          type: 'DataTable',
          props: {
            path: 'line_items',
            columns: [
              {
                path: 'label',
                label: 'Item',
              },
              {
                path: 'quantity',
                label: 'Quantity',
                format: 'number',
              },
              {
                path: 'unit_price',
                label: 'Unit price',
              },
              {
                path: 'amount',
                label: 'Amount',
              },
            ],
          },
          children: [],
        },
        'supporting-details': {
          type: 'Collapsible',
          props: {
            title: 'Document details & source',
            defaultOpen: false,
          },
          children: ['document-section', 'seller-section', 'buyer-section', 'source-section'],
        },
        'document-section': {
          type: 'Section',
          props: {
            title: 'Document',
          },
          children: [
            'issue-date',
            'transaction-time',
            'document-number',
            'document-category',
            'classification-note',
            'vat-rates',
          ],
        },
        'issue-date': {
          type: 'DateText',
          props: {
            value: {
              $item: 'issue_date',
            },
            style: 'long',
          },
          children: [],
        },
        'transaction-time': {
          type: 'Detail',
          props: {
            label: 'Time',
            value: {
              $item: 'time',
            },
          },
          children: [],
        },
        'document-number': {
          type: 'Detail',
          props: {
            label: 'Document number',
            value: {
              $item: 'invoice_number',
            },
          },
          children: [],
        },
        'document-category': {
          type: 'ToneBadge',
          props: {
            path: 'category/category',
          },
          children: [],
        },
        'classification-note': {
          type: 'Detail',
          props: {
            label: 'Classification note',
            value: {
              $item: 'category/explanation',
            },
          },
          children: [],
        },
        'vat-rates': {
          type: 'MthdsResult',
          props: {
            path: 'vat_rates',
          },
          children: [],
        },
        'seller-section': {
          type: 'Section',
          props: {
            title: 'Seller',
          },
          children: ['seller-address', 'seller-siret', 'seller-vat-registration'],
        },
        'seller-address': {
          type: 'Detail',
          props: {
            label: 'Address',
            value: {
              $item: 'vendor_address',
            },
          },
          children: [],
        },
        'seller-siret': {
          type: 'Detail',
          props: {
            label: 'SIRET',
            value: {
              $item: 'vendor_siret',
            },
          },
          children: [],
        },
        'seller-vat-registration': {
          type: 'Detail',
          props: {
            label: 'VAT registration',
            value: {
              $item: 'vendor_vat_number',
            },
          },
          children: [],
        },
        'buyer-section': {
          type: 'Section',
          props: {
            title: 'Buyer',
          },
          children: ['buyer-company', 'buyer-address'],
        },
        'buyer-company': {
          type: 'Detail',
          props: {
            label: 'Company',
            value: {
              $item: 'company_name',
            },
          },
          children: [],
        },
        'buyer-address': {
          type: 'Detail',
          props: {
            label: 'Address',
            value: {
              $item: 'company_address',
            },
          },
          children: [],
        },
        'source-section': {
          type: 'Section',
          props: {
            title: 'Extracted text',
          },
          children: ['extracted-text'],
        },
        'extracted-text': {
          type: 'MthdsResult',
          props: {
            path: 'text',
            hideLabel: true,
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        "Help the person checking an invoice extraction verify each purchase's total and priced lines, then inspect the document details and source text when needed.",
      title: 'Review extracted invoices',
      composition:
        "Open with a full-width ResultHeader, then a vertical Stack repeated over /result in its original order; each invoice contains the remaining regions below in sequence. Give each invoice a compact overview with the vendor and purchase summary above a three-column band of amounts, making the tax-inclusive total largest. Keep the priced lines full-width immediately below, followed by one closed Collapsible for supporting details and source text. Use only the shell's styling, no outer cards or side panels; on narrow screens the amount band stacks. The header contains the host's result actions; there is no run control. All item-relative bindings below refer to the current invoice, never to an invented indexed state path; do not calculate totals or reconcile differences.",
      regions: [
        {
          title: null,
          purpose:
            "Name the checking task and provide the host's location for result actions without repeating the request.",
          container: 'Stack',
          elements: [
            'ResultHeader — static title "Review extracted invoices"; the page\'s only h1; no subtitle or result-value binding.',
            'Stack — repeat over /result using $state; each invoice holds the overview, purchased lines and supporting-details regions below, in that order.',
          ],
        },
        {
          title: null,
          purpose:
            'Lead each invoice with who sold it and the amount charged, with the net and tax amounts available at a glance.',
          container: 'Stack',
          elements: [
            'Heading — h2; read vendor with $item.',
            'Text — read description with $item; omit when empty.',
            'Grid — three columns containing the following Amount components; stack on narrow screens.',
            'Amount — path amount_incl_tax, relative to the invoice; label "Total charged"; size lg; use the method\'s invoice currency.',
            'Amount — path amount_excl_tax, relative to the invoice; label "Before tax"; use the method\'s invoice currency.',
            'Amount — path vat_amount, relative to the invoice; label "Tax"; use the method\'s invoice currency.',
          ],
        },
        {
          title: 'Purchased lines',
          purpose:
            'Make the extracted purchase easy to check against the original, preserving printed order and negative discounts without treating totals as purchase lines.',
          container: 'Section',
          elements: [
            'DataTable — path line_items, relative to the invoice; columns label → "Item", quantity → "Quantity", unit_price → "Unit price", amount → "Amount". Read quantity as a number without rounding fractional quantities; unit_price and amount use the method\'s invoice currency. Preserve the list order, leave absent numeric cells empty, and add no calculated table footer.',
          ],
        },
        {
          title: 'Document details & source',
          purpose:
            'Keep identifying details, classification and the extracted text available for verification without competing with the total or purchase lines.',
          container: 'Collapsible',
          elements: [
            'Collapsible — trigger "Document details & source"; initially closed; contains the following Section components in order.',
            'Section — title "Document"; contains DateText, Detail and ToneBadge components below.',
            'DateText — read issue_date with $item; format long.',
            'Detail — label "Time"; read time with $item.',
            'Detail — label "Document number"; read invoice_number with $item.',
            'ToneBadge — path category/category, relative to the invoice; choices "bill" | "receipt"; use the method\'s option words and neutral tone where no tone is declared.',
            'Detail — label "Classification note"; read category/explanation with $item.',
            'MthdsResult — path vat_rates, relative to the invoice; retain its label and method-provided percentage meaning.',
            'Section — title "Seller"; contains the following seller details; do not repeat vendor.',
            'Detail — label "Address"; read vendor_address with $item.',
            'Detail — label "SIRET"; read vendor_siret with $item.',
            'Detail — label "VAT registration"; read vendor_vat_number with $item.',
            'Section — title "Buyer"; contains the following buyer details.',
            'Detail — label "Company"; read company_name with $item.',
            'Detail — label "Address"; read company_address with $item.',
            'Section — title "Extracted text"; contains the source-text rendering.',
            'MthdsResult — path text, relative to the invoice; hideLabel true; render the extracted text read-only.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        'vat_rates — relative to each invoice in /result; delegate the list of percentage rates to MthdsResult.',
        'text — relative to each invoice in /result; delegate the raw extracted source text to MthdsResult.',
      ],
    },
  },
];
