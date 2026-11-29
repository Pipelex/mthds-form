import { describe, expect, it } from 'vitest';
import type { RunField } from '../../core';
import { IMAGE_FORMATS } from '../../core/file-formats';
import { inputBrief, isDelegatedInput, resultBrief } from '../brief';
import { seedInputs } from '../../core/seed';

/**
 * The brief as data: which paths the kernel keeps, and how the descriptor's
 * tree is flattened for the method's template to lay out. The corpus proves
 * both on real methods; this states the rules on the smallest shape that
 * trips each one. A descriptor is written by hand here for the reason
 * `layout-fits.test.ts` gives: what is under test is a projection of a shape.
 */
describe('an input the catalog cannot enter', () => {
  const choice = (options: string[]): RunField => ({
    kind: 'enum',
    name: 'pace',
    required: true,
    options,
  });

  /**
   * The standard puts no floor on a choice, so an enum can carry `""`. The
   * catalog's own choices may not - the validator refuses an empty option,
   * because no renderer can offer one - so a model told to copy the choices
   * exactly would write a layout the validator then refuses. The brief marks
   * the input delegated instead, and the kernel's own control renders it.
   */
  it('includes a choice with an empty option, which no catalog input may list', () => {
    expect(isDelegatedInput(choice(['', 'slow']))).toBe(true);
    expect(isDelegatedInput(choice(['fast', 'slow']))).toBe(false);
  });
});

describe('the brief of an input page', () => {
  const fields: RunField[] = [
    {
      kind: 'object',
      name: 'request',
      title: 'The request',
      required: true,
      gating: true,
      conceptRef: 'trips.TripRequest',
      fields: [
        { kind: 'text', name: 'city', required: true, hints: { intent: 'label' } },
        {
          kind: 'number',
          name: 'budget',
          required: false,
          integer: false,
          min: 0,
          defaultValue: 100,
        },
        {
          kind: 'list',
          name: 'must_see',
          required: false,
          item: { kind: 'text', name: 'item', required: true },
        },
      ],
    },
    { kind: 'image', name: 'inspiration', required: false, formats: IMAGE_FORMATS },
  ];
  const brief = inputBrief({ pipeRef: 'trips.plan_trip', name: 'Trip' }, fields);
  const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);

  it('flattens the tree in reading order, one level deeper per structure', () => {
    expect(brief.paths.map((candidate) => [candidate.path, candidate.depth])).toEqual([
      ['/inputs/request', 0],
      ['/inputs/request/city', 1],
      ['/inputs/request/budget', 1],
      ['/inputs/request/must_see', 1],
      ['/inputs/inspiration', 0],
    ]);
  });

  it('states what only code can: the kind in words, the presence, the constraints, the default', () => {
    expect(entry('/inputs/request')).toMatchObject({
      kind: 'structure trips.TripRequest',
      name: 'request',
      title: 'The request',
      required: true,
      gating: true,
      delegated: false,
    });
    expect(entry('/inputs/request/city')).toMatchObject({
      kind: 'text',
      required: true,
      intent: 'label',
    });
    expect(entry('/inputs/request/city')?.notes).toBeUndefined();
    expect(entry('/inputs/request/budget')).toMatchObject({
      kind: 'number',
      required: false,
      notes: ['min 0', 'default 100'],
      default: '100',
    });
    // A title equal to the name says nothing, so it is not carried.
    expect(entry('/inputs/request/city')?.title).toBeUndefined();
  });

  it('marks the file and the list delegated, and names the control that runs the method', () => {
    expect(entry('/inputs/request/must_see')).toMatchObject({
      kind: 'list of text',
      delegated: true,
    });
    expect(entry('/inputs/inspiration')).toMatchObject({ kind: 'image (a file)', delegated: true });
    expect(brief.side).toBe('input');
    expect(brief.name).toBe('Trip');
    expect(brief.run_control).toBe('Cta');
    expect(brief.sample_state).toBeUndefined();
  });
});

