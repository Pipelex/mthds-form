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
    seed: 'wvOWIdtqqAsZwYSN3JAJ5U7cn8VxsfTS',
    frame: 'result',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.result.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["header-region","cost-region","itinerary","practical-notes"]}}\n{"op":"add","path":"/elements/header-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["result-header"]}}\n{"op":"add","path":"/elements/result-header","value":{"type":"ResultHeader","props":{"eyebrow":"Your trip, day by day","title":{"$state":"/result/title"},"subtitle":{"$state":"/result/overview"}},"children":[]}}\n{"op":"add","path":"/elements/cost-region","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["cost-breakdown"]}}\n{"op":"add","path":"/elements/cost-breakdown","value":{"type":"ProportionBar","props":{"label":"Estimated trip cost","total":{"$state":"/result/estimated_total"},"items":{"$state":"/result/costs"},"labelKey":"category","valueKey":"amount","unit":{"$state":"/result/currency"}},"children":[]}}\n{"op":"add","path":"/elements/itinerary","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"children":["day-row"]}}\n{"op":"add","path":"/elements/day-row","value":{"type":"Stack","props":{"direction":"vertical","gap":"xl"},"repeat":{"statePath":"/result/days","key":"day"},"children":["day-split","day-separator"]}}\n{"op":"add","path":"/elements/day-split","value":{"type":"Split","props":{"ratio":"1:2","gap":"xl"},"children":["day-identity","day-activities"]}}\n{"op":"add","path":"/elements/day-identity","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["day-date","day-title"]}}\n{"op":"add","path":"/elements/day-date","value":{"type":"DateText","props":{"value":{"$item":"day"},"style":"long","tone":"muted"},"children":[]}}\n{"op":"add","path":"/elements/day-title","value":{"type":"Heading","props":{"text":{"$item":"title"},"level":"h2"},"children":[]}}\n{"op":"add","path":"/elements/day-activities","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["morning-detail","lunch-detail","afternoon-detail","evening-detail"]}}\n{"op":"add","path":"/elements/morning-detail","value":{"type":"Detail","props":{"label":"Morning","value":{"$item":"morning"}},"children":[]}}\n{"op":"add","path":"/elements/lunch-detail","value":{"type":"Detail","props":{"label":"Lunch","value":{"$item":"midday"}},"children":[]}}\n{"op":"add","path":"/elements/afternoon-detail","value":{"type":"Detail","props":{"label":"Afternoon","value":{"$item":"afternoon"}},"children":[]}}\n{"op":"add","path":"/elements/evening-detail","value":{"type":"Detail","props":{"label":"Evening","value":{"$item":"evening"}},"children":[]}}\n{"op":"add","path":"/elements/day-separator","value":{"type":"Separator","props":{"orientation":"horizontal"},"children":[]}}\n{"op":"add","path":"/elements/practical-notes","value":{"type":"Section","props":{"title":"Before you go"},"children":["practical-notes-list"]}}\n{"op":"add","path":"/elements/practical-notes-list","value":{"type":"TextList","props":{"items":{"$state":"/result/practical_notes"},"marker":"bullet"},"children":[]}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['header-region', 'cost-region', 'itinerary', 'practical-notes'],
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
            eyebrow: 'Your trip, day by day',
            title: {
              $state: '/result/title',
            },
            subtitle: {
              $state: '/result/overview',
            },
          },
          children: [],
        },
        'cost-region': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['cost-breakdown'],
        },
        'cost-breakdown': {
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
        itinerary: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          children: ['day-row'],
        },
        'day-row': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'xl',
          },
          repeat: {
            statePath: '/result/days',
            key: 'day',
          },
          children: ['day-split', 'day-separator'],
        },
        'day-split': {
          type: 'Split',
          props: {
            ratio: '1:2',
            gap: 'xl',
          },
          children: ['day-identity', 'day-activities'],
        },
        'day-identity': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['day-date', 'day-title'],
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
        'day-title': {
          type: 'Heading',
          props: {
            text: {
              $item: 'title',
            },
            level: 'h2',
          },
          children: [],
        },
        'day-activities': {
          type: 'Stack',
          props: {
            direction: 'vertical',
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
        'day-separator': {
          type: 'Separator',
          props: {
            orientation: 'horizontal',
          },
          children: [],
        },
        'practical-notes': {
          type: 'Section',
          props: {
            title: 'Before you go',
          },
          children: ['practical-notes-list'],
        },
        'practical-notes-list': {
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
        'Help a traveller see the estimated spend first, then read a practical trip plan one day at a time without losing the rhythm of the journey.',
      title: 'Your trip, day by day',
      composition:
        "Use a full-width, vertically ordered result: a compact header, a single cost breakdown, a spacious sequence of day rows, then practical notes. The header's only h1 reads /result/title; 'Your trip, day by day' is its eyebrow, and /result/overview is its supporting line. The cost breakdown states the estimated total once, followed by its category parts. Each day uses a 1:2 Split with its date and h2 title on the left and its morning-to-evening details on the right; these are rows of the itinerary, not a separate side panel, and stack on narrow screens. Keep all days and notes open, omit empty activity lines, and use only the shell's styling. Include no request recap, run control, surrounding chrome or footer.",
      regions: [
        {
          title: null,
          purpose:
            "Name this particular trip, introduce the plan, and provide the host's result actions in the header.",
          container: 'Stack',
          elements: [
            'ResultHeader: eyebrow \'Your trip, day by day\'; title reads { "$state": "/result/title" }; subtitle reads { "$state": "/result/overview" }; h1 and host-owned result actions appear here.',
          ],
        },
        {
          title: null,
          purpose:
            'Answer the cost question immediately and show where the estimate goes without duplicating the total.',
          container: 'Stack',
          elements: [
            'ProportionBar: label \'Estimated trip cost\'; total reads { "$state": "/result/estimated_total" }; items reads { "$state": "/result/costs" }; labelKey \'category\'; valueKey \'amount\'; unit reads { "$state": "/result/currency" }; no ceiling. Category choices are exactly "stay" | "food" | "tickets" | "transport" | "buffer". Show each category and its amount in the component\'s legend; do not add another total or currency display.',
          ],
        },
        {
          title: null,
          purpose:
            "Make the itinerary readable as a chronological sequence, with each day's identity separate from its activities.",
          container: 'Stack',
          elements: [
            'Stack: repeat over { "$state": "/result/days" } in the supplied order; each item contains one Split with ratio \'1:2\'; separate successive day rows with Separator.',
            'Split first child — Stack: DateText reads item-relative \'day\' with { "$item": "day" }, format \'long\', tone \'muted\'; Heading h2 reads item-relative \'title\' with { "$item": "title" }.',
            'Split second child — Stack: Detail label \'Morning\', value { "$item": "morning" }; Detail label \'Lunch\', value { "$item": "midday" }; Detail label \'Afternoon\', value { "$item": "afternoon" }; Detail label \'Evening\', value { "$item": "evening" }. Each Detail hides when its value is empty.',
          ],
        },
        {
          title: 'Before you go',
          purpose:
            'Finish with the practical advice needed to book, get around, and stay comfortable.',
          container: 'Section',
          elements: [
            "Section: h2 'Before you go'; contains TextList.",
            'TextList: items reads { "$state": "/result/practical_notes" }; dot markers; preserve the supplied order.',
          ],
        },
      ],
      call_to_action: null,
      defaults: null,
      delegated: null,
    },
  },
  {
    pipeRef: 'trip_planner.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'vOY33RdtuLu3Hy26TGZs2TIINRDUmeAz',
    frame: 'composer',
    shell: 'Workspace',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.composer.md',
    jsonl:
      '{"op":"add","path":"/root","value":"trip-composer"}\n{"op":"add","path":"/elements/trip-composer","value":{"type":"Composer","props":{"headline":"Plan the trip, day by day","lede":"Build an itinerary around your budget and the way you like to travel.","runLabel":"Plan my trip","columns":"2","notes":["A day-by-day itinerary","Estimated costs by category and in total","Practical notes for getting around"]},"children":["where-and-when","budget-and-rhythm","whos-going","make-it-yours"],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}\n{"op":"add","path":"/elements/where-and-when","value":{"type":"FieldGroup","props":{"title":"Where and when"},"children":["city","country","arrival-date","departure-date","trip-name"]}}\n{"op":"add","path":"/elements/budget-and-rhythm","value":{"type":"FieldGroup","props":{"title":"Budget and rhythm"},"children":["trip-budget","currency","pace","main-focus"]}}\n{"op":"add","path":"/elements/whos-going","value":{"type":"FieldGroup","props":{"title":"Who’s going"},"children":["travellers","children-coming","accessibility"]}}\n{"op":"add","path":"/elements/make-it-yours","value":{"type":"FieldGroup","props":{"title":"Make it yours"},"children":["must-see","trip-notes","inspiration-image"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter a city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"country","options":["France","Italy","Japan","Portugal","Spain","United States"],"value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/arrival-date","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrival date"},"children":[]}}\n{"op":"add","path":"/elements/departure-date","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Departure date"},"children":[]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/trip-budget","value":{"type":"NumberInput","props":{"label":"Total trip budget","name":"budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/main-focus","value":{"type":"Segmented","props":{"label":"Main focus","name":"style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-coming","value":{"type":"Checkbox","props":{"label":"Children are coming","name":"with_children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Mobility or accessibility needs","name":"accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Places you don’t want to miss"},"children":[]}}\n{"op":"add","path":"/elements/trip-notes","value":{"type":"Textarea","props":{"label":"Anything else to know","name":"notes","value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/inspiration-image","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Inspiration image"},"children":[]}}',
    spec: {
      root: 'trip-composer',
      elements: {
        'trip-composer': {
          type: 'Composer',
          props: {
            headline: 'Plan the trip, day by day',
            lede: 'Build an itinerary around your budget and the way you like to travel.',
            runLabel: 'Plan my trip',
            columns: '2',
            notes: [
              'A day-by-day itinerary',
              'Estimated costs by category and in total',
              'Practical notes for getting around',
            ],
          },
          children: ['where-and-when', 'budget-and-rhythm', 'whos-going', 'make-it-yours'],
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
        'where-and-when': {
          type: 'FieldGroup',
          props: {
            title: 'Where and when',
          },
          children: ['city', 'country', 'arrival-date', 'departure-date', 'trip-name'],
        },
        'budget-and-rhythm': {
          type: 'FieldGroup',
          props: {
            title: 'Budget and rhythm',
          },
          children: ['trip-budget', 'currency', 'pace', 'main-focus'],
        },
        'whos-going': {
          type: 'FieldGroup',
          props: {
            title: 'Who’s going',
          },
          children: ['travellers', 'children-coming', 'accessibility'],
        },
        'make-it-yours': {
          type: 'FieldGroup',
          props: {
            title: 'Make it yours',
          },
          children: ['must-see', 'trip-notes', 'inspiration-image'],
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
        'arrival-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/arriving_on',
            label: 'Arrival date',
          },
          children: [],
        },
        'departure-date': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
            label: 'Departure date',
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
            name: 'with_children',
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
        'must-see': {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/must_see',
            label: 'Places you don’t want to miss',
          },
          children: [],
        },
        'trip-notes': {
          type: 'Textarea',
          props: {
            label: 'Anything else to know',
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
            label: 'Inspiration image',
          },
          children: [],
        },
      },
    },
    plan: {
      purpose:
        'Help a traveller turn a destination, dates and whole-trip budget into a day-by-day itinerary shaped around the people going and what they enjoy.',
      title: 'Plan the trip, day by day',
      composition:
        'Use one centred Composer within the host\'s frame, with the headline and the line “Build an itinerary around your budget and the way you like to travel.” Its single raised panel has columns="2": four FieldGroups in row-major order, with “Where and when” beside “Budget and rhythm”, then “Who’s going” beside “Make it yours”; stack them in that order on narrow screens. Keep all inputs visible, with destination and budget leading their respective columns. The Composer alone runs the method through its persistent host action row; beneath the panel, its notes say “A day-by-day itinerary”, “Estimated costs by category and in total”, and “Practical notes for getting around”. Leave all visual styling and run-duration information to the host.',
      regions: [
        {
          title: null,
          purpose:
            'Introduce the outcome and contain the complete request, the single run action and a concise description of what comes back.',
          container: 'Composer',
          elements: [
            'Composer — headline “Plan the trip, day by day”; lede “Build an itinerary around your budget and the way you like to travel.”; columns="2"; holds the four FieldGroups below in reading order.',
            "Composer — runLabel “Plan my trip”; on.press: validateForm then run; use the host's persistent action row without an additional control or hint.",
            'Composer — notes: “A day-by-day itinerary”; “Estimated costs by category and in total”; “Practical notes for getting around”.',
          ],
        },
        {
          title: 'Where and when',
          purpose: 'Start with the destination and travel dates, then give the trip its name.',
          container: 'FieldGroup',
          elements: [
            'Input — /inputs/request/stay/city; label “City”; required.',
            'Select — /inputs/request/stay/country; label “Country”; options exactly: "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required.',
            'MthdsField — /inputs/request/stay/arriving_on; label “Arrival date”.',
            'MthdsField — /inputs/request/stay/leaving_on; label “Departure date”.',
            'Input — /inputs/request/title; label “Trip name”; required.',
          ],
        },
        {
          title: 'Budget and rhythm',
          purpose:
            'Keep the budget visible beside the destination, followed by the choices that shape each day.',
          container: 'FieldGroup',
          elements: [
            'NumberInput — /inputs/request/budget; label “Total trip budget”; required; no unit, minimum, maximum or step specified.',
            'Segmented — /inputs/request/currency; label “Currency”; options exactly: "EUR", "USD", "GBP", "JPY"; required.',
            'Segmented — /inputs/request/pace; label “Pace”; options exactly: "slow", "balanced", "packed"; required.',
            'Segmented — /inputs/request/style; label “Main focus”; options exactly: "culture", "food", "nature", "nightlife", "family"; required.',
          ],
        },
        {
          title: 'Who’s going',
          purpose:
            'Collect the travelling party and needs the itinerary must respect, without hiding the required traveller list.',
          container: 'FieldGroup',
          elements: [
            'MthdsField — /inputs/request/travellers; label “Travellers”.',
            'Checkbox — /inputs/request/with_children; label “Children are coming”; optional; does not reveal or hide other inputs.',
            'Input — /inputs/request/accessibility; label “Mobility or accessibility needs”; optional.',
          ],
        },
        {
          title: 'Make it yours',
          purpose:
            'Finish with places, context and visual inspiration that can personalise the plan.',
          container: 'FieldGroup',
          elements: [
            'MthdsField — /inputs/request/stay/must_see; label “Places you don’t want to miss”.',
            'Textarea — /inputs/request/notes; label “Anything else to know”; optional.',
            'MthdsField — /inputs/inspiration; label “Inspiration image”.',
          ],
        },
      ],
      call_to_action: 'Plan my trip',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/leaving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/must_see — list of text; explicitly delegated to MthdsField.',
        '/inputs/request/travellers — list of traveller structures; explicitly delegated to MthdsField.',
        '/inputs/inspiration — image file; explicitly delegated to MthdsField.',
      ],
    },
  },
  {
    pipeRef: 'trip_planner.plan_trip',
    producer: 'pipelex-method',
    model: 'gpt-6.1-sol',
    seed: 'jd1oGwS7Uwiue4cqp2zPgw8yNUirni02',
    promptHash: '0ea0e645839c',
    date: '2026-11-29',
    brief: 'data/briefs/trip_planner.plan_trip.md',
    jsonl:
      '{"op":"add","path":"/root","value":"page"}\n{"op":"add","path":"/elements/page","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["hero","workspace"]}}\n{"op":"add","path":"/elements/hero","value":{"type":"Hero","props":{"headline":"Plan the trip","eyebrow":"Trip planner","lede":"Day by day, within your budget."},"children":[]}}\n{"op":"add","path":"/elements/workspace","value":{"type":"Workspace","props":{"rail":"right"},"children":["trip-work","budget-rail"]}}\n{"op":"add","path":"/elements/trip-work","value":{"type":"Stack","props":{"direction":"vertical","gap":"lg"},"children":["where-section","people-section","days-section"]}}\n{"op":"add","path":"/elements/where-section","value":{"type":"Section","props":{"number":"01","title":"Where and when"},"children":["trip-name","destination-grid","dates-grid","must-see"]}}\n{"op":"add","path":"/elements/trip-name","value":{"type":"Input","props":{"label":"Trip name","name":"/inputs/request/title","value":{"$bindState":"/inputs/request/title"},"checks":[{"type":"required","message":"Give your trip a name."}]},"children":[]}}\n{"op":"add","path":"/elements/destination-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["city","country"]}}\n{"op":"add","path":"/elements/city","value":{"type":"Input","props":{"label":"City","name":"/inputs/request/stay/city","value":{"$bindState":"/inputs/request/stay/city"},"checks":[{"type":"required","message":"Enter the city."}]},"children":[]}}\n{"op":"add","path":"/elements/country","value":{"type":"Select","props":{"label":"Country","name":"/inputs/request/stay/country","options":["France","Italy","Japan","Portugal","Spain","United States"],"placeholder":"Choose a country","value":{"$bindState":"/inputs/request/stay/country"},"checks":[{"type":"required","message":"Choose a country."}]},"children":[]}}\n{"op":"add","path":"/elements/dates-grid","value":{"type":"Grid","props":{"columns":2,"gap":"md"},"children":["arrive","leave"]}}\n{"op":"add","path":"/elements/arrive","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/arriving_on","label":"Arrive"},"children":[]}}\n{"op":"add","path":"/elements/leave","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/leaving_on","label":"Leave"},"children":[]}}\n{"op":"add","path":"/elements/must-see","value":{"type":"MthdsField","props":{"path":"/inputs/request/stay/must_see","label":"Must-see places"},"children":[]}}\n{"op":"add","path":"/elements/people-section","value":{"type":"Section","props":{"number":"02","title":"Who’s coming"},"children":["travellers","children-travelling","accessibility"]}}\n{"op":"add","path":"/elements/travellers","value":{"type":"MthdsField","props":{"path":"/inputs/request/travellers","label":"Travellers"},"children":[]}}\n{"op":"add","path":"/elements/children-travelling","value":{"type":"Checkbox","props":{"label":"Children are travelling","name":"/inputs/request/with_children","checked":{"$bindState":"/inputs/request/with_children"}},"children":[]}}\n{"op":"add","path":"/elements/accessibility","value":{"type":"Input","props":{"label":"Mobility or accessibility needs","name":"/inputs/request/accessibility","value":{"$bindState":"/inputs/request/accessibility"}},"children":[]}}\n{"op":"add","path":"/elements/days-section","value":{"type":"Section","props":{"number":"03","title":"Shape the days"},"children":["pace","focus","optional-context"]}}\n{"op":"add","path":"/elements/pace","value":{"type":"Segmented","props":{"label":"Pace","name":"/inputs/request/pace","options":["slow","balanced","packed"],"value":{"$bindState":"/inputs/request/pace"}},"children":[]}}\n{"op":"add","path":"/elements/focus","value":{"type":"Segmented","props":{"label":"Focus","name":"/inputs/request/style","options":["culture","food","nature","nightlife","family"],"value":{"$bindState":"/inputs/request/style"}},"children":[]}}\n{"op":"add","path":"/elements/optional-context","value":{"type":"Collapsible","props":{"title":"Anything else?","defaultOpen":false},"children":["context-stack"]}}\n{"op":"add","path":"/elements/context-stack","value":{"type":"Stack","props":{"direction":"vertical","gap":"md"},"children":["notes-group","inspiration"]}}\n{"op":"add","path":"/elements/notes-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["notes","notes-hint"]}}\n{"op":"add","path":"/elements/notes","value":{"type":"Textarea","props":{"label":"Notes","name":"/inputs/request/notes","rows":4,"value":{"$bindState":"/inputs/request/notes"}},"children":[]}}\n{"op":"add","path":"/elements/notes-hint","value":{"type":"Text","props":{"text":"Anything else the planner should know.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/inspiration","value":{"type":"MthdsField","props":{"path":"/inputs/inspiration","label":"Inspiration image"},"children":[]}}\n{"op":"add","path":"/elements/budget-rail","value":{"type":"Rail","props":{"title":"Trip budget"},"children":["budget-group","currency","plan-cta"]}}\n{"op":"add","path":"/elements/budget-group","value":{"type":"Stack","props":{"direction":"vertical","gap":"sm"},"children":["budget","budget-hint"]}}\n{"op":"add","path":"/elements/budget","value":{"type":"NumberInput","props":{"label":"Total budget","name":"/inputs/request/budget","value":{"$bindState":"/inputs/request/budget"}},"children":[]}}\n{"op":"add","path":"/elements/budget-hint","value":{"type":"Text","props":{"text":"For the whole trip.","variant":"muted"},"children":[]}}\n{"op":"add","path":"/elements/currency","value":{"type":"Segmented","props":{"label":"Currency","name":"/inputs/request/currency","options":["EUR","USD","GBP","JPY"],"value":{"$bindState":"/inputs/request/currency"}},"children":[]}}\n{"op":"add","path":"/elements/plan-cta","value":{"type":"Cta","props":{"label":"Plan my trip","hint":"Complete the required trip details to plan your days."},"children":[],"on":{"press":[{"action":"validateForm"},{"action":"run"}]}}}',
    spec: {
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['hero', 'workspace'],
        },
        hero: {
          type: 'Hero',
          props: {
            headline: 'Plan the trip',
            eyebrow: 'Trip planner',
            lede: 'Day by day, within your budget.',
          },
          children: [],
        },
        workspace: {
          type: 'Workspace',
          props: {
            rail: 'right',
          },
          children: ['trip-work', 'budget-rail'],
        },
        'trip-work': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'lg',
          },
          children: ['where-section', 'people-section', 'days-section'],
        },
        'where-section': {
          type: 'Section',
          props: {
            number: '01',
            title: 'Where and when',
          },
          children: ['trip-name', 'destination-grid', 'dates-grid', 'must-see'],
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
            gap: 'md',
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
                message: 'Enter the city.',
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
        'dates-grid': {
          type: 'Grid',
          props: {
            columns: 2,
            gap: 'md',
          },
          children: ['arrive', 'leave'],
        },
        arrive: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/arriving_on',
            label: 'Arrive',
          },
          children: [],
        },
        leave: {
          type: 'MthdsField',
          props: {
            path: '/inputs/request/stay/leaving_on',
            label: 'Leave',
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
        'people-section': {
          type: 'Section',
          props: {
            number: '02',
            title: 'Who’s coming',
          },
          children: ['travellers', 'children-travelling', 'accessibility'],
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
            name: '/inputs/request/with_children',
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
            name: '/inputs/request/accessibility',
            value: {
              $bindState: '/inputs/request/accessibility',
            },
          },
          children: [],
        },
        'days-section': {
          type: 'Section',
          props: {
            number: '03',
            title: 'Shape the days',
          },
          children: ['pace', 'focus', 'optional-context'],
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
        focus: {
          type: 'Segmented',
          props: {
            label: 'Focus',
            name: '/inputs/request/style',
            options: ['culture', 'food', 'nature', 'nightlife', 'family'],
            value: {
              $bindState: '/inputs/request/style',
            },
          },
          children: [],
        },
        'optional-context': {
          type: 'Collapsible',
          props: {
            title: 'Anything else?',
            defaultOpen: false,
          },
          children: ['context-stack'],
        },
        'context-stack': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'md',
          },
          children: ['notes-group', 'inspiration'],
        },
        'notes-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['notes', 'notes-hint'],
        },
        notes: {
          type: 'Textarea',
          props: {
            label: 'Notes',
            name: '/inputs/request/notes',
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
            text: 'Anything else the planner should know.',
            variant: 'muted',
          },
          children: [],
        },
        inspiration: {
          type: 'MthdsField',
          props: {
            path: '/inputs/inspiration',
            label: 'Inspiration image',
          },
          children: [],
        },
        'budget-rail': {
          type: 'Rail',
          props: {
            title: 'Trip budget',
          },
          children: ['budget-group', 'currency', 'plan-cta'],
        },
        'budget-group': {
          type: 'Stack',
          props: {
            direction: 'vertical',
            gap: 'sm',
          },
          children: ['budget', 'budget-hint'],
        },
        budget: {
          type: 'NumberInput',
          props: {
            label: 'Total budget',
            name: '/inputs/request/budget',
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
            variant: 'muted',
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
        'plan-cta': {
          type: 'Cta',
          props: {
            label: 'Plan my trip',
            hint: 'Complete the required trip details to plan your days.',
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
        'Help the person organizing a trip turn a destination, travel party and spending limit into a day-by-day itinerary.',
      title: 'Plan the trip',
      composition:
        'Open with a compact Hero, then a Workspace whose first child is a Stack of three flat, numbered Sections and whose second child is a sticky right-hand Rail for the budget and the single run control. The work column leads with the trip name and destination, continues with the people travelling, and finishes with the rhythm of the days; paired fields sit in two-column Grids that become single-column on narrow screens. Keep all required inputs visible, with no preset selections. Fold only the optional notes and inspiration image under the final section. The rail follows the work on narrow screens. Use restrained spacing, clear theme-aware text contrast and no nested cards.',
      regions: [
        {
          title: null,
          purpose:
            'Name the job without adding an introduction that competes with the trip itself.',
          container: 'Hero',
          elements: [
            'Hero — headline "Plan the trip"; eyebrow "Trip planner"; lede "Day by day, within your budget."; no state binding.',
          ],
        },
        {
          title: 'Where and when',
          purpose: 'Establish the trip itself first, with a compact destination and date pairing.',
          container: 'Section',
          elements: [
            'Section — number "01", title "Where and when"; contains the trip-name Input, destination Grid, date Grid and must-see MthdsField.',
            'Input — $bindState /inputs/request/title; label "Trip name"; required.',
            'Grid — two columns, stacking on narrow screens; contains city Input then country Select.',
            'Input — $bindState /inputs/request/stay/city; label "City"; required.',
            'Select — $bindState /inputs/request/stay/country; label "Country"; choices exactly "France", "Italy", "Japan", "Portugal", "Spain", "United States"; required; dropdown keeps the six long choices compact.',
            'Grid — two columns, stacking on narrow screens; contains arrival then departure MthdsField.',
            'MthdsField — path /inputs/request/stay/arriving_on; label "Arrive"; delegated date.',
            'MthdsField — path /inputs/request/stay/leaving_on; label "Leave"; delegated date.',
            'MthdsField — path /inputs/request/stay/must_see; label "Must-see places"; delegated optional list.',
          ],
        },
        {
          title: 'Who’s coming',
          purpose: 'Keep the travel party and needs that affect the itinerary together.',
          container: 'Section',
          elements: [
            'Section — number "02", title "Who’s coming"; contains travellers MthdsField, children Checkbox and accessibility Input.',
            'MthdsField — path /inputs/request/travellers; label "Travellers"; delegated required list of structures.',
            'Checkbox — $bindState /inputs/request/with_children on checked; label "Children are travelling"; optional; does not hide or reveal other inputs.',
            'Input — $bindState /inputs/request/accessibility; label "Mobility or accessibility needs"; optional.',
          ],
        },
        {
          title: 'Shape the days',
          purpose:
            'Give the trip its rhythm and focus, leaving optional extra context out of the main flow.',
          container: 'Section',
          elements: [
            'Section — number "03", title "Shape the days"; contains pace Segmented, style Segmented and an optional-context Collapsible.',
            'Segmented — $bindState /inputs/request/pace; label "Pace"; choices exactly "slow", "balanced", "packed"; required.',
            'Segmented — $bindState /inputs/request/style; label "Focus"; choices exactly "culture", "food", "nature", "nightlife", "family"; required.',
            'Collapsible — trigger "Anything else?"; initially closed using component-owned state; contains a Stack with notes Textarea then inspiration MthdsField.',
            'Textarea — $bindState /inputs/request/notes; label "Notes"; optional; hint "Anything else the planner should know."',
            'MthdsField — path /inputs/inspiration; label "Inspiration image"; delegated optional image file.',
          ],
        },
        {
          title: 'Trip budget',
          purpose:
            'Keep the total spending limit and the action together beside the trip, with no duplicate request summary.',
          container: 'Rail',
          elements: [
            'Rail — title "Trip budget"; the second child of Workspace; contains budget NumberInput, currency Segmented and Cta in that order.',
            'NumberInput — $bindState /inputs/request/budget; label "Total budget"; hint "For the whole trip."; required; no invented unit, minimum, maximum or step.',
            'Segmented — $bindState /inputs/request/currency; label "Currency"; choices exactly "EUR", "USD", "GBP", "JPY"; required.',
            'Cta — label "Plan my trip"; hint "Complete the required trip details to plan your days."; on.press invokes validateForm then run; validation gates the run on /inputs/request.',
          ],
        },
      ],
      call_to_action: 'Plan my trip — Complete the required trip details to plan your days.',
      defaults: [],
      delegated: [
        '/inputs/request/stay/arriving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/leaving_on — date; explicitly delegated to MthdsField.',
        '/inputs/request/stay/must_see — list of text; explicitly delegated to MthdsField.',
        '/inputs/request/travellers — list of traveller structures; explicitly delegated to MthdsField.',
        '/inputs/inspiration — image file; explicitly delegated to MthdsField.',
      ],
    },
  },
];
