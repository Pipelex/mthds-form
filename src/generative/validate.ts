import type { Spec } from '@json-render/core';
import { validateSpec } from '@json-render/core';
import type { z } from 'zod';
import { frameCatalog } from './catalog';
import { isExpression } from './expressions';
import { INPUTS_ROOT, RESULT_ROOT } from './paths';
import { checksFailedLine, malformedLine, specMalformation } from './spec-shape';
import { unwrapped } from './zod-definition';
import { hasOwnProp } from '../core/own-property';

/**
 * Whether a spec is one this catalog can render - the check every source
 * passes, whoever wrote it.
 *
 * Three layers, because json-render's own `catalog.validate()` covers only the
 * first two once a catalog has more than one component: it checks the element
 * TYPE against the component names, but `propsOf` degrades to "any record"
 * when several definitions could apply, so a misspelt or invented prop passes.
 * The per-component prop check is therefore this module's, and it has to be
 * expression-aware: a bound prop's raw value is `{ "$state": "/path" }`, which
 * the component's own zod schema (`z.string()`) would reject, so a dynamic
 * expression is accepted wherever the prop EXISTS and a literal is parsed
 * against the prop's schema.
 *
 * The checks are the same whichever catalog a spec was written against; the
 * catalog is a parameter, this entry's own by default, so a host that defines
 * a vocabulary of its own is validated by the same code and not by a copy of
 * it.
 *
 * What a component renders beyond its schema - the heading its title is, the
 * landmark it renders as, the fixed number of children it lays out, the panel
 * per entry of one of its props - is a fact about its renderer that no schema
 * states, so the catalog carries it as `renders`, declared beside the
 * definitions, and the validator reads it off the catalog it is handed rather
 * than assuming it from a component's name, which a host's vocabulary may
 * reuse for something that renders nothing of the kind. This entry's catalog
 * declares its own; a host's declares what its renderers do, or nothing, and
 * is then held only to what its schemas and its `Heading` elements say.
 */

/**
 * What one component renders beyond what its props schema says, and what the
 * validator holds a layout to on that account. Every member is optional: a
 * component with none is held to its schema alone.
 */
export interface ComponentRendering {
  /**
   * The heading its renderer emits, at this level - a `Hero`'s headline is
   * the h1 - and, when it emits one only if a prop is set, the prop: a `Card`
   * renders its `title` as an h3 and nothing when it has none.
   */
  heading?: { level: 1 | 2 | 3 | 4; when?: string };
  /** What it renders as that a page has one of - a landmark, in the words a refusal uses: "the page's banner". */
  once?: string;
  /** The number of children its renderer lays out, dropping the rest in silence, and what they are. */
  children?: { count: number; roles: string };
  /** A panelled container: the prop that lists its panels, one child per entry, and what one is called. */
  panels?: { prop: string; noun: string };
}

/** What the validator reads off a catalog: its names, its definitions, and what its components render. */
export interface ValidationCatalog {
  componentNames: readonly string[];
  /** The catalog's own action names. A `defineCatalog` result carries this already. */
  actionNames?: readonly string[];
  data: unknown;
  /** The schema the catalog was defined against, for the actions its runtime handles without a handler. */
  schema?: { builtInActions?: readonly { name: string }[] };
  /** What each component renders beyond its schema, by component name. Absent, no component renders a heading, a landmark or a fixed set of children. */
  renders?: Readonly<Record<string, ComponentRendering>>;
}

export interface SpecProblem {
  elementKey?: string;
  message: string;
}

export interface SpecVerdict {
  ok: boolean;
  problems: SpecProblem[];
}

/**
 * The components whose `path` the layer resolves as written - the two escape
 * hatches, the `Picture`, which shows a file the kind check will not read
 * into a prop, and the blocks that read the method's meaning off the
 * descriptor at that path - so it is never an expression. The fit check resolves each
 * through the repeat above it; an expression there resolved at render time to
 * whatever it held, past this check.
 */
const LITERAL_PATHS = new Set([
  'MthdsField',
  'MthdsResult',
  'Picture',
  'DataTable',
  'Amount',
  'Meter',
  'ToneBadge',
  'ExampleChips',
  'ReferencePicker',
  'VerdictHeader',
]);

/** The action a generative page hands to the host's `onRun`: the one that starts a billed run. */
const RUN_ACTION = 'run';

/**
 * The events a run may start from: a press of a button, and Enter in a field,
 * which is how a plain form submits. Every other event a control emits fires
 * as the person edits or moves through the page.
 */
const DELIBERATE_EVENTS: readonly string[] = ['press', 'submit'];

