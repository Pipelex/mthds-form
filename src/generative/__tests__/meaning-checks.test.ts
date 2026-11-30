import type { Spec } from '@json-render/core';
import { describe, expect, it } from 'vitest';
import type { RunField } from '../../core';
import { DOCUMENT_FORMATS } from '../../core/file-formats';
import { layoutProblems } from '../layout-fits';
import { validateAgainstCatalog } from '../validate';
import { catalog } from '../catalog';

/**
 * What the method's meaning (MTHDS `9.2.0`) asks of a layout: each meaning
 * block held to a path of the kind it reads, and the page as a whole held to
 * what the meaning implies - settings never the hero, the verdict first, a
 * tone never guessed, a unit never dropped.
 *
 * The descriptors are written by hand, as the fit check's own tests write
 * theirs: what is under test is a predicate over two shapes.
 */

const page = (elements: Spec['elements'], children: string[]): Spec => ({
  root: 'page',
  elements: { page: { type: 'Stack', props: {}, children }, ...elements },
});

const field = (key: string, path: string, type = 'MthdsField') => ({
  [key]: { type, props: { path }, children: [] },
});

// ─── The input side: a contract, a playbook and a budget ────────────────────

const contract: RunField = {
  kind: 'document',
  name: 'contract',
  required: true,
  formats: DOCUMENT_FORMATS,
  hints: { role: 'subject' },
};
const playbook: RunField = {
  kind: 'text',
  name: 'playbook',
  required: false,
  hints: { role: 'reference' },
};
const budget: RunField = {
  kind: 'number',
  integer: false,
  name: 'budget',
  required: false,
  unit: 'EUR',
  defaultValue: 1000,
  examples: [1200, 3000],
  hints: { role: 'setting' },
};
const deadline: RunField = {
  kind: 'number',
  integer: false,
  name: 'deadline_days',
  required: true,
  hints: { role: 'setting' },
};
const question: RunField = {
  kind: 'text',
  name: 'question',
  required: true,
  examples: ['What does it cost?'],
  hints: { role: 'context' },
};

const inputs = [contract, playbook, budget, question];

describe('settings are never the hero', () => {
  it('accepts the subject first, then the context, with the reference and the setting folded', () => {
    const spec = page(
      {
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
        fold: { type: 'SettingsFold', props: { title: null, lede: null }, children: ['p', 'b'] },
        ...field('p', '/inputs/playbook', 'ReferencePicker'),
        ...field('b', '/inputs/budget'),
      },
      ['c', 'q', 'fold'],
    );
    expect(layoutProblems({ inputs }, spec)).toEqual([]);
    // The blocks' own props pass; the page-level rules (one h1) are a whole page's.
    const blocks = new Set(['fold', 'p', 'b']);
    expect(
      validateAgainstCatalog(spec).problems.filter((problem) =>
        blocks.has(problem.elementKey ?? ''),
      ),
    ).toEqual([]);
  });

  it('refuses a setting or a reference placed before the subject', () => {
    const spec = page(
      {
        ...field('b', '/inputs/budget'),
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
        ...field('p', '/inputs/playbook'),
      },
      ['b', 'c', 'q', 'p'],
    );
    expect(layoutProblems({ inputs }, spec)).toEqual([
      'b: places the setting budget before the subject; settings and references come after what the page is about',
    ]);
  });

  it('refuses a subject folded away in a SettingsFold', () => {
    const spec = page(
      {
        fold: { type: 'SettingsFold', props: { title: null, lede: null }, children: ['c'] },
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
      },
      ['fold', 'q'],
    );
    expect(layoutProblems({ inputs }, spec)).toContain(
      'c: places the subject contract inside a SettingsFold; the subject is what the page is about and is never folded away',
    );
  });

  it('refuses a setting the run waits for, with no default, folded where its absence is unseen', () => {
    const spec = page(
      {
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
        fold: { type: 'SettingsFold', props: { title: null, lede: null }, children: ['d'] },
        ...field('d', '/inputs/deadline_days'),
      },
      ['c', 'q', 'fold'],
    );
    expect(layoutProblems({ inputs: [...inputs, deadline] }, spec)).toEqual([
      'd: folds away the setting deadline_days, which the run waits for and which has no default; place it where the person sees it is missing',
    ]);
  });

  it('asks nothing of the order when the roles the form states name no subject', () => {
    // A text defaults to context and a stated setting is a setting: no input
    // is the subject, so there is nothing for a setting to come before.
    const tone: RunField = {
      kind: 'enum',
      name: 'tone',
      required: true,
      options: ['formal', 'casual'],
      hints: { role: 'setting' },
    } as RunField;
    const spec = page({ ...field('t', '/inputs/tone'), ...field('q', '/inputs/question') }, [
      't',
      'q',
    ]);
    expect(layoutProblems({ inputs: [question, tone] }, spec)).toEqual([]);
  });

  it('folds by the rule the kernel folds by: what must be filled, not what is required', () => {
    const fold = (path: string) =>
      page(
        {
          ...field('c', '/inputs/contract'),
          ...field('q', '/inputs/question'),
          fold: { type: 'SettingsFold', props: { title: null, lede: null }, children: ['x'] },
          ...field('x', path),
        },
        ['c', 'q', 'fold'],
      );
    // Optional, yet the run waits for it: never folded where its absence is unseen.
    const gated: RunField = { ...deadline, name: 'gated_days', required: false, gating: true };
    expect(layoutProblems({ inputs: [...inputs, gated] }, fold('/inputs/gated_days'))).toEqual([
      'x: folds away the setting gated_days, which the run waits for and which has no default; place it where the person sees it is missing',
    ]);
    // A required list the run does not wait for folds, as the kernel folds it.
    const policies: RunField = {
      kind: 'list',
      name: 'policies',
      required: true,
      item: { kind: 'text', name: 'policy', required: true },
      hints: { role: 'reference' },
    } as RunField;
    expect(layoutProblems({ inputs: [...inputs, policies] }, fold('/inputs/policies'))).toEqual([]);
  });

  it('asks nothing of the order when the form states no role', () => {
    const plain = inputs.map(({ hints: _hints, ...rest }) => rest as RunField);
    const spec = page(
      {
        ...field('b', '/inputs/budget'),
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
      },
      ['b', 'c', 'q'],
    );
    expect(layoutProblems({ inputs: plain }, spec)).toEqual([]);
  });
});

