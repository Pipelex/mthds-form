import type { Spec } from '@json-render/core';
import type { RunField } from '../core';
import { effectiveRole, formHasRoles } from '../core/field-roles';
import { hasTones, memberWithPart } from '../core/hints';
import {
  INPUTS_ROOT,
  RESULT_ROOT,
  absoluteHatchPath,
  inputFieldAtPath,
  repeatBasePathOf,
  resultFieldAtPath,
  segmentsUnder,
} from './paths';

/**
 * What the method's meaning (MTHDS `9.2.0`) asks of a layout, checked the
 * way the rest of the fit check is: against the descriptor, one line per
 * element or path, never a throw.
 *
 * The meaning blocks each name a path literally and read their fact from the
 * descriptor, so each is held to a path of the kind it reads: an `Amount` to
 * a number, a `Meter` to a number with both bounds, a `ToneBadge` and a
 * `VerdictHeader` to what they draw, an `ExampleChips` to an input with
 * examples, a `ReferencePicker` to an input whose role is `reference`, a
 * `DataTable` to a list of structures whose columns are members of the item.
 *
 * Then what the meaning implies of the page as a whole. A form that states
 * roles has a subject: no setting or reference comes before the first
 * subject in reading order, no subject is folded away in a `SettingsFold`,
 * and no setting or reference the run waits for (required, with no default)
 * is folded where the person would not see it is missing. A result record
 * that states a verdict shows it, with nothing before it but its title and
 * summary. A choice whose options carry tones is never shown through a
 * `Badge`, which would guess the colour, and on a result page a number the
 * method gives a unit is never read into a component that writes it without.
 */

/** The meaning blocks, by the kind of path each reads. */
const PATH_BLOCKS = new Set([
  'Amount',
  'Meter',
  'ToneBadge',
  'ExampleChips',
  'ReferencePicker',
  'DataTable',
  'VerdictHeader',
]);

/** The components that read a value into a prop and write it as text, by the prop. */
const UNITLESS_VALUE_PROPS: Readonly<Record<string, string>> = {
  Metric: 'value',
  Fact: 'value',
  Detail: 'value',
  SummaryRow: 'value',
};

/** Where a layout reads an input or result from an element: the hatches' and the meaning blocks' literal paths. */
const LITERAL_READERS = new Set(['MthdsField', 'MthdsResult', 'Picture', ...PATH_BLOCKS]);

interface Context {
  spec: Spec;
  parents: Map<string, string>;
  inputs: readonly RunField[] | undefined;
  result: RunField | undefined;
}

/** The field a path names on whichever side it is under. */
function fieldOf(context: Context, path: string): RunField | undefined {
  if (segmentsUnder(INPUTS_ROOT, path)) {
    return context.inputs ? inputFieldAtPath(context.inputs, path) : undefined;
  }
  return context.result && segmentsUnder(RESULT_ROOT, path)
    ? resultFieldAtPath(context.result, path)
    : undefined;
}

/** The absolute path an element's literal `path` names, through the repeat above it. */
function literalPath(context: Context, key: string): string | undefined {
  const written = (context.spec.elements[key]?.props as { path?: unknown } | undefined)?.path;
  return typeof written === 'string'
    ? absoluteHatchPath(context.spec, key, written, context.parents)
    : undefined;
}

/** The path a `{ "$state" }` or `{ "$item" }` prop reads, resolved, or nothing for any other value. */
function readPath(context: Context, key: string, value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (typeof record.$state === 'string') return record.$state;
  if (typeof record.$item === 'string') {
    const base = repeatBasePathOf(context.spec, key, context.parents);
    if (base === undefined) return undefined;
    const under = record.$item.startsWith('/') ? record.$item.slice(1) : record.$item;
    return under === '' ? base : `${base}/${under}`;
  }
  return undefined;
}

/** Whether an `MthdsField` hands `path`, or a structure above it, to the kernel, which draws its examples itself. */
function delegatedTo(context: Context, path: string): boolean {
  return Object.entries(context.spec.elements).some(([key, element]) => {
    if (element.type !== 'MthdsField') return false;
    const at = literalPath(context, key);
    return at !== undefined && (path === at || path.startsWith(`${at}/`));
  });
}

/** Whether a number states both bounds, so a meter can read it against them. */
function bounded(field: RunField): boolean {
  return (
    field.kind === 'number' &&
    field.min !== undefined &&
    field.max !== undefined &&
    field.max > field.min
  );
}