/** The value a zod issue path points at inside a prop's raw value. */
function valueAt(value: unknown, path: readonly PropertyKey[]): unknown {
  let at: unknown = value;
  for (const step of path) {
    if (typeof at !== 'object' || at === null) return undefined;
    at = (at as Record<PropertyKey, unknown>)[step];
  }
  return at;
}

/**
 * The closed vocabularies a prop can be declared with, unwrapped through the
 * `.optional()` / `.nullable()` most of them carry.
 *
 * An expression-valued prop skips the literal check below, which is right for a
 * value the host supplies at render - but not for a prop whose whole meaning is
 * that it is one of a fixed set. A `{ "$template": "script" }` carries no
 * interpolation, so json-render resolves it to the literal string `script`,
 * and a renderer that trusted the prop's declared union turned that into a DOM
 * tag name. A closed vocabulary has no dynamic form: if the value is not one of
 * the names, no expression can make it one.
 */
function isClosedVocabulary(schema: z.ZodType): boolean {
  const type = unwrapped(schema)?.type;
  return type === 'enum' || type === 'literal';
}

/**
 * Where inside a prop's value an expression stands for one of a fixed set of
 * names, as the issue path of the member it stands for: a `DataTable`
 * column's `format` written as `{ "$state": ... }` is refused as a top-level
 * closed prop is, rather than passed because it sits one level down. The
 * value is walked beside its schema, through lists and structures; the whole
 * prop is the caller's to judge.
 */
function closedExpressionPaths(
  schema: z.ZodType | undefined,
  value: unknown,
  path: readonly PropertyKey[] = [],
): PropertyKey[][] {
  if (schema === undefined || typeof value !== 'object' || value === null) return [];
  if (path.length > 0 && isExpression(value)) return isClosedVocabulary(schema) ? [[...path]] : [];
  const def = unwrapped(schema);
  if (Array.isArray(value)) {
    return def?.type === 'array'
      ? value.flatMap((entry, index) => closedExpressionPaths(def.element, entry, [...path, index]))
      : [];
  }
  if (def?.type !== 'object' || !def.shape) return [];
  const shape = def.shape;
  return Object.entries(value as Record<string, unknown>).flatMap(([name, member]) =>
    hasOwnProp(shape, name) ? closedExpressionPaths(shape[name], member, [...path, name]) : [],
  );
}

/** The catalog's definition of one component, or nothing for a type it does not have. */
function definitionOf(
  catalog: ValidationCatalog,
  type: string,
): { props?: unknown; events?: unknown; slots?: unknown } | undefined {
  const components = (catalog.data as { components: Record<string, { props?: unknown }> })
    .components;
  // `hasOwnProp`, because the type is model-written and a prototype key would
  // find a function where a definition belongs.
  return hasOwnProp(components, type) ? components[type] : undefined;
}

/** The zod object each component's props are declared with, by component name. */
function propsSchemaOf(catalog: ValidationCatalog, type: string): z.ZodObject | undefined {
  const props = definitionOf(catalog, type)?.props;
  return props && typeof props === 'object' && 'shape' in props
    ? (props as z.ZodObject)
    : undefined;
}

/**
 * The events a component's renderer emits, as its definition declares them -
 * an empty list for a component that emits nothing. `undefined` only for a
 * type the catalog does not have, which section 2 reports on its own.
 */
function eventsOf(catalog: ValidationCatalog, type: string): readonly string[] | undefined {
  const definition = definitionOf(catalog, type);
  if (!definition) return undefined;
  return Array.isArray(definition.events)
    ? definition.events.filter((event): event is string => typeof event === 'string')
    : [];
}

/**
 * The deepest element chain this entry judges.
 *
 * Every walk below recurses, json-render's `validateSpec` included, so a deep
 * enough chain overflows the stack inside the gate: a chain of a thousand
 * elements validates in about no time, six thousand throws. The stack limit is
 * a property of the engine and not of the layout, so without a cap the same
 * stored bytes can pass under node and fail in a browser - and a stored artifact
 * deserves one verdict wherever it is checked. The number is far past any page
 * a person reads and far short of where any engine's stack gives out.
 */
const MAX_ELEMENT_DEPTH = 512;

function childKeysOf(spec: Spec, key: string): string[] {
  const element = spec.elements[key] as { children?: unknown; slots?: unknown } | null | undefined;
  if (!element) return [];
  const children = Array.isArray(element.children) ? (element.children as string[]) : [];
  const slots =
    typeof element.slots === 'object' && element.slots !== null
      ? Object.values(element.slots as Record<string, unknown>).flatMap((slot) =>
          Array.isArray(slot) ? (slot as string[]) : [],
        )
      : [];
  return [...children, ...slots].filter((child) => typeof child === 'string');
}

