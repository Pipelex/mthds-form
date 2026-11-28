/**
 * The payloads the `Outputs/Designed Results` stories render, until the
 * `meaning` case's output carriers have their own.
 *
 * The descriptors are generated: `make fixtures` projects each output carrier
 * of `src/__stories__/_structures/meaning.mthds` with its units, aggregates,
 * options and part hints stated. A payload is what a RUN returned, and those
 * carriers have not been run yet: `make fixtures-runs ONLY=meaning` buys them
 * (inference, billed), and writes `_generated/meaning.payloads.ts`, which then
 * replaces this module.
 *
 * Until then each story renders the real payload of the carrier that runs the
 * SAME note into a structure of the same fields: the meaning case's output
 * concepts are those concepts with the 9.2.0 facts stated, and none of the
 * facts changes a field's name or type. Nothing here is written by hand, and
 * `__tests__/meaning-payloads.test.ts` holds every stand-in to its carrier's
 * generated output schema, so a stand-in the meaning contract would refuse
 * fails the suite rather than rendering a shape that never occurs.
 */
import { PAYLOADS as PLAN_PAYLOADS } from './_generated/plan_trip.payloads';
import { PAYLOADS as RESULTS_PAYLOADS } from './_generated/results.payloads';
import { PAYLOADS as TABLES_PAYLOADS } from './_generated/tables.payloads';

/** Each meaning output carrier, by pipe ref, with the run whose payload stands in for its own. */
export const PAYLOAD_SOURCES = {
  'meaning.links_checked': 'tables.links',
  'meaning.sentiment': 'results.flat_result',
  'meaning.invoice': 'results.nested_result',
  'meaning.itinerary': 'trip_planner.plan_trip',
} as const;

const RUNS: Record<string, unknown> = {
  ...TABLES_PAYLOADS,
  ...RESULTS_PAYLOADS,
  ...PLAN_PAYLOADS,
};

/** The stand-in payload of each meaning output carrier, by pipe ref. */
export const MEANING_PAYLOADS: Record<keyof typeof PAYLOAD_SOURCES, unknown> = Object.fromEntries(
  Object.entries(PAYLOAD_SOURCES).map(([ref, source]) => [ref, RUNS[source]]),
) as Record<keyof typeof PAYLOAD_SOURCES, unknown>;
