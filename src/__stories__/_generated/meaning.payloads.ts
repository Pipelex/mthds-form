/**
 * Real payloads from real runs of src/__stories__/_structures/meaning.mthds - DO NOT EDIT.
 *
 * Regenerate with `make fixtures-runs`, which runs each pipe on the hosted API
 * through `@pipelex/sdk` and copies back the `main_stuff` the run returned. This
 * costs inference budget, which is why it is its own target.
 *
 * **A payload is the one fixture no projection can produce.** Everything else
 * in `_generated/` is derived from what a pipe DECLARES; this is derived from
 * what running it returned, and the difference is not academic. Two shapes here
 * are invisible from every descriptor and were both written wrong by hand
 * before a real run corrected them. Which shape arrives depends on whether the
 * runner could HYDRATE the content - a native concept it can, a structure the
 * bundle defines the hosted worker cannot, and renders raw instead: hydrated, a
 * `date` inside a structure arrives in the serializer's typed envelope
 * (`{date, __class__, __module__}`) and a plural result in the `{items}`
 * envelope; raw, the date is a plain ISO string and the plural a bare array.
 * Only a run shows which, and the corpus holds both.
 *
 * The one edit the generator makes is to drop a storage reference's `public_url`:
 * that is the link one deployment answered on one day - presigned, expiring,
 * naming its bucket - and it resolves nowhere else. See `redactResolvedUrls` in
 * the generator.
 */

/** Every pipe_ref that was run for this case, in sorted order. */
export const RUN_PIPE_REFS = [
  'meaning.invoice',
  'meaning.itinerary',
  'meaning.links_checked',
  'meaning.sentiment',
] as const;

export const PAYLOADS: Record<string, unknown> = {
  'meaning.links_checked': [
    {
      url: 'https://en.wikipedia.org/wiki/Taumatawhakatangihangakoauauotamateaturipukakapikimaungahoronukupokaiwhenuakitanatahu',
      status: 'up',
      checked_on: '2026-09-20',
      response_ms: 412,
    },
    {
      url: 'https://en.wikipedia.org/wiki/Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch',
      status: 'up',
      checked_on: '2026-09-20',
      response_ms: 388,
    },
    {
      url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-wrap',
      status: 'redirect',
      checked_on: '2026-09-20',
      response_ms: 97,
    },
    {
      url: 'https://www.w3.org/TR/css-text-3/#overflow-wrap-property',
      status: 'up',
      checked_on: '2026-09-20',
      response_ms: 1204,
    },
    {
      url: 'https://example.org/archive/2019/observatory-retrofit-plan-final-v2.pdf',
      status: 'down',
      checked_on: '2026-09-20',
      response_ms: 30000,
    },
  ],
  'meaning.sentiment': {
    label: 'positive',
    confidence: 0.88,
    rationale:
      'The note explicitly says the client was delighted with the turnaround, which conveys a positive sentiment despite the unpaid invoice status.',
  },
  'meaning.invoice': {
    reference: 'INV-2026-0042',
    issued_on: '2026-03-14',
    total: 1840.5,
    paid: false,
    lines: [
      {
        label: 'design retainer',
        quantity: 1,
        unit_price: 1200,
      },
      {
        label: 'additional revisions',
        quantity: 4,
        unit_price: 160.13,
      },
    ],
  },
  'meaning.itinerary': {
    title: 'A slow week in Lisbon',
    overview:
      'A gentle six-day Lisbon stay for two, using taxis and trams to limit walking and leaving generous time for rests, cafés, and scenic viewpoints. Costs are estimated for five nights and exclude travel to and from Lisbon, since no arrival transport details were provided.',
    days: [
      {
        day: '2026-05-04',
        title: 'Arrival and a gentle first evening',
        morning: null,
        midday:
          'Arrive in Lisbon; have a relaxed lunch or snack near your accommodation after check-in.',
        afternoon:
          'Rest at the hotel, then take a short taxi ride to a nearby café or miradouro for an easy introduction to the city.',
        evening:
          'Choose a close-by Portuguese restaurant for an unhurried dinner; return by taxi rather than walking on hills.',
      },
      {
        day: '2026-05-05',
        title: 'Baixa and riverside at an easy pace',
        morning:
          'Take a taxi to Baixa and see Praça do Comércio and the riverfront, keeping to the flat central squares and taking café breaks.',
        midday: 'Lunch in Baixa, seated outdoors or in a traditional restaurant.',
        afternoon:
          'Use tram, taxi, or a short ride to visit the Elevador de Santa Justa area; enjoy the view without attempting a long walk through the hills.',
        evening: 'Rest before a relaxed dinner near your hotel or in Chiado, reached by taxi.',
      },
      {
        day: '2026-05-06',
        title: 'Belém with minimal walking',
        morning:
          'Travel by taxi to Belém. Visit one major sight at a time—such as Jerónimos Monastery—and pause often; skip queues or interiors if the knee needs a quieter day.',
        midday: 'Have lunch in Belém and try a pastel de nata while seated.',
        afternoon:
          'Take a short taxi transfer to see the Belém Tower or the riverside from outside, then return to the hotel for a rest.',
        evening: 'Enjoy an early dinner close to the accommodation.',
      },
      {
        day: '2026-05-07',
        title: 'Alfama views and fado',
        morning:
          'Take a taxi directly to a miradouro in or above Alfama, then enjoy the views and a coffee rather than walking the steep lanes.',
        midday: 'Lunch at a restaurant in Alfama or Graça, using taxis between stops.',
        afternoon:
          'Return to the hotel for a long rest, or visit a small museum only if energy allows.',
        evening:
          'Take a taxi to an accessible fado dinner venue; book seating in advance and return by taxi.',
      },
      {
        day: '2026-05-08',
        title: 'Flexible neighbourhood day',
        morning:
          'Choose a low-effort option based on how the knee feels: browse Chiado shops and cafés, or take a taxi to Parque Eduardo VII for broad views and benches.',
        midday: 'Have a leisurely lunch in Chiado or near Avenida da Liberdade.',
        afternoon:
          'Visit a museum of interest at a calm pace, or return to the hotel for downtime and a spa or café break.',
        evening:
          'Mark the final full night with a special Portuguese seafood or contemporary Lisbon dinner, reached by taxi.',
      },
      {
        day: '2026-05-09',
        title: 'Departure day',
        morning:
          'Pack, have breakfast near the hotel, and leave extra time for a seated coffee or a brief nearby stop.',
        midday: 'Have lunch only if departure timing permits.',
        afternoon: 'Take a pre-booked taxi or accessible transfer to the airport.',
        evening: null,
      },
    ],
    costs: [
      {
        category: 'stay',
        amount: 1100,
      },
      {
        category: 'food',
        amount: 550,
      },
      {
        category: 'tickets',
        amount: 120,
      },
      {
        category: 'transport',
        amount: 170,
      },
      {
        category: 'buffer',
        amount: 360,
      },
    ],
    estimated_total: 2300,
    currency: 'EUR',
    practical_notes: [
      'This estimate is for two travellers, five nights, and local expenses; it excludes travel to and from Lisbon because those details were not supplied.',
      'Stay in Baixa, Chiado, or Avenida da Liberdade to reduce hills and keep restaurants and transport nearby.',
      'Use taxis or ride-hailing for hillier areas such as Alfama and for transfers to Belém; avoid relying on steep walks or crowded historic trams when the knee is sore.',
      'Build in hotel rest time each afternoon, wear supportive footwear, and reserve restaurants and fado venues with easy entry and seating.',
    ],
  },
};
