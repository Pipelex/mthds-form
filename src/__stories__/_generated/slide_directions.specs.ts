/**
 * Specs captured for the heroes of data/methods/slide_directions/bundle.mthds - DO NOT EDIT.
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
  'slide_directions.generate_design_proposals_from_rough_brief',
] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'slide_directions.generate_design_proposals_from_rough_brief',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'czNhiBICpJoyovEjewF023ptdRGCc12z',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/slide_directions.generate_design_proposals_from_rough_brief.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"composer"}\n{"op":"add","path":"/elements/composer","value":{"type":"Composer","props":{"headline":"Find a visual direction for your slides","lede":"Turn your brief into several themes, each with a title slide.","runLabel":"Generate slide directions","columns":"1","notes":["One visual direction per theme"]},"children":["starting-point","context-grid"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/starting-point","value":{"type":"FieldGroup","props":{"title":"Starting point"},"children":["topic","tone"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"Topic","name":"topic","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Enter a topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/context-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["purpose","brand-references"]}}\n{"op":"add","path":"/elements/purpose","value":{"type":"FieldGroup","props":{"title":"Purpose"},"children":["goal","audience"]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Segmented","props":{"label":"Goal","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Segmented","props":{"label":"Audience","name":"audience","options":["executives","technical team","general public"],"value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/brand-references","value":{"type":"FieldGroup","props":{"title":"Brand & references"},"children":["brand-guidelines-group","existing-references-group"]}}\n{"op":"add","path":"/elements/brand-guidelines-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["brand-guidelines","brand-guidelines-hint"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Input","props":{"label":"Brand guidelines","name":"brand_guidelines","value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/brand-guidelines-hint","value":{"type":"Text","props":{"text":"Colors, fonts and logo rules.","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/existing-references-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["existing-references","existing-references-hint"]}}\n{"op":"add","path":"/elements/existing-references","value":{"type":"Input","props":{"label":"Existing references","name":"existing_references","value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}\n{"op":"add","path":"/elements/existing-references-hint","value":{"type":"Text","props":{"text":"Past decks or templates to follow or avoid.","variant":"caption"},"children":[]}}',
    spec: {
      root: 'composer',
      elements: {
        composer: {
          type: 'Composer',
          props: {
            headline: 'Find a visual direction for your slides',
            lede: 'Turn your brief into several themes, each with a title slide.',
            runLabel: 'Generate slide directions',
            columns: '1',
            notes: ['One visual direction per theme'],
          },
          children: ['starting-point', 'context-grid'],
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
        'starting-point': {
          type: 'FieldGroup',
          props: {
            title: 'Starting point',
          },
          children: ['topic', 'tone'],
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
        'context-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['purpose', 'brand-references'],
        },
        purpose: {
          type: 'FieldGroup',
          props: {
            title: 'Purpose',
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
        'brand-references': {
          type: 'FieldGroup',
          props: {
            title: 'Brand & references',
          },
          children: ['brand-guidelines-group', 'existing-references-group'],
        },
        'brand-guidelines-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['brand-guidelines', 'brand-guidelines-hint'],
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
        'brand-guidelines-hint': {
          type: 'Text',
          props: {
            text: 'Colors, fonts and logo rules.',
            variant: 'caption',
          },
          children: [],
        },
        'existing-references-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['existing-references', 'existing-references-hint'],
        },
        'existing-references': {
          type: 'Input',
          props: {
            label: 'Existing references',
            name: 'existing_references',
            value: {
              $bindState: '/inputs/brief/existing_references',
            },
          },
          children: [],
        },
        'existing-references-hint': {
          type: 'Text',
          props: {
            text: 'Past decks or templates to follow or avoid.',
            variant: 'caption',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone commissioning a slide deck turn their topic, audience and design preferences into several visual directions with a title slide in each.',
      title: 'Find a visual direction for your slides',
      composition:
        'Use one centred Composer with the headline and the line “Turn your brief into several themes, each with a title slide.” Keep its panel in one column: a full-width starting point puts the topic first and the tone directly below it, followed by a two-column Grid pairing presentation purpose with brand context. Stack those two groups on narrow screens, preserving their reading order; keep every input visible. The Composer supplies the sole sticky action row and one note beneath the panel. Leave all visual styling and surrounding chrome to the Workspace shell.',
      regions: [
        {
          title: null,
          purpose:
            'Provide the page headline, contain all input groups and run the method from the panel’s sticky foot.',
          container: 'Composer',
          elements: [
            'Composer: headline “Find a visual direction for your slides”; lede “Turn your brief into several themes, each with a title slide.”; columns “1”; contains the Starting point FieldGroup followed by the two-column Grid.',
            'Composer: runLabel “Generate slide directions”; on.press calls validateForm then run; use the host-provided duration in its action row.',
            'Composer: notes [“One visual direction per theme”].',
          ],
        },
        {
          title: 'Starting point',
          purpose:
            'Let the person establish the presentation’s subject and visual tone before adding context.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/brief/topic; label “Topic”; required validation on blur.',
            'Segmented: value binds /inputs/brief/tone; label “Tone”; options exactly ["formal", "playful", "innovative", "trustworthy", "artsy"]; optional, with no preselected value.',
          ],
        },
        {
          title: 'Purpose',
          purpose:
            'Occupy the left column of the Grid, pairing what the presentation should achieve with who will see it.',
          container: 'FieldGroup',
          elements: [
            'Grid: two columns; holds the Purpose FieldGroup on the left and the Brand & references FieldGroup on the right; stacks in that order on narrow screens.',
            'Segmented: value binds /inputs/brief/goal; label “Goal”; options exactly ["pitch investors", "sell to clients", "internal training", "keynote"]; optional, with no preselected value.',
            'Segmented: value binds /inputs/brief/audience; label “Audience”; options exactly ["executives", "technical team", "general public"]; optional, with no preselected value.',
          ],
        },
        {
          title: 'Brand & references',
          purpose:
            'Occupy the right column of the Grid with the existing design context, without making it a prerequisite.',
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/brief/brand_guidelines; label “Brand guidelines”; hint “Colors, fonts and logo rules.”; optional.',
            'Input: value binds /inputs/brief/existing_references; label “Existing references”; hint “Past decks or templates to follow or avoid.”; optional.',
          ],
        },
      ],
      call_to_action: 'Generate slide directions',
      defaults: null,
      delegated: null,
    },
  },
  {
    pipeRef: 'slide_directions.generate_design_proposals_from_rough_brief',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: '3EpHwrK6llNJRtjsNazqQgGQj34E8csY',
    frame: 'result',
    shell: 'Workspace',
    repairs: 1,
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/slide_directions.generate_design_proposals_from_rough_brief.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["header-region","directions-grid"]}}\n{"op":"add","path":"/elements/header-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["result-header"]}}\n{"op":"add","path":"/elements/result-header","value":{"type":"ResultHeader","props":{"title":"Compare visual directions","subtitle":"Compare the slides, then explore the details."},"children":[]}}\n{"op":"add","path":"/elements/directions-grid","value":{"type":"Grid","props":{"columns":3,"gap":"lg"},"repeat":{"statePath":"/result/directions"},"children":["direction-column"]}}\n{"op":"add","path":"/elements/direction-column","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["theme-name","title-slide","overall-style","palette","design-details"]}}\n{"op":"add","path":"/elements/theme-name","value":{"type":"Heading","props":{"text":{"$item":"theme/name"},"level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/title-slide","value":{"type":"Picture","props":{"path":"mockup","alt":{"$template":"Title slide for ${theme/name}"}},"children":[]}}\n{"op":"add","path":"/elements/overall-style","value":{"type":"Text","props":{"text":{"$item":"theme/style/overall"}},"children":[]}}\n{"op":"add","path":"/elements/palette","value":{"type":"Grid","props":{"columns":3,"gap":"sm"},"children":["primary-color","secondary-color","accent-color","background-color","primary-text-color","secondary-text-color"]}}\n{"op":"add","path":"/elements/primary-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["primary-label","primary-swatch"]}}\n{"op":"add","path":"/elements/primary-label","value":{"type":"Text","props":{"text":"Primary","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/primary-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/primary"}]},"children":[]}}\n{"op":"add","path":"/elements/secondary-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["secondary-label","secondary-swatch"]}}\n{"op":"add","path":"/elements/secondary-label","value":{"type":"Text","props":{"text":"Secondary","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/secondary-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/secondary"}]},"children":[]}}\n{"op":"add","path":"/elements/accent-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["accent-label","accent-swatch"]}}\n{"op":"add","path":"/elements/accent-label","value":{"type":"Text","props":{"text":"Accent","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/accent-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/accent"}]},"children":[]}}\n{"op":"add","path":"/elements/background-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["background-label","background-swatch"]}}\n{"op":"add","path":"/elements/background-label","value":{"type":"Text","props":{"text":"Background","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/background-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/background"}]},"children":[]}}\n{"op":"add","path":"/elements/primary-text-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["primary-text-label","primary-text-swatch"]}}\n{"op":"add","path":"/elements/primary-text-label","value":{"type":"Text","props":{"text":"Primary text","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/primary-text-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/text_primary"}]},"children":[]}}\n{"op":"add","path":"/elements/secondary-text-color","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["secondary-text-label","secondary-text-swatch"]}}\n{"op":"add","path":"/elements/secondary-text-label","value":{"type":"Text","props":{"text":"Secondary text","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/secondary-text-swatch","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/text_secondary"}]},"children":[]}}\n{"op":"add","path":"/elements/design-details","value":{"type":"Collapsible","props":{"title":"Design details","defaultOpen":false},"children":["details-stack"]}}\n{"op":"add","path":"/elements/details-stack","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["typeface-detail","headings-detail","body-detail","slide-ratio-row","margins-detail","alignment-detail","icons-detail","graphics-detail","avoid-detail"]}}\n{"op":"add","path":"/elements/typeface-detail","value":{"type":"Detail","props":{"label":"Typeface","value":{"$item":"theme/typography/font_family"}},"children":[]}}\n{"op":"add","path":"/elements/headings-detail","value":{"type":"Detail","props":{"label":"Headings","value":{"$item":"theme/typography/heading_style"}},"children":[]}}\n{"op":"add","path":"/elements/body-detail","value":{"type":"Detail","props":{"label":"Body text","value":{"$item":"theme/typography/body_style"}},"children":[]}}\n{"op":"add","path":"/elements/slide-ratio-row","value":{"type":"Stack","props":{"direction":"horizontal","gap":"md","align":"center"},"children":["slide-ratio-label","slide-ratio-badge"]}}\n{"op":"add","path":"/elements/slide-ratio-label","value":{"type":"Text","props":{"text":"Slide ratio","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/slide-ratio-badge","value":{"type":"ToneBadge","props":{"path":"theme/layout/aspect_ratio"},"children":[]}}\n{"op":"add","path":"/elements/margins-detail","value":{"type":"Detail","props":{"label":"Margins","value":{"$item":"theme/layout/margins"}},"children":[]}}\n{"op":"add","path":"/elements/alignment-detail","value":{"type":"Detail","props":{"label":"Alignment","value":{"$item":"theme/layout/alignment"}},"children":[]}}\n{"op":"add","path":"/elements/icons-detail","value":{"type":"Detail","props":{"label":"Icons","value":{"$item":"theme/style/icon_style"}},"children":[]}}\n{"op":"add","path":"/elements/graphics-detail","value":{"type":"Detail","props":{"label":"Graphics","value":{"$item":"theme/style/graphic_style"}},"children":[]}}\n{"op":"add","path":"/elements/avoid-detail","value":{"type":"Detail","props":{"label":"Avoid","value":{"$item":"theme/exclusions"}},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['header-region', 'directions-grid'],
        },
        'header-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['result-header'],
        },
        'result-header': {
          type: 'ResultHeader',
          props: {
            title: 'Compare visual directions',
            subtitle: 'Compare the slides, then explore the details.',
          },
          children: [],
        },
        'directions-grid': {
          type: 'Grid',
          props: {
            columns: 3,
            gap: 'lg',
          },
          repeat: {
            statePath: '/result/directions',
          },
          children: ['direction-column'],
        },
        'direction-column': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['theme-name', 'title-slide', 'overall-style', 'palette', 'design-details'],
        },
        'theme-name': {
          type: 'Heading',
          props: {
            text: {
              $item: 'theme/name',
            },
            level: 'h2',
          },
          children: [],
        },
        'title-slide': {
          type: 'Picture',
          props: {
            path: 'mockup',
            alt: {
              $template: 'Title slide for ${theme/name}',
            },
          },
          children: [],
        },
        'overall-style': {
          type: 'Text',
          props: {
            text: {
              $item: 'theme/style/overall',
            },
          },
          children: [],
        },
        palette: {
          type: 'Grid',
          props: {
            columns: 3,
            gap: 'sm',
          },
          children: [
            'primary-color',
            'secondary-color',
            'accent-color',
            'background-color',
            'primary-text-color',
            'secondary-text-color',
          ],
        },
        'primary-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['primary-label', 'primary-swatch'],
        },
        'primary-label': {
          type: 'Text',
          props: {
            text: 'Primary',
            variant: 'caption',
          },
          children: [],
        },
        'primary-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/primary',
              },
            ],
          },
          children: [],
        },
        'secondary-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['secondary-label', 'secondary-swatch'],
        },
        'secondary-label': {
          type: 'Text',
          props: {
            text: 'Secondary',
            variant: 'caption',
          },
          children: [],
        },
        'secondary-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/secondary',
              },
            ],
          },
          children: [],
        },
        'accent-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['accent-label', 'accent-swatch'],
        },
        'accent-label': {
          type: 'Text',
          props: {
            text: 'Accent',
            variant: 'caption',
          },
          children: [],
        },
        'accent-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/accent',
              },
            ],
          },
          children: [],
        },
        'background-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['background-label', 'background-swatch'],
        },
        'background-label': {
          type: 'Text',
          props: {
            text: 'Background',
            variant: 'caption',
          },
          children: [],
        },
        'background-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/background',
              },
            ],
          },
          children: [],
        },
        'primary-text-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['primary-text-label', 'primary-text-swatch'],
        },
        'primary-text-label': {
          type: 'Text',
          props: {
            text: 'Primary text',
            variant: 'caption',
          },
          children: [],
        },
        'primary-text-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/text_primary',
              },
            ],
          },
          children: [],
        },
        'secondary-text-color': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['secondary-text-label', 'secondary-text-swatch'],
        },
        'secondary-text-label': {
          type: 'Text',
          props: {
            text: 'Secondary text',
            variant: 'caption',
          },
          children: [],
        },
        'secondary-text-swatch': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/text_secondary',
              },
            ],
          },
          children: [],
        },
        'design-details': {
          type: 'Collapsible',
          props: {
            title: 'Design details',
            defaultOpen: false,
          },
          children: ['details-stack'],
        },
        'details-stack': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: [
            'typeface-detail',
            'headings-detail',
            'body-detail',
            'slide-ratio-row',
            'margins-detail',
            'alignment-detail',
            'icons-detail',
            'graphics-detail',
            'avoid-detail',
          ],
        },
        'typeface-detail': {
          type: 'Detail',
          props: {
            label: 'Typeface',
            value: {
              $item: 'theme/typography/font_family',
            },
          },
          children: [],
        },
        'headings-detail': {
          type: 'Detail',
          props: {
            label: 'Headings',
            value: {
              $item: 'theme/typography/heading_style',
            },
          },
          children: [],
        },
        'body-detail': {
          type: 'Detail',
          props: {
            label: 'Body text',
            value: {
              $item: 'theme/typography/body_style',
            },
          },
          children: [],
        },
        'slide-ratio-row': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'md',
            align: 'center',
          },
          children: ['slide-ratio-label', 'slide-ratio-badge'],
        },
        'slide-ratio-label': {
          type: 'Text',
          props: {
            text: 'Slide ratio',
            variant: 'muted',
          },
          children: [],
        },
        'slide-ratio-badge': {
          type: 'ToneBadge',
          props: {
            path: 'theme/layout/aspect_ratio',
          },
          children: [],
        },
        'margins-detail': {
          type: 'Detail',
          props: {
            label: 'Margins',
            value: {
              $item: 'theme/layout/margins',
            },
          },
          children: [],
        },
        'alignment-detail': {
          type: 'Detail',
          props: {
            label: 'Alignment',
            value: {
              $item: 'theme/layout/alignment',
            },
          },
          children: [],
        },
        'icons-detail': {
          type: 'Detail',
          props: {
            label: 'Icons',
            value: {
              $item: 'theme/style/icon_style',
            },
          },
          children: [],
        },
        'graphics-detail': {
          type: 'Detail',
          props: {
            label: 'Graphics',
            value: {
              $item: 'theme/style/graphic_style',
            },
          },
          children: [],
        },
        'avoid-detail': {
          type: 'Detail',
          props: {
            label: 'Avoid',
            value: {
              $item: 'theme/exclusions',
            },
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help the deck owner compare visual directions by seeing each title slide first, then inspecting the design decisions behind it.',
      title: 'Compare visual directions',
      composition:
        'Open with a compact ResultHeader, then a full-width, three-column comparison Grid repeating every direction in source order; use two columns at intermediate widths and one on narrow screens. Each column is an unboxed Stack: theme name, large uncropped title-slide preview, overall style, six labelled palette swatches, then a closed-by-default “Design details” Collapsible. Keep corresponding elements aligned across columns so the previews remain the dominant comparison; technical detail expands within its own column. Use only the shell’s styling, with no additional navigation, request summary, run control or footer.',
      regions: [
        {
          title: null,
          purpose:
            'Name the comparison and provide the host’s result-action placement without repeating the request.',
          container: 'Stack',
          elements: [
            'ResultHeader: title “Compare visual directions” as the sole h1; subtitle “Compare the slides, then explore the details.”; no state binding because the result has no overall title or summary; retain the host’s action slot.',
          ],
        },
        {
          title: null,
          purpose:
            'Compare every direction at equal weight, with the visual outcome visible and implementation details available on demand.',
          container: 'Grid',
          elements: [
            'Grid: three columns on wide screens, two at intermediate widths, one on narrow screens; repeat /result/directions in source order, with one Stack per item; all item reads below use $item and the listed relative paths.',
            'Heading: h2 bound to theme/name.',
            'Picture: path mockup; show the complete image at its intrinsic aspect ratio without cropping or a forced aspect.',
            'Text: bound to theme/style/overall; no additional label.',
            'Swatches: colors read from theme/colors/primary, theme/colors/secondary, theme/colors/accent, theme/colors/background, theme/colors/text_primary, theme/colors/text_secondary in that order; label tiles “Primary”, “Secondary”, “Accent”, “Background”, “Primary text”, “Secondary text”; allow the row to wrap, and show each value only in its swatch.',
            'Collapsible: trigger “Design details”, initially closed; contains a Stack of the following typography, layout, visual-style and exclusion lines; open state belongs to the component.',
            'Detail inside Collapsible: label “Typeface”; value bound to theme/typography/font_family.',
            'Detail inside Collapsible: label “Headings”; value bound to theme/typography/heading_style.',
            'Detail inside Collapsible: label “Body text”; value bound to theme/typography/body_style.',
            'Stack inside Collapsible: horizontal Text label “Slide ratio” beside ToneBadge at path theme/layout/aspect_ratio; choices exactly "16:9", "4:3", "1:1"; use the option words and default neutral tone.',
            'Detail inside Collapsible: label “Margins”; value bound to theme/layout/margins.',
            'Detail inside Collapsible: label “Alignment”; value bound to theme/layout/alignment.',
            'Detail inside Collapsible: label “Icons”; value bound to theme/style/icon_style.',
            'Detail inside Collapsible: label “Graphics”; value bound to theme/style/graphic_style.',
            'Detail inside Collapsible: label “Avoid”; value bound to theme/exclusions.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
];
