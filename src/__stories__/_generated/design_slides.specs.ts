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
    seed: 'eo964MPXkL96vnII0v7rEsZEVoCUGjA3',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/slide_designer.generate_design_proposals_from_rough_brief.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["intro","presentation-section","audience-section","direction-section","run-section"]}}\n{"op":"add","path":"/elements/intro","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Explore slide designs","eyebrow":"Slide designer","lede":"Turn your brief into design themes, visual mockups and an HTML report."},"children":[]}}\n{"op":"add","path":"/elements/presentation-section","value":{"type":"Section","props":{"number":"01","title":"The presentation"},"children":["topic"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"Topic","name":"topic","type":"text","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Add the presentation topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/audience-section","value":{"type":"Section","props":{"number":"02","title":"Who it’s for"},"children":["purpose-choices"]}}\n{"op":"add","path":"/elements/purpose-choices","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["goal","audience"]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Segmented","props":{"label":"Goal","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Segmented","props":{"label":"Audience","name":"audience","options":["executives","technical team","general public"],"value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/direction-section","value":{"type":"Section","props":{"number":"03","title":"Look and feel"},"children":["creative-direction"]}}\n{"op":"add","path":"/elements/creative-direction","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["tone","visual-constraints"]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/visual-constraints","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["brand-field","references-field"]}}\n{"op":"add","path":"/elements/brand-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["brand-guidelines","brand-hint"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Input","props":{"label":"Brand guidelines","name":"brand_guidelines","type":"text","value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/brand-hint","value":{"type":"Text","props":{"text":"Colors, fonts and logo usage.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/references-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["existing-references","references-hint"]}}\n{"op":"add","path":"/elements/existing-references","value":{"type":"Input","props":{"label":"Existing references","name":"existing_references","type":"text","value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}\n{"op":"add","path":"/elements/references-hint","value":{"type":"Text","props":{"text":"Templates or past decks to reference or avoid.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/run-section","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["generate-proposals"]}}\n{"op":"add","path":"/elements/generate-proposals","value":{"type":"Cta","props":{"label":"Generate design proposals","hint":"A brief is required; start with the topic."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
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
          children: [
            'intro',
            'presentation-section',
            'audience-section',
            'direction-section',
            'run-section',
          ],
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
            headline: 'Explore slide designs',
            eyebrow: 'Slide designer',
            lede: 'Turn your brief into design themes, visual mockups and an HTML report.',
          },
          children: [],
        },
        'presentation-section': {
          type: 'Section',
          props: {
            number: '01',
            title: 'The presentation',
          },
          children: ['topic'],
        },
        topic: {
          type: 'Input',
          props: {
            label: 'Topic',
            name: 'topic',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/topic',
            },
            checks: [
              {
                type: 'required',
                message: 'Add the presentation topic.',
              },
            ],
            validateOn: 'blur',
          },
          children: [],
        },
        'audience-section': {
          type: 'Section',
          props: {
            number: '02',
            title: 'Who it’s for',
          },
          children: ['purpose-choices'],
        },
        'purpose-choices': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['goal', 'audience'],
        },
        goal: {
          type: 'Segmented',
          props: {
            label: 'Goal',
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
            label: 'Audience',
            name: 'audience',
            options: ['executives', 'technical team', 'general public'],
            value: {
              $bindState: '/inputs/brief/audience',
            },
          },
          children: [],
        },
        'direction-section': {
          type: 'Section',
          props: {
            number: '03',
            title: 'Look and feel',
          },
          children: ['creative-direction'],
        },
        'creative-direction': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['tone', 'visual-constraints'],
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
        'visual-constraints': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['brand-field', 'references-field'],
        },
        'brand-field': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['brand-guidelines', 'brand-hint'],
        },
        'brand-guidelines': {
          type: 'Input',
          props: {
            label: 'Brand guidelines',
            name: 'brand_guidelines',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/brand_guidelines',
            },
          },
          children: [],
        },
        'brand-hint': {
          type: 'Text',
          props: {
            text: 'Colors, fonts and logo usage.',
            variant: 'muted',
          },
          children: [],
        },
        'references-field': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['existing-references', 'references-hint'],
        },
        'existing-references': {
          type: 'Input',
          props: {
            label: 'Existing references',
            name: 'existing_references',
            type: 'text',
            value: {
              $bindState: '/inputs/brief/existing_references',
            },
          },
          children: [],
        },
        'references-hint': {
          type: 'Text',
          props: {
            text: 'Templates or past decks to reference or avoid.',
            variant: 'muted',
          },
          children: [],
        },
        'run-section': {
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
            hint: 'A brief is required; start with the topic.',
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
        'Help someone commissioning a slide deck turn its subject, audience and creative constraints into a brief for multiple design proposals.',
      title: 'Explore slide designs',
      composition:
        'Use a compact, broad single column with a Hero followed by three flat, numbered Sections; no cards, rail or tabs. Lead with the required topic, then stack the purpose choices at full width so their options remain readable, then collect the visual direction with a full-width tone control and two text inputs side by side. Keep every brief input visible; these are creative brief details, not runtime settings. The final full-width Cta sits directly below the creative direction. On narrow screens the paired text inputs stack and choice rows wrap without changing their order. Use restrained spacing, strong heading contrast and theme-native surfaces in both light and dark themes.',
      regions: [
        {
          title: null,
          purpose: 'Name the job and establish what the method produces without extra explanation.',
          container: 'Stack',
          elements: [
            'Hero — static headline "Explore slide designs" (the page\'s only h1), eyebrow "Slide designer", lede "Turn your brief into design themes, visual mockups and an HTML report."',
          ],
        },
        {
          title: 'The presentation',
          purpose: 'Make the required subject the first and most prominent editable element.',
          container: 'Section',
          elements: [
            'Section — number "01", title "The presentation"; holds the topic input.',
            'Input — $bindState /inputs/brief/topic; label "Topic"; required check, validateOn blur; full width.',
          ],
        },
        {
          title: 'Who it’s for',
          purpose:
            "Place the presentation's goal and audience together before its aesthetic choices.",
          container: 'Section',
          elements: [
            'Section — number "02", title "Who it’s for"; holds a vertical Stack of the two choice controls.',
            'Segmented — $bindState /inputs/brief/goal; label "Goal"; options exactly ["pitch investors", "sell to clients", "internal training", "keynote"]; optional, no initial selection.',
            'Segmented — $bindState /inputs/brief/audience; label "Audience"; options exactly ["executives", "technical team", "general public"]; optional, no initial selection.',
          ],
        },
        {
          title: 'Look and feel',
          purpose:
            "Collect tone and the client's existing visual constraints as one compact creative-direction stage.",
          container: 'Section',
          elements: [
            'Section — number "03", title "Look and feel"; holds the tone control followed by a Grid.',
            'Segmented — $bindState /inputs/brief/tone; label "Tone"; options exactly ["formal", "playful", "innovative", "trustworthy", "artsy"]; optional, no initial selection.',
            'Grid — two equal columns on wide screens, one on narrow screens; holds brand guidelines, then existing references.',
            'Input — $bindState /inputs/brief/brand_guidelines; label "Brand guidelines"; hint "Colors, fonts and logo usage."; optional text.',
            'Input — $bindState /inputs/brief/existing_references; label "Existing references"; hint "Templates or past decks to reference or avoid."; optional text.',
          ],
        },
        {
          title: null,
          purpose: 'Run the method once the required brief is ready.',
          container: 'Stack',
          elements: [
            'Cta — label "Generate design proposals"; hint "A brief is required; start with the topic."; on.press validates the form with validateForm, then invokes run; gates on /inputs/brief.',
          ],
        },
      ],
      call_to_action: 'Generate design proposals — A brief is required; start with the topic.',
      defaults: [],
      delegated: [],
    },
  },
  {
    pipeRef: 'slide_designer.generate_design_proposals_from_rough_brief',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'HE4pu2Wo0dvtD68aaq1BKHvkhmGgh0TG',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/slide_designer.generate_design_proposals_from_rough_brief.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"composer"}\n{"op":"add","path":"/elements/composer","value":{"type":"Composer","props":{"headline":"Explore slide design themes","lede":"Turn your brief into design proposals, visual mockups and an HTML report.","runLabel":"Generate design proposals","columns":"1"},"children":["presentation","design-details"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/presentation","value":{"type":"FieldGroup","props":{"title":"Presentation"},"children":["topic","purpose-grid"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"Topic","name":"topic","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Enter a topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/purpose-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["goal","audience"]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Segmented","props":{"label":"Goal","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Segmented","props":{"label":"Audience","name":"audience","options":["executives","technical team","general public"],"value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/design-details","value":{"type":"SettingsFold","props":{"title":"Design details"},"children":["tone","details-grid"]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/details-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["brand-field","references-field"]}}\n{"op":"add","path":"/elements/brand-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["brand-guidelines","brand-hint"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Input","props":{"label":"Brand guidelines","name":"brand_guidelines","value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/brand-hint","value":{"type":"Text","props":{"text":"Colors, fonts and logo usage.","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/references-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["references","references-hint"]}}\n{"op":"add","path":"/elements/references","value":{"type":"Input","props":{"label":"References","name":"existing_references","value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}\n{"op":"add","path":"/elements/references-hint","value":{"type":"Text","props":{"text":"Templates or past decks to reference or avoid.","variant":"caption"},"children":[]}}',
    spec: {
      root: 'composer',
      elements: {
        composer: {
          type: 'Composer',
          props: {
            headline: 'Explore slide design themes',
            lede: 'Turn your brief into design proposals, visual mockups and an HTML report.',
            runLabel: 'Generate design proposals',
            columns: '1',
          },
          children: ['presentation', 'design-details'],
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
          props: {
            title: 'Presentation',
          },
          children: ['topic', 'purpose-grid'],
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
                message: 'Enter a topic.',
              },
            ],
            validateOn: 'blur',
          },
          children: [],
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
          type: 'Segmented',
          props: {
            label: 'Goal',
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
            label: 'Audience',
            name: 'audience',
            options: ['executives', 'technical team', 'general public'],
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
          children: ['tone', 'details-grid'],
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
        'details-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['brand-field', 'references-field'],
        },
        'brand-field': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['brand-guidelines', 'brand-hint'],
        },
        'brand-guidelines': {
          type: 'Input',
          props: {
            label: 'Brand guidelines',
            name: 'brand_guidelines',
            value: {
              $bindState: '/inputs/brief/brand_guidelines',
            },
          },
          children: [],
        },
        'brand-hint': {
          type: 'Text',
          props: {
            text: 'Colors, fonts and logo usage.',
            variant: 'caption',
          },
          children: [],
        },
        'references-field': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['references', 'references-hint'],
        },
        references: {
          type: 'Input',
          props: {
            label: 'References',
            name: 'existing_references',
            value: {
              $bindState: '/inputs/brief/existing_references',
            },
          },
          children: [],
        },
        'references-hint': {
          type: 'Text',
          props: {
            text: 'Templates or past decks to reference or avoid.',
            variant: 'caption',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone commissioning a slide deck turn its topic, purpose and audience into design proposals with visual mockups and an HTML report.',
      title: 'Explore slide design themes',
      composition:
        'Use one centred Composer with the headline and the line “Turn your brief into design proposals, visual mockups and an HTML report.” Keep the panel in one column: a full-width topic first, then goal and audience paired in a two-column Grid that stacks on narrow screens. Follow with optional design details in a SettingsFold: a full-width tone choice above paired brand and reference inputs. The Composer alone runs the method through its sticky host action row; add no surrounding chrome, extra cards, notes or input summary. Leave all visual styling to the Workspace shell.',
      regions: [
        {
          title: null,
          purpose:
            "Carry the page headline, the single input panel and the host's persistent run action.",
          container: 'Composer',
          elements: [
            'Composer: title “Explore slide design themes”; description “Turn your brief into design proposals, visual mockups and an HTML report.”; columns "1"; holds the Presentation FieldGroup followed by the Design details SettingsFold; no notes.',
            'Composer: runLabel “Generate design proposals”; on.press invokes validateForm then run; no additional run control.',
          ],
        },
        {
          title: 'Presentation',
          purpose:
            'Put the required subject first, then establish who the presentation is for and what it needs to achieve.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/brief/topic; label “Topic”; required validation on blur.',
            'Grid: two columns, stacking to one on narrow screens; holds Goal then Audience.',
            'Segmented: value binds /inputs/brief/goal; label “Goal”; options exactly "pitch investors", "sell to clients", "internal training", "keynote".',
            'Segmented: value binds /inputs/brief/audience; label “Audience”; options exactly "executives", "technical team", "general public".',
          ],
        },
        {
          title: 'Design details',
          purpose:
            'Keep optional stylistic constraints available after the subject without competing with the first decisions.',
          container: 'SettingsFold',
          elements: [
            'SettingsFold: title “Design details”; initially folded; holds Tone followed by the two-column details Grid; no lede.',
            'Segmented: value binds /inputs/brief/tone; label “Tone”; options exactly "formal", "playful", "innovative", "trustworthy", "artsy"; spans the available width.',
            'Grid: two columns, stacking to one on narrow screens; holds Brand guidelines then References.',
            'Input: value binds /inputs/brief/brand_guidelines; label “Brand guidelines”; hint “Colors, fonts and logo usage.”',
            'Input: value binds /inputs/brief/existing_references; label “References”; hint “Templates or past decks to reference or avoid.”',
          ],
        },
      ],
      call_to_action: 'Generate design proposals',
      defaults: null,
      delegated: null,
    },
  },
];
