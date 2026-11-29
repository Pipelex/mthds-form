import type { Spec } from '@json-render/core';
import { defineCatalog } from '@json-render/core';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { frameCatalog } from '../catalog';
import { generativeSchema } from '../schema';
import { formatProblems, validateAgainstCatalog, type ValidationCatalog } from '../validate';

/**
 * The check a host runs on a layout before it renders it, beside `layoutFits`.
 *
 * A model writes the layout, so every rule here exists because a run broke it:
 * a component the catalog does not have, a prop it does not take, a literal of
 * the wrong type, a `Tabs` whose panels do not match its tabs, a heading order
 * that reads as a skipped section. The specs are written by hand because each
 * is the smallest shape that trips one rule - the corpus is what proves the
 * validator accepts the layouts we actually captured.
 */

describe('the validator', () => {
  it('rejects an unknown component, an unknown prop and a bad literal', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'sideways' }, children: ['a', 'b'] },
        a: { type: 'Carousel', props: {}, children: [] },
        b: { type: 'Heading', props: { text: 'x', size: 'xl' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    const text = formatProblems(verdict.problems);
    expect(text).toContain('unknown component type "Carousel"');
    expect(text).toContain('Heading has no prop "size"');
    expect(text).toContain('Stack.direction');
  });

  it('wants one child per tab or step, two per split, and no Button as a panel', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: { type: 'Split', props: { ratio: '1:2' }, children: ['tabs', 'steps', 'x'] },
        tabs: {
          type: 'Tabs',
          props: {
            tabs: [
              { label: 'A', value: 'a' },
              { label: 'B', value: 'b' },
            ],
          },
          children: ['a'],
        },
        steps: { type: 'Steps', props: { steps: ['One', 'Two'] }, children: ['a', 'run'] },
        a: { type: 'Stack', props: {}, children: [] },
        x: { type: 'Stack', props: {}, children: [] },
        run: { type: 'Button', props: { label: 'Run' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    const text = formatProblems(verdict.problems);
    expect(text).toContain('Tabs declares 2 panels but has 1 child');
    expect(text).toContain('Steps has a Button as a direct child');
    expect(text).toContain('Split takes exactly 2 children (left, right)');
  });

  it('refuses a heading that skips a level, in render order', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: {}, children: ['title', 'section', 'sub'] },
        title: { type: 'Heading', props: { text: 'Trip', level: 'h1' }, children: [] },
        section: { type: 'Heading', props: { text: 'Where', level: 'h3' }, children: [] },
        sub: { type: 'Heading', props: { text: 'Fine', level: 'h4' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    const text = formatProblems(verdict.problems);
    expect(text).toContain('[section] h3 jumps after h1');
    expect(text).not.toContain('[sub]');
  });

  it('refuses an icon the catalog does not name', () => {
    const verdict = validateAgainstCatalog({
      root: 'i',
      elements: { i: { type: 'Icon', props: { name: 'Unicorn' }, children: [] } },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('Icon.name');
  });

  it('accepts a bound prop where a literal would be the wrong type', () => {
    const verdict = validateAgainstCatalog({
      root: 'h',
      elements: {
        h: {
          type: 'Heading',
          props: { text: { $state: '/result/name' }, level: 'h1' },
          children: [],
        },
      },
    });
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('refuses an element that omits a prop the component requires', () => {
    const verdict = validateAgainstCatalog({
      root: 'h',
      elements: { h: { type: 'Heading', props: {}, children: [] } },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('Heading is missing required prop "text"');
  });

  /**
   * An element the root never reaches is a branch the model wrote and forgot to
   * attach. `stream.ts` keeps it in the JSONL on purpose so this can say so.
   */
  it('refuses an element the root does not reach', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'vertical' }, children: [] },
        stranded: { type: 'Heading', props: { text: 'Nobody sees me' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('not reachable');
  });

  /**
   * The renderer walks children to paint the page, so a cycle is a stack
   * overflow in the host rather than an odd-looking page. json-render's own
   * `validateSpec` accepts one without a word.
   */
  it('refuses an element that is its own descendant', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: { page: { type: 'Stack', props: { direction: 'vertical' }, children: ['page'] } },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('is its own descendant');
  });
});

/**
 * The `on` field, which the prop checks above never reach.
 *
 * A layout says as much through its event bindings as through its props, and
 * both directions of getting them wrong are silent: an action nothing handles
 * renders a button that does nothing, and a state write into a tree the host
 * owns puts a value in the run payload that the person never entered.
 */
describe('the actions a layout binds', () => {
  // Cast, because half of these are shapes the type forbids and the runtime
  // still receives: a stored layout is JSON a model wrote, not a value this
  // package constructed.
  const withPress = (press: unknown): Spec =>
    ({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'vertical' }, children: ['title', 'cta'] },
        title: { type: 'Heading', props: { text: 'Plan the trip', level: 'h1' }, children: [] },
        cta: { type: 'Cta', props: { label: 'Plan my trip' }, children: [], on: { press } },
      },
    }) as unknown as Spec;

  it('accepts the pair an input page ends on', () => {
    const verdict = validateAgainstCatalog(
      withPress([{ action: 'validateForm' }, { action: 'run' }]),
    );
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('refuses an action no catalog and no runtime has', () => {
    const verdict = validateAgainstCatalog(withPress([{ action: 'runMethod' }]));
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('unknown action "runMethod"');
  });

  it('refuses a write into the inputs the person fills', () => {
    const verdict = validateAgainstCatalog(
      withPress([
        { action: 'setState', params: { statePath: '/inputs/request/currency', value: 'EUR' } },
        { action: 'run' },
      ]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('a layout may not write into /inputs');
  });

  it('refuses a write into the result the run fills', () => {
    const verdict = validateAgainstCatalog(
      withPress({ action: 'pushState', params: { statePath: '/result/lines', value: {} } }),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('a layout may not write into /result');
  });

  it("leaves the layout's own scratch state alone", () => {
    const verdict = validateAgainstCatalog(
      withPress([{ action: 'setState', params: { statePath: '/activeTab', value: 'stay' } }]),
    );
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  /**
   * The ban covers every destination an action writes, not the one parameter
   * named `statePath` on the three obvious writers. `validateForm` writes its
   * verdict at its own `statePath`; `pushState` clears a second path after it
   * appends; and the runtime supplies a missing leading slash rather than
   * refusing the path, so `inputs/city` is `/inputs/city` by the time it is
   * written. Each of these reached `/inputs` past a check that read only
   * `setState`'s, `pushState`'s and `removeState`'s `statePath`.
   */
  it('refuses a validateForm whose verdict would land in the inputs', () => {
    const verdict = validateAgainstCatalog(
      withPress([{ action: 'validateForm', params: { statePath: '/inputs/city' } }]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'calls validateForm on "/inputs/city": a layout may not write into /inputs',
    );
  });

  it('refuses a pushState that clears an input on the way', () => {
    const verdict = validateAgainstCatalog(
      withPress([
        {
          action: 'pushState',
          params: { statePath: '/draft/tags', value: 'x', clearStatePath: '/inputs/city' },
        },
      ]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'calls pushState with clearStatePath "/inputs/city": a layout may not write into /inputs',
    );
  });

  it('judges a destination with the leading slash the runtime will give it', () => {
    const verdict = validateAgainstCatalog(
      withPress([{ action: 'setState', params: { statePath: 'inputs/city', value: 'Lyon' } }]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('a layout may not write into /inputs');
  });

  it('refuses a destination that is computed rather than named', () => {
    const verdict = validateAgainstCatalog(
      withPress([{ action: 'setState', params: { statePath: { $state: '/target' }, value: 1 } }]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('not a literal string');
  });

  it('lets validateForm write its verdict where the runtime puts it by default', () => {
    const verdict = validateAgainstCatalog(
      withPress([
        { action: 'validateForm', params: { statePath: '/formValidation' } },
        { action: 'run' },
      ]),
    );
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });
});

/**
 * The doors the walk over `on` never saw. json-render fires a `watch`'s
 * bindings when the state at its key changes, with no event and no person in
 * between, and applies any binding's `onSuccess` and `onError` after the
 * handler returns or throws - a `set` there writes each key straight into the
 * state with no handler between, and an `action` there is a binding of its
 * own, run through the same executor. Each of these reached `/inputs` past a
 * ban that read `on` alone.
 */
describe('a binding that sits off the event path', () => {
  const page = (cta: Record<string, unknown>): Spec =>
    ({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'vertical' }, children: ['title', 'cta'] },
        title: { type: 'Heading', props: { text: 'Plan the trip', level: 'h1' }, children: [] },
        cta: { type: 'Cta', props: { label: 'Plan my trip' }, children: [], ...cta },
      },
    }) as unknown as Spec;
  const withPress = (press: unknown): Spec => page({ on: { press } });
  const withWatch = (watch: unknown): Spec => page({ watch });

  it('refuses a watch that writes into the inputs', () => {
    const verdict = validateAgainstCatalog(
      withWatch({
        '/inputs/request/country': {
          action: 'setState',
          params: { statePath: '/inputs/request/city', value: '' },
        },
      }),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'watch./inputs/request/country calls setState on "/inputs/request/city": a layout may not write into /inputs',
    );
  });

  it('refuses a watch bound to an action nothing handles', () => {
    const verdict = validateAgainstCatalog(
      withWatch({ '/inputs/request/country': [{ action: 'loadCities' }] }),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'watch./inputs/request/country names the unknown action "loadCities"',
    );
  });

  it("lets a watch keep the layout's own scratch state", () => {
    const verdict = validateAgainstCatalog(
      withWatch({
        '/inputs/request/country': {
          action: 'setState',
          params: { statePath: '/ui/cityOptions', value: [] },
        },
      }),
    );
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('refuses an onSuccess that sets an input', () => {
    const verdict = validateAgainstCatalog(
      withPress([
        { action: 'validateForm', onSuccess: { set: { '/inputs/request/city': 'Lyon' } } },
      ]),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'on.press.onSuccess sets "/inputs/request/city": a layout may not write into /inputs',
    );
  });

  it('refuses an onError that sets the result, with the slash the runtime supplies', () => {
    const verdict = validateAgainstCatalog(
      withPress({ action: 'run', onError: { set: { 'result/error': '$error.message' } } }),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'on.press.onError sets "result/error": a layout may not write into /result',
    );
  });

  it('holds a chained action to the name check and the ban', () => {
    const unknown = validateAgainstCatalog(
      withPress({ action: 'validateForm', onSuccess: { action: 'runMethod' } }),
    );
    expect(unknown.ok).toBe(false);
    expect(formatProblems(unknown.problems)).toContain(
      'on.press.onSuccess names the unknown action "runMethod"',
    );

    const write = validateAgainstCatalog(
      withPress({
        action: 'validateForm',
        onSuccess: {
          action: 'setState',
          params: { statePath: '/inputs/request/city', value: 'Lyon' },
        },
      }),
    );
    expect(write.ok).toBe(false);
    expect(formatProblems(write.problems)).toContain(
      'on.press.onSuccess calls setState on "/inputs/request/city": a layout may not write into /inputs',
    );
  });

  it('follows a chain as far as it goes', () => {
    const verdict = validateAgainstCatalog(
      withPress({
        action: 'validateForm',
        onSuccess: { action: 'run', onError: { set: { '/inputs/request/city': '' } } },
      }),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'on.press.onSuccess.onError sets "/inputs/request/city": a layout may not write into /inputs',
    );
  });

  it('accepts callbacks that stay out of the trees the host fills', () => {
    const verdict = validateAgainstCatalog(
      withPress([
        { action: 'validateForm', onSuccess: { set: { '/ui/validated': true } } },
        {
          action: 'run',
          onError: {
            action: 'setState',
            params: { statePath: '/ui/error', value: '$error.message' },
          },
        },
      ]),
    );
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('names a callback or a watch that is not the shape the runtime reads', () => {
    const callback = validateAgainstCatalog(withPress({ action: 'run', onSuccess: 'done' }));
    expect(callback.ok).toBe(false);
    expect(formatProblems(callback.problems)).toContain('on.press.onSuccess must be an object');

    const watch = validateAgainstCatalog(withWatch([{ action: 'run' }]));
    expect(watch.ok).toBe(false);
    expect(formatProblems(watch.problems)).toContain('"watch" must be an object');
  });
});

/**
 * The other door to a dead button. A `Cta` emits `press` and nothing else, so
 * `on.click` bound to a perfectly good `run` never fires - and the action check
 * alone, which reads the name and not the event, accepted the page. The
 * events a component emits are what its definition declares, so the check is
 * the same for every catalog.
 */
describe('the event a layout binds', () => {
  const bound = (type: string, event: string, props: Record<string, unknown>): Spec =>
    ({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'vertical' }, children: ['title', 'el'] },
        title: { type: 'Heading', props: { text: 'Plan the trip', level: 'h1' }, children: [] },
        el: { type, props, children: [], on: { [event]: [{ action: 'run' }] } },
      },
    }) as unknown as Spec;

  it('must be one the component emits', () => {
    const verdict = validateAgainstCatalog(bound('Cta', 'click', { label: 'Plan my trip' }));
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      '[el] on.click: Cta never emits "click" (it emits: press)',
    );
  });

  it('is refused on a component that emits nothing', () => {
    const verdict = validateAgainstCatalog(bound('Stack', 'press', {}));
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('[el] on.press: Stack emits no events');
  });

  it('is accepted when the component declares it', () => {
    const verdict = validateAgainstCatalog(bound('Cta', 'press', { label: 'Plan my trip' }));
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });
});

/**
 * A run is billed, so it starts from a deliberate gesture and from nothing
 * else: a press of a button, or Enter in a field, which is how a plain form
 * submits. A `Select` whose `on.change` ran the method started a billed run at
 * every edit, and a `watch` at every change of the state, with no gesture at
 * all. And a run in a chain is never deliberate: json-render applies a chain
 * after a handler alone, so one after `validateForm` never fires, and one
 * after a run starts a second run as the first settles.
 */
describe('where a layout may start a run', () => {
  const SELECT = {
    label: 'Pace',
    name: 'pace',
    options: ['slow', 'fast'],
    placeholder: null,
    value: { $bindState: '/inputs/pace' },
    checks: null,
    validateOn: null,
  };
  const INPUT = {
    label: 'City',
    name: 'city',
    type: null,
    placeholder: null,
    value: { $bindState: '/inputs/city' },
    checks: null,
    validateOn: null,
  };
  const page = (type: string, props: Record<string, unknown>, extra: Record<string, unknown>) =>
    ({
      root: 'page',
      elements: {
        page: { type: 'Stack', props: { direction: 'vertical' }, children: ['title', 'el'] },
        title: { type: 'Heading', props: { text: 'Plan the trip', level: 'h1' }, children: [] },
        el: { type, props, children: [], ...extra },
      },
    }) as unknown as Spec;
  const messages = (spec: Spec) =>
    validateAgainstCatalog(spec).problems.map((problem) => problem.message);

  it('is refused under an event that fires as the person edits or moves', () => {
    expect(messages(page('Select', SELECT, { on: { change: [{ action: 'run' }] } }))).toContain(
      'on.change runs the method on "change", which fires as the person edits or moves through the page; a run is billed, so it starts only from a deliberate gesture: bind it under "press" or "submit".',
    );
    expect(messages(page('Input', INPUT, { on: { blur: { action: 'run' } } }))).toContain(
      'on.blur runs the method on "blur", which fires as the person edits or moves through the page; a run is billed, so it starts only from a deliberate gesture: bind it under "press" or "submit".',
    );
  });

  it('is refused under a watch, which fires with no gesture at all', () => {
    expect(
      messages(page('Select', SELECT, { watch: { '/inputs/pace': { action: 'run' } } })),
    ).toContain(
      'watch./inputs/pace runs the method when the state changes, with no gesture at all; a run is billed, so it starts only from a deliberate gesture: bind it under "press" or "submit".',
    );
  });

  it('is refused in a chain, after a run or after anything else', () => {
    const cta = { label: 'Plan my trip' };
    expect(
      messages(page('Cta', cta, { on: { press: { action: 'run', onError: { action: 'run' } } } })),
    ).toContain(
      'on.press.onError chains a run after another action, which either never fires or starts a second billed run as the first settles; bind run directly under "press" or "submit".',
    );
    expect(
      messages(
        page('Cta', cta, {
          on: { press: { action: 'validateForm', onSuccess: { action: 'run' } } },
        }),
      ),
    ).toContain(
      'on.press.onSuccess chains a run after another action, which either never fires or starts a second billed run as the first settles; bind run directly under "press" or "submit".',
    );
  });

  it('is accepted under a press, and under a submit, which is Enter in a field', () => {
    const press = validateAgainstCatalog(
      page('Cta', { label: 'Plan my trip' }, { on: { press: [{ action: 'run' }] } }),
    );
    expect(press.ok, formatProblems(press.problems)).toBe(true);
    const submit = validateAgainstCatalog(
      page('Input', INPUT, { on: { submit: [{ action: 'validateForm' }, { action: 'run' }] } }),
    );
    expect(submit.ok, formatProblems(submit.problems)).toBe(true);
  });
});

/**
 * An expression on a prop whose values are a fixed set.
 *
 * `{ "$template": "script" }` carries no interpolation, so json-render resolves
 * it to the literal string `script` - and the expression arm skipped the prop's
 * own schema entirely, so the string never met the union that declared it. A
 * renderer that trusted the declared union turned that into a DOM tag name, and
 * a server-rendered host emitted `<script>` from a layout both gates accepted.
 */
describe('an expression where a name belongs', () => {
  const heading = (level: unknown): Spec =>
    ({
      root: 'h',
      elements: { h: { type: 'Heading', props: { text: 'Plan the trip', level }, children: [] } },
    }) as unknown as Spec;

  it('refuses a $template standing in for a heading level', () => {
    const verdict = validateAgainstCatalog(heading({ $template: 'script' }));
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('must be written as a literal');
  });

  it('refuses a $state standing in for a heading level', () => {
    expect(validateAgainstCatalog(heading({ $state: '/result/tag' })).ok).toBe(false);
  });

  it('still accepts the literal names, and an expression where a value belongs', () => {
    expect(validateAgainstCatalog(heading('h1')).ok).toBe(true);
    const bound = validateAgainstCatalog({
      root: 'h',
      elements: {
        h: {
          type: 'Heading',
          props: { text: { $state: '/result/name' }, level: 'h1' },
          children: [],
        },
      },
    });
    expect(bound.ok, formatProblems(bound.problems)).toBe(true);
  });
});

/**
 * A `Picture` names the image it shows literally, as a hatch names its field:
 * the fit check resolves `path` as written, through the repeat above it, and
 * an image is a file the kind check will not read into a prop. Written as an
 * expression, it passed this check alone and resolved at render time to
 * whatever the expression held - a url where a path belongs, or nothing.
 */
describe('the path a Picture shows', () => {
  const picture = (path: unknown): Spec =>
    ({
      root: 'p',
      elements: { p: { type: 'Picture', props: { path, alt: null, aspect: null }, children: [] } },
    }) as unknown as Spec;

  it('is refused as an expression, in the words a hatch is refused in', () => {
    const verdict = validateAgainstCatalog(
      picture({ $state: '/result/cover' }),
      frameCatalog('result'),
    );
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      "Picture.path must be a literal string - absolute, or the item's field name inside a repeat - never an expression.",
    );
  });

  it('is accepted written literally', () => {
    // The page-level rules (one h1) are about a whole page, not this element.
    const verdict = validateAgainstCatalog(picture('/result/cover'), frameCatalog('result'));
    expect(verdict.problems.filter((p) => p.message.startsWith('Picture'))).toEqual([]);
  });
});

/**
 * An expression standing for a whole object inside a prop. The literal check
 * reads `{ $state: ... }` as the object itself and raises its issues at the
 * object's members, under the expression rather than at it, so a filter that
 * looked only at the issue's own path refused a binding json-render resolves.
 */
describe('an expression standing for an object inside a prop', () => {
  it('is accepted, as json-render resolves it', () => {
    const verdict = validateAgainstCatalog({
      root: 't',
      elements: {
        t: {
          type: 'Tabs',
          props: { tabs: [{ $state: '/state/first' }, { label: 'Later', value: 'later' }] },
          children: ['a', 'b'],
        },
        a: { type: 'Text', props: { text: 'One' }, children: [] },
        b: { type: 'Text', props: { text: 'Two' }, children: [] },
      },
    } as unknown as Spec);
    expect(verdict.problems.filter((p) => p.message.startsWith('Tabs.tabs'))).toEqual([]);
  });

  it('still refuses a literal object missing a member', () => {
    const verdict = validateAgainstCatalog({
      root: 't',
      elements: {
        t: {
          type: 'Tabs',
          props: { tabs: [{ label: 'Now' }, { label: 'Later', value: 'later' }] },
          children: [],
        },
      },
    } as unknown as Spec);
    expect(formatProblems(verdict.problems)).toContain('Tabs.tabs');
  });
});

/**
 * The gate's own promise, which docs/generative-ui.md states in as many words:
 * it answers with problems, not exceptions. A host calls it to decide whether
 * rendering is safe, so a throw is the one answer it cannot use - it arrives
 * instead of the `no` that would have triggered the fallback.
 */
describe('a spec malformed in a way json-render itself throws on', () => {
  it.each([
    ['a null repeat', { root: 'a', elements: { a: { type: 'Text', props: {}, repeat: null } } }],
    [
      'children that are not a list',
      { root: 'a', elements: { a: { type: 'Text', props: {}, children: 5 } } },
    ],
    ['props that are not an object', { root: 'a', elements: { a: { type: 'Text', props: 5 } } }],
    ['a null element', { root: 'a', elements: { a: null } }],
    ['no elements map at all', { root: 'a' }],
  ])('answers no rather than throwing: %s', (_name, spec) => {
    const verdict = validateAgainstCatalog(spec as unknown as Spec);
    expect(verdict.ok).toBe(false);
    expect(verdict.problems.length).toBeGreaterThan(0);
  });
});

/**
 * Every walk in the gate recurses, so a deep enough chain overflowed the stack
 * inside the check that exists to keep a layout from reaching the renderer. The
 * cap is what makes the verdict the layout's own rather than the engine's: the
 * same bytes answer the same way under node and in a browser.
 */
describe('a layout nested deeper than the entry renders', () => {
  const chain = (length: number): Spec => {
    const elements: Record<string, unknown> = {
      page: { type: 'Stack', props: {}, children: ['title', 'e0'] },
      title: { type: 'Heading', props: { text: 'Plan the trip', level: 'h1' }, children: [] },
    };
    for (let index = 0; index < length; index += 1) {
      elements[`e${index}`] = {
        type: 'Text',
        props: { text: 'x' },
        children: index + 1 < length ? [`e${index + 1}`] : [],
      };
    }
    return { root: 'page', elements } as unknown as Spec;
  };

  it('refuses it, and says so in the layout’s own terms', () => {
    const verdict = validateAgainstCatalog(chain(9000));
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('deep');
  });

  it('does not throw where it used to overflow', () => {
    expect(() => validateAgainstCatalog(chain(9000))).not.toThrow();
  });

  it('leaves a chain of an ordinary depth alone', () => {
    expect(validateAgainstCatalog(chain(40)).ok).toBe(true);
  });
});

/**
 * The containers that take a fixed number of children, and drop the rest in
 * silence. `Workspace` destructures two and the product rules say two, and
 * nothing said so where a layout is judged: a third child rendered nowhere.
 */
describe('a container with a fixed number of children', () => {
  const panel = { type: 'Stack', props: {}, children: [] };

  it('refuses a Workspace with a third child, as it refuses a Split', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: { type: 'Workspace', props: {}, children: ['work', 'rail', 'more'] },
        work: panel,
        rail: panel,
        more: panel,
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      'Workspace takes exactly 2 children (work, rail); this one has 3',
    );
  });
});

/**
 * A `Heading` is not the only element that renders one. A Hero's headline is
 * an h1, a Section's and a Rail's title an h2, a titled Card's an h3 - and the
 * check used to count Heading elements alone, so a page with no h1 passed, as
 * the slide designer's did, and a Hero over a titled Card was a jump from h1
 * to h3 that nothing saw before the a11y gate. The product components count
 * at the level their descriptions state, where they render.
 */
describe('the headings the product components render', () => {
  const stack = (children: string[]) => ({ type: 'Stack', props: {}, children });

  it('counts a Hero as the h1, and a Section and a Rail as h2s under it', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['hero', 'work', 'rail']),
        hero: { type: 'Hero', props: { headline: 'Plan a trip' }, children: [] },
        work: { type: 'Section', props: { title: 'Where' }, children: ['fine'] },
        fine: { type: 'Heading', props: { text: 'Dates', level: 'h3' }, children: [] },
        rail: { type: 'Rail', props: { title: 'Your trip' }, children: [] },
      },
    });
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('refuses a page with no h1', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['work']),
        work: { type: 'Section', props: { title: 'Where' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('[page] the page has no h1');
  });

  it('refuses a second h1, whichever element renders it', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['hero', 'title']),
        hero: { type: 'Hero', props: { headline: 'Plan a trip' }, children: [] },
        title: { type: 'Heading', props: { text: 'Plan a trip', level: 'h1' }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(
      "[title] a second h1 (h1, after Hero's h1 at [hero])",
    );
  });

  it("refuses a titled Card straight under the h1, and accepts one under a Section's h2", () => {
    const card = { type: 'Card', props: { title: 'Budget' }, children: [] };
    const jumped = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['hero', 'card']),
        hero: { type: 'Hero', props: { headline: 'Plan a trip' }, children: [] },
        card,
      },
    });
    expect(formatProblems(jumped.problems)).toContain("[card] Card's h3 jumps after Hero's h1");
    const nested = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['hero', 'work']),
        hero: { type: 'Hero', props: { headline: 'Plan a trip' }, children: [] },
        work: { type: 'Section', props: { title: 'Money' }, children: ['card'] },
        card,
      },
    });
    expect(nested.ok, formatProblems(nested.problems)).toBe(true);
  });

  it('counts a Card as a heading only when it has a title', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: stack(['hero', 'card']),
        hero: { type: 'Hero', props: { headline: 'Plan a trip' }, children: [] },
        card: { type: 'Card', props: { description: 'No title' }, children: [] },
      },
    });
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });
});