describe('the seeds an input page lists', () => {
  // A structure with a default of its own AND a member with one: the kernel
  // seeds the structure whole and never descends past a default, and the
  // brief has to say the same, or a model following it in order overwrites
  // part of the authored structure with the member's.
  const fields: RunField[] = [
    {
      kind: 'object',
      name: 'request',
      required: false,
      conceptRef: 'trips.TripRequest',
      defaultValue: { city: 'Paris', budget: 200 },
      fields: [
        { kind: 'text', name: 'city', required: false },
        { kind: 'number', name: 'budget', required: false, integer: false, defaultValue: 100 },
      ],
    },
    { kind: 'text', name: 'note', required: false, defaultValue: 'hello' },
    // An optional structure with NO default of its own: its disclosure
    // starts closed, so a member's default is no seed, only a note.
    {
      kind: 'object',
      name: 'bank',
      required: false,
      conceptRef: 'trips.BankDetails',
      fields: [{ kind: 'text', name: 'holder', required: false, defaultValue: 'Boutique Exemple' }],
    },
  ];
  const brief = inputBrief({ pipeRef: 'trips.plan_trip' }, fields);
  const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);

  it("seeds the outermost default only, and keeps a member's own in its notes", () => {
    expect(entry('/inputs/request')?.default).toBe('{"city":"Paris","budget":200}');
    expect(entry('/inputs/request/budget')?.default).toBeUndefined();
    expect(entry('/inputs/request/budget')).toMatchObject({ notes: ['default 100'] });
    expect(entry('/inputs/note')?.default).toBe('"hello"');
  });

  it('lists no seed beneath an optional structure that has no default of its own', () => {
    expect(entry('/inputs/bank')?.default).toBeUndefined();
    expect(entry('/inputs/bank/holder')?.default).toBeUndefined();
  });

  it('lists seeds that, applied in order, are exactly what seedInputs seeds', () => {
    const applied: Record<string, unknown> = {};
    for (const candidate of brief.paths) {
      if (candidate.default === undefined || candidate.default === null) continue;
      const keys = candidate.path.replace('/inputs/', '').split('/');
      const leaf = keys.pop() ?? '';
      let target = applied;
      for (const key of keys) {
        target = (target[key] ??= {}) as Record<string, unknown>;
      }
      target[leaf] = JSON.parse(candidate.default);
    }
    expect(applied).toEqual(seedInputs(fields));
  });
});

describe('the brief of a result page', () => {
  const invoice: RunField = {
    kind: 'object',
    name: 'result',
    required: true,
    conceptRef: 'results.Invoice',
    description: 'A commercial invoice',
    fields: [
      { kind: 'date', name: 'issued_on', required: true, datetime: false },
      {
        kind: 'list',
        name: 'lines',
        required: true,
        item: {
          kind: 'object',
          name: 'item',
          required: true,
          conceptRef: 'results.LineItem',
          description: 'One billable line',
          fields: [
            { kind: 'text', name: 'label', required: true },
            {
              kind: 'list',
              name: 'tags',
              required: false,
              item: { kind: 'text', name: 'item', required: true, description: 'One tag' },
            },
            {
              kind: 'list',
              name: 'notes',
              required: false,
              item: {
                kind: 'object',
                name: 'item',
                required: true,
                conceptRef: 'results.Note',
                fields: [{ kind: 'prose', name: 'body', required: true }],
              },
            },
          ],
        },
      },
    ],
  };
  const brief = resultBrief({ pipeRef: 'results.nested_result' }, invoice, {
    issued_on: '2026-03-14',
  });
  const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);

  it('opens with the result itself, which names no member', () => {
    expect(brief.paths[0]).toEqual({
      depth: 0,
      path: '/result',
      kind: 'structure results.Invoice',
      description: 'A commercial invoice',
      delegated: false,
    });
    expect(brief.side).toBe('result');
    expect(brief.run_control).toBeUndefined();
    expect(brief.sample_state).toBe('{\n  "issued_on": "2026-03-14"\n}');
  });

  it('describes a list through its item, whose members follow relative to one item', () => {
    expect(entry('/result/lines')).toMatchObject({
      depth: 1,
      kind: 'list of structure results.LineItem',
      item_kind: 'structure results.LineItem',
      item_description: 'One billable line',
      item_laid_out: true,
    });
    expect(entry('label')).toMatchObject({ depth: 3, kind: 'text', relative: true });
    expect(entry('notes')).toMatchObject({
      depth: 3,
      relative: true,
      item_kind: 'structure results.Note',
      item_laid_out: true,
    });
    expect(entry('notes/<i>/body')).toMatchObject({
      depth: 5,
      kind: 'prose (markdown)',
      relative: true,
      delegated: true,
    });
  });

  it('says what each item is for a nested list too, whatever kind the item has', () => {
    // The walk at the top of the result labels every list's item; the
    // relative walk used to label only an item the page lays out, so the
    // same `list of text` read as bare one level down.
    expect(entry('tags')).toMatchObject({
      depth: 3,
      kind: 'list of text',
      relative: true,
      item_kind: 'text',
      item_description: 'One tag',
    });
    expect(entry('tags')?.item_laid_out).toBeUndefined();
  });

  it('states no presence on a result page, where nothing is filled in', () => {
    for (const candidate of brief.paths) {
      expect(candidate.required, candidate.path).toBeUndefined();
      expect(candidate.gating, candidate.path).toBeUndefined();
    }
    expect(entry('/result/issued_on')).toMatchObject({ kind: 'date', delegated: true });
  });
});

