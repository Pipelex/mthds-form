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
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"center","justify":"center"},"children":["invoice-workspace"]}}\n{"op":"add","path":"/elements/invoice-workspace","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["intro","extraction-area"]}}\n{"op":"add","path":"/elements/intro","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["invoice-hero"]}}\n{"op":"add","path":"/elements/invoice-hero","value":{"type":"Hero","props":{"eyebrow":"Invoice extraction","headline":"Extract invoice information"},"children":[]}}\n{"op":"add","path":"/elements/extraction-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["invoice-document","extract-cta"]}}\n{"op":"add","path":"/elements/invoice-document","value":{"type":"MthdsField","props":{"path":"/inputs/document","label":"Invoice document"},"children":[]}}\n{"op":"add","path":"/elements/extract-cta","value":{"type":"Cta","props":{"label":"Extract invoice information","hint":"Choose a document to continue."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
            align: 'center',
            justify: 'center',
          },
          children: ['invoice-workspace'],
        },
        'invoice-workspace': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: ['intro', 'extraction-area'],
        },
        intro: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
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
        'extraction-area': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['invoice-document', 'extract-cta'],
        },
        'invoice-document': {
          type: 'MthdsField',
          props: {
            path: '/inputs/document',
            label: 'Invoice document',
          },
          children: [],
        },
        'extract-cta': {
          type: 'Cta',
          props: {
            label: 'Extract invoice information',
            hint: 'Choose a document to continue.',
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
        'Help someone with an invoice choose its document and extract the relevant information in one focused action.',
      title: 'Extract invoice information',
      composition:
        'Use a single compact column, centered with generous surrounding space and no cards or side panels. A Hero introduces the job; the document control is the main working area directly below it. Keep the single full-width Cta immediately beneath the document control, with the required-document hint; nothing is folded away.',
      regions: [
        {
          title: null,
          purpose: 'Name the app and the job without extra explanation.',
          container: 'Stack',
          elements: [
            'Hero — eyebrow "Invoice extraction"; headline "Extract invoice information" (the page\'s only h1); no subtitle.',
          ],
        },
        {
          title: null,
          purpose:
            'Collect the required invoice document and run extraction from the same focused area.',
          container: 'Stack',
          elements: [
            'MthdsField — path /inputs/document; label "Invoice document"; required, gates the run; use the delegated file control only.',
            'Cta — label "Extract invoice information"; hint "Choose a document to continue."; on.press: validateForm then run.',
          ],
        },
      ],
      call_to_action: 'Extract invoice information — Choose a document to continue.',
      defaults: [],
      delegated: ['/inputs/document — required file; the brief delegates it to MthdsField.'],
    },
  },
  {
    pipeRef: 'invoice_extraction.process_invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'i9vPdRwygiXeNarzBMeTJQ4CL6A7Cj79',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-composer"}\n{"op":"add","path":"/elements/invoice-composer","value":{"type":"Composer","props":{"headline":"Extract invoice details","lede":"See what was billed and how the totals break down.","runLabel":"Extract invoice details","columns":"1","notes":["Invoice identifiers and buyer and seller details.","Priced lines and extracted text."]},"children":["invoice-document"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/invoice-document","value":{"type":"MthdsField","props":{"path":"/inputs/document","label":"Invoice document"},"children":[]}}',
    spec: {
      root: 'invoice-composer',
      elements: {
        'invoice-composer': {
          type: 'Composer',
          props: {
            headline: 'Extract invoice details',
            lede: 'See what was billed and how the totals break down.',
            runLabel: 'Extract invoice details',
            columns: '1',
            notes: [
              'Invoice identifiers and buyer and seller details.',
              'Priced lines and extracted text.',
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
        'Help someone with an invoice document extract its billing information without configuring anything.',
      title: 'Extract invoice details',
      composition:
        "Use one compact, centred Composer with columns set to 1: its headline and one muted line lead directly into the single document control in its raised input panel. Keep the document visible, with no subsection heading, settings fold or extra containers. The Composer's persistent host action row is the only run location; two short notes below the panel describe additional output. Leave all visual styling and surrounding chrome to the Workspace shell.",
      regions: [
        {
          title: null,
          purpose:
            'Present the invoice document, run extraction and make the returned information tangible in one compact composer.',
          container: 'Composer',
          elements: [
            'Composer: headline "Extract invoice details"; lede "See what was billed and how the totals break down."; columns "1"; holds MthdsField and the host action row; runLabel "Extract invoice details"; on.press runs validateForm then run.',
            'MthdsField: path /inputs/document; label "Invoice document"; retain the descriptor\'s description and required validation; no additional hint.',
            'Composer notes, in order: "Invoice identifiers and buyer and seller details."; "Priced lines and extracted text."',
          ],
        },
      ],
      call_to_action: 'Extract invoice details',
      defaults: null,
      delegated: ['/inputs/document — required file input; explicitly delegated to MthdsField.'],
    },
  },
  {
    pipeRef: 'invoice_extraction.process_invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: '7pFCLbe64ZDQBL9B6gBN5iDkg5ivUhzo',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/invoice_extraction.process_invoice.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["review-header","invoice-block"]}}\n{"op":"add","path":"/elements/review-header","value":{"type":"ResultHeader","props":{"eyebrow":"Invoice extraction","title":"Review extracted invoices"},"children":[]}}\n{"op":"add","path":"/elements/invoice-block","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"repeat":{"statePath":"/result","key":"invoice_id"},"children":["purchase-summary","amount-band","priced-lines","invoice-details"]}}\n{"op":"add","path":"/elements/purchase-summary","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["vendor-heading","purchase-description","document-metadata"]}}\n{"op":"add","path":"/elements/vendor-heading","value":{"type":"Heading","props":{"level":"h2","text":{"$cond":{"$item":"vendor"},"$then":{"$item":"vendor"},"$else":"Invoice"}},"children":[]}}\n{"op":"add","path":"/elements/purchase-description","value":{"type":"Text","props":{"text":{"$item":"description"}},"visible":{"$item":"description"},"children":[]}}\n{"op":"add","path":"/elements/document-metadata","value":{"type":"Stack","props":{"direction":"horizontal","gap":"md","align":"center"},"children":["issue-date","invoice-category","invoice-number","transaction-time"]}}\n{"op":"add","path":"/elements/issue-date","value":{"type":"DateText","props":{"value":{"$item":"issue_date"},"style":"short"},"children":[]}}\n{"op":"add","path":"/elements/invoice-category","value":{"type":"ToneBadge","props":{"path":"category/category"},"children":[]}}\n{"op":"add","path":"/elements/invoice-number","value":{"type":"Detail","props":{"label":"Invoice number","value":{"$item":"invoice_number"}},"children":[]}}\n{"op":"add","path":"/elements/transaction-time","value":{"type":"Detail","props":{"label":"Time","value":{"$item":"time"}},"children":[]}}\n{"op":"add","path":"/elements/amount-band","value":{"type":"Grid","props":{"columns":3,"gap":"lg"},"children":["invoice-total","invoice-net","invoice-tax"]}}\n{"op":"add","path":"/elements/invoice-total","value":{"type":"Amount","props":{"path":"amount_incl_tax","label":"Total","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/invoice-net","value":{"type":"Amount","props":{"path":"amount_excl_tax","label":"Before tax"},"children":[]}}\n{"op":"add","path":"/elements/invoice-tax","value":{"type":"Amount","props":{"path":"vat_amount","label":"Tax"},"children":[]}}\n{"op":"add","path":"/elements/priced-lines","value":{"type":"DataTable","props":{"path":"line_items","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price"},{"path":"amount","label":"Amount"}]},"children":[]}}\n{"op":"add","path":"/elements/invoice-details","value":{"type":"Collapsible","props":{"title":"Details & source","defaultOpen":false},"children":["party-details","classification-note","vat-rates-group","source-text-group"]}}\n{"op":"add","path":"/elements/party-details","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["seller-details","buyer-details"]}}\n{"op":"add","path":"/elements/seller-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["seller-address","seller-siret","seller-vat-number"]}}\n{"op":"add","path":"/elements/seller-address","value":{"type":"Detail","props":{"label":"Seller address","value":{"$item":"vendor_address"}},"children":[]}}\n{"op":"add","path":"/elements/seller-siret","value":{"type":"Detail","props":{"label":"SIRET","value":{"$item":"vendor_siret"}},"children":[]}}\n{"op":"add","path":"/elements/seller-vat-number","value":{"type":"Detail","props":{"label":"VAT number","value":{"$item":"vendor_vat_number"}},"children":[]}}\n{"op":"add","path":"/elements/buyer-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["buyer-name","buyer-address"]}}\n{"op":"add","path":"/elements/buyer-name","value":{"type":"Detail","props":{"label":"Buyer","value":{"$item":"company_name"}},"children":[]}}\n{"op":"add","path":"/elements/buyer-address","value":{"type":"Detail","props":{"label":"Buyer address","value":{"$item":"company_address"}},"children":[]}}\n{"op":"add","path":"/elements/classification-note","value":{"type":"Detail","props":{"label":"Classification note","value":{"$item":"category/explanation"}},"children":[]}}\n{"op":"add","path":"/elements/vat-rates-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"visible":{"$item":"vat_rates"},"children":["vat-rates-label","vat-rates-result"]}}\n{"op":"add","path":"/elements/vat-rates-label","value":{"type":"Text","props":{"text":"VAT rates","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/vat-rates-result","value":{"type":"MthdsResult","props":{"path":"vat_rates","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/source-text-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"visible":{"$item":"text"},"children":["source-text-label","source-text-result"]}}\n{"op":"add","path":"/elements/source-text-label","value":{"type":"Text","props":{"text":"Extracted text","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/source-text-result","value":{"type":"MthdsResult","props":{"path":"text","hideLabel":true},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['review-header', 'invoice-block'],
        },
        'review-header': {
          type: 'ResultHeader',
          props: {
            eyebrow: 'Invoice extraction',
            title: 'Review extracted invoices',
          },
          children: [],
        },
        'invoice-block': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          repeat: {
            statePath: '/result',
            key: 'invoice_id',
          },
          children: ['purchase-summary', 'amount-band', 'priced-lines', 'invoice-details'],
        },
        'purchase-summary': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['vendor-heading', 'purchase-description', 'document-metadata'],
        },
        'vendor-heading': {
          type: 'Heading',
          props: {
            level: 'h2',
            text: {
              $cond: {
                $item: 'vendor',
              },
              $then: {
                $item: 'vendor',
              },
              $else: 'Invoice',
            },
          },
          children: [],
        },
        'purchase-description': {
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
        'document-metadata': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'md',
            align: 'center',
          },
          children: ['issue-date', 'invoice-category', 'invoice-number', 'transaction-time'],
        },
        'issue-date': {
          type: 'DateText',
          props: {
            value: {
              $item: 'issue_date',
            },
            style: 'short',
          },
          children: [],
        },
        'invoice-category': {
          type: 'ToneBadge',
          props: {
            path: 'category/category',
          },
          children: [],
        },
        'invoice-number': {
          type: 'Detail',
          props: {
            label: 'Invoice number',
            value: {
              $item: 'invoice_number',
            },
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
        'amount-band': {
          type: 'Grid',
          props: {
            columns: 3,
            gap: 'lg',
          },
          children: ['invoice-total', 'invoice-net', 'invoice-tax'],
        },
        'invoice-total': {
          type: 'Amount',
          props: {
            path: 'amount_incl_tax',
            label: 'Total',
            size: 'lg',
          },
          children: [],
        },
        'invoice-net': {
          type: 'Amount',
          props: {
            path: 'amount_excl_tax',
            label: 'Before tax',
          },
          children: [],
        },
        'invoice-tax': {
          type: 'Amount',
          props: {
            path: 'vat_amount',
            label: 'Tax',
          },
          children: [],
        },
        'priced-lines': {
          type: 'DataTable',
          props: {
            path: 'line_items',
            columns: [
              {
                path: 'label',
                label: 'Item',
                format: 'text',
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
        'invoice-details': {
          type: 'Collapsible',
          props: {
            title: 'Details & source',
            defaultOpen: false,
          },
          children: [
            'party-details',
            'classification-note',
            'vat-rates-group',
            'source-text-group',
          ],
        },
        'party-details': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['seller-details', 'buyer-details'],
        },
        'seller-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['seller-address', 'seller-siret', 'seller-vat-number'],
        },
        'seller-address': {
          type: 'Detail',
          props: {
            label: 'Seller address',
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
        'seller-vat-number': {
          type: 'Detail',
          props: {
            label: 'VAT number',
            value: {
              $item: 'vendor_vat_number',
            },
          },
          children: [],
        },
        'buyer-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['buyer-name', 'buyer-address'],
        },
        'buyer-name': {
          type: 'Detail',
          props: {
            label: 'Buyer',
            value: {
              $item: 'company_name',
            },
          },
          children: [],
        },
        'buyer-address': {
          type: 'Detail',
          props: {
            label: 'Buyer address',
            value: {
              $item: 'company_address',
            },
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
        'vat-rates-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          visible: {
            $item: 'vat_rates',
          },
          children: ['vat-rates-label', 'vat-rates-result'],
        },
        'vat-rates-label': {
          type: 'Text',
          props: {
            text: 'VAT rates',
            variant: 'muted',
          },
          children: [],
        },
        'vat-rates-result': {
          type: 'MthdsResult',
          props: {
            path: 'vat_rates',
            hideLabel: true,
          },
          children: [],
        },
        'source-text-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          visible: {
            $item: 'text',
          },
          children: ['source-text-label', 'source-text-result'],
        },
        'source-text-label': {
          type: 'Text',
          props: {
            text: 'Extracted text',
            variant: 'muted',
          },
          children: [],
        },
        'source-text-result': {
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
        "Help the person checking an invoice extraction verify each purchase's total and priced lines, with supporting details close at hand.",
      title: 'Review extracted invoices',
      composition:
        'Open with one full-width ResultHeader, then repeat a flat invoice block for every item in /result, preserving its order. Each block starts with the vendor and purchase summary, followed by a compact date-and-document row and a three-column band with the total largest. The priced lines span the width below; registration, billing and source details sit in one initially closed Collapsible after the table. Use no tabs or side rail, and stack the figure band and detail columns on narrow screens. The shell supplies all visual styling and result actions; the page adds no run control.',
      regions: [
        {
          title: null,
          purpose:
            "Name the review task and provide the header position for the host's result actions.",
          container: 'Stack',
          elements: [
            'ResultHeader: title "Review extracted invoices"; eyebrow "Invoice extraction"; no subtitle; the page\'s only h1; host result actions occupy its action area.',
          ],
        },
        {
          title: null,
          purpose:
            'Present each extracted invoice as a readable purchase record, leading with the amount paid and keeping the original evidence available without competing with the lines.',
          container: 'Stack',
          elements: [
            'Stack: repeat over items read with { "$state": "/result" }, in source order; all following elements belong to each item\'s block and use the listed item-relative paths.',
            'Stack: holds Heading, Text and the document metadata row.',
            'Heading: h2, read vendor with { "$item": "vendor" }; use "Invoice" only as an empty-value fallback.',
            'Text: read description with { "$item": "description" }; omit while empty.',
            'Stack: horizontal wrapping metadata row containing DateText, ToneBadge, Detail for invoice_number and Detail for time.',
            'DateText: value { "$item": "issue_date" }, format "short".',
            'ToneBadge: path "category/category"; choices exactly "bill" | "receipt"; use the method\'s option words and tones.',
            'Detail: label "Invoice number", value { "$item": "invoice_number" }.',
            'Detail: label "Time", value { "$item": "time" }.',
            'Grid: three columns, stacking on narrow screens; holds total, net and tax in that order.',
            'Amount: path "amount_incl_tax", label "Total", size "lg"; currency supplied by the method.',
            'Amount: path "amount_excl_tax", label "Before tax"; currency supplied by the method.',
            'Amount: path "vat_amount", label "Tax"; currency supplied by the method.',
            'DataTable: path "line_items"; columns "label" headed "Item" with text format, "quantity" headed "Quantity" with number format, "unit_price" headed "Unit price", and "amount" headed "Amount"; monetary cells read the invoice currency from the method; preserve printed line order and negative amounts; no invented totals or footer.',
            'Collapsible: trigger "Details & source", initially closed; holds the party Grid, classification explanation, VAT rates and extracted text; open state remains component-local.',
            'Grid inside Collapsible: two columns, stacking on narrow screens; first Stack holds seller details, second Stack holds buyer details.',
            'Detail in seller Stack: label "Seller address", value { "$item": "vendor_address" }.',
            'Detail in seller Stack: label "SIRET", value { "$item": "vendor_siret" }.',
            'Detail in seller Stack: label "VAT number", value { "$item": "vendor_vat_number" }.',
            'Detail in buyer Stack: label "Buyer", value { "$item": "company_name" }.',
            'Detail in buyer Stack: label "Buyer address", value { "$item": "company_address" }.',
            'Detail inside Collapsible: label "Classification note", value { "$item": "category/explanation" }.',
            'Stack inside Collapsible: Text label "VAT rates" and MthdsResult path "vat_rates", hideLabel true; omit this group when empty.',
            'Stack inside Collapsible: Text label "Extracted text" and MthdsResult path "text", hideLabel true; omit this group when empty.',
            'Do not display invoice_id: it is the internal identifier. Do not show currency separately: the monetary components already state it.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        'vat_rates — relative to each item in /result; delegate the numeric percentage list whole to MthdsResult.',
        'text — relative to each item in /result; delegate the extracted source text whole to MthdsResult.',
      ],
    },
  },
];