/**
 * The longest chain of elements in the spec, measured without recursing.
 *
 * Iterative on purpose: a check whose whole job is to catch a walk that
 * overflows must not be able to overflow itself. Post-order with a memo, so it
 * is linear in the tree rather than in its paths, and a back edge is ignored
 * for depth - a cycle is section 1b's to report, not this one's.
 */
function deepestChain(spec: Spec): number {
  const below = new Map<string, number>();
  const onPath = new Set<string>();
  let deepest = 0;
  for (const start of Object.keys(spec.elements)) {
    if (below.has(start)) continue;
    const stack: string[] = [start];
    while (stack.length > 0) {
      const key = stack[stack.length - 1] as string;
      if (below.has(key)) {
        onPath.delete(key);
        stack.pop();
        continue;
      }
      const children = childKeysOf(spec, key).filter((child) => !onPath.has(child));
      const pending = children.filter((child) => !below.has(child));
      if (pending.length > 0) {
        onPath.add(key);
        stack.push(...pending);
        continue;
      }
      below.set(
        key,
        children.reduce((tallest, child) => Math.max(tallest, below.get(child) ?? 0), 0) + 1,
      );
      onPath.delete(key);
      stack.pop();
    }
    deepest = Math.max(deepest, below.get(start) ?? 0);
  }
  return deepest;
}

/**
 * Whether a spec is one this catalog can render.
 *
 * The checks live in `checkAgainstCatalog`; this is the boundary that keeps the
 * documented promise around them - it answers with problems, not exceptions.
 * That promise was not kept: `validateSpec` throws on `repeat: null`, on
 * `children: 5`, on `props: 5`, on a null element and on a missing `elements`
 * map, all of which a model can emit. A host calls this to decide whether it is
 * safe to render, so a throw leaves it with no verdict at the one moment it
 * needs one, and the fallback to the plain form never fires.
 */
export function validateAgainstCatalog(
  spec: Spec,
  // A whole page's vocabulary unless the caller names a frame's: the exported
  // `catalog` also defines the frames' own components, which a whole page
  // must not hold.
  catalog: ValidationCatalog = frameCatalog('page'),
): SpecVerdict {
  const malformed = specMalformation(spec);
  if (malformed !== undefined) {
    return { ok: false, problems: [{ message: malformedLine(malformed) }] };
  }
  return catalogCheck(spec, catalog).verdict;
}

/**
 * The catalog's verdict on a spec already known to have the shape the checks
 * walk, and whether the checks themselves failed on it - said beside the
 * verdict, so no reader has to recognise the failure by its words.
 */
export function catalogCheck(
  spec: Spec,
  catalog: ValidationCatalog,
): { verdict: SpecVerdict; checksFailed: boolean } {
  try {
    return { verdict: checkAgainstCatalog(spec, catalog), checksFailed: false };
  } catch (error) {
    return {
      verdict: { ok: false, problems: [{ message: checksFailedLine(error) }] },
      checksFailed: true,
    };
  }
}

