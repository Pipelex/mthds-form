/**
 * Specs captured for the heroes of src/__stories__/_structures/results.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = ['results.deep_result', 'results.nested_result'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'results.deep_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/results.deep_result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"company-page"}\n{"op":"add","path":"/elements/company-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["company-opening","division-region"]}}\n{"op":"add","path":"/elements/company-opening","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["page-hero","company-name","company-summary","company-facts"]}}\n{"op":"add","path":"/elements/page-hero","value":{"type":"Hero","props":{"headline":"Explore the company"},"children":[]}}\n{"op":"add","path":"/elements/company-name","value":{"type":"Text","props":{"text":{"$state":"/result/name"},"variant":"lead"},"children":[]}}\n{"op":"add","path":"/elements/company-summary","value":{"type":"MthdsResult","props":{"path":"/result/summary","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/company-facts","value":{"type":"Stack","props":{"direction":"horizontal","gap":"lg","align":"center"},"children":["company-founded","company-public-status"]}}\n{"op":"add","path":"/elements/company-founded","value":{"type":"MthdsResult","props":{"path":"/result/founded_on"},"children":[]}}\n{"op":"add","path":"/elements/company-public-status","value":{"type":"SummaryRow","props":{"label":"Publicly traded","value":{"$state":"/result/is_public"}},"children":[]}}\n{"op":"add","path":"/elements/division-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["division-list"]}}\n{"op":"add","path":"/elements/division-list","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"repeat":{"statePath":"/result/divisions"},"children":["division-section"]}}\n{"op":"add","path":"/elements/division-section","value":{"type":"Section","props":{"title":{"$item":"name"}},"children":["division-facts","division-teams"]}}\n{"op":"add","path":"/elements/division-facts","value":{"type":"Stack","props":{"direction":"horizontal","gap":"lg","align":"center"},"children":["division-region-badge","division-budget"]}}\n{"op":"add","path":"/elements/division-region-badge","value":{"type":"ToneBadge","props":{"path":"region"},"children":[]}}\n{"op":"add","path":"/elements/division-budget","value":{"type":"Amount","props":{"path":"budget","label":"Annual budget","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/division-teams","value":{"type":"MthdsResult","props":{"path":"teams"},"children":[]}}',
    spec: {
      root: 'company-page',
      elements: {
        'company-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['company-opening', 'division-region'],
        },
        'company-opening': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['page-hero', 'company-name', 'company-summary', 'company-facts'],
        },
        'page-hero': {
          type: 'Hero',
          props: {
            headline: 'Explore the company',
          },
          children: [],
        },
        'company-name': {
          type: 'Text',
          props: {
            text: {
              $state: '/result/name',
            },
            variant: 'lead',
          },
          children: [],
        },
        'company-summary': {
          type: 'MthdsResult',
          props: {
            path: '/result/summary',
            hideLabel: true,
          },
          children: [],
        },
        'company-facts': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'lg',
            align: 'center',
          },
          children: ['company-founded', 'company-public-status'],
        },
        'company-founded': {
          type: 'MthdsResult',
          props: {
            path: '/result/founded_on',
          },
          children: [],
        },
        'company-public-status': {
          type: 'SummaryRow',
          props: {
            label: 'Publicly traded',
            value: {
              $state: '/result/is_public',
            },
          },
          children: [],
        },
        'division-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['division-list'],
        },
        'division-list': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          repeat: {
            statePath: '/result/divisions',
          },
          children: ['division-section'],
        },
        'division-section': {
          type: 'Section',
          props: {
            title: {
              $item: 'name',
            },
          },
          children: ['division-facts', 'division-teams'],
        },
        'division-facts': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'lg',
            align: 'center',
          },
          children: ['division-region-badge', 'division-budget'],
        },
        'division-region-badge': {
          type: 'ToneBadge',
          props: {
            path: 'region',
          },
          children: [],
        },
        'division-budget': {
          type: 'Amount',
          props: {
            path: 'budget',
            label: 'Annual budget',
            size: 'lg',
          },
          children: [],
        },
        'division-teams': {
          type: 'MthdsResult',
          props: {
            path: 'teams',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone understand a company by moving from what it does to its divisions, teams and people without flattening the organisation into a table.',
      title: 'Explore the company',
      composition:
        "Use one spacious reading column: a compact opening names the company and explains its work, followed by a quiet line of company facts. Below, repeat a flat Section for each division, with its name as an h2 and its region and annual budget together beneath it. Render each division's teams and people through the kernel directly below those figures, preserving the nested hierarchy and markdown rather than turning it into table cells. Keep every division visible, with hairline separation between sections; no tabs, boxed cards, sidebar or run control.",
      regions: [
        {
          title: null,
          purpose:
            'Establish which company the reader is exploring and what it does before showing its organisational structure.',
          container: 'Stack',
          elements: [
            'Hero — static headline "Explore the company"; the page\'s only h1.',
            'Text — reads /result/name with $state; prominent company name.',
            'MthdsResult — path /result/summary; hideLabel true.',
            'Stack — horizontal company facts, wrapping on narrow screens; holds the founded date and public-trading status.',
            'MthdsResult — path /result/founded_on; label "Founded".',
            'SummaryRow — value reads /result/is_public with $state; label "Publicly traded".',
          ],
        },
        {
          title: null,
          purpose:
            'Give each division a clear entry point, then show its teams and their members together without losing nested detail.',
          container: 'Stack',
          elements: [
            'Stack — repeat over /result/divisions read with $state, in source order; each item holds one Section.',
            "Section — title reads the division item's relative path name with $item; renders an h2 and holds the division facts and teams.",
            'Stack — horizontal division facts, wrapping on narrow screens; holds region and annual budget.',
            'ToneBadge — relative path region within each division; choices exactly "emea", "americas", "apac"; words and neutral tone come from the method.',
            'Amount — relative path budget within each division; label "Annual budget"; size "lg"; reads the method\'s unit, in millions.',
            'MthdsResult — relative path teams within each division; label "Teams"; delegate the whole list, including missions, headcounts, members, joining dates, remote status and focus areas.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/founded_on — required delegation for the founding date.',
        '/result/summary — required delegation for markdown prose.',
        'teams — relative to each item of /result/divisions; delegate the complete team list to preserve markdown missions, nested members, dates and focus-area lists.',
      ],
    },
  },
  {
    pipeRef: 'results.deep_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'XgodPETIeawE10GiTeqU4xhDQrUx0nsj',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/results.deep_result.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"company-page"}\n{"op":"add","path":"/elements/company-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["company-identity","company-overview","division-directory"]}}\n{"op":"add","path":"/elements/company-identity","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["company-header"]}}\n{"op":"add","path":"/elements/company-header","value":{"type":"ResultHeader","props":{"eyebrow":"People and teams","title":{"$template":"Meet ${/result/name}"}},"children":[]}}\n{"op":"add","path":"/elements/company-overview","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["company-summary","company-facts"]}}\n{"op":"add","path":"/elements/company-summary","value":{"type":"MthdsResult","props":{"path":"/result/summary","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/company-facts","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["founding-fact","public-trading-fact"]}}\n{"op":"add","path":"/elements/founding-fact","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["founding-label","founding-date"]}}\n{"op":"add","path":"/elements/founding-label","value":{"type":"Text","props":{"text":"Founded","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/founding-date","value":{"type":"DateText","props":{"value":{"$state":"/result/founded_on"},"style":"long"},"children":[]}}\n{"op":"add","path":"/elements/public-trading-fact","value":{"type":"Fact","props":{"label":"Publicly traded","value":{"$state":"/result/is_public"}},"children":[]}}\n{"op":"add","path":"/elements/division-directory","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["divisions-heading","division-list"]}}\n{"op":"add","path":"/elements/divisions-heading","value":{"type":"Heading","props":{"text":"Divisions","level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/division-list","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"repeat":{"statePath":"/result/divisions","key":"name"},"children":["division-section"]}}\n{"op":"add","path":"/elements/division-section","value":{"type":"Section","props":{"title":{"$item":"name"}},"children":["division-facts","division-teams"]}}\n{"op":"add","path":"/elements/division-facts","value":{"type":"Stack","props":{"direction":"horizontal","gap":"md","align":"center"},"children":["division-region","division-budget"]}}\n{"op":"add","path":"/elements/division-region","value":{"type":"ToneBadge","props":{"path":"region"},"children":[]}}\n{"op":"add","path":"/elements/division-budget","value":{"type":"Amount","props":{"path":"budget","label":"Annual budget","size":"md"},"children":[]}}\n{"op":"add","path":"/elements/division-teams","value":{"type":"MthdsResult","props":{"path":"teams","hideLabel":true},"children":[]}}',
    spec: {
      root: 'company-page',
      elements: {
        'company-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['company-identity', 'company-overview', 'division-directory'],
        },
        'company-identity': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['company-header'],
        },
        'company-header': {
          type: 'ResultHeader',
          props: {
            eyebrow: 'People and teams',
            title: {
              $template: 'Meet ${/result/name}',
            },
          },
          children: [],
        },
        'company-overview': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['company-summary', 'company-facts'],
        },
        'company-summary': {
          type: 'MthdsResult',
          props: {
            path: '/result/summary',
            hideLabel: true,
          },
          children: [],
        },
        'company-facts': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['founding-fact', 'public-trading-fact'],
        },
        'founding-fact': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['founding-label', 'founding-date'],
        },
        'founding-label': {
          type: 'Text',
          props: {
            text: 'Founded',
            variant: 'muted',
          },
          children: [],
        },
        'founding-date': {
          type: 'DateText',
          props: {
            value: {
              $state: '/result/founded_on',
            },
            style: 'long',
          },
          children: [],
        },
        'public-trading-fact': {
          type: 'Fact',
          props: {
            label: 'Publicly traded',
            value: {
              $state: '/result/is_public',
            },
          },
          children: [],
        },
        'division-directory': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['divisions-heading', 'division-list'],
        },
        'divisions-heading': {
          type: 'Heading',
          props: {
            text: 'Divisions',
            level: 'h2',
          },
          children: [],
        },
        'division-list': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          repeat: {
            statePath: '/result/divisions',
            key: 'name',
          },
          children: ['division-section'],
        },
        'division-section': {
          type: 'Section',
          props: {
            title: {
              $item: 'name',
            },
          },
          children: ['division-facts', 'division-teams'],
        },
        'division-facts': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'md',
            align: 'center',
          },
          children: ['division-region', 'division-budget'],
        },
        'division-region': {
          type: 'ToneBadge',
          props: {
            path: 'region',
          },
          children: [],
        },
        'division-budget': {
          type: 'Amount',
          props: {
            path: 'budget',
            label: 'Annual budget',
            size: 'md',
          },
          children: [],
        },
        'division-teams': {
          type: 'MthdsResult',
          props: {
            path: 'teams',
            hideLabel: true,
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone understand a company by moving from what it does to its divisions, teams and the people doing the work.',
      title: 'Meet the company',
      composition:
        'Use the full width as a single, vertically ordered company directory. Open with a ResultHeader whose h1 is “Meet {name}”, with name read from /result/name, and whose eyebrow is “People and teams”; leave its action placement to the host. Follow with the company’s description and a compact two-item facts band. Then repeat divisions in their source order: each is a flat Section with its name as an h2, a compact horizontal band for region and annual budget, and the complete team directory underneath. Keep all divisions and their teams visible rather than hiding them in tabs or collapsibles. Use the shell’s styling unchanged; add no surrounding navigation, request summary, side panel or footer.',
      regions: [
        {
          title: null,
          purpose:
            'Identify the company and establish that this result is about its people and teams.',
          container: 'Stack',
          elements: [
            'ResultHeader — eyebrow “People and teams”; title read with $template as “Meet {name}”, with name bound to /result/name; no subtitle. The host supplies the result actions.',
          ],
        },
        {
          title: null,
          purpose:
            'Explain what the company does, then show its founding date and public-trading status without competing with the directory.',
          container: 'Stack',
          elements: [
            'MthdsResult — path /result/summary; hideLabel true.',
            'Grid — two columns, stacking on narrow screens; contains the founding date and public-trading status.',
            'Stack — contains Text “Founded” and DateText, value { "$state": "/result/founded_on" }, format long.',
            'Fact — label “Publicly traded”; value { "$state": "/result/is_public" }.',
          ],
        },
        {
          title: 'Divisions',
          purpose:
            'Make the organizational hierarchy easy to scan while preserving the team missions and member details in their proper rendering.',
          container: 'Stack',
          elements: [
            'Heading — h2, “Divisions”.',
            'Stack — repeat over /result/divisions in source order; holds one Section per division.',
            'Section — title reads the current division’s name; no stage number or description. Its title is an h2, at the same heading level as “Divisions”.',
            'Stack — horizontal, wrapping on narrow screens; holds the division’s region and annual budget.',
            'ToneBadge — path region relative to the current /result/divisions item; choices exactly "emea" | "americas" | "apac"; words and tone supplied by the method.',
            'Amount — path budget relative to the current /result/divisions item; label “Annual budget”; the method supplies the unit in millions.',
            'MthdsResult — path teams relative to the current /result/divisions item; hideLabel true; render the whole team subtree, including missions, headcounts and member details.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/summary — required delegation for markdown prose.',
        'teams within each item of /result/divisions — delegate the whole team list to preserve markdown missions and render its nested people, dates, roles, remote status and focus areas without flattening the hierarchy.',
      ],
    },
  },
  {
    pipeRef: 'results.nested_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/results.nested_result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["invoice-header","invoice-overview","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-header","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["page-hero","invoice-reference"]}}\n{"op":"add","path":"/elements/page-hero","value":{"type":"Hero","props":{"headline":"Review the invoice"},"children":[]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Text","props":{"text":{"$state":"/result/reference"},"variant":"lead"},"children":[]}}\n{"op":"add","path":"/elements/invoice-overview","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["total-metric","invoice-details"]}}\n{"op":"add","path":"/elements/total-metric","value":{"type":"Metric","props":{"label":"Total","value":{"$state":"/result/total"},"format":"decimal"},"children":[]}}\n{"op":"add","path":"/elements/invoice-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["issue-date","settlement-row"]}}\n{"op":"add","path":"/elements/issue-date","value":{"type":"MthdsResult","props":{"path":"/result/issued_on"},"children":[]}}\n{"op":"add","path":"/elements/settlement-row","value":{"type":"SummaryRow","props":{"label":"Settled","value":{"$state":"/result/paid"}},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price","format":"number"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['invoice-header', 'invoice-overview', 'billable-lines'],
        },
        'invoice-header': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['page-hero', 'invoice-reference'],
        },
        'page-hero': {
          type: 'Hero',
          props: {
            headline: 'Review the invoice',
          },
          children: [],
        },
        'invoice-reference': {
          type: 'Text',
          props: {
            text: {
              $state: '/result/reference',
            },
            variant: 'lead',
          },
          children: [],
        },
        'invoice-overview': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['total-metric', 'invoice-details'],
        },
        'total-metric': {
          type: 'Metric',
          props: {
            label: 'Total',
            value: {
              $state: '/result/total',
            },
            format: 'decimal',
          },
          children: [],
        },
        'invoice-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['issue-date', 'settlement-row'],
        },
        'issue-date': {
          type: 'MthdsResult',
          props: {
            path: '/result/issued_on',
          },
          children: [],
        },
        'settlement-row': {
          type: 'SummaryRow',
          props: {
            label: 'Settled',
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
        'Help the person checking an extracted invoice confirm its identity, settlement state, total and billable lines at a glance.',
      title: 'Review the invoice',
      composition:
        'Use a compact, single-column invoice workspace with flat sections and no boxed cards. Open with the page title and a prominent invoice reference, then a two-column overview: the total on the left, with the issue date and settlement state grouped on the right. Put the billable-lines table directly below, spanning the full width; stack the overview columns on narrow screens. Keep all content visible, use theme-native text and separators, and show numbers without an invented currency or calculated totals.',
      regions: [
        {
          title: null,
          purpose: 'Identify the job and the invoice before presenting its figures.',
          container: 'Stack',
          elements: [
            'Hero — headline "Review the invoice"; the page\'s only h1; no eyebrow or lede.',
            'Text — read /result/reference with $state; prominent invoice reference.',
          ],
        },
        {
          title: null,
          purpose:
            'Make the total the primary figure while keeping the issue date and settlement state beside it.',
          container: 'Grid',
          elements: [
            'Grid — two columns on wide screens, one on narrow screens; holds Metric followed by a Stack of invoice details.',
            'Metric — value reads /result/total with $state; label "Total"; format decimal; no unit.',
            'Stack — holds MthdsResult and SummaryRow in that order.',
            'MthdsResult — path /result/issued_on; keep its descriptor label visible.',
            'SummaryRow — label "Settled"; value reads /result/paid with $state; display the boolean without assigning a status tone.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            'Let the reader inspect what was sold, how many units and the stated price per unit.',
          container: 'Section',
          elements: [
            'Section — title "Billable lines" as h2; holds DataTable; no lede.',
            'DataTable — path /result/lines; columns in order: label, header "Item", format text; quantity, header "Quantity", format number; unit_price, header "Unit price", format number. Align numeric columns right; no currency suffix, derived columns or table footer.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: ['/result/issued_on — delegated to MthdsResult as required for the issue date.'],
    },
  },
  {
    pipeRef: 'results.nested_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: '0mN1cnyMXtjGz4Now8Lqb2Rvl1ZR3mzu',
    frame: 'result',
    shell: 'Workspace',
    repairs: 1,
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/results.nested_result.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["invoice-identity","invoice-summary","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-identity","value":{"type":"Stack","props":{"direction":"vertical"},"children":["invoice-header","invoice-paid"]}}\n{"op":"add","path":"/elements/invoice-header","value":{"type":"ResultHeader","props":{"title":{"$template":"Invoice · ${/result/reference}"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-paid","value":{"type":"Fact","props":{"label":"Paid","value":{"$state":"/result/paid"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-summary","value":{"type":"Stack","props":{"direction":"horizontal","gap":"lg","align":"start"},"children":["total-metric","issue-date"]}}\n{"op":"add","path":"/elements/total-metric","value":{"type":"Metric","props":{"label":"Total","value":{"$state":"/result/total"},"format":"decimal"},"children":[]}}\n{"op":"add","path":"/elements/issue-date","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["issued-label","issued-date"]}}\n{"op":"add","path":"/elements/issued-label","value":{"type":"Text","props":{"text":"Issued"},"children":[]}}\n{"op":"add","path":"/elements/issued-date","value":{"type":"DateText","props":{"value":{"$state":"/result/issued_on"},"style":"long"},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price","format":"number"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['invoice-identity', 'invoice-summary', 'billable-lines'],
        },
        'invoice-identity': {
          type: 'Stack',
          props: {
            direction: 'vertical',
          },
          children: ['invoice-header', 'invoice-paid'],
        },
        'invoice-header': {
          type: 'ResultHeader',
          props: {
            title: {
              $template: 'Invoice · ${/result/reference}',
            },
          },
          children: [],
        },
        'invoice-paid': {
          type: 'Fact',
          props: {
            label: 'Paid',
            value: {
              $state: '/result/paid',
            },
          },
          children: [],
        },
        'invoice-summary': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'lg',
            align: 'start',
          },
          children: ['total-metric', 'issue-date'],
        },
        'total-metric': {
          type: 'Metric',
          props: {
            label: 'Total',
            value: {
              $state: '/result/total',
            },
            format: 'decimal',
          },
          children: [],
        },
        'issue-date': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['issued-label', 'issued-date'],
        },
        'issued-label': {
          type: 'Text',
          props: {
            text: 'Issued',
          },
          children: [],
        },
        'issued-date': {
          type: 'DateText',
          props: {
            value: {
              $state: '/result/issued_on',
            },
            style: 'long',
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
        'Help the person checking an extracted invoice confirm whether it is paid, see the total, and inspect the billable lines at a glance.',
      title: 'Invoice · {reference}',
      composition:
        "Use a compact, full-width invoice layout with three flat regions and no enclosing card. Open with a VerdictHeader: the invoice reference forms the title and the paid verdict appears beside it, with the host's result actions in their header slot. Follow with a horizontal Stack containing the prominent total and the issue date, stacking vertically on narrow screens. Finish with a full-width billable-lines table; keep every value visible once, with no tabs, folded sections, invented currency, calculated line totals, or repeated invoice total. Leave all visual styling to the Workspace shell.",
      regions: [
        {
          title: null,
          purpose:
            'Identify the invoice and show whether it has been settled before any other result value.',
          container: 'Stack',
          elements: [
            'VerdictHeader — title template "Invoice · {reference}", with reference read using $state at /result/reference; path /result/paid; verdict label "Paid", rendered as the component\'s boolean Yes or No; host result actions occupy the header\'s action slot.',
          ],
        },
        {
          title: null,
          purpose:
            'Put the total first and keep the issue date alongside it as supporting context.',
          container: 'Stack',
          elements: [
            'Metric — label "Total"; value { "$state": "/result/total" }; format decimal; no unit or currency suffix.',
            'Stack — holds Text "Issued" and DateText reading /result/issued_on.',
            'DateText — value { "$state": "/result/issued_on" }; format long.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            'Let the reader check what was sold, how many units, and the price of each unit without derived amounts.',
          container: 'Section',
          elements: [
            'DataTable — path /result/lines; columns in order: label, header "Item", format text; quantity, header "Quantity", format number; unit_price, header "Unit price", format number. No footer totals, currency suffixes, or calculated columns.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
];