describe("the brief of a moment of a host's app", () => {
  const fields: RunField[] = [
    { kind: 'text', name: 'topic', required: true },
    { kind: 'date', name: 'due', required: false, datetime: false },
  ];
  const result: RunField = {
    kind: 'object',
    name: 'report',
    required: true,
    fields: [
      { kind: 'text', name: 'headline', title: 'The headline', required: true },
      {
        kind: 'image',
        name: 'cover',
        description: 'A cover picture',
        required: false,
        formats: IMAGE_FORMATS,
      },
    ],
  };

  it('names the Composer as the control that runs a composer, and says what one run returns', () => {
    const brief = inputBrief({ pipeRef: 'a.b' }, fields, {
      frame: 'composer',
      shell: 'Workspace',
      result,
    });
    expect(brief.frame).toBe('composer');
    expect(brief.run_control).toBe('Composer');
    expect(brief.returns?.length).toBe(2);
    expect(brief.returns?.join('\n')).toContain('The headline');
  });

  it("carries the host's shell by its name, and nothing when none is named", () => {
    const shelled = inputBrief({ pipeRef: 'a.b' }, fields, {
      frame: 'composer',
      shell: 'Masthead',
    });
    expect(shelled.shell).toBe('Masthead');
    expect(inputBrief({ pipeRef: 'a.b' }, fields).shell).toBeUndefined();
    // The brief no longer carries a style: the host's design system is the shell's.
    expect(shelled).not.toHaveProperty('style');
  });

  it('keeps a whole page as it was: a Cta, and no account of the result', () => {
    const brief = inputBrief({ pipeRef: 'a.b' }, fields, { result });
    expect(brief.run_control).toBe('Cta');
    expect(brief.returns).toBeUndefined();
  });

  it('lets a result page lay out its own pictures and dates, which a whole page delegates', () => {
    const state = { headline: 'Q4', cover: { url: 'https://example.com/c.png' } };
    const page = resultBrief({ pipeRef: 'a.b' }, result, state);
    const framed = resultBrief({ pipeRef: 'a.b' }, result, state, {
      frame: 'result',
      shell: 'Spotlight',
    });
    const cover = (brief: typeof page) =>
      brief.paths.find((candidate) => candidate.path === '/result/cover');
    expect(cover(page)?.delegated).toBe(true);
    expect(cover(framed)?.delegated).toBe(false);
    expect(framed.shell).toBe('Spotlight');
  });
});

