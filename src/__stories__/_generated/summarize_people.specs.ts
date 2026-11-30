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
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/summarize_people.summarize_people.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["opening","people-workspace"]}}\n{"op":"add","path":"/elements/opening","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"eyebrow":"People summaries","headline":"Summarize people"},"children":[]}}\n{"op":"add","path":"/elements/people-workspace","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["people-editor","summarize-cta"]}}\n{"op":"add","path":"/elements/people-editor","value":{"type":"MthdsField","props":{"path":"/inputs/people","label":"People"},"children":[]}}\n{"op":"add","path":"/elements/summarize-cta","value":{"type":"Cta","props":{"label":"Summarize people"},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: ['opening', 'people-workspace'],
        },
        opening: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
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
        'people-workspace': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['people-editor', 'summarize-cta'],
        },
        'people-editor': {
          type: 'MthdsField',
          props: {
            path: '/inputs/people',
            label: 'People',
          },
          children: [],
        },
        'summarize-cta': {
          type: 'Cta',
          props: {
            label: 'Summarize people',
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
      purpose: 'Help someone with a list of people provide the records and summarize each person.',
      title: 'Summarize people',
      composition:
        "Use a single, comfortably wide column with a brief opening followed by the people editor as the main workspace. The opening carries the app name above the page's sole h1. Keep the delegated editor fully visible, with the single full-width run control directly below it; no cards, sidebars, folded sections, or extra explanatory copy.",
      regions: [
        {
          title: null,
          purpose: 'Identify the app and the job without distracting from the people list.',
          container: 'Stack',
          elements: [
            'Hero — eyebrow "People summaries"; headline "Summarize people"; no subtitle; no state binding.',
          ],
        },
        {
          title: null,
          purpose:
            'Collect the required people list and run the summary method in the same reading flow.',
          container: 'Stack',
          elements: [
            'MthdsField — path /inputs/people; label "People"; retain the descriptor\'s description; required; delegate the entire list.',
            'Cta — label "Summarize people"; on.press: validateForm then run; no hint; no state binding.',
          ],
        },
      ],
      call_to_action: 'Summarize people',
      defaults: [],
      delegated: ['/inputs/people — delegated whole to MthdsField, as required by the brief.'],
    },
  },
  {
    pipeRef: 'summarize_people.summarize_people',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'qnajuMpMChtC0vZYmzs0a8c4k66PteGs',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/summarize_people.summarize_people.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"people-composer"}\n{"op":"add","path":"/elements/people-composer","value":{"type":"Composer","props":{"headline":"Summarize each person","lede":"One-sentence personas for the people in your list.","runLabel":"Summarize people","columns":"1","notes":["Full names and countries of origin alongside the summaries."]},"children":["people-group"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/people-group","value":{"type":"FieldGroup","props":{"title":"Your list"},"children":["people-field"]}}\n{"op":"add","path":"/elements/people-field","value":{"type":"MthdsField","props":{"path":"/inputs/people","label":"People","hint":"Person records read from CSV rows."},"children":[]}}',
    spec: {
      root: 'people-composer',
      elements: {
        'people-composer': {
          type: 'Composer',
          props: {
            headline: 'Summarize each person',
            lede: 'One-sentence personas for the people in your list.',
            runLabel: 'Summarize people',
            columns: '1',
            notes: ['Full names and countries of origin alongside the summaries.'],
          },
          children: ['people-group'],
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
        'people-group': {
          type: 'FieldGroup',
          props: {
            title: 'Your list',
          },
          children: ['people-field'],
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
        'Help someone with a list of person records get a one-sentence persona summary for each person.',
      title: 'Summarize each person',
      composition:
        "Use one centred, single-column Composer within the host's frame, with a short headline and supporting line above its input panel. Keep the sole input fully visible in one quiet FieldGroup; do not introduce columns, steps, folds or extra panels. The Composer's sticky action row contains the only run control and the host-provided timing. Place one output note below the panel; leave all appearance to the Workspace shell.",
      regions: [
        {
          title: null,
          purpose:
            'Introduce the job, collect the person list and run the summaries in one compact workspace.',
          container: 'Composer',
          elements: [
            'Composer: headline "Summarize each person"; supporting line "One-sentence personas for the people in your list."; columns "1"; runLabel "Summarize people"; on.press runs validateForm then run; contains the FieldGroup and the host\'s sticky action row.',
            'FieldGroup: title "Your list"; contains MthdsField.',
            'MthdsField: path /inputs/people, two-way bound; label "People"; hint "Person records read from CSV rows."; delegate the complete required list without laying out its members.',
            'Composer notes: "Full names and countries of origin alongside the summaries."',
          ],
        },
      ],
      call_to_action: 'Summarize people',
      defaults: [],
      delegated: [
        '/inputs/people — MthdsField; the brief delegates the whole list of person records.',
      ],
    },
  },
];
