/**
 * Specs captured for the heroes of data/methods/plan_trip/bundle.mthds - DO NOT EDIT.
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
export const SPEC_PIPE_REFS = ['trip_planner.plan_trip'] as const;

export const SPECS: SpecFixture[] = [
  {
    pipeRef: 'trip_planner.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    repairs: 1,
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-page"}\n{"op":"add","path":"/elements/trip-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg","align":"stretch"},"children":["trip-opening","where-when","travelling-party","budget-days","optional-details","planner-action"]}}\n{"op":"add","path":"/elements/trip-opening","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["trip-hero","trip-name"]}}\n{"op":"add","path":"/elements/trip-hero","value":{"type":"Hero","props":{"headline":"Plan the trip","eyebrow":"Trip planner","lede":"Day by day, within your budget."},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/where-when","value":{"type":"Section","props":{"title":"Where and when"},"children":["destination-grid","travel-dates-grid","must-see-places"]}}\n{"op":"add","path":"/elements/destination-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["destination-city","destination-country"]}}\n{"op":"add","path":"/elements/destination-city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter your destination city."}],"validateOn":"blur"},"children":[]}}\n{"op":"add","path":"/elements/destination-country","value":{"type":"Select","props":{"label":"Country","name":"country","placeholder":"Choose a country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}],"validateOn":"change"},"children":[]}}\n{"op":"add","path":"/elements/travel-dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["arrival-date","departure-date"]}}\n{"op":"add","path":"/elements/arrival-date","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/departure-date","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/must-see-places","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Must-see places","hint":"Optional"},"children":[]}}\n{"op":"add","path":"/elements/travelling-party","value":{"type":"Section","props":{"title":"Who’s going"},"children":["travellers","children-travelling","accessibility-group"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-travelling","value":{"type":"Checkbox","props":{"label":"Children are travelling","name":"with-children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["accessibility-needs","accessibility-hint"]}}\n{"op":"add","path":"/elements/accessibility-needs","value":{"type":"Input","props":{"label":"Accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-hint","value":{"type":"Text","props":{"text":"Optional: mobility or accessibility needs the plan must respect.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/budget-days","value":{"type":"Section","props":{"title":"Budget and days"},"children":["budget-currency-grid","day-pace","trip-focus"]}}\n{"op":"add","path":"/elements/budget-currency-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["total-budget","budget-currency"]}}\n{"op":"add","path":"/elements/total-budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/budget-currency","value":{"type":"Segmented","props":{"label":"Currency","name":"currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/day-pace","value":{"type":"Segmented","props":{"label":"Pace","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/trip-focus","value":{"type":"Segmented","props":{"label":"Focus","name":"style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/optional-details","value":{"type":"Section","props":{"title":"Anything else?"},"children":["notes-group","inspiration-image"]}}\n{"op":"add","path":"/elements/notes-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["trip-notes","notes-hint"]}}\n{"op":"add","path":"/elements/trip-notes","value":{"type":"Textarea","props":{"label":"Notes","name":"notes","rows":4,"value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/notes-hint","value":{"type":"Text","props":{"text":"Optional: anything else the planner should know.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Inspiration image","hint":"Optional"},"children":[]}}\n{"op":"add","path":"/elements/planner-action","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["plan-trip-cta"]}}\n{"op":"add","path":"/elements/plan-trip-cta","value":{"type":"Cta","props":{"label":"Plan my trip","hint":"Complete the required trip details before planning."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'trip-page',
      elements: {
        'trip-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
            align: 'stretch',
          },
          children: [
            'trip-opening',
            'where-when',
            'travelling-party',
            'budget-days',
            'optional-details',
            'planner-action',
          ],
        },
        'trip-opening': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['trip-hero', 'trip-name'],
        },
        'trip-hero': {
          type: 'Hero',
          props: {
            headline: 'Plan the trip',
            eyebrow: 'Trip planner',
            lede: 'Day by day, within your budget.',
          },
          children: [],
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
            validateOn: 'blur',
          },
          children: [],
        },
        'where-when': {
          type: 'Section',
          props: {
            title: 'Where and when',
          },
          children: ['destination-grid', 'travel-dates-grid', 'must-see-places'],
        },
        'destination-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['destination-city', 'destination-country'],
        },
        'destination-city': {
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
                message: 'Enter your destination city.',
              },
            ],
            validateOn: 'blur',
          },
          children: [],
        },
        'destination-country': {
          type: 'Select',
          props: {
            label: 'Country',
            name: 'country',
            placeholder: 'Choose a country',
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
            validateOn: 'change',
          },
          children: [],
        },
        'travel-dates-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['arrival-date', 'departure-date'],
        },
        'arrival-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/arriving_on',
            label: 'Arrive',
          },
          children: [],
        },
        'departure-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
            label: 'Leave',
          },
          children: [],
        },
        'must-see-places': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Must-see places',
            hint: 'Optional',
          },
          children: [],
        },
        'travelling-party': {
          type: 'Section',
          props: {
            title: 'Who’s going',
          },
          children: ['travellers', 'children-travelling', 'accessibility-group'],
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
        'accessibility-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['accessibility-needs', 'accessibility-hint'],
        },
        'accessibility-needs': {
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
            text: 'Optional: mobility or accessibility needs the plan must respect.',
            variant: 'muted',
          },
          children: [],
        },
        'budget-days': {
          type: 'Section',
          props: {
            title: 'Budget and days',
          },
          children: ['budget-currency-grid', 'day-pace', 'trip-focus'],
        },
        'budget-currency-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['total-budget', 'budget-currency'],
        },
        'total-budget': {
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
        'budget-currency': {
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
        'day-pace': {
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
        'trip-focus': {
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
        'optional-details': {
          type: 'Section',
          props: {
            title: 'Anything else?',
          },
          children: ['notes-group', 'inspiration-image'],
        },
        'notes-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['trip-notes', 'notes-hint'],
        },
        'trip-notes': {
          type: 'Textarea',
          props: {
            label: 'Notes',
            name: 'notes',
            rows: 4,
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        'notes-hint': {
          type: 'Text',
          props: {
            text: 'Optional: anything else the planner should know.',
            variant: 'muted',
          },
          children: [],
        },
        'inspiration-image': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Inspiration image',
            hint: 'Optional',
          },
          children: [],
        },
        'planner-action': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['plan-trip-cta'],
        },
        'plan-trip-cta': {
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
        'Help a traveller turn a destination, travel dates and a whole-trip budget into a day-by-day trip plan that reflects who is going and what they enjoy.',
      title: 'Plan the trip',
      composition:
        'Use a centered, single-column workspace with a Hero followed by four flat Sections and a final Cta; no cards, sidebar, tabs or steps. Start with the trip name and give the destination and dates the most space, then collect the travelling party, budget and day-to-day preferences, and optional details. Pair related short controls in two-column Grids that stack on narrow screens; keep all inputs visible because there are no defaults. Use restrained spacing, theme-native text and surfaces, and no colour-dependent meaning. The only run control sits at the bottom after the complete request.',
      regions: [
        {
          title: null,
          purpose:
            'Name the job and establish the trip being planned before collecting its details.',
          container: 'Stack',
          elements: [
            'Hero: headline "Plan the trip"; eyebrow "Trip planner"; lede "Day by day, within your budget."; static copy, no state binding.',
            'Input: $bindState /inputs/request/title; label "Trip name"; required validation on blur.',
          ],
        },
        {
          title: 'Where and when',
          purpose:
            'Make the destination and travel window the first substantial stage, followed by the places the traveller does not want to miss.',
          container: 'Section',
          elements: [
            'Grid: two columns, stacking on narrow screens; holds city and country.',
            'Input: $bindState /inputs/request/stay/city; label "City"; required validation on blur.',
            'Select: $bindState /inputs/request/stay/country; label "Country"; choices exactly "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required validation on change; dropdown because the country names do not fit comfortably in one line.',
            'Grid: two columns, stacking on narrow screens; holds arrival and departure.',
            'MthdsField: path /inputs/request/stay/arriving_on; label "Arrive".',
            'MthdsField: path /inputs/request/stay/leaving_on; label "Leave".',
            'MthdsField: path /inputs/request/stay/must_see; label "Must-see places"; hint "Optional".',
          ],
        },
        {
          title: 'Who’s going',
          purpose:
            'Collect the party and any needs the itinerary must respect before deciding how the days should feel.',
          container: 'Section',
          elements: [
            'MthdsField: path /inputs/request/travellers; label "Travellers".',
            'Checkbox: $bindState /inputs/request/with_children; label "Children are travelling"; does not reveal or hide other controls.',
            'Input: $bindState /inputs/request/accessibility; label "Accessibility needs"; hint "Optional: mobility or accessibility needs the plan must respect.".',
          ],
        },
        {
          title: 'Budget and days',
          purpose:
            'Keep the whole-trip spending limit and itinerary preferences together, with every required choice visible and unselected until the traveller chooses it.',
          container: 'Section',
          elements: [
            'Grid: two columns, stacking on narrow screens; holds total budget and currency.',
            'NumberInput: $bindState /inputs/request/budget; label "Total trip budget"; required validation on blur; no unit, minimum, maximum or step supplied.',
            'Segmented: $bindState /inputs/request/currency; label "Currency"; choices exactly "EUR", "USD", "GBP", "JPY"; required validation on change.',
            'Segmented: $bindState /inputs/request/pace; label "Pace"; choices exactly "slow", "balanced", "packed"; required validation on change.',
            'Segmented: $bindState /inputs/request/style; label "Focus"; choices exactly "culture", "food", "nature", "nightlife", "family"; required validation on change.',
          ],
        },
        {
          title: 'Anything else?',
          purpose:
            'Leave room for optional context and visual inspiration without interrupting the essential trip decisions.',
          container: 'Section',
          elements: [
            'Textarea: $bindState /inputs/request/notes; label "Notes"; hint "Optional: anything else the planner should know."; accepts markdown prose.',
            'MthdsField: path /inputs/inspiration; label "Inspiration image"; hint "Optional".',
          ],
        },
        {
          title: null,
          purpose: 'Run the planner once the required trip request is complete.',
          container: 'Stack',
          elements: [
            'Cta: label "Plan my trip"; hint "Complete the required trip details before planning."; on.press bound to validateForm then run; validates the required request at /inputs/request.',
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
    pipeRef: 'trip_planner.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'hJ7BIR3aeroM43TkpW4mdjUlojPntkea',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-composer"}\n{"op":"add","path":"/elements/trip-composer","value":{"type":"Composer","props":{"headline":"Plan your trip, day by day","lede":"An itinerary shaped around your budget and how you like to travel.","columns":"2","runLabel":"Plan my trip","notes":["A day-by-day itinerary","Estimated costs by category and in total","Practical notes for getting around"]},"children":["where-when","budget-days","traveller-needs","worth-including"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/where-when","value":{"type":"FieldGroup","props":{"title":"Where and when"},"children":["destination-grid","dates-grid","trip-name"]}}\n{"op":"add","path":"/elements/destination-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["city","country"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on"},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/budget-days","value":{"type":"FieldGroup","props":{"title":"Budget and days"},"children":["budget-currency-grid","pace","main-focus"]}}\n{"op":"add","path":"/elements/budget-currency-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["budget-control","currency"]}}\n{"op":"add","path":"/elements/budget-control","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["total-budget","budget-hint"]}}\n{"op":"add","path":"/elements/total-budget","value":{"type":"NumberInput","props":{"label":"Total budget","name":"budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/budget-hint","value":{"type":"Text","props":{"text":"For the whole trip.","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/main-focus","value":{"type":"Segmented","props":{"label":"Main focus","name":"style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/traveller-needs","value":{"type":"FieldGroup","props":{"title":"Who\'s going"},"children":["travellers","children-travelling","accessibility"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-travelling","value":{"type":"Checkbox","props":{"label":"Children are travelling","name":"with-children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Mobility or accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/worth-including","value":{"type":"FieldGroup","props":{"title":"Worth including"},"children":["must-see","additional-notes","inspiration-image"]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see"},"children":[]}}\n{"op":"add","path":"/elements/additional-notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"notes","value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration"},"children":[]}}',
    spec: {
      root: 'trip-composer',
      elements: {
        'trip-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan your trip, day by day',
            lede: 'An itinerary shaped around your budget and how you like to travel.',
            columns: '2',
            runLabel: 'Plan my trip',
            notes: [
              'A day-by-day itinerary',
              'Estimated costs by category and in total',
              'Practical notes for getting around',
            ],
          },
          children: ['where-when', 'budget-days', 'traveller-needs', 'worth-including'],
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
          children: ['destination-grid', 'dates-grid', 'trip-name'],
        },
        'destination-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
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
            gap: 'md',
          },
          children: ['arrival', 'departure'],
        },
        arrival: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/arriving_on',
          },
          children: [],
        },
        departure: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
          },
          children: [],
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
        'budget-days': {
          type: 'FieldGroup',
          props: {
            title: 'Budget and days',
          },
          children: ['budget-currency-grid', 'pace', 'main-focus'],
        },
        'budget-currency-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['budget-control', 'currency'],
        },
        'budget-control': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['total-budget', 'budget-hint'],
        },
        'total-budget': {
          type: 'NumberInput',
          props: {
            label: 'Total budget',
            name: 'budget',
            value: {
              $bindState: '/inputs/request/budget',
            },
          },
          children: [],
        },
        'budget-hint': {
          type: 'Text',
          props: {
            text: 'For the whole trip.',
            variant: 'caption',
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
            label: 'Pace',
            name: 'pace',
            options: ['slow', 'balanced', 'packed'],
            value: {
              $bindState: '/inputs/request/pace',
            },
          },
          children: [],
        },
        'main-focus': {
          type: 'Segmented',
          props: {
            label: 'Main focus',
            name: 'style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'traveller-needs': {
          type: 'FieldGroup',
          props: {
            title: "Who's going",
          },
          children: ['travellers', 'children-travelling', 'accessibility'],
        },
        travellers: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/travellers',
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
        'worth-including': {
          type: 'FieldGroup',
          props: {
            title: 'Worth including',
          },
          children: ['must-see', 'additional-notes', 'inspiration-image'],
        },
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
          },
          children: [],
        },
        'additional-notes': {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: 'notes',
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        'inspiration-image': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help a traveller turn a destination, dates and whole-trip budget into a day-by-day plan that suits everyone going.',
      title: 'Plan your trip, day by day',
      composition:
        'Use one Composer in the host\'s centred column, with the headline and the line “An itinerary shaped around your budget and how you like to travel.” above its single panel. Set columns to "2": four flat FieldGroups form two rows, with “Where and when” beside “Budget and days”, then “Who\'s going” beside “Worth including”; on narrow screens they stack in that order. Destination and budget lead, while traveller details and optional additions follow; keep every group visible because there are no defaulted settings to fold away. Use compact two-column Grids for paired short controls, stacking them on narrow screens. The Composer alone supplies the persistent host action row and runs validateForm then run; add no surrounding chrome or styling beyond the shell.',
      regions: [
        {
          title: null,
          purpose:
            "Carry the page's one headline, the input panel and the only run control, followed by a brief account of what the plan contains.",
          container: 'Composer',
          elements: [
            'Composer: title "Plan your trip, day by day"; description "An itinerary shaped around your budget and how you like to travel."; columns "2"; runLabel "Plan my trip"; on.press validateForm then run.',
            'Composer children, in order: FieldGroup "Where and when", FieldGroup "Budget and days", FieldGroup "Who\'s going", FieldGroup "Worth including"; each group is one column cell.',
            'Composer notes, beneath the panel: "A day-by-day itinerary"; "Estimated costs by category and in total"; "Practical notes for getting around".',
          ],
        },
        {
          title: 'Where and when',
          purpose: 'Establish the destination and travel dates first, then give the trip its name.',
          container: 'FieldGroup',
          elements: [
            'Grid with two columns, stacking on narrow screens: Input for city, then Select for country.',
            'Input: $bindState /inputs/request/stay/city; label "City"; required.',
            'Select: $bindState /inputs/request/stay/country; label "Country"; options "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required. Use a dropdown because the country names do not fit comfortably on one line.',
            'Grid with two columns, stacking on narrow screens: MthdsField for arrival, then MthdsField for departure.',
            'MthdsField: path /inputs/request/stay/arriving_on; label "Arrival".',
            'MthdsField: path /inputs/request/stay/leaving_on; label "Departure".',
            'Input: $bindState /inputs/request/title; label "Trip name"; required.',
          ],
        },
        {
          title: 'Budget and days',
          purpose:
            'Keep the whole-trip spending limit alongside the destination, then establish how the itinerary should feel.',
          container: 'FieldGroup',
          elements: [
            'Grid with two columns, stacking on narrow screens: NumberInput for budget, then Segmented for currency.',
            'NumberInput: $bindState /inputs/request/budget; label "Total budget"; hint "For the whole trip."; required; no unit, minimum, maximum or step specified.',
            'Segmented: $bindState /inputs/request/currency; label "Currency"; options "EUR", "USD", "GBP", "JPY"; required.',
            'Segmented: $bindState /inputs/request/pace; label "Pace"; options "slow", "balanced", "packed"; required.',
            'Segmented: $bindState /inputs/request/style; label "Main focus"; options "culture", "food", "nature", "nightlife", "family"; required.',
          ],
        },
        {
          title: "Who's going",
          purpose:
            'Collect the traveller roster and needs that the plan should respect without hiding required information.',
          container: 'FieldGroup',
          elements: [
            'MthdsField: path /inputs/request/travellers; label "Travellers".',
            'Checkbox: $bindState /inputs/request/with_children; label "Children are travelling"; optional; does not hide or reveal other inputs.',
            'Input: $bindState /inputs/request/accessibility; label "Mobility or accessibility needs"; optional.',
          ],
        },
        {
          title: 'Worth including',
          purpose:
            'Leave room for must-see places, personal context and an optional inspiration image after the essentials.',
          container: 'FieldGroup',
          elements: [
            'MthdsField: path /inputs/request/stay/must_see; label "Must-see places".',
            'Textarea: $bindState /inputs/request/notes; label "Anything else?"; optional.',
            'MthdsField: path /inputs/inspiration; label "Inspiration image".',
          ],
        },
      ],
      call_to_action: 'Plan my trip',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date; delegated by the brief to MthdsField.',
        '/inputs/request/stay/leaving_on — date; delegated by the brief to MthdsField.',
        '/inputs/request/stay/must_see — list of text; delegated by the brief to MthdsField.',
        '/inputs/request/travellers — list of traveller structures; delegated by the brief to MthdsField.',
        '/inputs/inspiration — image file; delegated by the brief to MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'trip_planner.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'GX9TDJ8xc2IJVVh7BhrhmtFXbJSK6MDC',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '4fbdecc0fc6d',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["result-header","cost-breakdown","agenda","practical-guidance"]}}\n{"op":"add","path":"/elements/result-header","value":{"type":"ResultHeader","props":{"eyebrow":"Your itinerary","title":{"$state":"/result/title"},"subtitle":{"$state":"/result/overview"}},"children":[]}}\n{"op":"add","path":"/elements/cost-breakdown","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["estimated-cost"]}}\n{"op":"add","path":"/elements/estimated-cost","value":{"type":"ProportionBar","props":{"label":"Estimated trip cost","total":{"$state":"/result/estimated_total"},"items":{"$state":"/result/costs"},"labelKey":"category","valueKey":"amount","unit":{"$state":"/result/currency"}},"children":[]}}\n{"op":"add","path":"/elements/agenda","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["day-agenda"]}}\n{"op":"add","path":"/elements/day-agenda","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"repeat":{"statePath":"/result/days","key":"day"},"children":["day-date","day-section"]}}\n{"op":"add","path":"/elements/day-date","value":{"type":"DateText","props":{"value":{"$item":"day"},"style":"long","tone":"muted"},"children":[]}}\n{"op":"add","path":"/elements/day-section","value":{"type":"Section","props":{"title":{"$item":"title"}},"children":["day-periods"]}}\n{"op":"add","path":"/elements/day-periods","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["morning-detail","lunch-detail","afternoon-detail","evening-detail"]}}\n{"op":"add","path":"/elements/morning-detail","value":{"type":"Detail","props":{"label":"Morning","value":{"$item":"morning"}},"children":[]}}\n{"op":"add","path":"/elements/lunch-detail","value":{"type":"Detail","props":{"label":"Lunch","value":{"$item":"midday"}},"children":[]}}\n{"op":"add","path":"/elements/afternoon-detail","value":{"type":"Detail","props":{"label":"Afternoon","value":{"$item":"afternoon"}},"children":[]}}\n{"op":"add","path":"/elements/evening-detail","value":{"type":"Detail","props":{"label":"Evening","value":{"$item":"evening"}},"children":[]}}\n{"op":"add","path":"/elements/practical-guidance","value":{"type":"Section","props":{"title":"Before you go"},"children":["practical-notes"]}}\n{"op":"add","path":"/elements/practical-notes","value":{"type":"TextList","props":{"items":{"$state":"/result/practical_notes"},"marker":"bullet"},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['result-header', 'cost-breakdown', 'agenda', 'practical-guidance'],
        },
        'result-header': {
          type: 'ResultHeader',
          props: {
            eyebrow: 'Your itinerary',
            title: {
              $state: '/result/title',
            },
            subtitle: {
              $state: '/result/overview',
            },
          },
          children: [],
        },
        'cost-breakdown': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['estimated-cost'],
        },
        'estimated-cost': {
          type: 'ProportionBar',
          props: {
            label: 'Estimated trip cost',
            total: {
              $state: '/result/estimated_total',
            },
            items: {
              $state: '/result/costs',
            },
            labelKey: 'category',
            valueKey: 'amount',
            unit: {
              $state: '/result/currency',
            },
          },
          children: [],
        },
        agenda: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['day-agenda'],
        },
        'day-agenda': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          repeat: {
            statePath: '/result/days',
            key: 'day',
          },
          children: ['day-date', 'day-section'],
        },
        'day-date': {
          type: 'DateText',
          props: {
            value: {
              $item: 'day',
            },
            style: 'long',
            tone: 'muted',
          },
          children: [],
        },
        'day-section': {
          type: 'Section',
          props: {
            title: {
              $item: 'title',
            },
          },
          children: ['day-periods'],
        },
        'day-periods': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['morning-detail', 'lunch-detail', 'afternoon-detail', 'evening-detail'],
        },
        'morning-detail': {
          type: 'Detail',
          props: {
            label: 'Morning',
            value: {
              $item: 'morning',
            },
          },
          children: [],
        },
        'lunch-detail': {
          type: 'Detail',
          props: {
            label: 'Lunch',
            value: {
              $item: 'midday',
            },
          },
          children: [],
        },
        'afternoon-detail': {
          type: 'Detail',
          props: {
            label: 'Afternoon',
            value: {
              $item: 'afternoon',
            },
          },
          children: [],
        },
        'evening-detail': {
          type: 'Detail',
          props: {
            label: 'Evening',
            value: {
              $item: 'evening',
            },
          },
          children: [],
        },
        'practical-guidance': {
          type: 'Section',
          props: {
            title: 'Before you go',
          },
          children: ['practical-notes'],
        },
        'practical-notes': {
          type: 'TextList',
          props: {
            items: {
              $state: '/result/practical_notes',
            },
            marker: 'bullet',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help the traveller turn a finished trip plan into an easy-to-follow daily agenda, with the estimated spend clear before they start reading.',
      title: 'Your trip, day by day',
      composition:
        'Use the full width in a single reading sequence: the result header, one compact cost breakdown, then an open chronological agenda and practical notes. The header’s sole h1 reads the trip’s name from /result/title, with /result/overview beneath it and the host’s result actions alongside. The cost breakdown states the total once. Each day starts with its date and an h2 title, followed by a two-column grid of morning, lunch, afternoon and evening details; the grid becomes one column on narrow screens. Keep all days and notes expanded, with no tabs, side panel, repeated request or page-owned actions. Use the shell’s styling without specifying visual treatments.',
      regions: [
        {
          title: null,
          purpose:
            'Name this particular itinerary and give its short introduction before any figures or activities.',
          container: 'ResultHeader',
          elements: [
            'ResultHeader: title reads { "$state": "/result/title" }; subtitle reads { "$state": "/result/overview" }; eyebrow "Your itinerary"; reserve its action area for the host. This is the only h1.',
          ],
        },
        {
          title: 'Estimated trip cost',
          purpose:
            'Show the estimated total and what it covers together, without implying comparison to a budget that the result does not provide.',
          container: 'Stack',
          elements: [
            'ProportionBar: label "Estimated trip cost"; total reads { "$state": "/result/estimated_total" }; items reads { "$state": "/result/costs" }; labelKey "category"; valueKey "amount"; unit reads { "$state": "/result/currency" }; no ceiling. Category choices are exactly "stay" | "food" | "tickets" | "transport" | "buffer". Its legend shows each category and amount; do not repeat them in a table or repeat the total elsewhere.',
          ],
        },
        {
          title: null,
          purpose:
            'Make the itinerary readable day by day, with meals and activities in their natural order and missing periods omitted.',
          container: 'Stack',
          elements: [
            'Stack: repeat over { "$state": "/result/days" } in the supplied order; each item contains DateText followed by Section.',
            'DateText inside each repeat: value reads { "$item": "day" }; format "long"; tone "muted".',
            'Section inside each repeat: h2 title reads { "$item": "title" }; contains a Grid with two columns, collapsing to one on narrow screens; no stage number.',
            'Grid inside each day’s Section: holds four Detail elements in row-major order: morning, midday, afternoon, evening.',
            'Detail: label "Morning"; value reads { "$item": "morning" }; hide when empty.',
            'Detail: label "Lunch"; value reads { "$item": "midday" }; hide when empty.',
            'Detail: label "Afternoon"; value reads { "$item": "afternoon" }; hide when empty.',
            'Detail: label "Evening"; value reads { "$item": "evening" }; hide when empty.',
          ],
        },
        {
          title: 'Before you go',
          purpose:
            'Finish with the practical guidance needed to book confidently and move around comfortably.',
          container: 'Section',
          elements: [
            'Section: h2 title "Before you go"; contains TextList.',
            'TextList: items reads { "$state": "/result/practical_notes" }; dot markers; preserve the supplied order.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
];
