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
    seed: 'yGm1y3OtUIXH0W6Il7g2NXSMp5Be3W6r',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/trips.plan_trip.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-composer"}\n{"op":"add","path":"/elements/trip-composer","value":{"type":"Composer","props":{"headline":"Plan your trip","lede":"Where you’re going, who’s coming and how you want to spend your days.","runLabel":"Plan my trip","columns":"2","notes":["A written itinerary for your trip."]},"children":["where-when","who-coming","budget-pace","make-yours"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/where-when","value":{"type":"FieldGroup","props":{"title":"Where & when"},"children":["trip-name","city","country","trip-dates"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"trip-title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Name your trip."}]},"children":[]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"trip-city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"trip-country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-dates","value":{"type":"Grid","props":{"columns":2},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/who-coming","value":{"type":"FieldGroup","props":{"title":"Who’s coming"},"children":["travellers","children-coming","accessibility","accessibility-hint"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-coming","value":{"type":"Checkbox","props":{"label":"Children are coming","name":"with-children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-hint","value":{"type":"Text","props":{"text":"Mobility or accessibility needs the plan should respect.","variant":"caption"},"children":[]}}\n{"op":"add","path":"/elements/budget-pace","value":{"type":"FieldGroup","props":{"title":"Budget & pace"},"children":["budget","currency","pace","trip-focus"]}}\n{"op":"add","path":"/elements/budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"trip-budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"trip-currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"trip-pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/trip-focus","value":{"type":"Segmented","props":{"label":"Trip focus","name":"trip-style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/make-yours","value":{"type":"FieldGroup","props":{"title":"Make it yours"},"children":["must-see","notes","mood-photo"]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Must-see places"},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"trip-notes","value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/mood-photo","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Mood photo","hint":"An optional image to inspire the trip."},"children":[]}}',
    spec: {
      root: 'trip-composer',
      elements: {
        'trip-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan your trip',
            lede: 'Where you’re going, who’s coming and how you want to spend your days.',
            runLabel: 'Plan my trip',
            columns: '2',
            notes: ['A written itinerary for your trip.'],
          },
          children: ['where-when', 'who-coming', 'budget-pace', 'make-yours'],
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
            title: 'Where & when',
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
                message: 'Name your trip.',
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
            name: 'trip-country',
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
        'trip-dates': {
          type: 'Grid',
          props: {
            columns: 2,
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
        'who-coming': {
          type: 'FieldGroup',
          props: {
            title: 'Who’s coming',
          },
          children: ['travellers', 'children-coming', 'accessibility', 'accessibility-hint'],
        },
        travellers: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/travellers',
            label: 'Travellers',
          },
          children: [],
        },
        'children-coming': {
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
            text: 'Mobility or accessibility needs the plan should respect.',
            variant: 'caption',
          },
          children: [],
        },
        'budget-pace': {
          type: 'FieldGroup',
          props: {
            title: 'Budget & pace',
          },
          children: ['budget', 'currency', 'pace', 'trip-focus'],
        },
        budget: {
          type: 'NumberInput',
          props: {
            label: 'Total trip budget',
            name: 'trip-budget',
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
            name: 'trip-currency',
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
            name: 'trip-pace',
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
            label: 'Trip focus',
            name: 'trip-style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'make-yours': {
          type: 'FieldGroup',
          props: {
            title: 'Make it yours',
          },
          children: ['must-see', 'notes', 'mood-photo'],
        },
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Must-see places',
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
          },
          children: [],
        },
        'mood-photo': {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Mood photo',
            hint: 'An optional image to inspire the trip.',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help the person organising a trip turn a destination, travel party, budget and preferred rhythm into a written itinerary.',
      title: 'Plan your trip',
      composition:
        'Use one centred Composer with the h1 and the line “Where you’re going, who’s coming and how you want to spend your days.” above its single input panel. Set columns to 2: four FieldGroups appear in row-major order, with “Where & when” beside “Who’s coming”, then “Budget & pace” beside “Make it yours”; on narrow screens they stack in that order. Keep all inputs visible, with no tabs, folds, extra surfaces or input summary. The Composer alone runs the method through its persistent host action row; leave all visual styling and duration information to the shell. Below the panel, use one Composer note: “A written itinerary for your trip.”',
      regions: [
        {
          title: null,
          purpose:
            'Frame the request and carry the single panel and its run action without adding host-owned chrome.',
          container: 'Composer',
          elements: [
            'Composer: title “Plan your trip”; lede “Where you’re going, who’s coming and how you want to spend your days.”; columns 2; holds the four FieldGroups below in their listed order.',
            'Composer: runLabel “Plan my trip”; on.press validates with validateForm, then invokes run.',
            'Composer: notes [“A written itinerary for your trip.”].',
          ],
        },
        {
          title: 'Where & when',
          purpose: 'Start with the trip’s identity and destination, then establish its dates.',
          container: 'FieldGroup',
          elements: [
            'Input — /inputs/request/title; label “Trip name”; required.',
            'Input — /inputs/request/stay/city; label “City”; required.',
            'Select — /inputs/request/stay/country; label “Country”; options exactly ["France", "Italy", "Japan", "Portugal", "Spain", "United States"]; required. Use Select because the country names do not fit comfortably on one line in a half-width group.',
            'Grid: two columns holding the arrival and departure controls; stack on narrow screens.',
            'MthdsField — /inputs/request/stay/arriving_on; label “Arrive”; inside the date Grid.',
            'MthdsField — /inputs/request/stay/leaving_on; label “Leave”; inside the date Grid.',
          ],
        },
        {
          title: 'Who’s coming',
          purpose:
            'Keep the travel party and their practical needs together beside the destination.',
          container: 'FieldGroup',
          elements: [
            'MthdsField — /inputs/request/travellers; label “Travellers”.',
            'Checkbox — /inputs/request/with_children; label “Children are coming”; optional.',
            'Input — /inputs/request/accessibility; label “Accessibility needs”; hint “Mobility or accessibility needs the plan should respect.”; optional.',
          ],
        },
        {
          title: 'Budget & pace',
          purpose:
            'Set the spending envelope and how full the days should feel, without hiding required choices.',
          container: 'FieldGroup',
          elements: [
            'NumberInput — /inputs/request/budget; label “Total trip budget”; required; no unit, min, max or step specified.',
            'Segmented — /inputs/request/currency; label “Currency”; options exactly ["EUR", "USD", "GBP", "JPY"]; required.',
            'Segmented — /inputs/request/pace; label “Pace”; options exactly ["slow", "balanced", "packed"]; required.',
            'Segmented — /inputs/request/style; label “Trip focus”; options exactly ["culture", "food", "nature", "nightlife", "family"]; required.',
          ],
        },
        {
          title: 'Make it yours',
          purpose:
            'Collect the places, context and optional image that make this itinerary personal.',
          container: 'FieldGroup',
          elements: [
            'MthdsField — /inputs/request/stay/must_see; label “Must-see places”.',
            'Textarea — /inputs/request/notes; label “Anything else?”; optional; binds the markdown prose as editable text.',
            'MthdsField — /inputs/inspiration; label “Mood photo”; hint “An optional image to inspire the trip.”.',
          ],
        },
      ],
      call_to_action: 'Plan my trip',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — delegated date control, as required by the brief.',
        '/inputs/request/stay/leaving_on — delegated date control, as required by the brief.',
        '/inputs/request/stay/must_see — delegated list of places, as required by the brief.',
        '/inputs/request/travellers — delegated traveller records, as required by the brief.',
        '/inputs/inspiration — delegated image upload, as required by the brief.',
      ],
    },
  },
  {
    pipeRef: 'trips.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'ocPD9cK3sRX5qcvkKPwrarxOKx1c5Gwy',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/trips.plan_trip.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-page"}\n{"op":"add","path":"/elements/trip-page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl","align":"stretch"},"children":["trip-hero","trip-steps"]}}\n{"op":"add","path":"/elements/trip-hero","value":{"type":"Hero","props":{"headline":"Plan the trip"},"children":[]}}\n{"op":"add","path":"/elements/trip-steps","value":{"type":"Steps","props":{"steps":["Where & when","Who & how much","Shape the days"]},"children":["destination-panel","people-panel","style-panel"]}}\n{"op":"add","path":"/elements/destination-panel","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["destination-heading","trip-name","destination-grid","dates-grid"]}}\n{"op":"add","path":"/elements/destination-heading","value":{"type":"Heading","props":{"text":"Pick your destination","level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"/inputs/request/title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/destination-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["city","country"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"/inputs/request/stay/city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter your destination city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"/inputs/request/stay/country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["arrival","departure"]}}\n{"op":"add","path":"/elements/arrival","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/departure","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/people-panel","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["people-heading","travellers","children-travelling","accessibility-group","budget-separator","budget-grid"]}}\n{"op":"add","path":"/elements/people-heading","value":{"type":"Heading","props":{"text":"Bring your people","level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Who\'s going?"},"children":[]}}\n{"op":"add","path":"/elements/children-travelling","value":{"type":"Checkbox","props":{"label":"Children are travelling","name":"/inputs/request/with_children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["accessibility","accessibility-hint"]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Accessibility needs","name":"/inputs/request/accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility-hint","value":{"type":"Text","props":{"text":"Tell us what the plan needs to accommodate.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/budget-separator","value":{"type":"Separator","props":{"orientation":"horizontal"},"children":[]}}\n{"op":"add","path":"/elements/budget-grid","value":{"type":"Grid","props":{"columns":2,"gap":"lg"},"children":["budget","currency"]}}\n{"op":"add","path":"/elements/budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"/inputs/request/budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"/inputs/request/currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/style-panel","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["style-heading","pace","trip-style","finishing-details","plan-trip-cta"]}}\n{"op":"add","path":"/elements/style-heading","value":{"type":"Heading","props":{"text":"Make it your kind of trip","level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"/inputs/request/pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/trip-style","value":{"type":"Segmented","props":{"label":"Mostly about","name":"/inputs/request/style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/finishing-details","value":{"type":"Collapsible","props":{"title":"Add places, notes or a mood photo","defaultOpen":false},"children":["finishing-stack"]}}\n{"op":"add","path":"/elements/finishing-stack","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["must-see","notes","inspiration"]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Places not to miss"},"children":[]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Anything else?","name":"/inputs/request/notes","value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/inspiration","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Mood photo"},"children":[]}}\n{"op":"add","path":"/elements/plan-trip-cta","value":{"type":"Cta","props":{"label":"Plan my trip","hint":"Complete the required trip details before we can plan."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'trip-page',
      elements: {
        'trip-page': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
            align: 'stretch',
          },
          children: ['trip-hero', 'trip-steps'],
        },
        'trip-hero': {
          type: 'Hero',
          props: {
            headline: 'Plan the trip',
          },
          children: [],
        },
        'trip-steps': {
          type: 'Steps',
          props: {
            steps: ['Where & when', 'Who & how much', 'Shape the days'],
          },
          children: ['destination-panel', 'people-panel', 'style-panel'],
        },
        'destination-panel': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['destination-heading', 'trip-name', 'destination-grid', 'dates-grid'],
        },
        'destination-heading': {
          type: 'Heading',
          props: {
            text: 'Pick your destination',
            level: 'h2',
          },
          children: [],
        },
        'trip-name': {
          type: 'Input',
          props: {
            label: 'Trip name',
            name: '/inputs/request/title',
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
            name: '/inputs/request/stay/city',
            value: {
              $bindState: '/inputs/request/stay/city',
            },
            checks: [
              {
                type: 'required',
                message: 'Enter your destination city.',
              },
            ],
          },
          children: [],
        },
        country: {
          type: 'Select',
          props: {
            label: 'Country',
            name: '/inputs/request/stay/country',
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
        'people-panel': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: [
            'people-heading',
            'travellers',
            'children-travelling',
            'accessibility-group',
            'budget-separator',
            'budget-grid',
          ],
        },
        'people-heading': {
          type: 'Heading',
          props: {
            text: 'Bring your people',
            level: 'h2',
          },
          children: [],
        },
        travellers: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/travellers',
            label: "Who's going?",
          },
          children: [],
        },
        'children-travelling': {
          type: 'Checkbox',
          props: {
            label: 'Children are travelling',
            name: '/inputs/request/with_children',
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
          children: ['accessibility', 'accessibility-hint'],
        },
        accessibility: {
          type: 'Input',
          props: {
            label: 'Accessibility needs',
            name: '/inputs/request/accessibility',
            value: {
              $bindState: '/inputs/request/accessibility',
            },
          },
          children: [],
        },
        'accessibility-hint': {
          type: 'Text',
          props: {
            text: 'Tell us what the plan needs to accommodate.',
            variant: 'muted',
          },
          children: [],
        },
        'budget-separator': {
          type: 'Separator',
          props: {
            orientation: 'horizontal',
          },
          children: [],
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
            name: '/inputs/request/budget',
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
            name: '/inputs/request/currency',
            options: ['EUR', 'USD', 'GBP', 'JPY'],
            value: {
              $bindState: '/inputs/request/currency',
            },
          },
          children: [],
        },
        'style-panel': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['style-heading', 'pace', 'trip-style', 'finishing-details', 'plan-trip-cta'],
        },
        'style-heading': {
          type: 'Heading',
          props: {
            text: 'Make it your kind of trip',
            level: 'h2',
          },
          children: [],
        },
        pace: {
          type: 'Segmented',
          props: {
            label: 'Pace',
            name: '/inputs/request/pace',
            options: ['slow', 'balanced', 'packed'],
            value: {
              $bindState: '/inputs/request/pace',
            },
          },
          children: [],
        },
        'trip-style': {
          type: 'Segmented',
          props: {
            label: 'Mostly about',
            name: '/inputs/request/style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'finishing-details': {
          type: 'Collapsible',
          props: {
            title: 'Add places, notes or a mood photo',
            defaultOpen: false,
          },
          children: ['finishing-stack'],
        },
        'finishing-stack': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['must-see', 'notes', 'inspiration'],
        },
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Places not to miss',
          },
          children: [],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Anything else?',
            name: '/inputs/request/notes',
            value: {
              $bindState: '/inputs/request/notes',
            },
          },
          children: [],
        },
        inspiration: {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Mood photo',
          },
          children: [],
        },
        'plan-trip-cta': {
          type: 'Cta',
          props: {
            label: 'Plan my trip',
            hint: 'Complete the required trip details before we can plan.',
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
        'Help someone organising a trip turn a destination, a travelling party and a sense of adventure into a clear itinerary request, without facing everything at once.',
      title: 'Plan the trip',
      composition:
        'Use a compact, centred journey with a Hero followed by Steps labelled "Where & when", "Who & how much", and "Shape the days". Steps holds exactly three Stack panels, corresponding to the three work regions below; the first opens, and navigation belongs to Steps. Each panel has one h2, generous spacing and short two-column groups that stack on narrow screens; there are no cards or sidebars. Keep required choices visible within their panels, place optional finishing details in a Collapsible in the last panel, and put the only Cta at the bottom of that panel. Use restrained, theme-aware text and separators, with emphasis on the trip name and the short rows of choices.',
      regions: [
        {
          title: null,
          purpose: 'Introduce the job without a preamble before the staged work.',
          container: 'Stack',
          elements: [
            'Hero — headline "Plan the trip"; no eyebrow or supporting paragraph; the page\'s only h1.',
            'Steps — labels "Where & when", "Who & how much", "Shape the days"; holds exactly the next three regions as Stack panels, in that order; active step is component-owned state.',
          ],
        },
        {
          title: 'Pick your destination',
          purpose: 'Establish the trip itself first, then its place and dates.',
          container: 'Stack',
          elements: [
            'Heading — h2 "Pick your destination".',
            'Input — $bindState /inputs/request/title; label "Trip name"; required.',
            'Grid — two columns, stacking on narrow screens; holds the city Input and country Select.',
            'Input — $bindState /inputs/request/stay/city; label "City"; required.',
            'Select — $bindState /inputs/request/stay/country; label "Country"; choices exactly "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required; use a dropdown because these labels do not fit a compact row.',
            'Grid — two columns, stacking on narrow screens; holds the arrival and departure MthdsField controls.',
            'MthdsField — path /inputs/request/stay/arriving_on; label "Arrive".',
            'MthdsField — path /inputs/request/stay/leaving_on; label "Leave".',
          ],
        },
        {
          title: 'Bring your people',
          purpose:
            'Collect the travelling party and the shared budget together, with practical needs close to the people they concern.',
          container: 'Stack',
          elements: [
            'Heading — h2 "Bring your people".',
            'MthdsField — path /inputs/request/travellers; label "Who\'s going?".',
            'Checkbox — $bindState /inputs/request/with_children on checked; label "Children are travelling"; optional; does not reveal or hide other inputs.',
            'Input — $bindState /inputs/request/accessibility; label "Accessibility needs"; optional; hint "Tell us what the plan needs to accommodate.".',
            'Separator — separates the travelling party from the budget.',
            'Grid — two columns, stacking on narrow screens; holds the budget NumberInput and currency Segmented.',
            'NumberInput — $bindState /inputs/request/budget; label "Total trip budget"; required; no unit, minimum, maximum or step supplied.',
            'Segmented — $bindState /inputs/request/currency; label "Currency"; choices exactly "EUR", "USD", "GBP", "JPY"; required.',
          ],
        },
        {
          title: 'Make it your kind of trip',
          purpose:
            'Set the rhythm and focus, offer optional inspiration without crowding the essential choices, then run the planner.',
          container: 'Stack',
          elements: [
            'Heading — h2 "Make it your kind of trip".',
            'Segmented — $bindState /inputs/request/pace; label "Pace"; choices exactly "slow", "balanced", "packed"; required.',
            'Segmented — $bindState /inputs/request/style; label "Mostly about"; choices exactly "culture", "food", "nature", "nightlife", "family"; required.',
            'Collapsible — trigger "Add places, notes or a mood photo"; initially closed; holds the must-see MthdsField, notes Textarea and inspiration MthdsField in a Stack; open state is component-owned.',
            'MthdsField — path /inputs/request/stay/must_see; label "Places not to miss"; inside the Collapsible.',
            'Textarea — $bindState /inputs/request/notes; label "Anything else?"; optional; inside the Collapsible.',
            'MthdsField — path /inputs/inspiration; label "Mood photo"; inside the Collapsible.',
            'Cta — label "Plan my trip"; hint "Complete the required trip details before we can plan."; on.press runs validateForm then run; validates /inputs/request across all three panels; the only run control.',
          ],
        },
      ],
      call_to_action: 'Plan my trip — Complete the required trip details before we can plan.',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date control delegated by the brief.',
        '/inputs/request/stay/leaving_on — date control delegated by the brief.',
        '/inputs/request/stay/must_see — list of places delegated by the brief.',
        '/inputs/request/travellers — structured travelling-party list delegated by the brief.',
        '/inputs/inspiration — image upload delegated by the brief.',
      ],
    },
  },
];