describe('the input blocks', () => {
  it('counts a ReferencePicker as the place its input is entered', () => {
    const required = { ...playbook, required: true };
    const spec = page(
      {
        ...field('c', '/inputs/contract'),
        ...field('q', '/inputs/question'),
        ...field('p', '/inputs/playbook', 'ReferencePicker'),
      },
      ['c', 'q', 'p'],
    );
    expect(layoutProblems({ inputs: [contract, required, budget, question] }, spec)).toEqual([]);
  });

  it('refuses a ReferencePicker on an input whose role is not reference', () => {
    const spec = page(
      { ...field('c', '/inputs/contract'), ...field('q', '/inputs/question', 'ReferencePicker') },
      ['c', 'q'],
    );
    expect(layoutProblems({ inputs }, spec)).toContain(
      'q: ReferencePicker reads /inputs/question, an input whose role is not reference; place it with MthdsField',
    );
  });

  it('holds ExampleChips to an input with examples that no MthdsField already places', () => {
    const chips = (path: string, hatch: boolean) =>
      page(
        {
          ...field('c', '/inputs/contract'),
          q: hatch
            ? { type: 'MthdsField', props: { path: '/inputs/question' }, children: [] }
            : {
                type: 'Textarea',
                props: { label: 'Question', name: 'q', value: { $bindState: '/inputs/question' } },
                children: [],
              },
          ...field('x', path, 'ExampleChips'),
        },
        ['c', 'q', 'x'],
      );
    expect(layoutProblems({ inputs }, chips('/inputs/question', false))).toEqual([]);
    expect(layoutProblems({ inputs }, chips('/inputs/question', true))).toEqual([
      'x: ExampleChips reads /inputs/question, which an MthdsField already places with its own examples',
    ]);
    expect(layoutProblems({ inputs }, chips('/inputs/playbook', false))).toContain(
      'x: ExampleChips reads /inputs/playbook, an input the method gives no examples',
    );
  });

  it('holds ExampleChips to a text or a number no ReferencePicker already places', () => {
    const mode: RunField = {
      kind: 'enum',
      name: 'mode',
      required: true,
      options: ['fast', 'slow'],
      examples: ['fast'],
    } as RunField;
    const glossary: RunField = { ...playbook, name: 'glossary', examples: ['Q3 terms'] };
    const spec = page(
      {
        ...field('c', '/inputs/contract'),
        ...field('m', '/inputs/mode', 'ExampleChips'),
        ...field('g', '/inputs/glossary', 'ReferencePicker'),
        ...field('x', '/inputs/glossary', 'ExampleChips'),
      },
      ['c', 'm', 'g', 'x'],
    );
    const problems = layoutProblems({ inputs: [contract, mode, glossary] }, spec);
    expect(problems).toContain(
      'm: ExampleChips reads /inputs/mode, which holds a choice; chips fill a text or a number',
    );
    expect(problems).toContain(
      'x: ExampleChips reads /inputs/glossary, which an MthdsField already places with its own examples',
    );
  });
});

