/**
 * Specs captured for the heroes of data/methods/design_slides/bundle.mthds - DO NOT EDIT.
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
  'slide_designer.generate_design_proposals_from_rough_brief',
] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'slide_designer.generate_design_proposals_from_rough_brief',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/slide_designer.generate_design_proposals_from_rough_brief.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["intro","presentation","design-direction","run-area"]}}\n{"op":"add","path":"/elements/intro","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"eyebrow":"Slide designer","headline":"Explore slide design themes","lede":"Turn your brief into multiple themes, visual mockups and an HTML report."},"children":[]}}\n{"op":"add","path":"/elements/presentation","value":{"type":"Section","props":{"title":"The presentation"},"children":["topic","goal","audience"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"What\'s the presentation about?","name":"topic","type":"text","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Add a presentation topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Segmented","props":{"label":"Goal (optional)","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Segmented","props":{"label":"Audience (optional)","name":"audience","options":["executives","technical team","general public"],"value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/design-direction","value":{"type":"Section","props":{"title":"Design direction"},"children":["tone","brand-guidelines-group","existing-references-group"]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone (optional)","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/brand-guidelines-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["brand-guidelines","brand-guidelines-hint"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Input","props":{"label":"Brand guidelines (optional)","name":"brand_guidelines","type":"text","value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/brand-guidelines-hint","value":{"type":"Text","props":{"text":"Colors, fonts and logo usage.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/existing-references-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["existing-references","existing-references-hint"]}}\n{"op":"add","path":"/elements/existing-references","value":{"type":"Input","props":{"label":"Existing references (optional)","name":"existing_references","type":"text","value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}\n{"op":"add","path":"/elements/existing-references-hint","value":{"type":"Text","props":{"text":"Templates or past decks to reference or avoid.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/run-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["generate-proposals"]}}\n{"op":"add","path":"/elements/generate-proposals","value":{"type":"Cta","props":{"label":"Generate design proposals","hint":"A brief with a presentation topic is required."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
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
          children: ['intro', 'presentation', 'design-direction', 'run-area'],
        },
        intro: {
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
            eyebrow: 'Slide designer',
            headline: 'Explore slide design themes',
            lede: 'Turn your brief into multiple themes, visual mockups and an HTML report.',
          },
          children: [],
        },
        presentation: {
          type: 'Section',
          props: {
            title: 'The presentation',
          },
          children: ['topic', 'goal', 'audience'],
        },
        topic: {
          type: 'Input',
          props: {
            label: "What's the presentation about?",
            name: 'topic',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/topic',
            },
            checks: [
              {
                type: 'required',
                message: 'Add a presentation topic.',
              },
            ],
            validateOn: 'blur',
          },
          children: [],
        },
        goal: {
          type: 'Segmented',
          props: {
            label: 'Goal (optional)',
            name: 'goal',
            options: ['pitch investors', 'sell to clients', 'internal training', 'keynote'],
            value: {
              $bindState: '/inputs/brief/goal',
            },
          },
          children: [],
        },
        audience: {
          type: 'Segmented',
          props: {
            label: 'Audience (optional)',
            name: 'audience',
            options: ['executives', 'technical team', 'general public'],
            value: {
              $bindState: '/inputs/brief/audience',
            },
          },
          children: [],
        },
        'design-direction': {
          type: 'Section',
          props: {
            title: 'Design direction',
          },
          children: ['tone', 'brand-guidelines-group', 'existing-references-group'],
        },
        tone: {
          type: 'Segmented',
          props: {
            label: 'Tone (optional)',
            name: 'tone',
            options: ['formal', 'playful', 'innovative', 'trustworthy', 'artsy'],
            value: {
              $bindState: '/inputs/brief/tone',
            },
          },
          children: [],
        },
        'brand-guidelines-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
            align: 'stretch',
          },
          children: ['brand-guidelines', 'brand-guidelines-hint'],
        },
        'brand-guidelines': {
          type: 'Input',
          props: {
            label: 'Brand guidelines (optional)',
            name: 'brand_guidelines',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/brand_guidelines',
            },
          },
          children: [],
        },
        'brand-guidelines-hint': {
          type: 'Text',
          props: {
            text: 'Colors, fonts and logo usage.',
            variant: 'muted',
          },
          children: [],
        },
        'existing-references-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
            align: 'stretch',
          },
          children: ['existing-references', 'existing-references-hint'],
        },
        'existing-references': {
          type: 'Input',
          props: {
            label: 'Existing references (optional)',
            name: 'existing_references',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/existing_references',
            },
          },
          children: [],
        },
        'existing-references-hint': {
          type: 'Text',
          props: {
            text: 'Templates or past decks to reference or avoid.',
            variant: 'muted',
          },
          children: [],
        },
        'run-area': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
            align: 'stretch',
          },
          children: ['generate-proposals'],
        },
        'generate-proposals': {
          type: 'Cta',
          props: {
            label: 'Generate design proposals',
            hint: 'A brief with a presentation topic is required.',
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
        'Help someone commissioning a slide deck turn its topic, audience and visual direction into a brief for multiple design themes with visual mockups and an HTML report.',
      title: 'Explore slide design themes',
      composition:
        'Use a centered, medium-width Stack with a Hero followed by two flat Sections and a single Cta at the bottom; no cards, rail or repeated summary. The presentation comes first: a full-width topic input followed by full-width goal and audience choices. Design direction follows with a full-width tone choice and two optional short-text inputs; keep everything visible so the brief can be scanned together. All choice rows remain on one line at the main width. On narrow screens, allow their options to wrap without changing the choices. Use only the Hero h1 and Section h2 headings, with theme-native text and borders that remain legible in light and dark themes.',
      regions: [
        {
          title: null,
          purpose: "Name the job and describe the method's output without making extra promises.",
          container: 'Stack',
          elements: [
            'Hero — no state binding; eyebrow "Slide designer"; headline "Explore slide design themes"; lede "Turn your brief into multiple themes, visual mockups and an HTML report."',
          ],
        },
        {
          title: 'The presentation',
          purpose:
            "Start with the required subject, then establish the presentation's purpose and audience.",
          container: 'Section',
          elements: [
            'Input — value $bindState /inputs/brief/topic; label "What\'s the presentation about?"; required check, validateOn blur; full width.',
            'Segmented — value $bindState /inputs/brief/goal; label "Goal (optional)"; options exactly "pitch investors" | "sell to clients" | "internal training" | "keynote"; full width.',
            'Segmented — value $bindState /inputs/brief/audience; label "Audience (optional)"; options exactly "executives" | "technical team" | "general public"; full width.',
          ],
        },
        {
          title: 'Design direction',
          purpose:
            'Collect the creative tone and any brand or existing-deck guidance as one visible group.',
          container: 'Section',
          elements: [
            'Segmented — value $bindState /inputs/brief/tone; label "Tone (optional)"; options exactly "formal" | "playful" | "innovative" | "trustworthy" | "artsy"; full width.',
            'Input — value $bindState /inputs/brief/brand_guidelines; label "Brand guidelines (optional)"; hint "Colors, fonts and logo usage."; full width.',
            'Input — value $bindState /inputs/brief/existing_references; label "Existing references (optional)"; hint "Templates or past decks to reference or avoid."; full width.',
          ],
        },
        {
          title: null,
          purpose: 'Run the method once the required brief is ready, with a short readiness hint.',
          container: 'Stack',
          elements: [
            'Cta — label "Generate design proposals"; hint "A brief with a presentation topic is required."; on.press validateForm then run; validates /inputs/brief including required /inputs/brief/topic; the page\'s only run control.',
          ],
        },
      ],
      call_to_action: 'Generate design proposals — A brief with a presentation topic is required.',
      defaults: [],
      delegated: [],
    },
  },
  {
    pipeRef: 'slide_designer.generate_design_proposals_from_rough_brief',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'A5t5eoB5B0ZXEiKrDPA4bJ2y1G3rzLqj',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/slide_designer.generate_design_proposals_from_rough_brief.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"composer"}\n{"op":"add","path":"/elements/composer","value":{"type":"Composer","props":{"headline":"Find a look for your slides","lede":"Turn your brief into design themes with visual mockups.","columns":"1","runLabel":"Generate design proposals","notes":["HTML content","CSS class"]},"children":["presentation","purpose","design-details"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/presentation","value":{"type":"FieldGroup","props":{},"children":["topic"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"Topic","name":"topic","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Enter the presentation topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/purpose","value":{"type":"FieldGroup","props":{},"children":["purpose-grid"]}}\n{"op":"add","path":"/elements/purpose-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["goal","audience"]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Select","props":{"label":"Goal","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"placeholder":"Choose a goal","value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Select","props":{"label":"Audience","name":"audience","options":["executives","technical team","general public"],"placeholder":"Choose an audience","value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/design-details","value":{"type":"SettingsFold","props":{"title":"Design details"},"children":["tone","guidance-grid"]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/guidance-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["brand-guidelines","existing-references"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Textarea","props":{"label":"Brand guidelines","name":"brand_guidelines","placeholder":"Colors, fonts and logo usage.","rows":4,"value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/existing-references","value":{"type":"Textarea","props":{"label":"Existing references","name":"existing_references","placeholder":"Templates or past decks to reference or avoid.","rows":4,"value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}',
    spec: {
      root: 'composer',
      elements: {
        composer: {
          type: 'Composer',
          props: {
            headline: 'Find a look for your slides',
            lede: 'Turn your brief into design themes with visual mockups.',
            columns: '1',
            runLabel: 'Generate design proposals',
            notes: ['HTML content', 'CSS class'],
          },
          children: ['presentation', 'purpose', 'design-details'],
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
        presentation: {
          type: 'FieldGroup',
          props: {},
          children: ['topic'],
        },
        topic: {
          type: 'Input',
          props: {
            label: 'Topic',
            name: 'topic',
            value: {
              $bindState: '/inputs/brief/topic',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the presentation topic.',
              },
            ],
            validateOn: 'blur',
          },
          children: [],
        },
        purpose: {
          type: 'FieldGroup',
          props: {},
          children: ['purpose-grid'],
        },
        'purpose-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['goal', 'audience'],
        },
        goal: {
          type: 'Select',
          props: {
            label: 'Goal',
            name: 'goal',
            options: ['pitch investors', 'sell to clients', 'internal training', 'keynote'],
            placeholder: 'Choose a goal',
            value: {
              $bindState: '/inputs/brief/goal',
            },
          },
          children: [],
        },
        audience: {
          type: 'Select',
          props: {
            label: 'Audience',
            name: 'audience',
            options: ['executives', 'technical team', 'general public'],
            placeholder: 'Choose an audience',
            value: {
              $bindState: '/inputs/brief/audience',
            },
          },
          children: [],
        },
        'design-details': {
          type: 'SettingsFold',
          props: {
            title: 'Design details',
          },
          children: ['tone', 'guidance-grid'],
        },
        tone: {
          type: 'Segmented',
          props: {
            label: 'Tone',
            name: 'tone',
            options: ['formal', 'playful', 'innovative', 'trustworthy', 'artsy'],
            value: {
              $bindState: '/inputs/brief/tone',
            },
          },
          children: [],
        },
        'guidance-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['brand-guidelines', 'existing-references'],
        },
        'brand-guidelines': {
          type: 'Textarea',
          props: {
            label: 'Brand guidelines',
            name: 'brand_guidelines',
            placeholder: 'Colors, fonts and logo usage.',
            rows: 4,
            value: {
              $bindState: '/inputs/brief/brand_guidelines',
            },
          },
          children: [],
        },
        'existing-references': {
          type: 'Textarea',
          props: {
            label: 'Existing references',
            name: 'existing_references',
            placeholder: 'Templates or past decks to reference or avoid.',
            rows: 4,
            value: {
              $bindState: '/inputs/brief/existing_references',
            },
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone commissioning a slide deck turn its topic, audience and creative direction into multiple design proposals.',
      title: 'Find a look for your slides',
      composition:
        "Use one centred Composer with the headline and lede above its single input panel; leave all surrounding layout and styling to the Workspace shell. Start with a full-width topic input, then place goal and audience side by side in a two-column Grid that stacks on narrow screens. Follow with a closed SettingsFold for optional design details: tone spans the width, with brand guidance and existing references side by side beneath it. Keep the Composer's sole action row visible while the panel scrolls; it supplies the host's duration and runs validateForm then run. Under the panel, show the two brief output notes once. No additional header, sidebar, footer or input summary.",
      regions: [
        {
          title: null,
          purpose:
            'Frame the job and contain the entire request, its single run control and the output notes.',
          container: 'Composer',
          elements: [
            'Composer: headline "Find a look for your slides"; lede "Turn your brief into design themes with visual mockups."; columns "1"; contains the presentation FieldGroup, the purpose FieldGroup and the design-details SettingsFold in that order.',
            'Composer: runLabel "Generate design proposals"; on.press invokes validateForm then run; retain the host-provided duration in its action row.',
            'Composer: notes "HTML content" and "CSS class"; static output descriptions, not state values.',
          ],
        },
        {
          title: 'The presentation',
          purpose:
            'Put the required subject first, with enough space to name the presentation clearly.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/brief/topic; label "Topic"; required validation on blur.',
          ],
        },
        {
          title: "Who it's for",
          purpose: 'Pair the intended outcome with the people the presentation needs to reach.',
          container: 'FieldGroup',
          elements: [
            'Grid: two columns, stacking on narrow screens; contains goal followed by audience. Use dropdowns because the complete option lists do not fit on one line in these half-width columns.',
            'Select: value binds /inputs/brief/goal; label "Goal"; options exactly "pitch investors", "sell to clients", "internal training", "keynote"; optional, initially unselected.',
            'Select: value binds /inputs/brief/audience; label "Audience"; options exactly "executives", "technical team", "general public"; optional, initially unselected.',
          ],
        },
        {
          title: 'Design details',
          purpose:
            'Keep optional styling guidance available after the subject without crowding the first decisions.',
          container: 'SettingsFold',
          elements: [
            'SettingsFold: title "Design details"; initially closed; contains the tone control followed by a two-column Grid; no lede.',
            'Segmented: value binds /inputs/brief/tone; label "Tone"; options exactly "formal", "playful", "innovative", "trustworthy", "artsy"; optional, initially unselected.',
            'Grid: two columns, stacking on narrow screens; contains brand guidelines followed by existing references.',
            'Textarea: value binds /inputs/brief/brand_guidelines; label "Brand guidelines"; hint "Colors, fonts and logo usage."; optional.',
            'Textarea: value binds /inputs/brief/existing_references; label "Existing references"; hint "Templates or past decks to reference or avoid."; optional.',
          ],
        },
      ],
      call_to_action: 'Generate design proposals',
      defaults: null,
      delegated: null,
    },
  },
];