/** The problem with one meaning block's path, or nothing. */
function blockProblem(context: Context, key: string, type: string): string | undefined {
  const written = (context.spec.elements[key]?.props as { path?: unknown } | undefined)?.path;
  const path = literalPath(context, key);
  const field = path ? fieldOf(context, path) : undefined;
  const named = typeof written === 'string' ? written : JSON.stringify(written ?? null);
  if (!path || !field) return `${key}: ${type} reads ${named}, which the descriptor does not have`;
  switch (type) {
    case 'Amount':
      return field.kind === 'number'
        ? undefined
        : `${key}: Amount reads ${path}, which holds a ${field.kind}, not a number`;
    case 'Meter':
      if (field.kind !== 'number') {
        return `${key}: Meter reads ${path}, which holds a ${field.kind}, not a number`;
      }
      return bounded(field)
        ? undefined
        : `${key}: Meter reads ${path}, a number the method gives no min and max, so it has nothing to be read against; show it with Amount`;
    case 'ToneBadge':
      return field.kind === 'enum'
        ? undefined
        : `${key}: ToneBadge reads ${path}, which holds a ${field.kind}, not a choice`;
    case 'VerdictHeader':
      return field.kind === 'enum' || field.kind === 'boolean' || field.kind === 'number'
        ? undefined
        : `${key}: VerdictHeader reads ${path}, which holds a ${field.kind}; a verdict is a choice, a yes or no, or a number`;
    case 'ExampleChips':
      if (!segmentsUnder(INPUTS_ROOT, path)) {
        return `${key}: ExampleChips reads ${path}, which is not an input`;
      }
      if (!field.examples || field.examples.length === 0) {
        return `${key}: ExampleChips reads ${path}, an input the method gives no examples`;
      }
      return delegatedTo(context, path)
        ? `${key}: ExampleChips reads ${path}, which an MthdsField already places with its own examples`
        : undefined;
    case 'ReferencePicker': {
      if (!segmentsUnder(INPUTS_ROOT, path)) {
        return `${key}: ReferencePicker reads ${path}, which is not an input`;
      }
      const inputs = context.inputs ?? [];
      const top = inputs.find((input) => input.name === segmentsUnder(INPUTS_ROOT, path)?.[0]);
      const role = top ? effectiveRole(top, formHasRoles(inputs)) : undefined;
      return role === 'reference' && segmentsUnder(INPUTS_ROOT, path)?.length === 1
        ? undefined
        : `${key}: ReferencePicker reads ${path}, an input whose role is not reference; place it with MthdsField`;
    }
    case 'DataTable': {
      if (field.kind !== 'list' || field.item.kind !== 'object') {
        return `${key}: DataTable reads ${path}, which is not a list of structures`;
      }
      const item = field.item;
      const columns = (context.spec.elements[key]?.props as { columns?: unknown } | undefined)
        ?.columns;
      const missing = (Array.isArray(columns) ? columns : []).flatMap((column) => {
        const member = (column as { path?: unknown } | null)?.path;
        if (typeof member !== 'string') return [JSON.stringify(member ?? null)];
        const segments = member.split('/').filter((segment) => segment.length > 0);
        let at: RunField | undefined = item;
        for (const segment of segments) {
          at = at?.kind === 'object' ? at.fields.find((f) => f.name === segment) : undefined;
        }
        return at && segments.length > 0 ? [] : [member];
      });
      return missing.length === 0
        ? undefined
        : `${key}: DataTable's columns name ${missing.join(', ')}, which no item of ${path} has`;
    }
    default:
      return undefined;
  }
}

/** The element keys in reading order: the root first, then each element's children, depth first. */
function readingOrder(spec: Spec): string[] {
  const order: string[] = [];
  const seen = new Set<string>();
  const visit = (key: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    const element = spec.elements[key];
    if (!element) return;
    order.push(key);
    for (const child of element.children ?? []) visit(child);
  };
  visit(spec.root);
  return order;
}

/** The paths one element places or reads: its literal path and the paths its props bind or read. */
function pathsOf(context: Context, key: string): string[] {
  const element = context.spec.elements[key];
  if (!element) return [];
  const found: string[] = [];
  if (LITERAL_READERS.has(element.type)) {
    const path = literalPath(context, key);
    if (path) found.push(path);
  }
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value !== 'object' || value === null) return;
    const record = value as Record<string, unknown>;
    if (typeof record.$bindState === 'string') found.push(record.$bindState);
    const read = readPath(context, key, value);
    if (read) found.push(read);
    for (const inner of Object.values(record)) walk(inner);
  };
  if (!LITERAL_READERS.has(element.type)) walk(element.props);
  return found;
}

/** Whether an element sits inside a `SettingsFold`. */
function insideFold(context: Context, key: string): boolean {
  let at = context.parents.get(key);
  const seen = new Set<string>();
  while (at !== undefined && !seen.has(at)) {
    seen.add(at);
    if (context.spec.elements[at]?.type === 'SettingsFold') return true;
    at = context.parents.get(at);
  }
  return false;
}