function checkAgainstCatalog(spec: Spec, catalog: ValidationCatalog): SpecVerdict {
  const problems: SpecProblem[] = [];

  // 0. Depth, before anything that recurses - including json-render's own walk.
  const depth = deepestChain(spec);
  if (depth > MAX_ELEMENT_DEPTH) {
    return {
      ok: false,
      problems: [
        {
          message: `the element tree is ${depth} deep; this entry renders at most ${MAX_ELEMENT_DEPTH}.`,
        },
      ],
    };
  }

  // 1. Structure: root, children, misplaced fields, and the elements the root
  //    never reaches. json-render reports an orphan at `warning` severity, so
  //    forwarding errors alone made `checkOrphans` a flag with no effect on the
  //    verdict - while `stream.ts` deliberately keeps an unreachable element in
  //    the JSONL "so a validator can report it". An orphan is a branch of the
  //    page the model wrote and never attached: it renders as nothing at all,
  //    which is exactly the silent half-page the fallback exists for.
  const structure = validateSpec(spec, { checkOrphans: true });
  for (const issue of structure.issues) {
    if (issue.severity === 'error' || issue.code === 'orphaned_element') {
      problems.push({ elementKey: issue.elementKey, message: issue.message });
    }
  }

  // 1b. No element is its own ancestor.
  //
  //     json-render's `validateSpec` guards its OWN walks against a cycle but
  //     reports nothing about one, so `children: ["self"]` passes it in silence.
  //     What follows is not silent: the renderer walks children to paint the
  //     page and recurses until the stack goes. Catching it here is what makes
  //     the fallback fire instead, and it is the reason `repeatBasePathOf` also
  //     carries a `seen` guard of its own - the two predicates are exported
  //     separately, so neither may assume the other ran first.
  const cyclic = new Set<string>();
  const state = new Map<string, 'open' | 'done'>();
  const descend = (key: string): void => {
    const mark = state.get(key);
    if (mark === 'done') return;
    if (mark === 'open') {
      cyclic.add(key);
      return;
    }
    state.set(key, 'open');
    const element = spec.elements[key];
    for (const child of element?.children ?? []) descend(child);
    for (const slot of Object.values(element?.slots ?? {}))
      for (const child of slot) descend(child);
    state.set(key, 'done');
  };
  for (const key of Object.keys(spec.elements)) descend(key);
  for (const key of cyclic) {
    problems.push({
      elementKey: key,
      message: `"${key}" is its own descendant: an element tree may not contain a cycle.`,
    });
  }

  // 2. Every type is in the catalog.
  const known = new Set(catalog.componentNames);
  for (const [key, element] of Object.entries(spec.elements)) {
    if (!known.has(element.type)) {
      problems.push({ elementKey: key, message: `unknown component type "${element.type}"` });
    }
  }

  // 2b. Every named slot is one its component declares. An element's
  //     children in a slot its renderer does not have render nothing at all,
  //     and json-render says so only in a development warning, which it
  //     looks up by the registry object `defineRegistry` returned - and the
  //     page renders through a registry of its own, every renderer wrapped in
  //     a reporting boundary, so that warning never fires. `default` is
  //     never a slot's name: a component's default content is its `children`.
  for (const [key, element] of Object.entries(spec.elements)) {
    const slots = element.slots;
    if (typeof slots !== 'object' || slots === null) continue;
    const definition = definitionOf(catalog, element.type);
    if (!definition) continue;
    const declared = Array.isArray(definition.slots) ? definition.slots : [];
    for (const name of Object.keys(slots)) {
      if (name !== 'default' && declared.includes(name)) continue;
      problems.push({
        elementKey: key,
        message:
          name === 'default'
            ? `"${key}" puts children in a slot named "default"; a component's own content goes in "children".`
            : `"${key}" puts children in slot "${name}", which ${element.type} does not have; its content goes in "children".`,
      });
    }
  }

  // 3. Every prop exists on its component, and every literal parses.
  for (const [key, element] of Object.entries(spec.elements)) {
    const schema = propsSchemaOf(catalog, element.type);
    if (!schema) continue;
    const shape = schema.shape as Record<string, z.ZodType>;
    const props = (element.props ?? {}) as Record<string, unknown>;
    for (const [name, value] of Object.entries(props)) {
      const propSchema = shape[name];
      if (!propSchema) {
        problems.push({
          elementKey: key,
          message: `${element.type} has no prop "${name}" (known: ${Object.keys(shape).join(', ')})`,
        });
        continue;
      }
      if (isExpression(value)) {
        if (LITERAL_PATHS.has(element.type) && name === 'path') {
          problems.push({
            elementKey: key,
            message: `${element.type}.path must be a literal string - absolute, or the item's field name inside a repeat - never an expression.`,
          });
        } else if (isClosedVocabulary(propSchema)) {
          problems.push({
            elementKey: key,
            message: `${element.type}.${name} is one of a fixed set of names, so it must be written as a literal, never as an expression.`,
          });
        }
        continue;
      }
      for (const at of closedExpressionPaths(propSchema, value)) {
        problems.push({
          elementKey: key,
          message: `${element.type}.${name}.${at.map(String).join('.')} is one of a fixed set of names, so it must be written as a literal, never as an expression.`,
        });
      }
      const parsed = propSchema.safeParse(value);
      // json-render resolves an expression wherever it sits in a prop, inside
      // an array or an object included, so an issue raised at a nested
      // expression, or under one (an expression standing for an object draws
      // issues at the object's members), is the literal check misreading it.
      const issues = parsed.success
        ? []
        : parsed.error.issues.filter(
            (issue) =>
              !issue.path.some((_, n) => isExpression(valueAt(value, issue.path.slice(0, n + 1)))),
          );
      if (issues.length > 0) {
        problems.push({
          elementKey: key,
          message: `${element.type}.${name}: ${issues.map((issue) => issue.message).join('; ')}`,
        });
      }
    }
    // A required prop that is absent. Optional ones are `.nullable()` in the
    // shadcn definitions, so "required" here means neither optional nor nullable.
    for (const [name, propSchema] of Object.entries(shape)) {
      if (name in props) continue;
      if (propSchema.safeParse(undefined).success || propSchema.safeParse(null).success) continue;
      problems.push({
        elementKey: key,
        message: `${element.type} is missing required prop "${name}"`,
      });
    }
  }

  // What each component renders beyond its schema, read off the catalog under
  // validation. `hasOwnProp`, because the type is model-written and a
  // prototype key would find a function where a rendering belongs.
  const renders = catalog.renders ?? {};
  const renderingOf = (type: string): ComponentRendering | undefined =>
    hasOwnProp(renders, type) ? renders[type] : undefined;

  // 4. A panelled container has one child per panel, in order. The renderer
  //    would silently show fewer panels than tabs, or a step with nothing in
  //    it; the validator says so instead.
  for (const [key, element] of Object.entries(spec.elements)) {
    const panelled = renderingOf(element.type)?.panels;
    if (!panelled) continue;
    const props = (element.props ?? {}) as Record<string, unknown>;
    const listed = props[panelled.prop];
    if (!Array.isArray(listed)) continue;
    const panels = listed.length;
    const children = element.children?.length ?? 0;
    if (children !== panels) {
      problems.push({
        elementKey: key,
        message: `${element.type} declares ${panels} panel${panels === 1 ? '' : 's'} but has ${children} child${children === 1 ? '' : 'ren'}: exactly one child per ${panelled.noun}, in order.`,
      });
    }
    const runs = (element.children ?? []).filter(
      (child) => spec.elements[child]?.type === 'Button',
    );
    if (runs.length > 0) {
      problems.push({
        elementKey: key,
        message: `${element.type} has a Button as a direct child; a panel is a container (a Stack), and the Button belongs inside the last one.`,
      });
    }
  }
  // 5. Exactly one h1, and heading levels that increase by one, in render
  //    order. The Storybook a11y gate runs axe's `heading-order` at error, and
  //    a page that jumps from h1 to h3 fails it; saying so here makes it a
  //    rejected spec with a re-run rather than a failing story with a fixture
  //    nobody may edit. A `Heading` is not the only element that renders one:
  //    a component renders its title as a heading too, at the level its
  //    rendering declares - which is what its description states to the
  //    model - and the walk counts it where it renders, before its children,
  //    since a title comes first. Counting `Heading` elements alone let a page
  //    with no h1 through, and one with a Hero over a Section over a titled
  //    Card was three headings the check never saw.
  // A Card renders its title as a heading only when it has one; a bound title
  // counts, since it renders whenever the value is set.
  const present = (value: unknown) => value !== undefined && value !== null && value !== '';
  const levels: { key: string; type: string; level: number }[] = [];
  // The elements of each component a page has at most one of, in render order.
  const onlyOnce = new Map<string, { reason: string; keys: string[] }>();
  const seen = new Set<string>();
  const walk = (key: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    const element = spec.elements[key];
    if (!element) return;
    const props = (element.props ?? {}) as Record<string, unknown>;
    const rendering = renderingOf(element.type);
    if (element.type === 'Heading') {
      const level = String(props.level ?? 'h2');
      const match = /^h([1-4])$/.exec(level);
      if (match) levels.push({ key, type: 'Heading', level: Number(match[1]) });
    } else if (rendering?.heading) {
      const rendered = rendering.heading;
      const has = rendered.when === undefined || present(props[rendered.when]);
      if (has) levels.push({ key, type: element.type, level: rendered.level });
    }
    if (rendering?.once !== undefined) {
      const entry = onlyOnce.get(element.type) ?? { reason: rendering.once, keys: [] };
      entry.keys.push(key);
      onlyOnce.set(element.type, entry);
    }
    for (const child of element.children ?? []) walk(child);
    for (const slot of Object.values(element.slots ?? {})) for (const child of slot) walk(child);
  };
  if (spec.root) walk(spec.root);
  const describe = (heading: { type: string; level: number }) =>
    heading.type === 'Heading' ? `h${heading.level}` : `${heading.type}'s h${heading.level}`;
  // Every heading after the first may go deeper than the one before it by
  // one at most, as axe reads it.
  let previous: { type: string; level: number } | undefined;
  for (const heading of levels) {
    if (previous !== undefined && heading.level > previous.level + 1) {
      problems.push({
        elementKey: heading.key,
        message: `${describe(heading)} jumps after ${describe(previous)}: heading levels increase by one, never by more.`,
      });
    }
    previous = heading;
  }
  // One h1, which is the page's title: a page without one has no name for a
  // screen reader to announce, and a page with two has two. A page is asked
  // for one only where its catalog can express one - a `Heading` at level
  // h1, or a component whose rendering declares one - since a vocabulary
  // with neither could never satisfy the rule.
  const firsts = levels.filter((heading) => heading.level === 1);
  const h1Ways = [
    ...(known.has('Heading') ? ['as a Heading at level h1'] : []),
    ...Object.entries(renders)
      .filter(([, rendering]) => rendering.heading?.level === 1)
      .map(([type]) => `as the heading a ${type} renders`),
  ];
  if (firsts.length === 0 && spec.root && h1Ways.length > 0) {
    problems.push({
      elementKey: spec.root,
      message: `the page has no h1: exactly one, ${h1Ways.join(' or ')}.`,
    });
  }
  for (const extra of firsts.slice(1)) {
    problems.push({
      elementKey: extra.key,
      message: `a second h1 (${describe(extra)}, after ${describe(firsts[0]!)} at [${firsts[0]!.key}]): exactly one on a page.`,
    });
  }
  // A component that renders as one of the page's landmarks - its banner, its
  // contentinfo - is one a page has at most one of. axe says so of the DOM
  // (`landmark-no-duplicate-banner`), but the stories switch that rule off
  // because their pair view renders every page twice, so this is the one
  // place a second bar or footer is refused.
  for (const [type, { reason, keys }] of onlyOnce) {
    for (const extra of keys.slice(1)) {
      problems.push({
        elementKey: extra,
        message: `a second ${type} (after [${keys[0]}]): at most one on a page, since it renders as ${reason}.`,
      });
    }
  }

  // 6. A container that takes a fixed number of children, and would drop the
  //    rest in silence: its renderer destructures the ones it lays out and
  //    paints nothing for a third. The product rules state the count for a
  //    Workspace, and this is where a layout is held to it.
  for (const [key, element] of Object.entries(spec.elements)) {
    const rule = renderingOf(element.type)?.children;
    if (!rule) continue;
    const children = element.children?.length ?? 0;
    if (children !== rule.count) {
      problems.push({
        elementKey: key,
        message: `${element.type} takes exactly ${rule.count} children (${rule.roles}); this one has ${children}.`,
      });
    }
  }

  // 7. The `on` field, which nothing looked at before.
  //
  //    `props` was checked exhaustively while the other half of what a layout
  //    can say went unread, and the failures that hid there are ends of the
  //    same gap. An action name the catalog does not have is accepted, so a
  //    `Cta` bound to a misspelt `run` renders a page that validates, fits,
  //    and whose only button does nothing - with no fallback, because both
  //    checks said yes. An EVENT name the component never emits is the same
  //    dead button by the other door: a `Cta` emits `press` and nothing else,
  //    so `on.click` bound to a perfectly good `run` fires never, and the
  //    action check alone waved it through. And json-render's runtime applies
  //    `setState` to whatever `statePath` it is handed, so a layout could write
  //    a value the person never saw into `/inputs` and have it leave in the run
  //    payload. That is rule 1 inverted: a layout names a path, and the two
  //    trees the descriptor owns are the host's to fill - `/inputs` from the
  //    person through the controls and `seedInputs`, `/result` from the run.
  //    Scratch state of the layout's own, at any other path, stays its business.
  //
  //    The write ban covers EVERY destination an action writes, not the one
  //    parameter that happens to be named `statePath` on the obvious three:
  //    `validateForm` writes its verdict at its own `statePath`, and
  //    `pushState` clears a second path, `clearStatePath`, after it appends.
  //    Both went unread, and either put a value into `/inputs` through an
  //    action the ban never looked at. And the runtime's pointer parser treats
  //    `inputs/city` exactly as `/inputs/city` - a missing leading slash is
  //    supplied, never refused - so a destination is judged with the slash the
  //    runtime will give it, not the one the model wrote.
  //
  //    The name check needs a catalog that declares its actions. Both fields are
  //    optional on `ValidationCatalog` and a `defineCatalog` result carries
  //    both, so this entry's catalog is always checked - but a host that hands
  //    in a vocabulary of its own without them gets the write ban and no
  //    unknown-action verdict, rather than every action refused for want of a
  //    list to check against.
  //
  //    And a binding does not only sit under `on`. A `watch` fires its
  //    bindings when the state at its key changes, with no event and no
  //    person in between; and any binding may carry an `onSuccess` and an
  //    `onError`, which the runtime applies after the handler returns or
  //    throws: a `set` there writes each key straight into the state with
  //    no handler between, and an `action` there is a binding of its own,
  //    run through the same executor. Every one of those is a door into
  //    `/inputs` that the walk over `on` never saw, so a binding is checked
  //    wherever it sits, and a chain is followed as far as it goes.
  //
  //    And a run is billed, so it starts from a deliberate gesture and from
  //    nothing else (`DELIBERATE_EVENTS`). Bound under `change`, `focus` or
  //    `blur` it started a run at every edit, and under a `watch` at every
  //    change of the state, with no gesture at all. A run in a chain is never
  //    deliberate either: json-render applies a chain after a handler alone, so
  //    one after `validateForm` or a state action never fires, and one after a
  //    run starts a second billed run as the first settles.
  /** Where a binding sits, which decides whether a run may start from it. */
  type Trigger = { kind: 'event'; event: string } | { kind: 'watch' } | { kind: 'chain' };
  const deliberately = `a run is billed, so it starts only from a deliberate gesture: bind it under ${DELIBERATE_EVENTS.map((event) => `"${event}"`).join(' or ')}.`;
  const misplacedRun = (trigger: Trigger): string | undefined => {
    if (trigger.kind === 'event') {
      return DELIBERATE_EVENTS.includes(trigger.event)
        ? undefined
        : `runs the method on "${trigger.event}", which fires as the person edits or moves through the page; ${deliberately}`;
    }
    if (trigger.kind === 'watch') {
      return `runs the method when the state changes, with no gesture at all; ${deliberately}`;
    }
    return `chains a run after another action, which either never fires or starts a second billed run as the first settles; bind run directly under ${DELIBERATE_EVENTS.map((event) => `"${event}"`).join(' or ')}.`;
  };
  const declared = [
    ...(catalog.actionNames ?? []),
    ...(catalog.schema?.builtInActions ?? []).map((action) => action.name),
  ];
  const knownActions = declared.length > 0 ? new Set(declared) : undefined;
  // Every parameter each state-writing action writes to. A destination the
  // runtime falls back on when the parameter is absent (`validateForm` writes
  // `/formValidation`; `pushState` clears nothing) is not the layout's to name,
  // so those are `optional`; the others are refused when they are not a literal.
  const STATE_WRITES: Record<string, readonly { param: string; optional?: boolean }[]> = {
    setState: [{ param: 'statePath' }],
    pushState: [{ param: 'statePath' }, { param: 'clearStatePath', optional: true }],
    removeState: [{ param: 'statePath' }],
    validateForm: [{ param: 'statePath', optional: true }],
  };
  const OWNED_ROOTS = [INPUTS_ROOT, RESULT_ROOT];
  /** The owned root a destination lands in, judged with the leading slash the runtime supplies. */
  const ownedRootOf = (written: string): string | undefined => {
    const statePath = written.startsWith('/') ? written : `/${written}`;
    return OWNED_ROOTS.find((root) => statePath === root || statePath.startsWith(`${root}/`));
  };
  const bindingsOf = (binding: unknown): unknown[] =>
    Array.isArray(binding) ? binding : [binding];
  const refusal = (owned: string, statePath: string): string =>
    `a layout may not write into ${owned}, which the host fills. Bind the value with { "$bindState": "${statePath}" } or delegate it with MthdsField instead.`;

  /**
   * One binding, wherever it sits - under `on.<event>`, under `watch.<path>`,
   * or as the `onSuccess` or `onError` of another - held to the name check,
   * the write ban, where a run may start, and then to its own callbacks.
   * `site` is the spelling a problem names the binding by, and `trigger` what
   * fires it.
   */
  const checkBinding = (key: string, site: string, entry: unknown, trigger: Trigger): void => {
    const action = (entry as { action?: unknown } | null)?.action;
    if (typeof action !== 'string') {
      problems.push({ elementKey: key, message: `${site} has an entry with no "action" name.` });
      return;
    }
    if (knownActions && !knownActions.has(action)) {
      problems.push({
        elementKey: key,
        message: `${site} names the unknown action "${action}" (known: ${[...knownActions].join(', ')}); nothing would handle it.`,
      });
      return;
    }
    if (action === RUN_ACTION) {
      const misplaced = misplacedRun(trigger);
      if (misplaced) problems.push({ elementKey: key, message: `${site} ${misplaced}` });
    }
    // `hasOwnProp`: the action is model-written, and `constructor` would
    // find a function where a list of destinations belongs.
    const writes = hasOwnProp(STATE_WRITES, action) ? STATE_WRITES[action] : undefined;
    if (writes) {
      const params = (entry as { params?: unknown }).params;
      for (const { param, optional } of writes) {
        const written =
          typeof params === 'object' && params !== null
            ? (params as Record<string, unknown>)[param]
            : undefined;
        if (written === undefined || written === null) {
          if (!optional) {
            problems.push({
              elementKey: key,
              message: `${site} calls ${action} without a literal "${param}".`,
            });
          }
          continue;
        }
        if (typeof written !== 'string') {
          problems.push({
            elementKey: key,
            message: `${site} calls ${action} with a "${param}" that is not a literal string; where an action writes must be named, never computed.`,
          });
          continue;
        }
        const owned = ownedRootOf(written);
        if (owned) {
          const where = param === 'statePath' ? `on "${written}"` : `with ${param} "${written}"`;
          problems.push({
            elementKey: key,
            message: `${site} calls ${action} ${where}: ${refusal(owned, written.startsWith('/') ? written : `/${written}`)}`,
          });
        }
      }
    }
    // What the runtime does once the handler has returned or thrown. A `set`
    // writes each of its keys straight into the state, with no handler in
    // between; an `action` is a binding of its own, run through the same
    // executor, so it is checked as one - callbacks included.
    for (const hook of ['onSuccess', 'onError'] as const) {
      const follow = (entry as Record<string, unknown>)[hook];
      if (follow === undefined || follow === null) continue;
      const hookSite = `${site}.${hook}`;
      if (typeof follow !== 'object' || Array.isArray(follow)) {
        problems.push({
          elementKey: key,
          message: `${hookSite} must be an object: a { "set" } of state paths to values, or an { "action" } binding.`,
        });
        continue;
      }
      const record = follow as Record<string, unknown>;
      if (record.set !== undefined && record.set !== null) {
        if (typeof record.set !== 'object' || Array.isArray(record.set)) {
          problems.push({
            elementKey: key,
            message: `${hookSite}.set must be an object mapping a state path to its value.`,
          });
        } else {
          for (const written of Object.keys(record.set as Record<string, unknown>)) {
            const owned = ownedRootOf(written);
            if (owned) {
              problems.push({
                elementKey: key,
                message: `${hookSite} sets "${written}": ${refusal(owned, written.startsWith('/') ? written : `/${written}`)}`,
              });
            }
          }
        }
      }
      if (record.action !== undefined) checkBinding(key, hookSite, record, { kind: 'chain' });
    }
  };

  for (const [key, element] of Object.entries(spec.elements)) {
    const on = (element as { on?: unknown }).on;
    if (on !== undefined && on !== null) {
      if (typeof on !== 'object' || Array.isArray(on)) {
        problems.push({
          elementKey: key,
          message: '"on" must be an object mapping an event name to its actions.',
        });
      } else {
        const emitted = eventsOf(catalog, element.type);
        for (const [event, binding] of Object.entries(on as Record<string, unknown>)) {
          if (emitted && !emitted.includes(event)) {
            problems.push({
              elementKey: key,
              message:
                emitted.length > 0
                  ? `on.${event}: ${element.type} never emits "${event}" (it emits: ${emitted.join(', ')}), so nothing bound there would ever fire.`
                  : `on.${event}: ${element.type} emits no events, so nothing bound there would ever fire.`,
            });
          }
          for (const entry of bindingsOf(binding)) {
            checkBinding(key, `on.${event}`, entry, { kind: 'event', event });
          }
        }
      }
    }
    // A watch has no event to check against a definition: its key is the
    // state path whose change fires it. Its bindings are held to everything
    // else.
    const watch = (element as { watch?: unknown }).watch;
    if (watch !== undefined && watch !== null) {
      if (typeof watch !== 'object' || Array.isArray(watch)) {
        problems.push({
          elementKey: key,
          message:
            '"watch" must be an object mapping a state path to the actions its change fires.',
        });
      } else {
        for (const [path, binding] of Object.entries(watch as Record<string, unknown>)) {
          for (const entry of bindingsOf(binding)) {
            checkBinding(key, `watch.${path}`, entry, { kind: 'watch' });
          }
        }
      }
    }
  }

  return { ok: problems.length === 0, problems };
}

/** The problems as one block, for a failing test or a repair prompt. */
export function formatProblems(problems: readonly SpecProblem[]): string {
  return problems
    .map((problem) =>
      problem.elementKey ? `[${problem.elementKey}] ${problem.message}` : problem.message,
    )
    .join('\n');
}