// ─── The result side: a review with a verdict, an exposure and its lines ────

const verdict: RunField = {
  kind: 'enum',
  name: 'verdict',
  required: true,
  options: ['sign', 'negotiate', 'walk_away'],
  optionDetails: [
    { value: 'sign', label: 'Sign it', tone: 'positive' },
    { value: 'negotiate', label: 'Negotiate', tone: 'caution' },
    { value: 'walk_away', label: 'Walk away', tone: 'negative' },
  ],
  hints: { part: 'verdict' },
} as RunField;
const review: RunField = {
  kind: 'object',
  name: 'review',
  required: true,
  fields: [
    { kind: 'text', name: 'counterparty', required: true, hints: { part: 'title' } },
    verdict,
    { kind: 'number', integer: false, name: 'exposure', required: true, unit: 'EUR' },
    { kind: 'number', integer: false, name: 'confidence', required: true, min: 0, max: 1 },
    {
      kind: 'list',
      name: 'lines',
      required: true,
      item: {
        kind: 'object',
        name: 'line',
        required: true,
        fields: [
          { kind: 'text', name: 'clause', required: true },
          {
            kind: 'number',
            integer: false,
            name: 'cost',
            required: true,
            unit: 'EUR',
            aggregate: 'sum',
          },
        ],
      },
    },
  ],
};

const verdictFirst = (rest: Spec['elements'], order: string[]): Spec =>
  page(
    {
      head: {
        type: 'VerdictHeader',
        props: { path: '/result/verdict', title: { $state: '/result/counterparty' } },
        children: [],
      },
      ...rest,
    },
    ['head', ...order],
  );

describe('the verdict first', () => {
  it('accepts a verdict header, then the figures in their unit and against their bounds', () => {
    const spec = verdictFirst(
      {
        ...field('a', '/result/exposure', 'Amount'),
        ...field('m', '/result/confidence', 'Meter'),
        t: {
          type: 'DataTable',
          props: {
            path: '/result/lines',
            columns: [
              { path: 'clause', label: 'Clause' },
              { path: 'cost', label: 'Cost' },
            ],
          },
          children: [],
        },
      },
      ['a', 'm', 't'],
    );
    expect(layoutProblems({ result: review }, spec)).toEqual([]);
  });

  it('refuses a result page that reads another member before the verdict', () => {
    const spec = page(
      {
        ...field('a', '/result/exposure', 'Amount'),
        ...field('v', '/result/verdict', 'ToneBadge'),
      },
      ['a', 'v'],
    );
    expect(layoutProblems({ result: review }, spec)).toEqual([
      'a: reads /result/exposure before the verdict verdict; a result that states a verdict shows it first, after only its title and summary',
    ]);
  });

  it('refuses a result page that never shows the verdict', () => {
    const spec = page({ ...field('a', '/result/exposure', 'Amount') }, ['a']);
    expect(layoutProblems({ result: review }, spec)).toEqual([
      'the result states a verdict, verdict, and the layout never shows it',
    ]);
  });

  it('sees a member a template writes before the verdict as read before it', () => {
    const spec = page(
      {
        h: {
          type: 'ResultHeader',
          props: { title: 'Review', subtitle: { $template: 'Exposure ${/result/exposure}' } },
          children: [],
        },
        ...field('v', '/result/verdict', 'ToneBadge'),
      },
      ['h', 'v'],
    );
    expect(layoutProblems({ result: review }, spec)).toContain(
      'h: reads /result/exposure before the verdict verdict; a result that states a verdict shows it first, after only its title and summary',
    );
  });

  it('heads a result with a VerdictHeader only on the verdict the record states', () => {
    const header = (path: string) =>
      page(
        {
          head: {
            type: 'VerdictHeader',
            props: { path, title: 'Review', eyebrow: null, subtitle: null },
            children: [],
          },
        },
        ['head'],
      );
    expect(layoutProblems({ result: review }, header('/result/confidence'))).toContain(
      'head: VerdictHeader reads /result/confidence, which is not the verdict the result states, /result/verdict; head the page with ResultHeader, and show /result/confidence itself on the page, as an MthdsResult at /result/confidence, rather than drop it or state it in an eyebrow',
    );
    expect(layoutProblems({ result: review }, header('/result/exposure')).join('\n')).toContain(
      'show /result/exposure itself on the page, as an Amount at /result/exposure,',
    );
    const unstated: RunField = {
      ...review,
      fields: review.fields.map((member) =>
        member.name === 'verdict' ? ({ ...member, hints: undefined } as RunField) : member,
      ),
    } as RunField;
    expect(layoutProblems({ result: unstated }, header('/result/verdict'))).toContain(
      'head: VerdictHeader reads /result/verdict, and the result states no verdict; head the page with ResultHeader, and show /result/verdict itself on the page, as a ToneBadge at /result/verdict, rather than drop it or state it in an eyebrow',
    );
  });

  it('reads a value a $cond only decides on as neither shown nor read first', () => {
    const decides = (path: string) => ({
      type: 'Text',
      props: { text: { $cond: { $state: path, eq: 'x' }, $then: 'Flagged', $else: 'Clear' } },
      children: [],
    });
    const before = verdictFirst({}, []);
    const tested = page(
      { d: decides('/result/exposure'), ...field('v', '/result/verdict', 'ToneBadge') },
      ['d', 'v'],
    );
    expect(layoutProblems({ result: review }, before)).toEqual([]);
    expect(layoutProblems({ result: review }, tested)).toEqual([]);
    const onlyTested = page({ d: decides('/result/verdict') }, ['d']);
    expect(layoutProblems({ result: review }, onlyTested)).toContain(
      'the result states a verdict, verdict, and the layout never shows it',
    );
  });

  it('lets the whole record through to the kernel, which draws the verdict first itself', () => {
    const spec = page({ ...field('r', '/result', 'MthdsResult') }, ['r']);
    expect(layoutProblems({ result: review }, spec)).toEqual([]);
  });
});