/**
 * A choice with nothing in it is not one a person can make: a blank dropdown
 * row, a blank pill. The renderer under `Select` cannot even hold one - its
 * primitive throws on an empty value - so the fallback it carried wrote a
 * value the descriptor's enum never listed, and the run gate then refused the
 * run naming a value the person never saw. The refusal moves upstream, to the
 * definition every renderer reads.
 */
describe('a choice with an empty option', () => {
  it.each(['Select', 'Radio', 'Segmented'])('is refused on a %s', (type) => {
    const verdict = validateAgainstCatalog({
      root: 'choice',
      elements: {
        choice: {
          type,
          props: { label: 'Pace', name: 'pace', options: ['', 'slow'] },
          children: [],
        },
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain(`${type}.options`);
  });
});

/**
 * What a component renders is read off the catalog under validation, never
 * off the component's name: a host may call something `Card` that renders no
 * heading, and a vocabulary with neither a `Heading` nor a component that
 * renders an h1 could never satisfy a demand for one.
 */
describe('a host catalog of its own', () => {
  const host = defineCatalog(generativeSchema, {
    components: {
      Page: { props: z.object({}), slots: ['default'], description: 'A page.' },
      PageTitle: {
        props: z.object({ text: z.string() }),
        slots: [],
        description: 'The title; it renders as an h1.',
      },
      Card: {
        props: z.object({ title: z.string().nullable() }),
        slots: ['default'],
        description: 'A box that renders no heading at all.',
      },
    },
    actions: {},
  });
  const parts: Spec['elements'] = {
    title: { type: 'PageTitle', props: { text: 'Plan a trip' }, children: [] },
    card: { type: 'Card', props: { title: 'Budget' }, children: [] },
  };
  const spec = (children: string[]): Spec => ({
    root: 'page',
    elements: {
      page: { type: 'Page', props: {}, children },
      ...Object.fromEntries(children.map((child) => [child, parts[child]])),
    },
  });

  it("is held to what its schemas say, and to nothing this entry's components render", () => {
    // No h1 is asked for, since nothing in the vocabulary can render one; and
    // a Card that shares a name with this entry's renders no h3.
    const verdict = validateAgainstCatalog(spec(['card']), host);
    expect(verdict.ok, formatProblems(verdict.problems)).toBe(true);
  });

  it('is held to the renderings it declares', () => {
    // Spelled out rather than spread: a `defineCatalog` result carries a
    // `_specType` getter that throws when read.
    const declaring: ValidationCatalog = {
      componentNames: host.componentNames,
      data: host.data,
      renders: {
        PageTitle: { heading: { level: 1 } },
        Card: { heading: { level: 3, when: 'title' } },
      },
    };
    const jumped = validateAgainstCatalog(spec(['title', 'card']), declaring);
    expect(formatProblems(jumped.problems)).toContain(
      "[card] Card's h3 jumps after PageTitle's h1",
    );
    const untitled = validateAgainstCatalog(spec(['card']), declaring);
    expect(formatProblems(untitled.problems)).toContain(
      '[page] the page has no h1: exactly one, as the heading a PageTitle renders.',
    );
  });
});

describe('a component a page has one of', () => {
  it("refuses a ResultHeader beside a VerdictHeader, or a second VerdictHeader: each renders the result's header", () => {
    const head = { type: 'ResultHeader', props: { title: 'Trip' }, children: [] };
    const verdictHeader = {
      type: 'VerdictHeader',
      props: { path: '/result/verdict', title: 'Trip', eyebrow: null, subtitle: null },
      children: [],
    };
    const both = validateAgainstCatalog(
      {
        root: 'page',
        elements: {
          page: { type: 'Stack', props: {}, children: ['head', 'verdict'] },
          head,
          verdict: verdictHeader,
        },
      },
      frameCatalog('result'),
    );
    expect(both.ok).toBe(false);
    expect(formatProblems(both.problems)).toContain(
      "[verdict] a second h1 (VerdictHeader's h1, after ResultHeader's h1 at [head])",
    );
    const twice = validateAgainstCatalog(
      {
        root: 'page',
        elements: {
          page: { type: 'Stack', props: {}, children: ['one', 'two'] },
          one: verdictHeader,
          two: verdictHeader,
        },
      },
      frameCatalog('result'),
    );
    expect(formatProblems(twice.problems)).toContain('[two] a second VerdictHeader (after [one])');
  });

  it("refuses an AppBar or a Footer, whose chrome is the host shell's own now", () => {
    const verdict = validateAgainstCatalog({
      root: 'bar',
      elements: { bar: { type: 'AppBar', props: { app: 'Trips' }, children: [] } },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toContain('AppBar');
  });
});

/**
 * An object is an expression to json-render only when its key holds what the
 * runtime resolves - a text under `$state`, `true` under `$index`, a `$cond`
 * beside both branches - so `{ "$state": 7 }` renders as the literal object
 * it is, and the literal check holds it to the prop's schema.
 */
describe('an object that carries an expression key without being an expression', () => {
  const heading = (text: unknown): Spec => ({
    root: 'h',
    elements: { h: { type: 'Heading', props: { text, level: 'h1' }, children: [] } },
  });

  it.each([{ $state: 7 }, { $index: 1 }, { $cond: { $state: '/ui/on' } }, { $template: 3 }])(
    'is read as the literal it renders as: %j',
    (value) => {
      const verdict = validateAgainstCatalog(heading(value));
      expect(verdict.ok).toBe(false);
      expect(formatProblems(verdict.problems)).toContain('Heading.text');
    },
  );

  it('is still an expression when its key holds what the runtime resolves', () => {
    expect(validateAgainstCatalog(heading({ $state: '/ui/title' })).ok).toBe(true);
  });
});

/**
 * A prop whose values are a fixed set takes a literal alone, and so does one
 * nested inside a prop: a `DataTable` column's `format` written as an
 * expression is refused as a top-level closed prop is.
 */
describe('a closed vocabulary nested inside a prop', () => {
  it('is refused when it is written as an expression', () => {
    const spec: Spec = {
      root: 't',
      elements: {
        t: {
          type: 'DataTable',
          props: {
            path: '/result/rows',
            columns: [{ path: 'when', label: 'When', format: { $state: '/ui/format' } }],
            caption: null,
          },
          children: [],
        },
      },
    };
    const verdict = validateAgainstCatalog(spec);
    expect(formatProblems(verdict.problems)).toContain(
      'DataTable.columns.0.format is one of a fixed set of names',
    );
  });
});

/**
 * Children in a slot the component does not declare render nothing, and the
 * development warning json-render would print is looked up by a registry the
 * page does not render through, so the check says it instead.
 */
describe('a named slot', () => {
  const slotted = (name: string): Spec => ({
    root: 's',
    elements: {
      s: {
        type: 'Stack',
        props: { direction: 'vertical', gap: null, align: null, justify: null },
        children: [],
        slots: { [name]: ['t'] },
      },
      t: { type: 'Text', props: { text: 'Hello', variant: null }, children: [] },
    },
  });

  it('is refused when its component does not declare it', () => {
    expect(formatProblems(validateAgainstCatalog(slotted('aside')).problems)).toContain(
      'slot "aside", which Stack does not have',
    );
  });

  it('is refused when it is named "default", which is what children are for', () => {
    expect(formatProblems(validateAgainstCatalog(slotted('default')).problems)).toContain(
      'a slot named "default"',
    );
  });
});

/**
 * The checks answer a spec of the wrong shape as such, and a throw inside
 * them on a spec of the right shape as their own failure - never the other
 * way round, which sent a defect in the checks to the repair pass as a slip
 * of the layout's.
 */
describe('a failure of the checks themselves', () => {
  const spec: Spec = {
    root: 't',
    elements: { t: { type: 'Text', props: { text: 'Hello', variant: null }, children: [] } },
  };

  it('is answered as the checks failing, not as a malformed layout', () => {
    const broken = {
      ...frameCatalog('page'),
      get componentNames(): readonly string[] {
        throw new Error('boom');
      },
    } as ValidationCatalog;
    const [problem] = validateAgainstCatalog(spec, broken).problems;
    expect(problem?.message).toMatch(/^the checks failed on this layout \(Error: boom\)/);
  });

  it('names the shape a malformed layout lacks', () => {
    const [problem] = validateAgainstCatalog({
      root: 't',
      elements: { t: { type: 'Text', children: 5 } },
    } as unknown as Spec).problems;
    expect(problem?.message).toBe(
      'the layout is not a well-formed spec: the element "t" has "children" that are not a list',
    );
  });
});
