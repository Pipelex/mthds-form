import { describe, expect, it } from 'vitest';
import {
  LAYOUT_PRODUCERS,
  PROMPT_HASH,
  isLayoutCurrent,
  layoutCheckProblems,
  type LayoutProvenance,
  type Spec,
} from '../headless';

// A composer layout an agent wrote straight against the frame's catalog: one
// required text input, bound, and the run button.
const agentSpec: Spec = {
  root: 'composer',
  elements: {
    composer: {
      type: 'Composer',
      props: { headline: 'Plan a trip', runLabel: 'Plan it' },
      children: ['city'],
      on: { press: { action: 'run' } },
    },
    city: {
      type: 'MthdsField',
      props: { path: '/inputs/city' },
      children: [],
    },
  },
};

const descriptor = {
  inputs: [{ kind: 'text', name: 'city', label: 'City', required: true }],
} as unknown as Parameters<typeof layoutCheckProblems>[1]['descriptor'];

describe('a layout provenance', () => {
  it.each<[string, unknown, boolean]>([
    [
      'keeps a designer-method layout current while its hash is the pin',
      { producer: 'designer-method', promptHash: PROMPT_HASH },
      true,
    ],
    [
      'stales a designer-method layout written under another hash',
      { producer: 'designer-method', promptHash: '000000000000' },
      false,
    ],
    ['holds an agent-written layout to no prompt hash', { producer: 'agent' }, true],
    [
      'holds an agent-written layout that names its agent to no prompt hash',
      { producer: 'agent', agent: 'a build assistant' },
      true,
    ],
    // Stale rather than a throw.
    ['stales a null record', null, false],
    ['stales a missing record', undefined, false],
    ['stales a record that is not a structure', 'designer-method', false],
    [
      'stales a record naming a producer it does not know',
      { producer: 'someone-else', promptHash: PROMPT_HASH },
      false,
    ],
  ])('%s', (_, provenance, current) => {
    expect(isLayoutCurrent(provenance as LayoutProvenance | null | undefined)).toBe(current);
  });

  it('names every producer the type allows', () => {
    expect([...LAYOUT_PRODUCERS]).toEqual(['designer-method', 'agent']);
  });
});

describe('an agent-written layout under the checks', () => {
  it('passes the checks as an agent writes it: one press bound to run, optional props left out', () => {
    expect(layoutCheckProblems(agentSpec, { frame: 'composer', descriptor })).toEqual([]);
  });
});