describe('the result blocks', () => {
  it('holds each to a path of the kind it reads', () => {
    const spec = verdictFirst(
      {
        ...field('a', '/result/counterparty', 'Amount'),
        ...field('m', '/result/exposure', 'Meter'),
        ...field('t', '/result/exposure', 'ToneBadge'),
        d: {
          type: 'DataTable',
          props: { path: '/result/lines', columns: [{ path: 'price', label: 'Price' }] },
          children: [],
        },
      },
      ['a', 'm', 't', 'd'],
    );
    expect(layoutProblems({ result: review }, spec)).toEqual([
      'a: Amount reads /result/counterparty, which holds a text, not a number',
      'm: Meter reads /result/exposure, a number the method gives no min and max, so it has nothing to be read against; show it with Amount',
      't: ToneBadge reads /result/exposure, which holds a number, not a choice',
      "d: DataTable's columns name price, which no item of /result/lines has",
    ]);
  });

  it('refuses a toned choice through a Badge, which would guess its colour', () => {
    const spec = page(
      { b: { type: 'Badge', props: { text: { $state: '/result/verdict' } }, children: [] } },
      ['b'],
    );
    expect(layoutProblems({ result: review }, spec)).toContain(
      "b: Badge reads /result/verdict, a choice whose options carry tones; show it with ToneBadge, which draws the method's tone and words",
    );
  });

  it('refuses a number in its unit read into a component that writes it without', () => {
    const spec = verdictFirst(
      {
        m: {
          type: 'Metric',
          props: { label: 'Exposure', value: { $state: '/result/exposure' } },
          children: [],
        },
      },
      ['m'],
    );
    expect(layoutProblems({ result: review }, spec)).toEqual([
      'm: Metric reads /result/exposure, a number in EUR, and writes it without its unit; show it with Amount',
    ]);
  });

  it('refuses a toned choice or a number in its unit written as plain text, through any component', () => {
    const spec = verdictFirst(
      {
        t: { type: 'Text', props: { text: { $state: '/result/exposure' } }, children: [] },
        f: {
          type: 'Fact',
          props: { label: 'Exposure', value: { $template: '${/result/exposure} at stake' } },
          children: [],
        },
        h: { type: 'Heading', props: { text: { $state: '/result/verdict' } }, children: [] },
      },
      ['t', 'f', 'h'],
    );
    expect(layoutProblems({ result: review }, spec)).toEqual([
      't: Text reads /result/exposure, a number in EUR, and writes it without its unit; show it with Amount',
      'f: Fact reads /result/exposure, a number in EUR, and writes it without its unit; show it with Amount',
      "h: Heading reads /result/verdict, a choice whose options carry tones; show it with ToneBadge, which draws the method's tone and words",
    ]);
  });

  it('leaves a value read only to decide, or drawn as a share, to its component', () => {
    const spec = verdictFirst(
      {
        t: {
          type: 'Text',
          props: {
            text: {
              $cond: { $state: '/result/verdict', eq: 'sign' },
              $then: 'Ready to sign',
              $else: 'Not yet',
            },
          },
          children: [],
        },
        p: {
          type: 'Progress',
          props: { value: { $state: '/result/exposure' }, max: 20000, label: null },
          children: [],
        },
      },
      ['t', 'p'],
    );
    expect(
      layoutProblems({ result: review }, spec).filter((problem) =>
        /without its unit|carry tones/.test(problem),
      ),
    ).toEqual([]);
  });

  it('advises a composer, which has no ToneBadge, to place a toned choice with its control', () => {
    const priority: RunField = {
      kind: 'enum',
      name: 'priority',
      required: true,
      options: ['low', 'high'],
      optionDetails: [
        { value: 'low', tone: 'positive' },
        { value: 'high', tone: 'negative' },
      ],
    } as RunField;
    const spec = page(
      {
        h: { type: 'Heading', props: { text: { $state: '/inputs/priority' } }, children: [] },
        ...field('f', '/inputs/priority'),
      },
      ['h', 'f'],
    );
    expect(layoutProblems({ inputs: [priority] }, spec)).toEqual([
      "h: Heading reads /inputs/priority, a choice whose options carry tones, and writes its code; place it with MthdsField, which writes the option's words",
    ]);
  });

  it('refuses a meaning block whose path is written as an expression', () => {
    const verdictSpec = page(
      {
        a: {
          type: 'Amount',
          props: { path: { $state: '/ui/which' }, label: 'Total' },
          children: [],
        },
      },
      ['a'],
    );
    expect(validateAgainstCatalog(verdictSpec).ok).toBe(false);
  });

  it('keeps the page chrome out of the catalog: the host shell draws it', () => {
    const names = catalog.componentNames as readonly string[];
    expect(names).not.toContain('AppBar');
    expect(names).not.toContain('Footer');
    for (const name of [
      'Amount',
      'Meter',
      'ToneBadge',
      'ExampleChips',
      'ReferencePicker',
      'SettingsFold',
      'VerdictHeader',
    ]) {
      expect(names).toContain(name);
    }
  });
});

