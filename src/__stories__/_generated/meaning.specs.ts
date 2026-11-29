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
export const SPEC_PIPE_REFS = ['meaning.roles_folded'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'meaning.roles_folded',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'acW6g9PkjzfBWgdMv0ZCFbGSF0RTLl9w',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.roles_folded.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["header","where-when","make-yours","inspiration","run-area"]}}\n{"op":"add","path":"/elements/header","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Draft your itinerary"},"children":[]}}\n{"op":"add","path":"/elements/where-when","value":{"type":"Section","props":{"number":"01","title":"Where and when"},"children":["trip-identity","trip-dates"]}}\n{"op":"add","path":"/elements/trip-identity","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["trip-name","city"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Enter a trip name."}]},"children":[]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"trip-city","value":{"$bindState":"/inputs/request/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-dates","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/make-yours","value":{"type":"Section","props":{"number":"02","title":"Make it yours"},"children":["travellers-budget","pace","notes"]}}\n{"op":"add","path":"/elements/travellers-budget","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["travellers","budget"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"NumberInput","props":{"label":"Travellers","name":"trip-travellers","value":{"$bindState":"/inputs/request/travellers"},"min":1,"max":12},"children":[]}}\n{"op":"add","path":"/elements/budget","value":{"type":"MthdsField","props":{"path":"/inputs/request/budget","label":"Total trip budget"},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Radio","props":{"label":"How full should the days be?","name":"trip-pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"},"checks":[{"type":"required","message":"Choose a pace."}]},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"trip-notes","value":{"$bindState":"/inputs/request/notes"},"rows":3},"children":[]}}\n{"op":"add","path":"/elements/inspiration","value":{"type":"SettingsFold","props":{"title":"Inspiration"},"children":["inspiration-image"]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"A place that inspires you","hint":"Add an image, if you have one."},"children":[]}}\n{"op":"add","path":"/elements/run-area","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm","align":"stretch"},"children":["draft-cta"]}}\n{"op":"add","path":"/elements/draft-cta","value":{"type":"Cta","props":{"label":"Draft my itinerary","hint":"Complete the required trip details to draft your itinerary."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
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
          children: ['header', 'where-when', 'make-yours', 'inspiration', 'run-area'],
        },
        header: {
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
            headline: 'Draft your itinerary',
          },
          children: [],
        },
        'where-when': {
          type: 'Section',
          props: {
            number: '01',
            title: 'Where and when',
          },
          children: ['trip-identity', 'trip-dates'],
        },
        'trip-identity': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['trip-name', 'city'],
        },
        'trip-name': {
          type: 'Input',
          props: {
            label: 'Trip name',
            name: 'trip-title',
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
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'trip-city',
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
        'trip-dates': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['arrival', 'departure'],
        },
        arrival: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/arriving_on',
            label: 'Arrive',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/leaving_on',
            label: 'Leave',
          },
          children: [],
        },
        'make-yours': {
          type: 'Section',
          props: {
            number: '02',
            title: 'Make it yours',
          },
          children: ['travellers-budget', 'pace', 'notes'],
        },
        'travellers-budget': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['travellers', 'budget'],
        },
        travellers: {
          type: 'NumberInput',
          props: {
            label: 'Travellers',
            name: 'trip-travellers',
            value: {
              $bindState: '/inputs/request/travellers',
            },
            min: 1,
            max: 12,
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
            label: 'How full should the days be?',
            name: 'trip-pace',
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
            label: 'Anything else?',
            name: 'trip-notes',
            value: {
              $bindState: '/inputs/request/notes',
            },
            rows: 3,
          },
          children: [],
        },
        inspiration: {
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
            label: 'A place that inspires you',
            hint: 'Add an image, if you have one.',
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
          children: ['draft-cta'],
        },
        'draft-cta': {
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
        'Help a traveller turn a named trip, its dates and their preferences into an itinerary, with an optional image to inspire it.',
      title: 'Draft your itinerary',
      composition:
        'Use a compact, flat workspace in one centred column, with a short Hero followed by two numbered Sections. The first section gives the trip its identity and dates in paired rows; the second groups travellers and budget above a full-width pace choice and notes. Two-column rows stack on narrow screens. Keep all request fields visible, fold only the optional inspiration image into SettingsFold after the subject, and finish with the single full-width Cta. Use quiet spacing and separators rather than cards, with neutral surfaces and readable contrast in both themes.',
      regions: [
        {
          title: null,
          purpose: 'Name the job without adding an introductory paragraph.',
          container: 'Stack',
          elements: [
            'Hero: headline “Draft your itinerary”; the page’s only h1; no eyebrow or lede.',
          ],
        },
        {
          title: 'Where and when',
          purpose:
            'Make the trip itself the first substantial work area, pairing its identity with the travel dates.',
          container: 'Section',
          elements: [
            'Section: number “01”, title “Where and when”; holds two Grid rows.',
            'Grid: two columns, stacking on narrow screens; holds trip name and city.',
            'Input: bind /inputs/request/title; label “Trip name”; required.',
            'Input: bind /inputs/request/city; label “City”; required.',
            'Grid: two columns, stacking on narrow screens; holds arrival and departure.',
            'MthdsField: path /inputs/request/arriving_on; label “Arrive”; required; delegated date control.',
            'MthdsField: path /inputs/request/leaving_on; label “Leave”; required; delegated date control.',
          ],
        },
        {
          title: 'Make it yours',
          purpose:
            'Collect the size, spending limit and rhythm of the trip, followed by anything the traveller wants considered.',
          container: 'Section',
          elements: [
            'Section: number “02”, title “Make it yours”; holds a Grid, Radio and Textarea.',
            'Grid: two columns, stacking on narrow screens; holds travellers and total budget.',
            'NumberInput: bind /inputs/request/travellers; label “Travellers”; required integer; min 1; max 12; no unit or preset value.',
            'MthdsField: path /inputs/request/budget; label “Total trip budget”; required; retain the method’s currency-aware rendering and minimum 0.',
            'Radio: bind /inputs/request/pace; label “How full should the days be?”; required; choices exactly "slow" | "balanced" | "packed"; display labels “Slow”, “Balanced”, “Packed”; descriptions respectively “One thing a day, long meals.”, “A morning and an afternoon plan.”, “Every hour used.”; no inferred tones.',
            'Textarea: bind /inputs/request/notes; label “Anything else?”; optional markdown prose.',
          ],
        },
        {
          title: 'Inspiration',
          purpose:
            'Keep the optional image reference available without competing with the trip request.',
          container: 'SettingsFold',
          elements: [
            'SettingsFold: title “Inspiration”; initially folded; holds only the image reference.',
            'MthdsField: path /inputs/inspiration; label “A place that inspires you”; hint “Add an image, if you have one.”; optional delegated image control.',
          ],
        },
        {
          title: null,
          purpose:
            'Run the itinerary draft after the request is complete, with one brief readiness hint.',
          container: 'Stack',
          elements: [
            'Cta: label “Draft my itinerary”; hint “Complete the required trip details to draft your itinerary.”; on.press bound to validateForm then run; the only run control.',
          ],
        },
      ],
      call_to_action:
        'Draft my itinerary — Complete the required trip details to draft your itinerary.',
      defaults: [],
      delegated: [
        '/inputs/request/arriving_on — required date; explicitly delegated to MthdsField.',
        '/inputs/request/leaving_on — required date; explicitly delegated to MthdsField.',
        '/inputs/request/budget — scalar delegated to MthdsField to retain the method’s currency-aware input rendering.',
        '/inputs/inspiration — optional image reference; explicitly delegated to MthdsField inside SettingsFold.',
      ],
    },
  },
  {
    pipeRef: 'meaning.roles_folded',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'DyRRiUIAw4UgGTiZNMCIwzzyfd2YTxHn',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/meaning.roles_folded.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"itinerary-composer"}\n{"op":"add","path":"/elements/itinerary-composer","value":{"type":"Composer","props":{"headline":"Plan your itinerary","lede":"Choose where to go and how you want to spend your days.","runLabel":"Draft my itinerary","columns":"1","notes":["A written itinerary"]},"children":["trip-essentials","your-days","inspiration-fold"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/trip-essentials","value":{"type":"FieldGroup","props":{"title":"Trip essentials"},"children":["trip-essentials-grid"]}}\n{"op":"add","path":"/elements/trip-essentials-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["trip-name","trip-city","trip-arrival","trip-departure","trip-travellers","trip-budget"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-name","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Enter a trip name."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-city","value":{"type":"Input","props":{"label":"City","name":"trip-city","value":{"$bindState":"/inputs/request/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/arriving_on","label":"Arrival"},"children":[]}}\n{"op":"add","path":"/elements/trip-departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/leaving_on","label":"Departure"},"children":[]}}\n{"op":"add","path":"/elements/trip-travellers","value":{"type":"NumberInput","props":{"label":"Travellers","name":"trip-travellers","value":{"$bindState":"/inputs/request/travellers"},"min":1,"max":12,"step":1},"children":[]}}\n{"op":"add","path":"/elements/trip-budget","value":{"type":"MthdsField","props":{"path":"/inputs/request/budget","label":"Total trip budget"},"children":[]}}\n{"op":"add","path":"/elements/your-days","value":{"type":"FieldGroup","props":{"title":"Your days"},"children":["trip-pace","trip-notes"]}}\n{"op":"add","path":"/elements/trip-pace","value":{"type":"MthdsField","props":{"path":"/inputs/request/pace","label":"Pace"},"children":[]}}\n{"op":"add","path":"/elements/trip-notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"trip-notes","value":{"$bindState":"/inputs/request/notes"},"placeholder":"Anything else the planner should know.","rows":4},"children":[]}}\n{"op":"add","path":"/elements/inspiration-fold","value":{"type":"SettingsFold","props":{"title":"Inspiration"},"children":["inspiration-image"]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"A picture that inspires the trip"},"children":[]}}',
    spec: {
      root: 'itinerary-composer',
      elements: {
        'itinerary-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan your itinerary',
            lede: 'Choose where to go and how you want to spend your days.',
            runLabel: 'Draft my itinerary',
            columns: '1',
            notes: ['A written itinerary'],
          },
          children: ['trip-essentials', 'your-days', 'inspiration-fold'],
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
        'trip-essentials': {
          type: 'FieldGroup',
          props: {
            title: 'Trip essentials',
          },
          children: ['trip-essentials-grid'],
        },
        'trip-essentials-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: [
            'trip-name',
            'trip-city',
            'trip-arrival',
            'trip-departure',
            'trip-travellers',
            'trip-budget',
          ],
        },
        'trip-name': {
          type: 'Input',
          props: {
            label: 'Trip name',
            name: 'trip-name',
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
        'trip-city': {
          type: 'Input',
          props: {
            label: 'City',
            name: 'trip-city',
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
        'trip-arrival': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/arriving_on',
            label: 'Arrival',
          },
          children: [],
        },
        'trip-departure': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/leaving_on',
            label: 'Departure',
          },
          children: [],
        },
        'trip-travellers': {
          type: 'NumberInput',
          props: {
            label: 'Travellers',
            name: 'trip-travellers',
            value: {
              $bindState: '/inputs/request/travellers',
            },
            min: 1,
            max: 12,
            step: 1,
          },
          children: [],
        },
        'trip-budget': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/budget',
            label: 'Total trip budget',
          },
          children: [],
        },
        'your-days': {
          type: 'FieldGroup',
          props: {
            title: 'Your days',
          },
          children: ['trip-pace', 'trip-notes'],
        },
        'trip-pace': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/pace',
            label: 'Pace',
          },
          children: [],
        },
        'trip-notes': {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: 'trip-notes',
            value: {
              $bindState: '/inputs/request/notes',
            },
            placeholder: 'Anything else the planner should know.',
            rows: 4,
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
            label: 'A picture that inspires the trip',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help a traveller turn the essentials of a trip and their preferred pace into a written itinerary, with optional visual inspiration kept out of the way.',
      title: 'Plan your itinerary',
      composition:
        "Use one centred Composer with a single-column panel and the shell's existing styling. Inside it, place a compact two-column grid of trip essentials first, followed by a full-width group for pace and notes, then a folded reference section. Each grid becomes one column on narrow screens; preserve row order. The Composer supplies the only h1, the introductory line, and the sticky host action row; add no surrounding UI or separate run control.",
      regions: [
        {
          title: null,
          purpose: "Frame the request and provide the single run action at the panel's foot.",
          container: 'Composer',
          elements: [
            'Composer: headline "Plan your itinerary"; lede "Choose where to go and how you want to spend your days."; columns "1"; contains the Trip essentials, Your days, and Inspiration regions in that order.',
            'Composer: runLabel "Draft my itinerary"; on.press invokes validateForm then run; use the host\'s duration display and sticky action row.',
            'Composer: notes ["A written itinerary"].',
          ],
        },
        {
          title: 'Trip essentials',
          purpose:
            'Put the destination, dates, party size and total budget together in a compact sequence before preferences.',
          container: 'FieldGroup',
          elements: [
            'Grid: two columns, holding the following six controls in row-major order; one column on narrow screens.',
            'Input: $bindState /inputs/request/title; label "Trip name"; required.',
            'Input: $bindState /inputs/request/city; label "City"; required.',
            'MthdsField: path /inputs/request/arriving_on; label "Arrival".',
            'MthdsField: path /inputs/request/leaving_on; label "Departure".',
            'NumberInput: $bindState /inputs/request/travellers; label "Travellers"; min 1; max 12; required integer; no unit.',
            'MthdsField: path /inputs/request/budget; label "Total trip budget"; retain descriptor-provided currency, minimum and required validation.',
          ],
        },
        {
          title: 'Your days',
          purpose:
            "Give the day's rhythm and open-ended wishes the full panel width after the practical essentials.",
          container: 'FieldGroup',
          elements: [
            'MthdsField: path /inputs/request/pace; label "Pace"; choices exactly "slow" | "balanced" | "packed"; use descriptor labels "Slow", "Balanced", "Packed" and descriptions "One thing a day, long meals.", "A morning and an afternoon plan.", "Every hour used."; retain neutral option presentation and required validation.',
            'Textarea: $bindState /inputs/request/notes; label "Anything else?"; optional; hint "Anything else the planner should know."',
          ],
        },
        {
          title: 'Inspiration',
          purpose:
            'Keep the optional image reference available after the subject without making it a prerequisite or a competing focal point.',
          container: 'SettingsFold',
          elements: [
            'SettingsFold: title "Inspiration"; initially folded; contains the image control.',
            'MthdsField: path /inputs/inspiration; label "A picture that inspires the trip"; optional.',
          ],
        },
      ],
      call_to_action: 'Draft my itinerary',
      defaults: [],
      delegated: [
        '/inputs/request/arriving_on — date delegated by the brief.',
        '/inputs/request/leaving_on — date delegated by the brief.',
        '/inputs/request/budget — let the kernel read and present the declared currency and numeric constraint.',
        "/inputs/request/pace — let the kernel present the method's option labels and descriptions without inventing tones.",
        '/inputs/inspiration — image file delegated by the brief; keep MthdsField rather than replacing it with ReferencePicker.',
      ],
    },
  },
];
