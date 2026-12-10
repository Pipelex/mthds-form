import { describe, expect, it } from 'vitest';
import {
  LAYOUT_PRODUCERS,
  PROMPT_HASH,
  isLayoutCurrent,
  layoutCheckProblems,
  type LayoutProvenance,
  type Spec,
} from '../headless';
import * as client from '../index';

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
  it('keeps a designer-method layout current while its hash is the pin', () => {
    expect(isLayoutCurrent({ producer: 'designer-method', promptHash: PROMPT_HASH })).toBe(true);
  });

  it('stales a designer-method layout written under another hash', () => {
    expect(isLayoutCurrent({ producer: 'designer-method', promptHash: '000000000000' })).toBe(
      false,
    );
  });

  it('holds an agent-written layout to no prompt hash', () => {
    expect(isLayoutCurrent({ producer: 'agent' })).toBe(true);
    expect(isLayoutCurrent({ producer: 'agent', agent: 'a build assistant' })).toBe(true);
  });

  it('stales a missing or malformed record rather than throwing', () => {
    expect(isLayoutCurrent(null)).toBe(false);
    expect(isLayoutCurrent(undefined)).toBe(false);
    expect(isLayoutCurrent('designer-method' as unknown as LayoutProvenance)).toBe(false);
  });

  it('stales a record naming a producer it does not know', () => {
    const unknown = {
      producer: 'someone-else',
      promptHash: PROMPT_HASH,
    } as unknown as LayoutProvenance;
    expect(isLayoutCurrent(unknown)).toBe(false);
  });

  it('names every producer the type allows', () => {
    expect([...LAYOUT_PRODUCERS]).toEqual(['designer-method', 'agent']);
  });

  it('is exported from both entries', () => {
    expect(client.isLayoutCurrent).toBe(isLayoutCurrent);
    expect(client.LAYOUT_PRODUCERS).toBe(LAYOUT_PRODUCERS);
  });
});

describe('an agent-written layout under the checks', () => {
  it('passes the checks as an agent writes it: one press bound to run, optional props left out', () => {
    expect(layoutCheckProblems(agentSpec, { frame: 'composer', descriptor })).toEqual([]);
  });

  it('is still refused by the checks when it no longer fits the method', () => {
    const renamed = {
      ...agentSpec,
      elements: {
        ...agentSpec.elements,
        city: { ...agentSpec.elements.city, props: { path: '/inputs/town' } },
      },
    } as Spec;
    expect(layoutCheckProblems(renamed, { frame: 'composer', descriptor })).not.toEqual([]);
  });
});
