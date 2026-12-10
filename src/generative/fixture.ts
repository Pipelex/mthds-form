import type { Spec } from '@json-render/core';
import type { PagePlan } from '../generated/layout-design/types';
import type { Frame } from './frame-definitions';

/**
 * A spec with its provenance - the shape every fixture takes, whoever produced
 * it, so a story renders any of them without knowing which it holds.
 *
 * A spec is a payload's twin: the one artifact no projection can produce. So
 * it follows the payload's rules - produced by a pass, committed with its
 * provenance - plus what a spec needs and a payload does not: WHO produced it,
 * on WHICH model, under WHAT prompt (its hash), and, when the run was given
 * one, the creative seed and the critic loop. The stories and the comparison
 * viewer are titled from this record and from nothing else, so a page is
 * never labelled with a role ("authored", "generated") but with what actually
 * made it.
 */

/**
 * How a spec came to be, as the fixture harness ran it. Every producer here
 * wrote under the designer method's prompt or catalog, so every fixture
 * carries `promptHash`; what a host stores and checks is a `LayoutProvenance`
 * (`provenance.ts`), which tells the designer method's layouts from an
 * agent's and is not this harness record.
 */
export type Producer =
  /** The designer method, `methods/layout-design.mthds`, run on the hosted API. */
  | 'pipelex-method'
  /** A Claude Code subagent in a fresh context, given the method, the catalog data and the brief and nothing else. */
  | 'claude-code-subagent'
  /** The Claude Code session working in this repo, writing the spec by hand in TypeScript. */
  | 'claude-code-session';

export interface CriticLoop {
  /** The model that judged the screenshots. */
  model: string;
  /** How many critique-and-revise rounds ran. */
  rounds: number;
}

export interface SpecFixture {
  /** `results.nested_result`. */
  pipeRef: string;
  producer: Producer;
  /** The model id: the one the method ran with, or the Claude Code model behind the agent. */
  model: string;
  /** The creative seed handed over with the brief, verbatim, when one was. */
  seed?: string;
  /** The critic loop the producer ran, when one did. */
  critic?: CriticLoop;
  /** The frame it was written for, when not a whole product page: `composer` or `result`. */
  frame?: Exclude<Frame, 'page'>;
  /** The host's page shell the brief named, when it named one. */
  shell?: string;
  /**
   * How many times the method's repair pass re-emitted it before it passed
   * the checks, when it needed any: the page as stored is the last pass's.
   */
  repairs?: number;
  /** The first twelve hex digits of the SHA-256 of the catalog prompt at the time. */
  promptHash: string;
  /** The day it was produced, `YYYY-MM-DD`. */
  date: string;
  /** The brief it was produced from, repo-relative. */
  brief: string;
  /** The JSONL patch lines, exactly as emitted, or as `specToJsonl` renders a hand-written spec. */
  jsonl: string;
  /** The compiled spec. */
  spec: Spec;
  /**
   * The planner's plan, when the producer was the designer method: the
   * intermediate the builder was handed, read from the run's working memory.
   * It is what a person reads to see why a page has the shape it has, and it
   * is the one stage a comparison between two runs can be made at. Absent for
   * a producer that plans nowhere the harness can read.
   */
  plan?: PagePlan;
}

type Provenance = Pick<SpecFixture, 'producer' | 'model' | 'seed' | 'critic' | 'frame' | 'shell'>;

/**
 * The id a story and a screenshot are keyed by: producer, model, the frame and
 * the shell it was written for, and the two procedures that change what a run
 * is. `pipelex-method--gpt-5.5--seeded`,
 * `pipelex-method--gpt-6.1-sol--composer--workspace--seeded`.
 */
export function fixtureId(fixture: Provenance) {
  return [
    fixture.producer,
    fixture.model,
    fixture.frame ?? null,
    fixture.shell?.toLowerCase() ?? null,
    fixture.seed ? 'seeded' : null,
    fixture.critic ? 'critic' : null,
  ]
    .filter((part): part is string => part !== null)
    .join('--');
}

const PRODUCER_LABEL: Record<Producer, string> = {
  'pipelex-method': 'Pipelex method',
  'claude-code-subagent': 'Claude Code subagent',
  'claude-code-session': 'Claude Code session, by hand',
};

/**
 * The honest title: what made the page. `Pipelex method · gpt-5.5 · with a
 * seed`, never a role ("authored", "generated").
 */
export function fixtureLabel(fixture: Provenance & Pick<SpecFixture, 'repairs'>): string {
  const parts = [PRODUCER_LABEL[fixture.producer], fixture.model];
  if (fixture.frame) parts.push(`${fixture.frame} frame`);
  if (fixture.shell) parts.push(`${fixture.shell} shell`);
  if (fixture.seed) parts.push('with a seed');
  if (fixture.repairs) parts.push(`repaired × ${fixture.repairs}`);
  if (fixture.critic) {
    parts.push(
      `${fixture.critic.model} critic × ${fixture.critic.rounds} round${fixture.critic.rounds === 1 ? '' : 's'}`,
    );
  }
  return parts.join(' · ');
}

/** The fixture a story asks for, or a loud failure: a story must never render a page it did not name. */
export function findFixture(fixtures: readonly SpecFixture[], pipeRef: string, id: string) {
  const found = fixtures.find(
    (fixture) => fixture.pipeRef === pipeRef && fixtureId(fixture) === id,
  );
  if (!found) {
    const known = fixtures
      .filter((fixture) => fixture.pipeRef === pipeRef)
      .map(fixtureId)
      .join(', ');
    throw new Error(`No spec fixture ${id} for ${pipeRef}. Known: ${known || 'none'}.`);
  }
  return found;
}
