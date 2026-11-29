/**
 * Specs captured for the heroes of src/__stories__/_structures/meaning.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = [
  'meaning.invoice',
  'meaning.roles_folded',
  'meaning.sentiment',
] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'meaning.invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.invoice.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["invoice-header","invoice-summary","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-header","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["page-title","invoice-reference"]}}\n{"op":"add","path":"/elements/page-title","value":{"type":"Heading","props":{"text":"Review the invoice","level":"h1"},"children":[]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Heading","props":{"text":{"$state":"/result/reference"},"level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/invoice-summary","value":{"type":"Split","props":{"ratio":"1:1","gap":"lg"},"children":["invoice-amount","invoice-facts"]}}\n{"op":"add","path":"/elements/invoice-amount","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["total-amount-due"]}}\n{"op":"add","path":"/elements/total-amount-due","value":{"type":"Amount","props":{"path":"/result/total","label":"Total amount due","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/invoice-facts","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["issued-on","paid-status"]}}\n{"op":"add","path":"/elements/issued-on","value":{"type":"MthdsResult","props":{"path":"/result/issued_on"},"children":[]}}\n{"op":"add","path":"/elements/paid-status","value":{"type":"SummaryRow","props":{"label":"Paid","value":{"$state":"/result/paid"}},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: ['invoice-header', 'invoice-summary', 'billable-lines'],
        },
        'invoice-header': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['page-title', 'invoice-reference'],
        },
        'page-title': {
          type: 'Heading',
          props: {
            text: 'Review the invoice',
            level: 'h1',
          },
          children: [],
        },
        'invoice-reference': {
          type: 'Heading',
          props: {
            text: {
              $state: '/result/reference',
            },
            level: 'h2',
          },
          children: [],
        },
        'invoice-summary': {
          type: 'Split',
          props: {
            ratio: '1:1',
            gap: 'lg',
          },
          children: ['invoice-amount', 'invoice-facts'],
        },
        'invoice-amount': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['total-amount-due'],
        },
        'total-amount-due': {
          type: 'Amount',
          props: {
            path: '/result/total',
            label: 'Total amount due',
            size: 'lg',
          },
          children: [],
        },
        'invoice-facts': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['issued-on', 'paid-status'],
        },
        'issued-on': {
          type: 'MthdsResult',
          props: {
            path: '/result/issued_on',
          },
          children: [],
        },
        'paid-status': {
          type: 'SummaryRow',
          props: {
            label: 'Paid',
            value: {
              $state: '/result/paid',
            },
          },
          children: [],
        },
        'billable-lines': {
          type: 'Section',
          props: {
            title: 'Billable lines',
          },
          children: ['lines-table'],
        },
        'lines-table': {
          type: 'DataTable',
          props: {
            path: '/result/lines',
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
            ],
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help the person checking an extracted invoice verify its reference, amount due, settlement status and billable lines at a glance.',
      title: 'Review the invoice',
      composition:
        'Use one restrained, centered column with flat sections and no boxed cards. Open with the page title and invoice reference, then a two-column summary: the large total on the left, issue date and paid status on the right; stack these in that order on narrow screens. Place the full-width billable-lines table immediately below, with the quantity total in its column footer. Nothing is folded away, no payment status colour is inferred, and this read-only page has no run control.',
      regions: [
        {
          title: null,
          purpose: 'Name the job and identify the invoice before showing its figures.',
          container: 'Stack',
          elements: [
            'Heading h1: static text "Review the invoice".',
            'Heading h2: reads /result/reference with $state.',
          ],
        },
        {
          title: null,
          purpose:
            'Make the amount due the strongest figure, with the date and settlement fact alongside it.',
          container: 'Split',
          elements: [
            'Split ratio 1:1: exactly two Stack children, the amount first and invoice facts second; stack on narrow screens.',
            'First Stack — Amount: path /result/total, label "Total amount due", size lg; read the currency from the method.',
            'Second Stack — MthdsResult: path /result/issued_on, label "Issued on".',
            'Second Stack — SummaryRow: label "Paid", value reads /result/paid with $state; show the boolean without inferred status wording or tone.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            'Show what was sold and let the reader check quantities and unit prices against the invoice total.',
          container: 'Section',
          elements: [
            'Section: h2 title "Billable lines"; holds the DataTable.',
            'DataTable: path /result/lines; columns in order: label → "Item" (text), quantity → "Quantity" (grouped integer), unit_price → "Unit price" (money in the method\'s EUR unit). Relative column paths are label, quantity and unit_price.',
            'DataTable footer: show the method-declared total under quantity only; no total under label or unit_price and no calculated line-amount column.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/issued_on — render with MthdsResult because the brief delegates the date.',
      ],
    },
  },
  {
    pipeRef: 'meaning.invoice',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'M749OUpFKDHPRr5wg1mSOMJ59cfbxxKI',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.invoice.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["invoice-header-region","invoice-summary","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-header-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["invoice-header"]}}\n{"op":"add","path":"/elements/invoice-header","value":{"type":"ResultHeader","props":{"eyebrow":"Invoice","title":{"$state":"/result/reference"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-summary","value":{"type":"Split","props":{"ratio":"2:1","gap":"lg"},"children":["total-amount","invoice-facts"]}}\n{"op":"add","path":"/elements/total-amount","value":{"type":"Amount","props":{"path":"/result/total","label":"Total amount due","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/invoice-facts","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["issued-label","issued-date","paid-fact"]}}\n{"op":"add","path":"/elements/issued-label","value":{"type":"Text","props":{"text":"Issued","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/issued-date","value":{"type":"DateText","props":{"value":{"$state":"/result/issued_on"},"style":"short","tone":"muted"},"children":[]}}\n{"op":"add","path":"/elements/paid-fact","value":{"type":"Fact","props":{"label":"Paid","value":{"$state":"/result/paid"}},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price","format":"number"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['invoice-header-region', 'invoice-summary', 'billable-lines'],
        },
        'invoice-header-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['invoice-header'],
        },
        'invoice-header': {
          type: 'ResultHeader',
          props: {
            eyebrow: 'Invoice',
            title: {
              $state: '/result/reference',
            },
          },
          children: [],
        },
        'invoice-summary': {
          type: 'Split',
          props: {
            ratio: '2:1',
            gap: 'lg',
          },
          children: ['total-amount', 'invoice-facts'],
        },
        'total-amount': {
          type: 'Amount',
          props: {
            path: '/result/total',
            label: 'Total amount due',
            size: 'lg',
          },
          children: [],
        },
        'invoice-facts': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['issued-label', 'issued-date', 'paid-fact'],
        },
        'issued-label': {
          type: 'Text',
          props: {
            text: 'Issued',
            variant: 'caption',
          },
          children: [],
        },
        'issued-date': {
          type: 'DateText',
          props: {
            value: {
              $state: '/result/issued_on',
            },
            style: 'short',
            tone: 'muted',
          },
          children: [],
        },
        'paid-fact': {
          type: 'Fact',
          props: {
            label: 'Paid',
            value: {
              $state: '/result/paid',
            },
          },
          children: [],
        },
        'billable-lines': {
          type: 'Section',
          props: {
            title: 'Billable lines',
          },
          children: ['lines-table'],
        },
        'lines-table': {
          type: 'DataTable',
          props: {
            path: '/result/lines',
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
                format: 'number',
              },
            ],
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help the person checking an extracted invoice identify it, see the amount due and settlement status, and inspect what was billed.',
      title: 'Invoice {reference}',
      composition:
        "Use a compact, full-width invoice layout: the reference-led result header, then a prominent amount beside a narrow stack of issue-date and settlement facts, followed by the billable-lines table. The summary uses Split at 2:1 and stacks on narrow screens; the table remains the main body, with no tabs or folded content. Use only the shell's component styling, and leave download and share actions in the result header's host-owned action area.",
      regions: [
        {
          title: null,
          purpose:
            "Identify the invoice immediately and provide the host's result-action placement.",
          container: 'Stack',
          elements: [
            'ResultHeader: eyebrow "Invoice"; title reads { "$state": "/result/reference" }; no subtitle; the page\'s sole h1, with host-owned result actions.',
          ],
        },
        {
          title: null,
          purpose:
            'Make the amount due the first figure, with the issue date and settlement fact alongside it.',
          container: 'Split',
          elements: [
            'Split: ratio "2:1"; exactly two children, Amount on the left and Stack on the right.',
            'Amount: path "/result/total"; label "Total amount due"; size "lg"; currency read from the method.',
            'Stack: holds the issue-date label, DateText and Fact in that order.',
            'Text: static label "Issued" above DateText.',
            'DateText: value { "$state": "/result/issued_on" }; format "short"; tone "muted".',
            'Fact: label "Paid"; value { "$state": "/result/paid" }; no detail or inferred status colour.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            'Show exactly what was sold, its quantity and unit price, with the declared quantity total beneath its column.',
          container: 'Section',
          elements: [
            'Section: title "Billable lines"; holds DataTable; no number or helper text.',
            'DataTable: path "/result/lines"; columns in order: "label" with header "Item" and format "text"; "quantity" with header "Quantity" and format "number", showing its method-declared total in the column foot; "unit_price" with header "Unit price", reading its EUR unit from the method. No other totals or calculated columns.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
  {
    pipeRef: 'meaning.roles_folded',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.roles_folded.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["header","where-when","make-it-yours","inspiration-fold","run-area"]}}\n{"op":"add","path":"/elements/header","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Plan my trip"},"children":[]}}\n{"op":"add","path":"/elements/where-when","value":{"type":"Section","props":{"title":"Where and when"},"children":["city","trip-name","dates-grid"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/arriving_on","label":"Arriving"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/leaving_on","label":"Leaving"},"children":[]}}\n{"op":"add","path":"/elements/make-it-yours","value":{"type":"Section","props":{"title":"Make it yours"},"children":["party-budget-grid","pace","notes"]}}\n{"op":"add","path":"/elements/party-budget-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["travellers","budget"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"NumberInput","props":{"label":"Travellers","name":"travellers","value":{"$bindState":"/inputs/request/travellers"},"min":1,"max":12,"step":1},"children":[]}}\n{"op":"add","path":"/elements/budget","value":{"type":"MthdsField","props":{"path":"/inputs/request/budget","label":"Total trip budget"},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Radio","props":{"label":"Pace","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"},"checks":[{"type":"required","message":"Choose a pace."}]},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else to know?","name":"notes","rows":4,"value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/inspiration-fold","value":{"type":"SettingsFold","props":{"title":"Inspiration"},"children":["inspiration-image"]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"An image","hint":"A picture of a place that inspires the trip, if you have one."},"children":[]}}\n{"op":"add","path":"/elements/run-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["draft-itinerary"]}}\n{"op":"add","path":"/elements/draft-itinerary","value":{"type":"Cta","props":{"label":"Draft my itinerary","hint":"Complete the required trip details to draft your itinerary."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
            align: 'stretch',
          },
          children: ['header', 'where-when', 'make-it-yours', 'inspiration-fold', 'run-area'],
        },
        header: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['hero'],
        },
        hero: {
          type: 'Hero',
          props: {
            headline: 'Plan my trip',
          },
          children: [],
        },
        'where-when': {
          type: 'Section',
          props: {
            title: 'Where and when',
          },
          children: ['city', 'trip-name', 'dates-grid'],
        },
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'city',
            value: {
              $bindState: '/inputs/request/city',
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
        'trip-name': {
          type: 'Input',
          props: {
            label: 'Trip name',
            name: 'title',
            value: {
              $bindState: '/inputs/request/title',
            },
            checks: [
              {
                type: 'required',
                message: 'Give your trip a name.',
              },
            ],
          },
          children: [],
        },
        'dates-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['arrival', 'departure'],
        },
        arrival: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/arriving_on',
            label: 'Arriving',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/leaving_on',
            label: 'Leaving',
          },
          children: [],
        },
        'make-it-yours': {
          type: 'Section',
          props: {
            title: 'Make it yours',
          },
          children: ['party-budget-grid', 'pace', 'notes'],
        },
        'party-budget-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['travellers', 'budget'],
        },
        travellers: {
          type: 'NumberInput',
          props: {
            label: 'Travellers',
            name: 'travellers',
            value: {
              $bindState: '/inputs/request/travellers',
            },
            min: 1,
            max: 12,
            step: 1,
          },
          children: [],
        },
        budget: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/budget',
            label: 'Total trip budget',
          },
          children: [],
        },
        pace: {
          type: 'Radio',
          props: {
            label: 'Pace',
            name: 'pace',
            options: ['slow', 'balanced', 'packed'],
            value: {
              $bindState: '/inputs/request/pace',
            },
            checks: [
              {
                type: 'required',
                message: 'Choose a pace.',
              },
            ],
          },
          children: [],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Anything else to know?',
            name: 'notes',
            rows: 4,
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        'inspiration-fold': {
          type: 'SettingsFold',
          props: {
            title: 'Inspiration',
          },
          children: ['inspiration-image'],
        },
        'inspiration-image': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'An image',
            hint: 'A picture of a place that inspires the trip, if you have one.',
          },
          children: [],
        },
        'run-area': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['draft-itinerary'],
        },
        'draft-itinerary': {
          type: 'Cta',
          props: {
            label: 'Draft my itinerary',
            hint: 'Complete the required trip details to draft your itinerary.',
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
        'Help a traveller turn their destination, dates and preferences into a draft itinerary, with an optional image to inspire it.',
      title: 'Plan my trip',
      composition:
        'Use one spacious, centred column: a Hero followed by two flat Sections containing the trip request, then a folded inspiration reference and the sole Cta. The first Section gives the destination full width, followed by the trip name and paired arrival and departure controls; the second pairs travellers and budget, then gives pace and notes full width. Two-column Grids collapse to one column on narrow screens. Keep every request field visible, with no cards, sidebar, summary duplication or steps; only the optional reference folds away. Use theme-native text and surfaces in both themes.',
      regions: [
        {
          title: null,
          purpose: 'Name the job without adding an explanatory paragraph.',
          container: 'Stack',
          elements: ['Hero — headline "Plan my trip"; the page\'s only h1; no eyebrow or lede.'],
        },
        {
          title: 'Where and when',
          purpose: "Lead with the destination and collect the trip's identity and dates together.",
          container: 'Section',
          elements: [
            'Input — $bindState /inputs/request/city; label "City"; required.',
            'Input — $bindState /inputs/request/title; label "Trip name"; required.',
            'Grid — two columns holding the arrival and departure MthdsField controls; one column on narrow screens.',
            'MthdsField — path /inputs/request/arriving_on; label "Arriving"; required date, delegated.',
            'MthdsField — path /inputs/request/leaving_on; label "Leaving"; required date, delegated.',
          ],
        },
        {
          title: 'Make it yours',
          purpose:
            'Keep the required party size, total budget and pace visible, followed by optional personal context.',
          container: 'Section',
          elements: [
            'Grid — two columns holding NumberInput for travellers and MthdsField for budget; one column on narrow screens.',
            'NumberInput — $bindState /inputs/request/travellers; label "Travellers"; required integer; min 1, max 12; no unit.',
            'MthdsField — path /inputs/request/budget; label "Total trip budget"; required number, min 0; delegate so the kernel reads and renders the method\'s EUR unit, with no page-authored currency suffix.',
            'Radio — $bindState /inputs/request/pace; label "Pace"; required; choices exactly "slow" | "balanced" | "packed"; option labels and descriptions exactly: slow → "Slow", "One thing a day, long meals."; balanced → "Balanced", "A morning and an afternoon plan."; packed → "Packed", "Every hour used."; neutral presentation with no inferred tones.',
            'Textarea — $bindState /inputs/request/notes; label "Anything else to know?"; optional markdown prose.',
          ],
        },
        {
          title: 'Inspiration',
          purpose:
            'Keep the optional reference after the complete trip request and folded away until wanted.',
          container: 'SettingsFold',
          elements: [
            'MthdsField — path /inputs/inspiration; label "An image"; hint "A picture of a place that inspires the trip, if you have one."; optional image file, delegated; no ReferencePicker over this explicitly delegated path.',
          ],
        },
        {
          title: null,
          purpose: 'Run the itinerary draft once the required trip request is ready.',
          container: 'Stack',
          elements: [
            'Cta — label "Draft my itinerary"; hint "Complete the required trip details to draft your itinerary."; on.press: validateForm then run; the page\'s only run control.',
          ],
        },
      ],
      call_to_action:
        'Draft my itinerary — Complete the required trip details to draft your itinerary.',
      defaults: [],
      delegated: [
        '/inputs/request/arriving_on — required date explicitly delegated to MthdsField.',
        '/inputs/request/leaving_on — required date explicitly delegated to MthdsField.',
        '/inputs/request/budget — delegate to MthdsField to render the number in the unit stated by the method.',
        '/inputs/inspiration — optional reference image explicitly delegated to MthdsField, inside SettingsFold.',
      ],
    },
  },
  {
    pipeRef: 'meaning.roles_folded',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'pfhqKqfWyQ9qKD7yVfbmR6adhLDLlQ9l',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.roles_folded.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-composer"}\n{"op":"add","path":"/elements/trip-composer","value":{"type":"Composer","props":{"headline":"Plan your trip","lede":"Turn your trip plans into an itinerary.","columns":"1","runLabel":"Draft my itinerary","notes":["A written itinerary for your trip."]},"children":["trip-group","days-group","inspiration-fold"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/trip-group","value":{"type":"FieldGroup","props":{"title":"The trip"},"children":["trip-grid"]}}\n{"op":"add","path":"/elements/trip-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["city","trip-name","arrival","departure","travellers","budget"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Enter a trip name."}]},"children":[]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/arriving_on","label":"Arrival"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/leaving_on","label":"Departure"},"children":[]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"NumberInput","props":{"label":"Travellers","name":"travellers","value":{"$bindState":"/inputs/request/travellers"},"min":1,"max":12,"step":1},"children":[]}}\n{"op":"add","path":"/elements/budget","value":{"type":"MthdsField","props":{"path":"/inputs/request/budget","label":"Total trip budget"},"children":[]}}\n{"op":"add","path":"/elements/days-group","value":{"type":"FieldGroup","props":{"title":"Your days"},"children":["pace","notes"]}}\n{"op":"add","path":"/elements/pace","value":{"type":"MthdsField","props":{"path":"/inputs/request/pace","label":"Pace"},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"notes","value":{"$bindState":"/inputs/request/notes"},"placeholder":"Anything else the planner should know.","rows":3},"children":[]}}\n{"op":"add","path":"/elements/inspiration-fold","value":{"type":"SettingsFold","props":{"title":"Inspiration"},"children":["inspiration-image"]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Inspiration image","hint":"A picture of a place that inspires the trip, if you have one."},"children":[]}}',
    spec: {
      root: 'trip-composer',
      elements: {
        'trip-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan your trip',
            lede: 'Turn your trip plans into an itinerary.',
            columns: '1',
            runLabel: 'Draft my itinerary',
            notes: ['A written itinerary for your trip.'],
          },
          children: ['trip-group', 'days-group', 'inspiration-fold'],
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
        'trip-group': {
          type: 'FieldGroup',
          props: {
            title: 'The trip',
          },
          children: ['trip-grid'],
        },
        'trip-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['city', 'trip-name', 'arrival', 'departure', 'travellers', 'budget'],
        },
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'city',
            value: {
              $bindState: '/inputs/request/city',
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
        'trip-name': {
          type: 'Input',
          props: {
            label: 'Trip name',
            name: 'title',
            value: {
              $bindState: '/inputs/request/title',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter a trip name.',
              },
            ],
          },
          children: [],
        },
        arrival: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/arriving_on',
            label: 'Arrival',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/leaving_on',
            label: 'Departure',
          },
          children: [],
        },
        travellers: {
          type: 'NumberInput',
          props: {
            label: 'Travellers',
            name: 'travellers',
            value: {
              $bindState: '/inputs/request/travellers',
            },
            min: 1,
            max: 12,
            step: 1,
          },
          children: [],
        },
        budget: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/budget',
            label: 'Total trip budget',
          },
          children: [],
        },
        'days-group': {
          type: 'FieldGroup',
          props: {
            title: 'Your days',
          },
          children: ['pace', 'notes'],
        },
        pace: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/pace',
            label: 'Pace',
          },
          children: [],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: 'notes',
            value: {
              $bindState: '/inputs/request/notes',
            },
            placeholder: 'Anything else the planner should know.',
            rows: 3,
          },
          children: [],
        },
        'inspiration-fold': {
          type: 'SettingsFold',
          props: {
            title: 'Inspiration',
          },
          children: ['inspiration-image'],
        },
        'inspiration-image': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Inspiration image',
            hint: 'A picture of a place that inspires the trip, if you have one.',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone turn a city, travel dates and personal preferences into a drafted itinerary, with an optional image for inspiration.',
      title: 'Plan your trip',
      composition:
        'Use one centred Composer with the headline and the line “Turn your trip plans into an itinerary.” above its single input panel. Keep the panel compact and rhythmic: two quiet FieldGroups, with the trip essentials in a two-column Grid and the day-to-day preferences full width beneath them; grids stack in reading order on narrow screens. Place the optional reference last in a closed SettingsFold. The Composer alone supplies the persistent host action row; add no surrounding chrome or request summary, and leave all visual styling to the Workspace shell.',
      regions: [
        {
          title: null,
          purpose: 'Frame the request and provide the page’s only run control.',
          container: 'Composer',
          elements: [
            'Composer: headline “Plan your trip”; lede “Turn your trip plans into an itinerary.”; columns="1"; contains the FieldGroups “The trip” and “Your days”, then SettingsFold “Inspiration”; runLabel="Draft my itinerary"; on.press runs validateForm then run.',
            'Composer notes: “A written itinerary for your trip.”',
          ],
        },
        {
          title: 'The trip',
          purpose:
            'Put the destination first, followed by the name, dates, group size and whole-trip budget, all visible before the preferences.',
          container: 'FieldGroup',
          elements: [
            'Grid: two columns, containing city and trip name in the first row, arrival and departure in the second, travellers and budget in the third; stack in that order on narrow screens.',
            'Input: $bindState /inputs/request/city; label “City”; required.',
            'Input: $bindState /inputs/request/title; label “Trip name”; required.',
            'MthdsField: path /inputs/request/arriving_on; label “Arrival”.',
            'MthdsField: path /inputs/request/leaving_on; label “Departure”.',
            'NumberInput: $bindState /inputs/request/travellers; label “Travellers”; required; min=1; max=12; integer.',
            'MthdsField: path /inputs/request/budget; label “Total trip budget”; retain the method’s currency and minimum.',
          ],
        },
        {
          title: 'Your days',
          purpose:
            'Keep the pace and open-ended requests together, after the concrete trip essentials and outside any fold.',
          container: 'FieldGroup',
          elements: [
            'MthdsField: path /inputs/request/pace; label “Pace”; choices exactly "slow" | "balanced" | "packed"; use method-provided labels “Slow”, “Balanced”, “Packed” and descriptions “One thing a day, long meals.”, “A morning and an afternoon plan.”, “Every hour used.”; retain neutral option tones.',
            'Textarea: $bindState /inputs/request/notes; label “Anything else?”; optional; hint “Anything else the planner should know.”',
          ],
        },
        {
          title: 'Inspiration',
          purpose: 'Keep the optional reference available without competing with the trip request.',
          container: 'SettingsFold',
          elements: [
            'SettingsFold: title “Inspiration”; initially closed; contains the image control.',
            'MthdsField: path /inputs/inspiration; label “Inspiration image”; hint “A picture of a place that inspires the trip, if you have one.”',
          ],
        },
      ],
      call_to_action: 'Draft my itinerary',
      defaults: [],
      delegated: [
        '/inputs/request/arriving_on — date explicitly delegated by the brief.',
        '/inputs/request/leaving_on — date explicitly delegated by the brief.',
        '/inputs/request/budget — delegate the scalar so the kernel reads its currency and numeric constraint from the method.',
        '/inputs/request/pace — delegate the scalar so the kernel reads the option labels, descriptions and neutral tones from the method.',
        '/inputs/inspiration — image explicitly delegated by the brief; use MthdsField rather than another reference control.',
      ],
    },
  },
  {
    pipeRef: 'meaning.sentiment',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.sentiment.md',
    jsonl:
      '{"op":"add","path":"/root","value":"sentiment-page"}\n{"op":"add","path":"/elements/sentiment-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"center"},"children":["verdict-region","explanation-region","confidence-region"]}}\n{"op":"add","path":"/elements/verdict-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"center"},"children":["page-title","sentiment-verdict"]}}\n{"op":"add","path":"/elements/page-title","value":{"type":"Heading","props":{"text":"Read the sentiment","level":"h1"},"children":[]}}\n{"op":"add","path":"/elements/sentiment-verdict","value":{"type":"ToneBadge","props":{"path":"/result/label"},"children":[]}}\n{"op":"add","path":"/elements/explanation-region","value":{"type":"Section","props":{"title":"Why it landed there"},"children":["sentiment-rationale"]}}\n{"op":"add","path":"/elements/sentiment-rationale","value":{"type":"MthdsResult","props":{"path":"/result/rationale","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/confidence-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["model-confidence"]}}\n{"op":"add","path":"/elements/model-confidence","value":{"type":"Meter","props":{"path":"/result/confidence","label":"Model confidence"},"children":[]}}',
    spec: {
      root: 'sentiment-page',
      elements: {
        'sentiment-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
            align: 'center',
          },
          children: ['verdict-region', 'explanation-region', 'confidence-region'],
        },
        'verdict-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'center',
          },
          children: ['page-title', 'sentiment-verdict'],
        },
        'page-title': {
          type: 'Heading',
          props: {
            text: 'Read the sentiment',
            level: 'h1',
          },
          children: [],
        },
        'sentiment-verdict': {
          type: 'ToneBadge',
          props: {
            path: '/result/label',
          },
          children: [],
        },
        'explanation-region': {
          type: 'Section',
          props: {
            title: 'Why it landed there',
          },
          children: ['sentiment-rationale'],
        },
        'sentiment-rationale': {
          type: 'MthdsResult',
          props: {
            path: '/result/rationale',
            hideLabel: true,
          },
          children: [],
        },
        'confidence-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
            align: 'stretch',
          },
          children: ['model-confidence'],
        },
        'model-confidence': {
          type: 'Meter',
          props: {
            path: '/result/confidence',
            label: 'Model confidence',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        "Help a reader understand the writing's overall sentiment, why the model reached that verdict, and how sure it is.",
      title: 'Read the sentiment',
      composition:
        "Use a narrow, centered single column with generous space and no cards or side panels. Place the page title above an isolated, prominently sized verdict in the method's own words and tone. Follow with the explanation, then a compact confidence meter; keep everything visible, with no tabs, folds, or action controls. Use theme-aware text and surfaces, reserving semantic colour for the verdict.",
      regions: [
        {
          title: null,
          purpose: 'Name the job and present the verdict before any other result value.',
          container: 'Stack',
          elements: [
            'Heading — h1, static text "Read the sentiment".',
            'ToneBadge — path /result/label; prominent verdict presentation; reads option words and tones from the method: "positive" → "Positive" (positive), "neutral" → "Neutral" (neutral), "negative" → "Negative" (negative).',
          ],
        },
        {
          title: 'Why it landed there',
          purpose:
            "Present the model's explanation directly beneath its verdict, preserving the supplied markdown.",
          container: 'Section',
          elements: [
            'MthdsResult — path /result/rationale; hideLabel true; render the delegated markdown without rewriting it.',
          ],
        },
        {
          title: null,
          purpose:
            "Show the model's certainty against its stated bounds without implying that confidence measures sentiment or correctness.",
          container: 'Stack',
          elements: [
            'Meter — path /result/confidence; label "Model confidence"; use the method\'s bounds of 0 and 1, showing the value on its original scale without converting it to a percentage.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/rationale — explicitly delegated markdown prose; render whole with MthdsResult.',
      ],
    },
  },
  {
    pipeRef: 'meaning.sentiment',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'AcPAvuhDd5C6E6MG77Qf1GebeY0LPpZq',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.sentiment.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["header-region","result-body"]}}\n{"op":"add","path":"/elements/header-region","value":{"type":"Stack","props":{"direction":"vertical"},"children":["verdict-header"]}}\n{"op":"add","path":"/elements/verdict-header","value":{"type":"VerdictHeader","props":{"title":"Read the sentiment","path":"/result/label"},"children":[]}}\n{"op":"add","path":"/elements/result-body","value":{"type":"Split","props":{"ratio":"1:2","gap":"lg"},"children":["confidence-stack","explanation-stack"]}}\n{"op":"add","path":"/elements/confidence-stack","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["confidence-meter"]}}\n{"op":"add","path":"/elements/confidence-meter","value":{"type":"Meter","props":{"path":"/result/confidence","label":"Model confidence"},"children":[]}}\n{"op":"add","path":"/elements/explanation-stack","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["explanation-heading","rationale"]}}\n{"op":"add","path":"/elements/explanation-heading","value":{"type":"Heading","props":{"text":"Why this verdict","level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/rationale","value":{"type":"MthdsResult","props":{"path":"/result/rationale","hideLabel":true},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['header-region', 'result-body'],
        },
        'header-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
          },
          children: ['verdict-header'],
        },
        'verdict-header': {
          type: 'VerdictHeader',
          props: {
            title: 'Read the sentiment',
            path: '/result/label',
          },
          children: [],
        },
        'result-body': {
          type: 'Split',
          props: {
            ratio: '1:2',
            gap: 'lg',
          },
          children: ['confidence-stack', 'explanation-stack'],
        },
        'confidence-stack': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['confidence-meter'],
        },
        'confidence-meter': {
          type: 'Meter',
          props: {
            path: '/result/confidence',
            label: 'Model confidence',
          },
          children: [],
        },
        'explanation-stack': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['explanation-heading', 'rationale'],
        },
        'explanation-heading': {
          type: 'Heading',
          props: {
            text: 'Why this verdict',
            level: 'h2',
          },
          children: [],
        },
        rationale: {
          type: 'MthdsResult',
          props: {
            path: '/result/rationale',
            hideLabel: true,
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        "Help someone who has just analysed a piece of writing understand its overall sentiment, the model's confidence, and the reason for the verdict.",
      title: 'Read the sentiment',
      composition:
        "Open with a full-width VerdictHeader that carries the page's only h1 and the large verdict in its declared tone, with the host's result actions at the right. Below it, use a Split with ratio 1:2 and exactly two children: the confidence Stack on the left and the explanation Stack on the right. Keep confidence compact and give the explanation the larger reading area; on narrow screens, stack confidence before the explanation. Nothing is folded away, no request is repeated, and the shell supplies all styling.",
      regions: [
        {
          title: null,
          purpose:
            "Give the answer immediately, before any other result value, and provide the host's placement for result actions.",
          container: 'Stack',
          elements: [
            'VerdictHeader: title "Read the sentiment"; path /result/label; read with $state and display the method\'s option words and tones: positive → Positive (positive), neutral → Neutral (neutral), negative → Negative (negative). Omit eyebrow and summary.',
          ],
        },
        {
          title: null,
          purpose:
            'Show how sure the model is, against its declared bounds, as the narrow first child of the body Split.',
          container: 'Stack',
          elements: [
            'Meter: path /result/confidence; label "Model confidence"; read with $state; use the method\'s minimum 0 and maximum 1, without converting to a percentage or adding a unit.',
          ],
        },
        {
          title: 'Why this verdict',
          purpose: 'Give the rationale room to read in the wider second child of the body Split.',
          container: 'Stack',
          elements: [
            'Heading: h2, "Why this verdict".',
            'MthdsResult: path /result/rationale; read with $state; hideLabel true; render the delegated markdown prose.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/rationale — delegated to MthdsResult because the brief marks its markdown prose as delegated.',
      ],
    },
  },
];