/** Settings are never the hero: what a form that states roles asks of the input page. */
function roleProblems(context: Context): string[] {
  const inputs = context.inputs;
  if (!inputs || !formHasRoles(inputs)) return [];
  const roleAt = (path: string) => {
    const name = segmentsUnder(INPUTS_ROOT, path)?.[0];
    const input = inputs.find((candidate) => candidate.name === name);
    return input ? { input, role: effectiveRole(input, true) } : undefined;
  };
  const problems: string[] = [];
  let subjectSeen = false;
  const early = new Set<string>();
  for (const key of readingOrder(context.spec)) {
    const folded = insideFold(context, key);
    for (const path of pathsOf(context, key)) {
      const placed = roleAt(path);
      if (!placed) continue;
      const { input, role } = placed;
      if (role === 'subject') {
        subjectSeen = true;
        if (folded) {
          problems.push(
            `${key}: places the subject ${input.name} inside a SettingsFold; the subject is what the page is about and is never folded away`,
          );
        }
      } else if (
        (role === 'setting' || role === 'reference') &&
        !subjectSeen &&
        !early.has(input.name)
      ) {
        early.add(input.name);
        problems.push(
          `${key}: places the ${role} ${input.name} before the subject; settings and references come after what the page is about`,
        );
      }
      if (
        folded &&
        (role === 'setting' || role === 'reference') &&
        input.required &&
        input.defaultValue === undefined
      ) {
        problems.push(
          `${key}: folds away the ${role} ${input.name}, which the run waits for and which has no default; place it where the person sees it is missing`,
        );
      }
    }
  }
  return problems;
}

/** The verdict first: what a result record that states one asks of the result page. */
function verdictProblems(context: Context): string[] {
  const result = context.result;
  if (!result || result.kind !== 'object') return [];
  const verdict = memberWithPart(result.fields, 'verdict');
  if (!verdict) return [];
  const verdictPath = `${RESULT_ROOT}/${verdict.name}`;
  const before = new Set<string>();
  for (const part of ['title', 'summary'] as const) {
    const member = memberWithPart(result.fields, part);
    if (member) before.add(`${RESULT_ROOT}/${member.name}`);
  }
  const shows = (path: string) =>
    // The whole record, handed to the kernel, draws its verdict first itself.
    path === RESULT_ROOT || path === verdictPath || path.startsWith(`${verdictPath}/`);
  const order = readingOrder(context.spec);
  // A layout that never shows the verdict is told so, rather than that some
  // other read came before a verdict it never reaches.
  if (!order.some((key) => pathsOf(context, key).some(shows))) {
    return [`the result states a verdict, ${verdict.name}, and the layout never shows it`];
  }
  for (const key of order) {
    for (const path of pathsOf(context, key)) {
      if (!segmentsUnder(RESULT_ROOT, path)) continue;
      if (shows(path)) return [];
      if ([...before].some((at) => path === at || path.startsWith(`${at}/`))) continue;
      return [
        `${key}: reads ${path} before the verdict ${verdict.name}; a result that states a verdict shows it first, after only its title and summary`,
      ];
    }
  }
  return [];
}

/** A toned choice through a Badge, and a number in its unit through a component that writes it without. */
function readProblems(context: Context): string[] {
  const problems: string[] = [];
  for (const [key, element] of Object.entries(context.spec.elements)) {
    const props = (element.props ?? {}) as Record<string, unknown>;
    if (element.type === 'Badge') {
      for (const value of Object.values(props)) {
        const path = readPath(context, key, value);
        const field = path ? fieldOf(context, path) : undefined;
        if (field?.kind === 'enum' && hasTones(field)) {
          problems.push(
            `${key}: Badge reads ${path}, a choice whose options carry tones; show it with ToneBadge, which draws the method's tone and words`,
          );
        }
      }
    }
    const prop = UNITLESS_VALUE_PROPS[element.type];
    if (prop !== undefined && context.result) {
      const path = readPath(context, key, props[prop]);
      const field = path && segmentsUnder(RESULT_ROOT, path) ? fieldOf(context, path) : undefined;
      if (field?.kind === 'number' && field.unit) {
        problems.push(
          `${key}: ${element.type} reads ${path}, a number in ${field.unit}, and writes it without its unit; show it with Amount`,
        );
      }
    }
  }
  return problems;
}

/** Every way the layout falls short of the method's meaning, one line each. */
export function meaningProblems(
  spec: Spec,
  parents: Map<string, string>,
  inputs: readonly RunField[] | undefined,
  result: RunField | undefined,
): string[] {
  const context: Context = { spec, parents, inputs, result };
  const problems: string[] = [];
  for (const [key, element] of Object.entries(spec.elements)) {
    if (!PATH_BLOCKS.has(element.type)) continue;
    const problem = blockProblem(context, key, element.type);
    if (problem) problems.push(problem);
  }
  problems.push(...roleProblems(context), ...verdictProblems(context), ...readProblems(context));
  return problems;
}

/**
 * The input paths a meaning block hands to the kernel's own control, which
 * the coverage check counts as offered as it counts an `MthdsField`: a
 * `ReferencePicker` draws the kernel's control for its input.
 */
export function meaningDelegations(
  spec: Spec,
  parents: Map<string, string>,
  inputs: readonly RunField[],
): string[] {
  const context: Context = { spec, parents, inputs, result: undefined };
  return Object.entries(spec.elements).flatMap(([key, element]) => {
    if (element.type !== 'ReferencePicker') return [];
    const path = literalPath(context, key);
    return path && inputFieldAtPath(inputs, path) ? [path] : [];
  });
}
