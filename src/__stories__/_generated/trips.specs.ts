/**
 * Specs captured for the heroes of src/__stories__/_structures/trips.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = ['trips.plan_trip'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'trips.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/trips.plan_trip.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["intro","where-when","travelling-party","trip-preferences","more-details","planning-action"]}}\n{"op":"add","path":"/elements/intro","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["hero"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Plan the trip","lede":"A place, your people, and the kind of days you want."},"children":[]}}\n{"op":"add","path":"/elements/where-when","value":{"type":"Section","props":{"title":"Where and when"},"children":["trip-name","destination-grid","dates-grid"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/destination-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["city","country"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter the city you’re visiting."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/travelling-party","value":{"type":"Section","props":{"title":"Who is coming"},"children":["travellers","with-children"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/with-children","value":{"type":"Checkbox","props":{"label":"Children are coming","name":"with-children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/trip-preferences","value":{"type":"Section","props":{"title":"Make it your kind of trip"},"children":["budget-grid","pace","style","mood-image"]}}\n{"op":"add","path":"/elements/budget-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["budget","currency"]}}\n{"op":"add","path":"/elements/budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"How full should the days be?","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/style","value":{"type":"Segmented","props":{"label":"What is the trip about?","name":"style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/mood-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"A photo for the mood","hint":"Optional."},"children":[]}}\n{"op":"add","path":"/elements/more-details","value":{"type":"Collapsible","props":{"title":"More to plan around","defaultOpen":false},"children":["optional-details"]}}\n{"op":"add","path":"/elements/optional-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["must-see","accessibility","notes"]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Places not to miss"},"children":[]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Mobility or accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"notes","rows":4,"value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/planning-action","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["plan-trip"]}}\n{"op":"add","path":"/elements/plan-trip","value":{"type":"Cta","props":{"label":"Plan my trip","hint":"Complete the required trip details before planning."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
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
          children: [
            'intro',
            'where-when',
            'travelling-party',
            'trip-preferences',
            'more-details',
            'planning-action',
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
            headline: 'Plan the trip',
            lede: 'A place, your people, and the kind of days you want.',
          },
          children: [],
        },
        'where-when': {
          type: 'Section',
          props: {
            title: 'Where and when',
          },
          children: ['trip-name', 'destination-grid', 'dates-grid'],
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
                message: 'Give your trip a name.',
              },
            ],
          },
          children: [],
        },
        'destination-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['city', 'country'],
        },
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'city',
            value: {
              $bindState: '/inputs/request/stay/city',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter the city you’re visiting.',
              },
            ],
          },
          children: [],
        },
        country: {
          type: 'Select',
          props: {
            label: 'Country',
            name: 'country',
            options: ['France', 'Italy', 'Japan', 'Portugal', 'Spain', 'United States'],
            value: {
              $bindState: '/inputs/request/stay/country',
            },
            checks: [
              {
                type: 'required',
                message: 'Choose a country.',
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
            path: '/inputs/request/stay/arriving_on',
            label: 'Arrive',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
            label: 'Leave',
          },
          children: [],
        },
        'travelling-party': {
          type: 'Section',
          props: {
            title: 'Who is coming',
          },
          children: ['travellers', 'with-children'],
        },
        travellers: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/travellers',
            label: 'Travellers',
          },
          children: [],
        },
        'with-children': {
          type: 'Checkbox',
          props: {
            label: 'Children are coming',
            name: 'with-children',
            checked: {
              $bindState: '/inputs/request/with_children',
            },
          },
          children: [],
        },
        'trip-preferences': {
          type: 'Section',
          props: {
            title: 'Make it your kind of trip',
          },
          children: ['budget-grid', 'pace', 'style', 'mood-image'],
        },
        'budget-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'lg',
          },
          children: ['budget', 'currency'],
        },
        budget: {
          type: 'NumberInput',
          props: {
            label: 'Total trip budget',
            name: 'budget',
            value: {
              $bindState: '/inputs/request/budget',
            },
          },
          children: [],
        },
        currency: {
          type: 'Segmented',
          props: {
            label: 'Currency',
            name: 'currency',
            options: ['EUR', 'USD', 'GBP', 'JPY'],
            value: {
              $bindState: '/inputs/request/currency',
            },
          },
          children: [],
        },
        pace: {
          type: 'Segmented',
          props: {
            label: 'How full should the days be?',
            name: 'pace',
            options: ['slow', 'balanced', 'packed'],
            value: {
              $bindState: '/inputs/request/pace',
            },
          },
          children: [],
        },
        style: {
          type: 'Segmented',
          props: {
            label: 'What is the trip about?',
            name: 'style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'mood-image': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'A photo for the mood',
            hint: 'Optional.',
          },
          children: [],
        },
        'more-details': {
          type: 'Collapsible',
          props: {
            title: 'More to plan around',
            defaultOpen: false,
          },
          children: ['optional-details'],
        },
        'optional-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['must-see', 'accessibility', 'notes'],
        },
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Places not to miss',
          },
          children: [],
        },
        accessibility: {
          type: 'Input',
          props: {
            label: 'Mobility or accessibility needs',
            name: 'accessibility',
            value: {
              $bindState: '/inputs/request/accessibility',
            },
          },
          children: [],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: 'notes',
            rows: 4,
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        'planning-action': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['plan-trip'],
        },
        'plan-trip': {
          type: 'Cta',
          props: {
            label: 'Plan my trip',
            hint: 'Complete the required trip details before planning.',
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
        'Help the person organising a trip turn the destination, travelling party, budget and mood into a clear itinerary request.',
      title: 'Plan the trip',
      composition:
        'Use a centred, spacious single column: a short Hero followed by three flat Sections, with no cards or side rail. Start with the trip name and destination, pair the dates, then introduce the travellers before asking for budget and the spirit of the trip. Keep every required input visible; fold only optional planning details into a Collapsible. Place the optional mood image after the preference controls and the single Cta at the bottom. Two-column Grids pair related controls on wide screens and stack in reading order on narrow screens; use theme-native surfaces and text contrast.',
      regions: [
        {
          title: null,
          purpose: 'Give the page one clear job without a long introduction.',
          container: 'Stack',
          elements: [
            'Hero — headline "Plan the trip"; lede "A place, your people, and the kind of days you want."',
          ],
        },
        {
          title: 'Where and when',
          purpose:
            'Ground the request in a named trip, a destination and its dates before collecting preferences.',
          container: 'Section',
          elements: [
            'Input — $bindState /inputs/request/title; label "Trip name"; required.',
            'Grid — two columns holding the city and country controls; one column on narrow screens.',
            'Input — $bindState /inputs/request/stay/city; label "City"; required.',
            'Select — $bindState /inputs/request/stay/country; label "Country"; choices exactly "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required.',
            'Grid — two columns holding the arrival and departure controls; one column on narrow screens.',
            'MthdsField — path /inputs/request/stay/arriving_on; label "Arrive".',
            'MthdsField — path /inputs/request/stay/leaving_on; label "Leave".',
          ],
        },
        {
          title: 'Who is coming',
          purpose:
            'Collect the travelling party and whether children are joining, without duplicating the delegated traveller editor.',
          container: 'Section',
          elements: [
            'MthdsField — path /inputs/request/travellers; label "Travellers".',
            'Checkbox — $bindState /inputs/request/with_children on checked; label "Children are coming".',
          ],
        },
        {
          title: 'Make it your kind of trip',
          purpose:
            'Set the spending envelope and daily character, with an optional visual cue beneath the required preferences.',
          container: 'Section',
          elements: [
            'Grid — two columns holding the total budget and currency controls; one column on narrow screens.',
            'NumberInput — $bindState /inputs/request/budget; label "Total trip budget"; required; no invented unit, minimum, maximum or step.',
            'Segmented — $bindState /inputs/request/currency; label "Currency"; choices exactly "EUR", "USD", "GBP", "JPY"; required.',
            'Segmented — $bindState /inputs/request/pace; label "How full should the days be?"; choices exactly "slow", "balanced", "packed"; required.',
            'Segmented — $bindState /inputs/request/style; label "What is the trip about?"; choices exactly "culture", "food", "nature", "nightlife", "family"; required.',
            'MthdsField — path /inputs/inspiration; label "A photo for the mood"; hint "Optional.".',
          ],
        },
        {
          title: 'More to plan around',
          purpose:
            'Keep optional must-see places, access needs and extra notes available without competing with the essential request.',
          container: 'Collapsible',
          elements: [
            'Collapsible — trigger "More to plan around"; initially closed; holds the must-see list, accessibility input and notes textarea.',
            'MthdsField — path /inputs/request/stay/must_see; label "Places not to miss".',
            'Input — $bindState /inputs/request/accessibility; label "Mobility or accessibility needs".',
            'Textarea — $bindState /inputs/request/notes; label "Anything else?".',
          ],
        },
        {
          title: null,
          purpose: 'Run the itinerary planner once the required trip details are ready.',
          container: 'Stack',
          elements: [
            'Cta — label "Plan my trip"; hint "Complete the required trip details before planning."; on.press calls validateForm then run; the required /inputs/request structure gates the run.',
          ],
        },
      ],
      call_to_action: 'Plan my trip — Complete the required trip details before planning.',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date; brief requires MthdsField.',
        '/inputs/request/stay/leaving_on — date; brief requires MthdsField.',
        '/inputs/request/stay/must_see — list of text; brief requires MthdsField.',
        '/inputs/request/travellers — list of traveller structures; brief requires MthdsField.',
        '/inputs/inspiration — image file; brief requires MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'trips.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'GtL1hGraQG3uS7eYQjXrErADYLjTUikK',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/trips.plan_trip.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-composer"}\n{"op":"add","path":"/elements/trip-composer","value":{"type":"Composer","props":{"headline":"Plan your next trip","lede":"Turn your dates, budget and interests into an itinerary.","columns":"2","runLabel":"Plan my trip","notes":["A written itinerary for your trip."]},"children":["where-when","who-going","trip-kind","make-yours"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/where-when","value":{"type":"FieldGroup","props":{"title":"Where and when"},"children":["trip-name","city","country","trip-dates"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"country","options":["France","Italy","Japan","Portugal","Spain","United States"],"placeholder":"Choose a country","value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-dates","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrival"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Departure"},"children":[]}}\n{"op":"add","path":"/elements/who-going","value":{"type":"FieldGroup","props":{"title":"Who\'s going"},"children":["travellers","children-travelling","accessibility-details","trip-budget","currency"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-travelling","value":{"type":"Checkbox","props":{"label":"Children are travelling","name":"with-children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-details","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["accessibility","accessibility-hint"]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-hint","value":{"type":"Text","props":{"text":"Any mobility or accessibility needs the plan should respect.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/trip-budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/trip-kind","value":{"type":"FieldGroup","props":{"title":"Your kind of trip"},"children":["pace","focus","must-see"]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/focus","value":{"type":"Segmented","props":{"label":"Focus","name":"style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Must-see places"},"children":[]}}\n{"op":"add","path":"/elements/make-yours","value":{"type":"FieldGroup","props":{"title":"Make it yours"},"children":["notes","mood-photo"]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"notes","rows":5,"value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/mood-photo","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Mood photo","hint":"An optional photo to capture the spirit of the trip."},"children":[]}}',
    spec: {
      root: 'trip-composer',
      elements: {
        'trip-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan your next trip',
            lede: 'Turn your dates, budget and interests into an itinerary.',
            columns: '2',
            runLabel: 'Plan my trip',
            notes: ['A written itinerary for your trip.'],
          },
          children: ['where-when', 'who-going', 'trip-kind', 'make-yours'],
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
        'where-when': {
          type: 'FieldGroup',
          props: {
            title: 'Where and when',
          },
          children: ['trip-name', 'city', 'country', 'trip-dates'],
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
                message: 'Give your trip a name.',
              },
            ],
          },
          children: [],
        },
        city: {
          type: 'Input',
          props: {
            label: 'City',
            name: 'city',
            value: {
              $bindState: '/inputs/request/stay/city',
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
        country: {
          type: 'Select',
          props: {
            label: 'Country',
            name: 'country',
            options: ['France', 'Italy', 'Japan', 'Portugal', 'Spain', 'United States'],
            placeholder: 'Choose a country',
            value: {
              $bindState: '/inputs/request/stay/country',
            },
            checks: [
              {
                type: 'required',
                message: 'Choose a country.',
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
            path: '/inputs/request/stay/arriving_on',
            label: 'Arrival',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
            label: 'Departure',
          },
          children: [],
        },
        'who-going': {
          type: 'FieldGroup',
          props: {
            title: "Who's going",
          },
          children: [
            'travellers',
            'children-travelling',
            'accessibility-details',
            'trip-budget',
            'currency',
          ],
        },
        travellers: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/travellers',
            label: 'Travellers',
          },
          children: [],
        },
        'children-travelling': {
          type: 'Checkbox',
          props: {
            label: 'Children are travelling',
            name: 'with-children',
            checked: {
              $bindState: '/inputs/request/with_children',
            },
          },
          children: [],
        },
        'accessibility-details': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['accessibility', 'accessibility-hint'],
        },
        accessibility: {
          type: 'Input',
          props: {
            label: 'Accessibility needs',
            name: 'accessibility',
            value: {
              $bindState: '/inputs/request/accessibility',
            },
          },
          children: [],
        },
        'accessibility-hint': {
          type: 'Text',
          props: {
            text: 'Any mobility or accessibility needs the plan should respect.',
            variant: 'muted',
          },
          children: [],
        },
        'trip-budget': {
          type: 'NumberInput',
          props: {
            label: 'Total trip budget',
            name: 'budget',
            value: {
              $bindState: '/inputs/request/budget',
            },
          },
          children: [],
        },
        currency: {
          type: 'Segmented',
          props: {
            label: 'Currency',
            name: 'currency',
            options: ['EUR', 'USD', 'GBP', 'JPY'],
            value: {
              $bindState: '/inputs/request/currency',
            },
          },
          children: [],
        },
        'trip-kind': {
          type: 'FieldGroup',
          props: {
            title: 'Your kind of trip',
          },
          children: ['pace', 'focus', 'must-see'],
        },
        pace: {
          type: 'Segmented',
          props: {
            label: 'Pace',
            name: 'pace',
            options: ['slow', 'balanced', 'packed'],
            value: {
              $bindState: '/inputs/request/pace',
            },
          },
          children: [],
        },
        focus: {
          type: 'Segmented',
          props: {
            label: 'Focus',
            name: 'style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Must-see places',
          },
          children: [],
        },
        'make-yours': {
          type: 'FieldGroup',
          props: {
            title: 'Make it yours',
          },
          children: ['notes', 'mood-photo'],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: 'notes',
            rows: 5,
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        'mood-photo': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Mood photo',
            hint: 'An optional photo to capture the spirit of the trip.',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help someone turning a trip idea into a written itinerary gather the destination, travelling party, budget and interests in one focused workspace.',
      title: 'Plan your next trip',
      composition:
        'Use one centred Composer with columns="2", its headline and the lede "Turn your dates, budget and interests into an itinerary." above the single raised input panel. Place four FieldGroups in row-major order: "Where and when" beside "Who\'s going", then "Your kind of trip" beside "Make it yours"; stack them in that same order on narrow screens. Keep every group visible, with no tabs or folds: required choices have no defaults, and the optional details are part of the trip itself. The Composer alone supplies the persistent host action row and runs validateForm then run; beneath the panel, use one Composer note: "A written itinerary for your trip." Leave all visual styling and surrounding chrome to the Workspace shell.',
      regions: [
        {
          title: null,
          purpose:
            "Provide the page's only headline, a short outcome promise and the single place to run the planner.",
          container: 'Composer',
          elements: [
            'Composer: title="Plan your next trip"; lede="Turn your dates, budget and interests into an itinerary."; columns="2"; holds the four FieldGroups below in reading order; runLabel="Plan my trip"; on.press: validateForm then run; notes=["A written itinerary for your trip."]',
          ],
        },
        {
          title: 'Where and when',
          purpose:
            "Start with the trip's identity and destination, followed immediately by the dates.",
          container: 'FieldGroup',
          elements: [
            'Input: value binds /inputs/request/title; label="Trip name"; required.',
            'Input: value binds /inputs/request/stay/city; label="City"; required.',
            'Select: value binds /inputs/request/stay/country; label="Country"; options=["France", "Italy", "Japan", "Portugal", "Spain", "United States"]; required.',
            'Grid: two columns holding the arrival and departure MthdsField controls; stack on narrow screens.',
            'MthdsField: path=/inputs/request/stay/arriving_on; label="Arrival".',
            'MthdsField: path=/inputs/request/stay/leaving_on; label="Departure".',
          ],
        },
        {
          title: "Who's going",
          purpose:
            'Keep the travelling party and its needs together, with the shared spending limit directly below.',
          container: 'FieldGroup',
          elements: [
            'MthdsField: path=/inputs/request/travellers; label="Travellers".',
            'Checkbox: checked binds /inputs/request/with_children; label="Children are travelling".',
            'Input: value binds /inputs/request/accessibility; label="Accessibility needs"; hint="Any mobility or accessibility needs the plan should respect."; optional.',
            'NumberInput: value binds /inputs/request/budget; label="Total trip budget"; required; no fixed unit or unstated numeric bounds.',
            'Segmented: value binds /inputs/request/currency; label="Currency"; options=["EUR", "USD", "GBP", "JPY"]; required.',
          ],
        },
        {
          title: 'Your kind of trip',
          purpose:
            'Set the rhythm and focus of the itinerary, then name the places it must include.',
          container: 'FieldGroup',
          elements: [
            'Segmented: value binds /inputs/request/pace; label="Pace"; options=["slow", "balanced", "packed"]; required.',
            'Segmented: value binds /inputs/request/style; label="Focus"; options=["culture", "food", "nature", "nightlife", "family"]; required.',
            'MthdsField: path=/inputs/request/stay/must_see; label="Must-see places".',
          ],
        },
        {
          title: 'Make it yours',
          purpose:
            'Leave a quiet space for additional context and an optional visual cue without hiding either.',
          container: 'FieldGroup',
          elements: [
            'Textarea: value binds /inputs/request/notes; label="Anything else?"; optional; accepts markdown prose.',
            'MthdsField: path=/inputs/inspiration; label="Mood photo"; hint="An optional photo to capture the spirit of the trip.".',
          ],
        },
      ],
      call_to_action: 'Plan my trip',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/leaving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/must_see — list of text; explicitly delegated to MthdsField.',
        '/inputs/request/travellers — list of traveller structures; explicitly delegated whole to MthdsField.',
        '/inputs/inspiration — image file; explicitly delegated to MthdsField.',
      ],
    },
  },
];