describe('the meaning a method states, carried as facts the template words', () => {
  const pace: RunField = {
    kind: 'enum',
    name: 'pace',
    required: true,
    options: ['slow', 'packed'],
    optionDetails: [
      { value: 'slow', label: 'Slow', description: 'One thing a day.', tone: 'positive' },
      { value: 'packed' },
    ],
  };
  const fields: RunField[] = [
    { kind: 'document', name: 'contract', required: true, formats: [], hints: { role: 'subject' } },
    {
      kind: 'document',
      name: 'playbook',
      required: false,
      formats: [],
      hints: { role: 'reference' },
    },
    {
      kind: 'number',
      name: 'budget',
      required: false,
      integer: false,
      unit: 'EUR',
      exclusiveMin: 0,
      max: 5000,
      examples: [1200],
      hints: { custom: 'kept' },
    },
    { ...pace, required: false },
    {
      kind: 'text',
      name: 'reference_code',
      required: false,
      pattern: '^[A-Z]{3}$',
      hints: { intent: 'identifier' },
    },
  ];
  const brief = inputBrief({ pipeRef: 'nda.review' }, fields);
  const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);

  it("states each input's role, the standard's default where the method states none", () => {
    expect(entry('/inputs/contract')?.role).toBe('subject');
    expect(entry('/inputs/playbook')?.role).toBe('reference');
    // An optional number in a form that states roles defaults to a setting.
    expect(entry('/inputs/budget')?.role).toBe('setting');
    expect(entry('/inputs/reference_code')?.role).toBe('context');
  });

  it('states no role at all where no input of the method states one', () => {
    const plain = inputBrief({ pipeRef: 'a.b' }, [{ kind: 'text', name: 'topic', required: true }]);
    expect(plain.paths[0]?.role).toBeUndefined();
  });

  it("states a number's unit, its exclusive bound and its examples, and a text's pattern", () => {
    expect(entry('/inputs/budget')).toMatchObject({
      unit: 'EUR',
      notes: ['more than 0', 'max 5000', 'examples 1200', 'hints custom=kept'],
    });
    expect(entry('/inputs/reference_code')).toMatchObject({
      intent: 'identifier',
      notes: ['matches the pattern ^[A-Z]{3}$'],
    });
  });

  it("states every option's words and tone, in the order of the choices", () => {
    expect(entry('/inputs/pace')?.options).toEqual([
      { value: 'slow', label: 'Slow', description: 'One thing a day.', tone: 'positive' },
      { value: 'packed' },
    ]);
  });

  it('leaves out a tone word this build does not know, as every renderer reads it', () => {
    const later = inputBrief({ pipeRef: 'a.b' }, [
      {
        ...pace,
        optionDetails: [{ value: 'slow', label: 'Slow', tone: 'info' }, { value: 'packed' }],
      } as unknown as RunField,
    ]);
    expect(later.paths[0]?.options).toEqual([
      { value: 'slow', label: 'Slow' },
      { value: 'packed' },
    ]);
    const toneOnly = inputBrief({ pipeRef: 'a.b' }, [
      { ...pace, optionDetails: [{ value: 'slow', tone: 'info' }] } as unknown as RunField,
    ]);
    expect(toneOnly.paths[0]?.options).toBeUndefined();
  });

  it("states a result's parts and aggregates, and its options' tones", () => {
    const result: RunField = {
      kind: 'object',
      name: 'review',
      required: true,
      fields: [
        { kind: 'text', name: 'counterparty', required: true, hints: { part: 'title' } },
        { ...pace, name: 'verdict', hints: { part: 'verdict' } },
        {
          kind: 'list',
          name: 'clauses',
          required: true,
          item: {
            kind: 'object',
            name: 'item',
            required: true,
            fields: [
              {
                kind: 'number',
                name: 'exposure',
                required: true,
                integer: false,
                unit: 'EUR',
                aggregate: 'sum',
              },
            ],
          },
        },
      ],
    };
    const page = resultBrief({ pipeRef: 'nda.review' }, result, undefined, { frame: 'result' });
    const at = (path: string) => page.paths.find((candidate) => candidate.path === path);
    expect(at('/result/counterparty')?.part).toBe('title');
    expect(at('/result/verdict')).toMatchObject({ part: 'verdict', options: expect.any(Array) });
    expect(at('exposure')).toMatchObject({ unit: 'EUR', aggregate: 'sum', relative: true });
    // A word attached where it has no meaning reads as absent, as the kernel reads it.
    const misplaced = resultBrief(
      { pipeRef: 'a.b' },
      {
        kind: 'object',
        name: 'r',
        required: true,
        fields: [{ kind: 'boolean', name: 'flag', required: true, hints: { part: 'title' } }],
      },
      undefined,
    );
    expect(misplaced.paths[1]?.part).toBeUndefined();
  });
});
