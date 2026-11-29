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
    seed: 'ofENO2bm4pfzPXFhfUYC3qf1llwHbd5J',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/results.deep_result.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"company-directory"}\n{"op":"add","path":"/elements/company-directory","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["company-header","company-overview","division-directory"]}}\n{"op":"add","path":"/elements/company-header","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["directory-header"]}}\n{"op":"add","path":"/elements/directory-header","value":{"type":"ResultHeader","props":{"eyebrow":"Company directory","title":{"$template":"People and teams at ${/result/name}"}},"children":[]}}\n{"op":"add","path":"/elements/company-overview","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["company-facts","company-summary"]}}\n{"op":"add","path":"/elements/company-facts","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["founding-fact","public-trading-fact"]}}\n{"op":"add","path":"/elements/founding-fact","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["founded-label","founded-date"]}}\n{"op":"add","path":"/elements/founded-label","value":{"type":"Text","props":{"text":"Founded","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/founded-date","value":{"type":"DateText","props":{"value":{"$state":"/result/founded_on"},"style":"long"},"children":[]}}\n{"op":"add","path":"/elements/public-trading-fact","value":{"type":"Fact","props":{"label":"Publicly traded","value":{"$cond":{"$state":"/result/is_public"},"$then":"Yes","$else":"No"}},"children":[]}}\n{"op":"add","path":"/elements/company-summary","value":{"type":"MthdsResult","props":{"path":"/result/summary","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/division-directory","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["division-repeat"]}}\n{"op":"add","path":"/elements/division-repeat","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"repeat":{"statePath":"/result/divisions","key":"name"},"children":["division-section"]}}\n{"op":"add","path":"/elements/division-section","value":{"type":"Section","props":{"title":{"$item":"name"}},"children":["division-metadata","division-teams"]}}\n{"op":"add","path":"/elements/division-metadata","value":{"type":"Stack","props":{"direction":"horizontal","gap":"lg","align":"center"},"children":["division-region","division-budget"]}}\n{"op":"add","path":"/elements/division-region","value":{"type":"ToneBadge","props":{"path":"region"},"children":[]}}\n{"op":"add","path":"/elements/division-budget","value":{"type":"Amount","props":{"path":"budget","label":"Annual budget","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/division-teams","value":{"type":"MthdsResult","props":{"path":"teams","hideLabel":true},"children":[]}}',
    spec: {
      root: 'company-directory',
      elements: {
        'company-directory': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['company-header', 'company-overview', 'division-directory'],
        },
        'company-header': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['directory-header'],
        },
        'directory-header': {
          type: 'ResultHeader',
          props: {
            eyebrow: 'Company directory',
            title: {
              $template: 'People and teams at ${/result/name}',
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
          children: ['company-facts', 'company-summary'],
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
          children: ['founded-label', 'founded-date'],
        },
        'founded-label': {
          type: 'Text',
          props: {
            text: 'Founded',
            variant: 'muted',
          },
          children: [],
        },
        'founded-date': {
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
              $cond: {
                $state: '/result/is_public',
              },
              $then: 'Yes',
              $else: 'No',
            },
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
        'division-directory': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['division-repeat'],
        },
        'division-repeat': {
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
          children: ['division-metadata', 'division-teams'],
        },
        'division-metadata': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'lg',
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
            size: 'lg',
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
        'Help someone exploring a company understand what it does, how its divisions are organized, and the teams and people within each.',
      title: 'People and teams at {company name}',
      composition:
        "Use a full-width, vertically ordered company directory: a company-led header, a compact company overview, then one flat section per division in result order. The header's h1 reads “People and teams at {company name}” from /result/name and accommodates the host's result actions. Keep the overview unboxed, with two short facts above the company description. Each division starts with its name, region and annual budget in one horizontal row that wraps on narrow screens, followed by its complete team directory. Keep all divisions visible; delegate the nested teams so their markdown missions and member details retain the kernel's proper rendering. Use only h1 and h2 headings; leave appearance to the Workspace shell.",
      regions: [
        {
          title: null,
          purpose:
            "Identify the company and the directory immediately, and provide the header placement for the host's result actions.",
          container: 'Stack',
          elements: [
            "ResultHeader: title template “People and teams at {company name}”, with company name read using $state from /result/name; eyebrow “Company directory”; no subtitle. This is the only h1 and carries the host's result actions.",
          ],
        },
        {
          title: null,
          purpose:
            'Give the company context before the organizational detail, without inventing aggregate figures.',
          container: 'Stack',
          elements: [
            'Grid: two columns, stacking on narrow screens; holds the founding date and public-trading fact.',
            'Stack: holds Text “Founded” and DateText with value read using $state from /result/founded_on, format long.',
            'Fact: label “Publicly traded”; value read using $state from /result/is_public, displayed as “Yes” or “No”.',
            'MthdsResult: path /result/summary; hideLabel true.',
          ],
        },
        {
          title: null,
          purpose:
            'Let the reader move division by division from its operating context into its teams and people.',
          container: 'Stack',
          elements: [
            'Stack: repeat over the list read using $state from /result/divisions, preserving result order; each item holds one Section.',
            "Section: title reads the division item's relative path name using $item as an h2; contains the division metadata row followed by its team directory.",
            'Stack: horizontal, wrapping on narrow screens; holds ToneBadge and Amount beneath the division title.',
            'ToneBadge: relative item path region; choices exactly "emea" | "americas" | "apac"; option words and neutral tone come from the method.',
            'Amount: relative item path budget; label “Annual budget”; size lg; the method supplies the unit in millions.',
            'MthdsResult: relative item path teams; hideLabel true; render the whole nested team list, including missions, headcounts and member details.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/summary — required delegation for markdown prose.',
        'teams within each item of /result/divisions — delegate the complete nested team list to MthdsResult at relative path teams, preserving markdown missions and all member details without flattening the hierarchy.',
      ],
    },
  },
  {
    pipeRef: 'results.deep_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'qjvnojUpQNfNekiavTT27LpfI2snJ7uF',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/results.deep_result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"company-page"}\n{"op":"add","path":"/elements/company-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["company-opening","division-chapters"]}}\n{"op":"add","path":"/elements/company-opening","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["page-hero","company-overview"]}}\n{"op":"add","path":"/elements/page-hero","value":{"type":"Hero","props":{"headline":"Explore the company"},"children":[]}}\n{"op":"add","path":"/elements/company-overview","value":{"type":"Split","props":{"ratio":"2:1","gap":"xl"},"children":["company-description","company-facts"]}}\n{"op":"add","path":"/elements/company-description","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["company-name","company-summary"]}}\n{"op":"add","path":"/elements/company-name","value":{"type":"Text","props":{"text":{"$state":"/result/name"},"variant":"lead"},"children":[]}}\n{"op":"add","path":"/elements/company-summary","value":{"type":"MthdsResult","props":{"path":"/result/summary","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/company-facts","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["company-founded","company-public-status"]}}\n{"op":"add","path":"/elements/company-founded","value":{"type":"MthdsResult","props":{"path":"/result/founded_on","hideLabel":false},"children":[]}}\n{"op":"add","path":"/elements/company-public-status","value":{"type":"SummaryRow","props":{"label":"Publicly traded","value":{"$state":"/result/is_public"}},"children":[]}}\n{"op":"add","path":"/elements/division-chapters","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["division-repeat"]}}\n{"op":"add","path":"/elements/division-repeat","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"repeat":{"statePath":"/result/divisions","key":"name"},"children":["division-section"]}}\n{"op":"add","path":"/elements/division-section","value":{"type":"Section","props":{"title":{"$item":"name"}},"children":["division-layout"]}}\n{"op":"add","path":"/elements/division-layout","value":{"type":"Split","props":{"ratio":"1:2","gap":"xl"},"children":["division-facts","division-teams"]}}\n{"op":"add","path":"/elements/division-facts","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"start"},"children":["division-region","division-budget"]}}\n{"op":"add","path":"/elements/division-region","value":{"type":"ToneBadge","props":{"path":"region"},"children":[]}}\n{"op":"add","path":"/elements/division-budget","value":{"type":"Amount","props":{"path":"budget","label":"Annual budget","size":"lg"},"children":[]}}\n{"op":"add","path":"/elements/division-teams","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["teams-hierarchy"]}}\n{"op":"add","path":"/elements/teams-hierarchy","value":{"type":"MthdsResult","props":{"path":"teams","hideLabel":false},"children":[]}}',
    spec: {
      root: 'company-page',
      elements: {
        'company-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['company-opening', 'division-chapters'],
        },
        'company-opening': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['page-hero', 'company-overview'],
        },
        'page-hero': {
          type: 'Hero',
          props: {
            headline: 'Explore the company',
          },
          children: [],
        },
        'company-overview': {
          type: 'Split',
          props: {
            ratio: '2:1',
            gap: 'xl',
          },
          children: ['company-description', 'company-facts'],
        },
        'company-description': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['company-name', 'company-summary'],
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
            direction: 'vertical',
            gap: 'md',
          },
          children: ['company-founded', 'company-public-status'],
        },
        'company-founded': {
          type: 'MthdsResult',
          props: {
            path: '/result/founded_on',
            hideLabel: false,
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
        'division-chapters': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['division-repeat'],
        },
        'division-repeat': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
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
          children: ['division-layout'],
        },
        'division-layout': {
          type: 'Split',
          props: {
            ratio: '1:2',
            gap: 'xl',
          },
          children: ['division-facts', 'division-teams'],
        },
        'division-facts': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'start',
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
            size: 'lg',
          },
          children: [],
        },
        'division-teams': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['teams-hierarchy'],
        },
        'teams-hierarchy': {
          type: 'MthdsResult',
          props: {
            path: 'teams',
            hideLabel: false,
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone exploring a company move from what it does to its divisions, teams and individual people without losing the organizational hierarchy.',
      title: 'Explore the company',
      composition:
        "Use a single scrolling page with a compact opening and spacious division chapters beneath it. The opening pairs the company name and description with a small factual column; the page title is the only h1. Repeat a flat Section for each division in source order, using its name as the h2 and a 1:2 Split beneath it: region and annual budget on the left, the full team-and-people hierarchy on the right. On narrow screens, each division's facts precede its teams. Keep every division visible rather than placing divisions in tabs; delegate the nested teams so markdown, joining dates and nullable focus areas retain their native rendering. Use neutral, theme-compatible surfaces and separators, with no nested cards, invented totals or action controls.",
      regions: [
        {
          title: null,
          purpose:
            'Establish which company the reader is exploring and what it does, followed by its founding date and public-trading status.',
          container: 'Stack',
          elements: [
            'Hero: headline "Explore the company"; no eyebrow or supporting line; the page\'s only h1.',
            'Split: ratio 2:1; first child is a Stack containing the company name and summary, second child is a Stack containing company facts; stack in that order on narrow screens.',
            'Text: read /result/name with $state; large, prominent company name in the first Split child.',
            'MthdsResult: path /result/summary; hideLabel true; beneath the company name in the first Split child.',
            'MthdsResult: path /result/founded_on; label visible; in the second Split child.',
            'SummaryRow: label "Publicly traded"; value reads /result/is_public with $state; in the second Split child.',
          ],
        },
        {
          title: null,
          purpose:
            "Make each division's identity and scale easy to scan while preserving its complete team and member detail alongside it.",
          container: 'Stack',
          elements: [
            'Stack: repeat over /result/divisions in source order; each item holds one Section. Do not hard-code division names or the number of divisions.',
            "Section: one per item of /result/divisions; h2 title reads the item's relative path name with $item; contains one Split; no section number or additional heading.",
            'Split: ratio 1:2 inside each division Section; first child is a Stack of division facts, second child is a Stack containing the delegated teams.',
            'ToneBadge: path region, relative to the current /result/divisions item; choices exactly "emea" | "americas" | "apac"; let the method supply option wording and tone.',
            'Amount: path budget, relative to the current /result/divisions item; label "Annual budget"; size lg; the method supplies the unit in millions.',
            'MthdsResult: path teams, relative to the current /result/divisions item; hideLabel false; render the entire teams list, including missions, headcounts, members, joining dates, remote status and focus areas; no duplicate rendering of its descendants.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/founded_on — explicitly delegated date; render with MthdsResult.',
        '/result/summary — explicitly delegated markdown prose; render with MthdsResult.',
        'teams, relative to each item of /result/divisions — delegate the whole nested list to MthdsResult to preserve team missions, member dates and nullable focus-area lists without flattening the hierarchy.',
      ],
    },
  },
  {
    pipeRef: 'results.nested_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'f8k8f1kuSMyYha3NZGRhJOwHYW9DQOjF',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/results.nested_result.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["invoice-header-region","invoice-figures","billable-lines"]}}\n{"op":"add","path":"/elements/invoice-header-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["invoice-header"]}}\n{"op":"add","path":"/elements/invoice-header","value":{"type":"VerdictHeader","props":{"path":"/result/paid","eyebrow":"Settled?","title":{"$template":"Review invoice ${/result/reference}"}},"children":[]}}\n{"op":"add","path":"/elements/invoice-figures","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["invoice-total","issued-date-group"]}}\n{"op":"add","path":"/elements/invoice-total","value":{"type":"Metric","props":{"label":"Invoice total","value":{"$state":"/result/total"},"format":"decimal"},"children":[]}}\n{"op":"add","path":"/elements/issued-date-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["issued-label","issued-date"]}}\n{"op":"add","path":"/elements/issued-label","value":{"type":"Text","props":{"text":"Issued","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/issued-date","value":{"type":"DateText","props":{"value":{"$state":"/result/issued_on"},"style":"long","tone":"muted"},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price","format":"number"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['invoice-header-region', 'invoice-figures', 'billable-lines'],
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
          type: 'VerdictHeader',
          props: {
            path: '/result/paid',
            eyebrow: 'Settled?',
            title: {
              $template: 'Review invoice ${/result/reference}',
            },
          },
          children: [],
        },
        'invoice-figures': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['invoice-total', 'issued-date-group'],
        },
        'invoice-total': {
          type: 'Metric',
          props: {
            label: 'Invoice total',
            value: {
              $state: '/result/total',
            },
            format: 'decimal',
          },
          children: [],
        },
        'issued-date-group': {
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
            variant: 'muted',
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
            tone: 'muted',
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
        'Help the person checking an extracted invoice confirm its identity, settlement status and total, then inspect the billable lines.',
      title: 'Review the invoice',
      composition:
        "Use a compact, full-width vertical composition with three clear beats: the invoice header and settlement verdict, a two-column band containing the prominent total and issue date, then the billable-lines table. The header's h1 reads “Review invoice ” followed by the reference, with “Settled?” contextualizing its yes-or-no verdict and the host's result actions in their header slot. Keep every value visible and show it once; the figure band stacks on narrow screens, and the table remains the main body. Use only the shell's existing styling, with no sidebar, additional actions or request recap.",
      regions: [
        {
          title: null,
          purpose:
            'Identify the invoice and make its settlement status immediately readable before any other result values.',
          container: 'Stack',
          elements: [
            "VerdictHeader: title is “Review invoice ” followed by $state /result/reference; eyebrow “Settled?”; path /result/paid displays its boolean as Yes or No; omit the optional muted line; retain the host's result-action slot.",
          ],
        },
        {
          title: null,
          purpose:
            'Put the total first and largest, with the issue date alongside as quiet context.',
          container: 'Grid',
          elements: [
            'Grid: two columns holding Metric first and a Stack containing Text and DateText second; stack to one column on narrow screens.',
            'Metric: label “Invoice total”; value { "$state": "/result/total" }; format decimal; no unit, since the result supplies none.',
            'Stack: holds Text “Issued” followed by DateText.',
            'DateText: value { "$state": "/result/issued_on" }; format long; tone muted.',
          ],
        },
        {
          title: 'Billable lines',
          purpose:
            'Let the reader check what was sold, the quantities and the recorded prices without inventing calculated line totals.',
          container: 'Section',
          elements: [
            'Section: h2 “Billable lines”; holds DataTable; no section number or helper line.',
            'DataTable: path /result/lines; columns in order: label → “Item”, format text; quantity → “Quantity”, format number; unit_price → “Unit price”, format number. Align numeric columns right. No currency, calculated columns or totals footer.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
  {
    pipeRef: 'results.nested_result',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'vzcE4oe24iAqYX2M1iD34TY7lvG2aYmy',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/results.nested_result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"invoice-page"}\n{"op":"add","path":"/elements/invoice-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["page-header","invoice-overview","billable-lines"]}}\n{"op":"add","path":"/elements/page-header","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["page-title"]}}\n{"op":"add","path":"/elements/page-title","value":{"type":"Heading","props":{"text":"Review the invoice","level":"h1"},"children":[]}}\n{"op":"add","path":"/elements/invoice-overview","value":{"type":"Split","props":{"ratio":"2:1","gap":"lg"},"children":["invoice-details","invoice-total"]}}\n{"op":"add","path":"/elements/invoice-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["invoice-reference","issue-date-row","payment-status"]}}\n{"op":"add","path":"/elements/invoice-reference","value":{"type":"Heading","props":{"text":{"$state":"/result/reference"},"level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/issue-date-row","value":{"type":"Stack","props":{"direction":"horizontal","gap":"sm","align":"center"},"children":["issued-label","issued-date"]}}\n{"op":"add","path":"/elements/issued-label","value":{"type":"Text","props":{"text":"Issued","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/issued-date","value":{"type":"MthdsResult","props":{"path":"/result/issued_on","hideLabel":true},"children":[]}}\n{"op":"add","path":"/elements/payment-status","value":{"type":"Text","props":{"text":{"$cond":{"$state":"/result/paid"},"$then":"Paid: Yes","$else":"Paid: No"},"variant":"body"},"children":[]}}\n{"op":"add","path":"/elements/invoice-total","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["total-metric"]}}\n{"op":"add","path":"/elements/total-metric","value":{"type":"Metric","props":{"label":"Invoice total","value":{"$state":"/result/total"},"format":"decimal"},"children":[]}}\n{"op":"add","path":"/elements/billable-lines","value":{"type":"Section","props":{"title":"Billable lines"},"children":["lines-table"]}}\n{"op":"add","path":"/elements/lines-table","value":{"type":"DataTable","props":{"path":"/result/lines","columns":[{"path":"label","label":"Item","format":"text"},{"path":"quantity","label":"Quantity","format":"number"},{"path":"unit_price","label":"Unit price","format":"number"}]},"children":[]}}',
    spec: {
      root: 'invoice-page',
      elements: {
        'invoice-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['page-header', 'invoice-overview', 'billable-lines'],
        },
        'page-header': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['page-title'],
        },
        'page-title': {
          type: 'Heading',
          props: {
            text: 'Review the invoice',
            level: 'h1',
          },
          children: [],
        },
        'invoice-overview': {
          type: 'Split',
          props: {
            ratio: '2:1',
            gap: 'lg',
          },
          children: ['invoice-details', 'invoice-total'],
        },
        'invoice-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['invoice-reference', 'issue-date-row', 'payment-status'],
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
        'issue-date-row': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'sm',
            align: 'center',
          },
          children: ['issued-label', 'issued-date'],
        },
        'issued-label': {
          type: 'Text',
          props: {
            text: 'Issued',
            variant: 'muted',
          },
          children: [],
        },
        'issued-date': {
          type: 'MthdsResult',
          props: {
            path: '/result/issued_on',
            hideLabel: true,
          },
          children: [],
        },
        'payment-status': {
          type: 'Text',
          props: {
            text: {
              $cond: {
                $state: '/result/paid',
              },
              $then: 'Paid: Yes',
              $else: 'Paid: No',
            },
            variant: 'body',
          },
          children: [],
        },
        'invoice-total': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['total-metric'],
        },
        'total-metric': {
          type: 'Metric',
          props: {
            label: 'Invoice total',
            value: {
              $state: '/result/total',
            },
            format: 'decimal',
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
        'Help the person checking an extracted invoice confirm its identity, payment status, total and billable lines at a glance.',
      title: 'Review the invoice',
      composition:
        'Use a compact, flat layout with a short opening followed by a two-column invoice overview and a full-width line-item table. In the overview, keep the reference, issue date and payment status together on the wider left side; give the total its own prominent position on the narrower right side using Split at 2:1. Stack these columns on narrow screens, keeping the details before the total. Use restrained spacing, theme-native text and separators rather than cards; keep everything visible, with no actions or folded sections.',
      regions: [
        {
          title: null,
          purpose: 'Name the task without competing with the invoice figures.',
          container: 'Stack',
          elements: ["Heading — h1, static text 'Review the invoice'."],
        },
        {
          title: null,
          purpose:
            'Pair invoice identification and payment status with the amount the reader needs to check first.',
          container: 'Split',
          elements: [
            'Split — ratio 2:1; exactly two children: a Stack for invoice details, then a Stack for the total.',
            'Heading — h2 in the details Stack; read /result/reference with $state.',
            "Stack — horizontal date row in the details Stack; contains Text 'Issued' and MthdsResult.",
            'MthdsResult — /result/issued_on; hideLabel true; inside the date row.',
            "Text — read /result/paid with $state in the details Stack; label 'Paid', display true as 'Yes' and false as 'No', with no status colour.",
            "Metric — value reads /result/total with $state in the total Stack; label 'Invoice total', format decimal; no unit or currency.",
          ],
        },
        {
          title: 'Billable lines',
          purpose: 'Show exactly what was sold, in a scan-friendly table below the overview.',
          container: 'Section',
          elements: [
            "Section — title 'Billable lines'; contains DataTable.",
            "DataTable — path /result/lines; columns in order: label with header 'Item' and format text; quantity with header 'Quantity' and format number; unit_price with header 'Unit price' and format number. Do not add currency, computed line totals or a table footer.",
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: [
        '/result/issued_on — required delegation for the issue date; render with MthdsResult.',
      ],
    },
  },
];