describe('a literal that states a value', () => {
  // An invoice that may or may not be paid, and the state of its review, a
  // choice; neither states a verdict, so only the literal rule is at work.
  const invoice: RunField = {
    kind: 'object',
    name: 'invoice',
    required: true,
    fields: [
      { kind: 'text', name: 'reference', required: true, hints: { part: 'title' } },
      { kind: 'boolean', name: 'paid', required: false },
      {
        kind: 'enum',
        name: 'review_state',
        required: true,
        options: ['on_hold', 'cleared'],
        optionDetails: [
          { value: 'on_hold', label: 'Held for review' },
          { value: 'cleared', label: 'Cleared' },
        ],
      },
    ],
  } as RunField;
  const header = (eyebrow: unknown, rest: Spec['elements'] = {}, order: string[] = []) =>
    page(
      {
        head: {
          type: 'ResultHeader',
          props: { eyebrow, title: { $template: 'Invoice ${/result/reference}' } },
          children: [],
        },
        ...rest,
      },
      ['head', ...order],
    );

  it('refuses a header eyebrow naming a yes or no the layout never reads', () => {
    expect(layoutProblems({ result: invoice }, header('Paid'))).toContain(
      'head: ResultHeader writes "Paid", which names /result/paid, a yes or no the layout never reads, so it states the same whatever the run returned; replace the word: show the value itself (an MthdsResult at /result/paid), or write the word from it as { "$cond": { "$state": "/result/paid" }, "$then": "<the word when it holds>", "$else": "<the word when it does not>" }',
    );
  });

  it('refuses an option of a choice written as a literal, by its words or its code', () => {
    const problems = (word: string) => layoutProblems({ result: invoice }, header(word));
    expect(problems('Held for review').join('\n')).toContain('names /result/review_state');
    expect(problems('On hold').join('\n')).toContain('names /result/review_state');
  });

  it('accepts the word beside the value it labels, or decided by a $cond on it', () => {
    const labelled = header(
      null,
      {
        f: {
          type: 'Fact',
          props: { label: 'Paid', value: { $state: '/result/paid' } },
          children: [],
        },
      },
      ['f'],
    );
    const decided = header({
      $cond: { $state: '/result/paid', eq: true },
      $then: 'Paid',
      $else: 'Unpaid',
    });
    expect(layoutProblems({ result: invoice }, labelled).join('\n')).not.toContain('names');
    expect(layoutProblems({ result: invoice }, decided).join('\n')).not.toContain('names');
  });

  it('leaves a title that names no member, and configuration that happens to match, alone', () => {
    const spec = header(
      'Review the invoice',
      {
        s: { type: 'Section', props: { title: 'Paid in full?' }, children: [] },
        b: { type: 'Badge', props: { text: 'Draft', variant: 'cleared' }, children: [] },
      },
      ['s', 'b'],
    );
    expect(layoutProblems({ result: invoice }, spec).join('\n')).not.toContain('names');
  });

  it("refuses the word in a $cond's branch when the condition reads another member", () => {
    const spec = header({
      $cond: { $state: '/result/review_state', eq: 'cleared' },
      $then: 'Paid',
      $else: 'Waiting',
    });
    expect(layoutProblems({ result: invoice }, spec).join('\n')).toContain('names /result/paid');
  });

  it('accepts the word on an element whose own visible condition reads the value', () => {
    const spec = header(
      null,
      {
        b: {
          type: 'Badge',
          props: { text: 'Paid' },
          visible: { $state: '/result/paid', eq: true },
          children: [],
        },
      },
      ['b'],
    );
    expect(layoutProblems({ result: invoice }, spec).join('\n')).not.toContain('names');
  });

  it('accepts a label beside the value it reads when an unread choice has an option of that name', () => {
    const settled: RunField = {
      ...invoice,
      fields: [
        ...(invoice as { fields: RunField[] }).fields,
        {
          kind: 'enum',
          name: 'channel',
          required: true,
          options: ['paid', 'organic'],
        } as RunField,
      ],
    } as RunField;
    const spec = header(
      null,
      {
        f: {
          type: 'Fact',
          props: { label: 'Paid', value: { $state: '/result/paid' } },
          children: [],
        },
      },
      ['f'],
    );
    expect(layoutProblems({ result: settled }, spec).join('\n')).not.toContain('names');
  });

  it('accepts the name of the value an element reads as its label, a figure or a column', () => {
    const scoped: RunField = {
      ...invoice,
      fields: [
        ...(invoice as { fields: RunField[] }).fields,
        { kind: 'number', name: 'total', required: true },
        { kind: 'enum', name: 'scope', required: true, options: ['total', 'partial'] },
        {
          kind: 'list',
          name: 'lines',
          required: true,
          item: {
            kind: 'object',
            name: 'line',
            required: true,
            fields: [
              { kind: 'text', name: 'label', required: true },
              { kind: 'boolean', name: 'paid', required: false },
            ],
          },
        },
      ],
    } as RunField;
    const spec = header(
      null,
      {
        m: {
          type: 'Metric',
          props: { label: 'Total', value: { $state: '/result/total' }, unit: null, format: null },
          children: [],
        },
        t: {
          type: 'DataTable',
          props: {
            path: '/result/lines',
            columns: [
              { path: 'label', label: 'Item' },
              { path: 'paid', label: 'Paid' },
            ],
            caption: null,
          },
          children: [],
        },
      },
      ['m', 't'],
    );
    expect(layoutProblems({ result: scoped }, spec).join('\n')).not.toContain('names');
  });

  it("leaves a Tabs item's value, an identifier nobody reads, alone", () => {
    const spec = header(
      null,
      {
        t: {
          type: 'Tabs',
          props: {
            tabs: [
              { label: 'Lines', value: 'paid' },
              { label: 'History', value: 'review_state' },
            ],
          },
          children: ['one', 'two'],
        },
        one: { type: 'Stack', props: {}, children: [] },
        two: { type: 'Stack', props: {}, children: [] },
      },
      ['t'],
    );
    expect(layoutProblems({ result: invoice }, spec).join('\n')).not.toContain('names');
  });
});
