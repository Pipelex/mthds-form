/**
 * Specs captured for the heroes of data/methods/summarize_people/bundle.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = ['summarize_people.summarize_people'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'summarize_people.summarize_people',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'esgeitLptv5EfbVwAYFr2QrWZ7wWtonF',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/summarize_people.summarize_people.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["opening","working-area"]}}\n{"op":"add","path":"/elements/opening","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"eyebrow":"People summaries","headline":"Summarize people"},"children":[]}}\n{"op":"add","path":"/elements/working-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["people-editor","run-area"]}}\n{"op":"add","path":"/elements/people-editor","value":{"type":"Stack","props":{"direction":"vertical","gap":"none","align":"stretch"},"children":["people-field"]}}\n{"op":"add","path":"/elements/people-field","value":{"type":"MthdsField","props":{"path":"/inputs/people","label":"People"},"children":[]}}\n{"op":"add","path":"/elements/run-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"none","align":"stretch"},"children":["summarize-cta"]}}\n{"op":"add","path":"/elements/summarize-cta","value":{"type":"Cta","props":{"label":"Summarize each person"},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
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
          children: ['opening', 'working-area'],
        },
        opening: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: ['hero'],
        },
        hero: {
          type: 'Hero',
          props: {
            eyebrow: 'People summaries',
            headline: 'Summarize people',
          },
          children: [],
        },
        'working-area': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['people-editor', 'run-area'],
        },
        'people-editor': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'none',
            align: 'stretch',
          },
          children: ['people-field'],
        },
        'people-field': {
          type: 'MthdsField',
          props: {
            path: '/inputs/people',
            label: 'People',
          },
          children: [],
        },
        'run-area': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'none',
            align: 'stretch',
          },
          children: ['summarize-cta'],
        },
        'summarize-cta': {
          type: 'Cta',
          props: {
            label: 'Summarize each person',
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
        'Help someone working with a list of people provide the records and summarize each person.',
      title: 'Summarize people',
      composition:
        'Use one left-aligned column, capped at 760px and centered on the page, with a spacious opening and a compact working area below. The Hero carries the app name as an eyebrow and the job as the only h1. Keep the people editor fully visible beneath it, without cards, tabs, or extra section headings; place the single full-width run control immediately after the editor. On narrow screens, retain the same reading order with comfortable side padding. Use theme-native text and surfaces so the page reads clearly in light and dark themes.',
      regions: [
        {
          title: null,
          purpose: 'Identify the app and state the job before the records.',
          container: 'Stack',
          elements: [
            'Hero — eyebrow: "People summaries"; headline: "Summarize people"; no supporting line; no state binding.',
          ],
        },
        {
          title: null,
          purpose:
            'Give the required people list the full column width and leave its record editing to the kernel.',
          container: 'Stack',
          elements: [
            'MthdsField — path: /inputs/people; label: "People"; retain the descriptor\'s description; delegate the entire list.',
          ],
        },
        {
          title: null,
          purpose: 'Run the summary method directly after the people list.',
          container: 'Stack',
          elements: [
            'Cta — label: "Summarize each person"; on.press: validateForm then run; no hint, additional gate, or state binding.',
          ],
        },
      ],
      call_to_action: 'Summarize each person',
      defaults: [],
      delegated: [
        '/inputs/people — required list of person records; the brief delegates it whole to MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'summarize_people.summarize_people',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'TFGKu9lpYT3LvQRg4yjMoy2FcvQRZq2N',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/summarize_people.summarize_people.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"people-composer"}\n{"op":"add","path":"/elements/people-composer","value":{"type":"Composer","props":{"headline":"Summarize each person","lede":"One-sentence persona summaries for the people in your list.","columns":"1","runLabel":"Summarize people","notes":["Full name and country of origin for each person."]},"children":["people-field"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/people-field","value":{"type":"MthdsField","props":{"path":"/inputs/people","label":"People","hint":"Person records read from CSV rows."},"children":[]}}',
    spec: {
      root: 'people-composer',
      elements: {
        'people-composer': {
          type: 'Composer',
          props: {
            headline: 'Summarize each person',
            lede: 'One-sentence persona summaries for the people in your list.',
            columns: '1',
            runLabel: 'Summarize people',
            notes: ['Full name and country of origin for each person.'],
          },
          children: ['people-field'],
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
        'people-field': {
          type: 'MthdsField',
          props: {
            path: '/inputs/people',
            label: 'People',
            hint: 'Person records read from CSV rows.',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone with a list of people get a one-sentence persona summary for each person.',
      title: 'Summarize each person',
      composition:
        'Use one centred, compact column with a single Composer, columns="1". Its headline and one-line introduction lead directly into the raised panel containing the sole people control, fully visible and not folded away; no extra group heading is needed for one input. The Composer\'s sticky action row is the only place to run the method, and one short note below the panel describes the accompanying information. Leave all visual styling and surrounding chrome to the Workspace shell.',
      regions: [
        {
          title: null,
          purpose:
            'Present the job, collect the people list, and run the summaries in one uninterrupted composer.',
          container: 'Composer',
          elements: [
            'Composer: title="Summarize each person"; description="One-sentence persona summaries for the people in your list."; columns="1"; holds MthdsField and the host\'s sticky action row.',
            'MthdsField: path=/inputs/people; label="People"; hint="Person records read from CSV rows."; delegate the required list whole, with no additional controls over it.',
            'Composer action: runLabel="Summarize people"; on.press executes validateForm then run; retain the host-provided duration with no extra gating or second run control.',
            'Composer notes: ["Full name and country of origin for each person."]',
          ],
        },
      ],
      call_to_action: 'Summarize people',
      defaults: [],
      delegated: [
        '/inputs/people — required list of person records; the brief delegates it whole to MthdsField.',
      ],
    },
  },
];
