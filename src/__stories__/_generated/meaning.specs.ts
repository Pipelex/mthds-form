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
];
