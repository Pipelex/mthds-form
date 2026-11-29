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
    seed: 'bixp1GA1f882gLh2428fL90Fqqz3i4Ke',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/slide_directions.generate_design_proposals_from_rough_brief.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"composer"}\n{"op":"add","path":"/elements/composer","value":{"type":"Composer","props":{"headline":"Explore visual directions for your slides","lede":"Turn your brief into themes, each with a title slide.","runLabel":"Generate slide directions","columns":"2"},"children":["presentation","design-cues"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/presentation","value":{"type":"FieldGroup","props":{"title":"The presentation"},"children":["topic","goal","audience"]}}\n{"op":"add","path":"/elements/topic","value":{"type":"Input","props":{"label":"Topic","name":"topic","value":{"$bindState":"/inputs/brief/topic"},"checks":[{"type":"required","message":"Enter the presentation topic."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/goal","value":{"type":"Segmented","props":{"label":"Goal","name":"goal","options":["pitch investors","sell to clients","internal training","keynote"],"value":{"$bindState":"/inputs/brief/goal"}},"children":[]}}\n{"op":"add","path":"/elements/audience","value":{"type":"Segmented","props":{"label":"Audience","name":"audience","options":["executives","technical team","general public"],"value":{"$bindState":"/inputs/brief/audience"}},"children":[]}}\n{"op":"add","path":"/elements/design-cues","value":{"type":"FieldGroup","props":{"title":"Design cues"},"children":["tone","brand-field","references-field"]}}\n{"op":"add","path":"/elements/tone","value":{"type":"Segmented","props":{"label":"Tone","name":"tone","options":["formal","playful","innovative","trustworthy","artsy"],"value":{"$bindState":"/inputs/brief/tone"}},"children":[]}}\n{"op":"add","path":"/elements/brand-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["brand-guidelines","brand-hint"]}}\n{"op":"add","path":"/elements/brand-guidelines","value":{"type":"Input","props":{"label":"Brand guidelines","name":"brand_guidelines","value":{"$bindState":"/inputs/brief/brand_guidelines"}},"children":[]}}\n{"op":"add","path":"/elements/brand-hint","value":{"type":"Text","props":{"text":"Colours, fonts and logo rules.","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/references-field","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["existing-references","references-hint"]}}\n{"op":"add","path":"/elements/existing-references","value":{"type":"Input","props":{"label":"Existing references","name":"existing_references","value":{"$bindState":"/inputs/brief/existing_references"}},"children":[]}}\n{"op":"add","path":"/elements/references-hint","value":{"type":"Text","props":{"text":"Templates or past decks to reference or avoid.","variant":"caption"},"children":[]}}',
    spec: {
      root: 'composer',
      elements: {
        composer: {
          type: 'Composer',
          props: {
            headline: 'Explore visual directions for your slides',
            lede: 'Turn your brief into themes, each with a title slide.',
            runLabel: 'Generate slide directions',
            columns: '2',
          },
          children: ['presentation', 'design-cues'],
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
            title: 'The presentation',
          },
          children: ['topic', 'goal', 'audience'],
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
        'design-cues': {
          type: 'FieldGroup',
          props: {
            title: 'Design cues',
          },
          children: ['tone', 'brand-field', 'references-field'],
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
            text: 'Colours, fonts and logo rules.',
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
          children: ['existing-references', 'references-hint'],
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
        'Help someone briefing a slide deck explore several visual directions, with a theme and title slide for each.',
      title: 'Explore visual directions for your slides',
      composition:
        "Use one centred Composer inside the host's frame, with the headline and the line “Turn your brief into themes, each with a title slide.” above its input panel. Set columns to 2: the left FieldGroup holds the presentation's topic, goal and audience; the right FieldGroup holds its tone, brand guidelines and existing references. On narrow screens, stack the presentation group before the design cues. Keep all inputs visible, with no nested cards or folds. The Composer's sticky host action row is the only place to run the method; leave timing to the host and omit notes to avoid repeating the output description. Use the shell's styling unchanged.",
      regions: [
        {
          title: null,
          purpose:
            "Carry the page's single headline, input panel and sole run action without adding anything outside the host's frame.",
          container: 'Composer',
          elements: [
            'Composer: headline “Explore visual directions for your slides”; lede “Turn your brief into themes, each with a title slide.”; columns 2; contains FieldGroup “The presentation” followed by FieldGroup “Design cues”; no notes.',
            'Composer: runLabel “Generate slide directions”; on.press calls validateForm then run.',
          ],
        },
        {
          title: 'The presentation',
          purpose:
            'Put the subject first, then establish what the presentation needs to do and who it is for.',
          container: 'FieldGroup',
          elements: [
            'Input: value $bindState /inputs/brief/topic; label “Topic”; required validation on blur.',
            'Segmented: value $bindState /inputs/brief/goal; label “Goal”; options exactly "pitch investors", "sell to clients", "internal training", "keynote"; optional.',
            'Segmented: value $bindState /inputs/brief/audience; label “Audience”; options exactly "executives", "technical team", "general public"; optional.',
          ],
        },
        {
          title: 'Design cues',
          purpose:
            'Place visual preferences beside the presentation context, keeping brand constraints and references after the subject.',
          container: 'FieldGroup',
          elements: [
            'Segmented: value $bindState /inputs/brief/tone; label “Tone”; options exactly "formal", "playful", "innovative", "trustworthy", "artsy"; optional.',
            'Input: value $bindState /inputs/brief/brand_guidelines; label “Brand guidelines”; hint “Colours, fonts and logo rules.”; optional.',
            'Input: value $bindState /inputs/brief/existing_references; label “Existing references”; hint “Templates or past decks to reference or avoid.”; optional.',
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
    seed: 'pGYsCidyDjODaZGiK7zCyIRylM2HGr4f',
    frame: 'result',
    shell: 'Workspace',
    repairs: 1,
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/slide_directions.generate_design_proposals_from_rough_brief.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["header-region","directions-grid"]}}\n{"op":"add","path":"/elements/header-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["result-header"]}}\n{"op":"add","path":"/elements/result-header","value":{"type":"ResultHeader","props":{"eyebrow":"Design proposals","title":"Compare slide directions"},"children":[]}}\n{"op":"add","path":"/elements/directions-grid","value":{"type":"Grid","props":{"columns":3,"gap":"lg"},"repeat":{"statePath":"/result/directions"},"children":["direction"]}}\n{"op":"add","path":"/elements/direction","value":{"type":"Stack","props":{"direction":"vertical","gap":"md","align":"stretch"},"children":["direction-name","title-slide","overall-style","palette","design-details"]}}\n{"op":"add","path":"/elements/direction-name","value":{"type":"Heading","props":{"level":"h2","text":{"$item":"theme/name"}},"children":[]}}\n{"op":"add","path":"/elements/title-slide","value":{"type":"Picture","props":{"path":"mockup","alt":{"$template":"Title slide for ${theme/name}"},"aspect":"auto"},"children":[]}}\n{"op":"add","path":"/elements/overall-style","value":{"type":"Text","props":{"text":{"$item":"theme/style/overall"}},"children":[]}}\n{"op":"add","path":"/elements/palette","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["palette-swatches","palette-role-key"]}}\n{"op":"add","path":"/elements/palette-swatches","value":{"type":"Swatches","props":{"colors":[{"$item":"theme/colors/primary"},{"$item":"theme/colors/secondary"},{"$item":"theme/colors/accent"},{"$item":"theme/colors/background"},{"$item":"theme/colors/text_primary"},{"$item":"theme/colors/text_secondary"}]},"children":[]}}\n{"op":"add","path":"/elements/palette-role-key","value":{"type":"Text","props":{"text":"Primary · Secondary · Accent · Background · Primary text · Secondary text","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/design-details","value":{"type":"Collapsible","props":{"title":"Design details","defaultOpen":false},"children":["design-rules"]}}\n{"op":"add","path":"/elements/design-rules","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["font-detail","headings-detail","body-detail","slide-format-row","margins-detail","alignment-detail","icons-detail","graphics-detail","avoid-detail"]}}\n{"op":"add","path":"/elements/font-detail","value":{"type":"Detail","props":{"label":"Font","value":{"$item":"theme/typography/font_family"}},"children":[]}}\n{"op":"add","path":"/elements/headings-detail","value":{"type":"Detail","props":{"label":"Headings","value":{"$item":"theme/typography/heading_style"}},"children":[]}}\n{"op":"add","path":"/elements/body-detail","value":{"type":"Detail","props":{"label":"Body text","value":{"$item":"theme/typography/body_style"}},"children":[]}}\n{"op":"add","path":"/elements/slide-format-row","value":{"type":"Stack","props":{"direction":"horizontal","gap":"sm","align":"center","justify":"between"},"children":["slide-format-label","slide-format-badge"]}}\n{"op":"add","path":"/elements/slide-format-label","value":{"type":"Text","props":{"text":"Slide format","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/slide-format-badge","value":{"type":"ToneBadge","props":{"path":"theme/layout/aspect_ratio"},"children":[]}}\n{"op":"add","path":"/elements/margins-detail","value":{"type":"Detail","props":{"label":"Margins","value":{"$item":"theme/layout/margins"}},"children":[]}}\n{"op":"add","path":"/elements/alignment-detail","value":{"type":"Detail","props":{"label":"Alignment","value":{"$item":"theme/layout/alignment"}},"children":[]}}\n{"op":"add","path":"/elements/icons-detail","value":{"type":"Detail","props":{"label":"Icons","value":{"$item":"theme/style/icon_style"}},"children":[]}}\n{"op":"add","path":"/elements/graphics-detail","value":{"type":"Detail","props":{"label":"Graphics","value":{"$item":"theme/style/graphic_style"}},"children":[]}}\n{"op":"add","path":"/elements/avoid-detail","value":{"type":"Detail","props":{"label":"Avoid","value":{"$item":"theme/exclusions"}},"children":[]}}',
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
            eyebrow: 'Design proposals',
            title: 'Compare slide directions',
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
          children: ['direction'],
        },
        direction: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
            align: 'stretch',
          },
          children: ['direction-name', 'title-slide', 'overall-style', 'palette', 'design-details'],
        },
        'direction-name': {
          type: 'Heading',
          props: {
            level: 'h2',
            text: {
              $item: 'theme/name',
            },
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
            aspect: 'auto',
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
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['palette-swatches', 'palette-role-key'],
        },
        'palette-swatches': {
          type: 'Swatches',
          props: {
            colors: [
              {
                $item: 'theme/colors/primary',
              },
              {
                $item: 'theme/colors/secondary',
              },
              {
                $item: 'theme/colors/accent',
              },
              {
                $item: 'theme/colors/background',
              },
              {
                $item: 'theme/colors/text_primary',
              },
              {
                $item: 'theme/colors/text_secondary',
              },
            ],
          },
          children: [],
        },
        'palette-role-key': {
          type: 'Text',
          props: {
            text: 'Primary · Secondary · Accent · Background · Primary text · Secondary text',
            variant: 'muted',
          },
          children: [],
        },
        'design-details': {
          type: 'Collapsible',
          props: {
            title: 'Design details',
            defaultOpen: false,
          },
          children: ['design-rules'],
        },
        'design-rules': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: [
            'font-detail',
            'headings-detail',
            'body-detail',
            'slide-format-row',
            'margins-detail',
            'alignment-detail',
            'icons-detail',
            'graphics-detail',
            'avoid-detail',
          ],
        },
        'font-detail': {
          type: 'Detail',
          props: {
            label: 'Font',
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
        'slide-format-row': {
          type: 'Stack',
          props: {
            direction: 'horizontal',
            gap: 'sm',
            align: 'center',
            justify: 'between',
          },
          children: ['slide-format-label', 'slide-format-badge'],
        },
        'slide-format-label': {
          type: 'Text',
          props: {
            text: 'Slide format',
            variant: 'muted',
          },
          children: [],
        },
        'slide-format-badge': {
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
        'Help the person shaping a presentation compare visual directions by seeing each title slide first and inspecting its design rules only when needed.',
      title: 'Compare slide directions',
      composition:
        "Open with a compact ResultHeader, then a full-width comparison Grid with three equal columns on wide screens, two on medium screens and one on narrow screens. Repeat one flat Stack per direction in source order; each starts with its theme name and an uncropped title-slide image, followed by its overall style and palette. Align the tops of the directions so the images are easy to compare, without forcing equal text heights. Fold the detailed design rules into an independently controlled Collapsible beneath each palette. Use only the Workspace shell's styling; theme colors and fonts are displayed as content, never applied to the page. There is no selection control, request summary or run action.",
      regions: [
        {
          title: null,
          purpose: "Name the comparison and provide the host's single location for result actions.",
          container: 'Stack',
          elements: [
            'ResultHeader — static title "Compare slide directions" (the page\'s only h1); eyebrow "Design proposals"; no subtitle; host-owned result actions at the right.',
          ],
        },
        {
          title: null,
          purpose:
            'Keep the proposed slides beside one another, with enough visible context to compare them and the full design specification available on demand.',
          container: 'Grid',
          elements: [
            'Grid — repeat over /result/directions using $state; three columns on wide screens, two on medium screens, one on narrow screens; one Stack per item in source order. All member reads below are scoped to that item using $item, with literal relative paths for Picture and ToneBadge.',
            'Stack — each direction holds its Heading, Picture, Text, palette Stack and Collapsible, in that order; no enclosing Card.',
            'Heading — h2, value from theme/name.',
            'Picture — path "mockup"; show the whole image without an aspect crop.',
            'Text — value from theme/style/overall.',
            'Stack — holds Swatches followed by its role key.',
            'Swatches — colors read from theme/colors/primary, theme/colors/secondary, theme/colors/accent, theme/colors/background, theme/colors/text_primary, theme/colors/text_secondary, in that order.',
            'Text — muted role key "Primary · Secondary · Accent · Background · Primary text · Secondary text", matching the swatch order.',
            'Collapsible — trigger "Design details"; initially closed; holds one Stack of the following labelled values; open state is component-owned.',
            'Detail — label "Font"; value from theme/typography/font_family.',
            'Detail — label "Headings"; value from theme/typography/heading_style.',
            'Detail — label "Body text"; value from theme/typography/body_style.',
            'Stack — horizontal row holding Text "Slide format" and ToneBadge.',
            'ToneBadge — path "theme/layout/aspect_ratio"; choices "16:9" | "4:3" | "1:1"; use the method\'s option words and neutral tone.',
            'Detail — label "Margins"; value from theme/layout/margins.',
            'Detail — label "Alignment"; value from theme/layout/alignment.',
            'Detail — label "Icons"; value from theme/style/icon_style.',
            'Detail — label "Graphics"; value from theme/style/graphic_style.',
            'Detail — label "Avoid"; value from theme/exclusions.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
];
