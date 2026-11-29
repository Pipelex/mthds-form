import type { Spec } from '@json-render/core';
import type { RunField } from '../core';
import { effectiveRole, formHasRoles } from '../core/field-roles';
import { hasTones, memberWithPart } from '../core/hints';
import { humanizeEnumValue, humanizeFieldName } from '../core/humanize';
import { mustBeFilled } from '../core/readiness';
import { condBranches, expressionForm, interpolatedPaths, isExpression } from './expressions';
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
 * and no setting or reference the run waits for (one that must be filled, with no default)
 * is folded where the person would not see it is missing. A result record
 * that states a verdict shows it, with nothing before it but its title and
 * summary, and only that verdict heads the page in a `VerdictHeader`. A
 * choice whose options carry tones is never written out as text by a
 * component that would write its code and guess its colour, and on a result
 * page a number the method gives a unit is never written out without it.
 * And no literal word states a yes or no or a choice of the result that the
 * layout never reads, as an eyebrow "Paid" over an unpaid invoice does.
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

/**
 * The components whose props read a value without writing it out as text: a
 * control binds it, a bar or a progress draws its share, a date writes it as
 * a date, an avatar its initials. Every other component that reads a value
 * into a prop - a `Text`, a `Heading`, a `Badge`, a `Fact`, a header's
 * title - writes it as the bare value, with no unit and no option's words.
 */
const NON_TEXT_READERS = new Set([
  'Input',
  'Textarea',
  'Select',
  'Radio',
  'Checkbox',
  'Switch',
  'NumberInput',
  'Segmented',
  'Progress',
  'ProportionBar',
  'DateText',
  'Avatar',
  'Swatches',
]);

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

/** The absolute path an item-relative field of one element resolves to, or nothing outside any repeat. */
function itemPathOf(context: Context, key: string): (field: string) => string | undefined {
  return (field) => {
    const base = repeatBasePathOf(context.spec, key, context.parents);
    if (base === undefined) return undefined;
    const under = field.startsWith('/') ? field.slice(1) : field;
    return under === '' ? base : `${base}/${under}`;
  };
}

/**
 * The paths one expression reads, resolved: a `{ "$state" }`, a
 * `{ "$item" }`, and each interpolation of a `{ "$template" }`. Nothing for
 * any other value.
 */
function readPaths(context: Context, key: string, value: unknown): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];
  const record = value as Record<string, unknown>;
  if (typeof record.$state === 'string') return [record.$state];
  if (typeof record.$item === 'string') {
    const path = itemPathOf(context, key)(record.$item);
    return path === undefined ? [] : [path];
  }
  if (typeof record.$template === 'string') {
    return interpolatedPaths(record.$template, itemPathOf(context, key));
  }
  return [];
}

/** Whether an `MthdsField`, or a `ReferencePicker` drawing one, hands `path` or a structure above it to the kernel, which draws its examples itself. */
function delegatedTo(context: Context, path: string): boolean {
  return Object.entries(context.spec.elements).some(([key, element]) => {
    if (element.type !== 'MthdsField' && element.type !== 'ReferencePicker') return false;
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

/**
 * The block a repair should show a result value with, by what the method
 * says it is: a choice in its option's words and tone, a number in its unit,
 * anything else as the kernel draws it. A refusal that named one block for
 * every kind sent a repair to a block the checks refuse (a `Fact` over a
 * toned choice or a number with a unit), costing it an attempt.
 */
function valueBlock(field: RunField, path: string): string {
  if (field.kind === 'enum') return `a ToneBadge at ${path}`;
  if (field.kind === 'number' && field.unit) return `an Amount at ${path}`;
  return `an MthdsResult at ${path}`;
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
    case 'VerdictHeader': {
      // The verdict is the method's to state: a header that drew some other
      // member large and toned would invent one the plain page never shows.
      // The value it read still belongs on the page: a repair told only to
      // swap the header dropped the read and kept an eyebrow naming it, which
      // stated "Paid" over an unpaid invoice.
      const result = context.result;
      const stated =
        result?.kind === 'object' ? memberWithPart(result.fields, 'verdict') : undefined;
      if (!stated) {
        return `${key}: VerdictHeader reads ${path}, and the result states no verdict; head the page with ResultHeader, and show ${path} itself on the page, as ${valueBlock(field, path)}, rather than drop it or state it in an eyebrow`;
      }
      const verdictPath = `${RESULT_ROOT}/${stated.name}`;
      if (path !== verdictPath) {
        return `${key}: VerdictHeader reads ${path}, which is not the verdict the result states, ${verdictPath}; head the page with ResultHeader, and show ${path} itself on the page, as ${valueBlock(field, path)}, rather than drop it or state it in an eyebrow`;
      }
      return field.kind === 'enum' || field.kind === 'boolean' || field.kind === 'number'
        ? undefined
        : `${key}: VerdictHeader reads ${path}, which holds a ${field.kind}; a verdict is a choice, a yes or no, or a number`;
    }
    case 'ExampleChips':
      if (!segmentsUnder(INPUTS_ROOT, path)) {
        return `${key}: ExampleChips reads ${path}, which is not an input`;
      }
      // The kernel draws chips for a text and a number alone: a chip written
      // into a choice, a yes or no or a list would hold what it cannot.
      if (field.kind !== 'text' && field.kind !== 'prose' && field.kind !== 'number') {
        return `${key}: ExampleChips reads ${path}, which holds ${field.kind === 'enum' ? 'a choice' : `a ${field.kind}`}; chips fill a text or a number`;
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
    // A condition decides between the branches and is never shown or placed.
    if (expressionForm(value) === '$cond') {
      walk(record.$then);
      walk(record.$else);
      return;
    }
    if (typeof record.$bindState === 'string') found.push(record.$bindState);
    if (typeof record.$bindItem === 'string') {
      const bound = itemPathOf(context, key)(record.$bindItem);
      if (bound !== undefined) found.push(bound);
    }
    found.push(...readPaths(context, key, value));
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
  // Roles that name no subject leave a setting nothing to come after.
  const hasSubject = inputs.some((input) => effectiveRole(input, true) === 'subject');
  let subjectSeen = !hasSubject;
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
        // The kernel's own rule for what it never folds away.
        mustBeFilled(input) &&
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

/**
 * The paths an element's props write out as text: every read but those under
 * a binding, which a control holds rather than writes, and a `$cond`'s
 * condition, which decides between its branches and is never shown.
 */
function displayedReads(context: Context, key: string): string[] {
  const found = new Set<string>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value !== 'object' || value === null) return;
    const form = expressionForm(value);
    if (form === '$bindState' || form === '$bindItem') return;
    const record = value as Record<string, unknown>;
    if (form === '$cond') {
      walk(record.$then);
      walk(record.$else);
      return;
    }
    for (const path of readPaths(context, key, value)) found.add(path);
    if (form === undefined) for (const inner of Object.values(record)) walk(inner);
  };
  walk(context.spec.elements[key]?.props);
  return [...found];
}

/**
 * A toned choice, or on a result page a number the method gives a unit, read
 * into any component that writes it out as the bare value: the meaning blocks
 * draw it as the method states it, and the plain page does, so a designed one
 * that wrote the code or the unitless figure would read worse than either.
 */
function readProblems(context: Context): string[] {
  const problems: string[] = [];
  for (const [key, element] of Object.entries(context.spec.elements)) {
    if (NON_TEXT_READERS.has(element.type)) continue;
    for (const path of displayedReads(context, key)) {
      const field = fieldOf(context, path);
      if (field?.kind === 'enum' && hasTones(field)) {
        // A composer has no ToneBadge: an input's choice is written in its
        // option's words by the kernel's own control.
        problems.push(
          segmentsUnder(INPUTS_ROOT, path)
            ? `${key}: ${element.type} reads ${path}, a choice whose options carry tones, and writes its code; place it with MthdsField, which writes the option's words`
            : `${key}: ${element.type} reads ${path}, a choice whose options carry tones; show it with ToneBadge, which draws the method's tone and words`,
        );
      } else if (
        field?.kind === 'number' &&
        field.unit &&
        context.result &&
        segmentsUnder(RESULT_ROOT, path)
      ) {
        problems.push(
          `${key}: ${element.type} reads ${path}, a number in ${field.unit}, and writes it without its unit; show it with Amount`,
        );
      }
    }
  }
  return problems;
}

/**
 * The props a component writes out as words for a person to read. A literal
 * anywhere else (a `path`, a `variant`, a `tone`) is configuration, whose
 * words may coincide with a field's name without saying anything about it.
 */
const WORDED_PROPS = new Set([
  'title',
  'eyebrow',
  'subtitle',
  'headline',
  'lede',
  'text',
  'label',
  'value',
  'message',
  'hint',
  'detail',
  'description',
  'caption',
]);

/** A literal's words, compared without case, spacing or the punctuation around them. */
function wordsOf(text: string): string {
  return text
    .toLowerCase()
    .replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, '')
    .replace(/\s+/g, ' ');
}

/**
 * The yes or no and choice members of a result record, outside any list, each
 * with the words a person would read it by: its name and title, and a
 * choice's options in their words and as their code reads.
 */
function statedMembers(
  fields: readonly RunField[],
  at: string,
): { path: string; field: RunField; words: Set<string> }[] {
  return fields.flatMap((field) => {
    const path = `${at}/${field.name}`;
    if (field.kind === 'object') return statedMembers(field.fields, path);
    if (field.kind !== 'boolean' && field.kind !== 'enum') return [];
    const names = [humanizeFieldName(field.name), field.title ?? ''];
    if (field.kind === 'enum') {
      names.push(...field.options.map(humanizeEnumValue));
      for (const option of field.optionDetails ?? []) names.push(option.label ?? '');
    }
    const words = new Set(names.map(wordsOf).filter((word) => word.length > 0));
    return [{ path, field, words }];
  });
}

/**
 * Every result path one element reads: its literal path, what its props bind
 * or read, a `$cond`'s condition included, and its own `visible` condition.
 * A condition reads the record to decide, so a word it decides on, or a word
 * on an element it shows or hides, is written from the value.
 */
function readsOf(context: Context, key: string): string[] {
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
    if (typeof record.$bindItem === 'string') {
      const bound = itemPathOf(context, key)(record.$bindItem);
      if (bound !== undefined) found.push(bound);
    }
    found.push(...readPaths(context, key, value));
    for (const inner of Object.values(record)) walk(inner);
  };
  walk(element.props);
  walk(element.visible);
  return found;
}

/** The words a field is labelled by: its name as a person reads it, and its title. */
function labelWords(field: RunField): string[] {
  return [humanizeFieldName(field.name), field.title ?? '']
    .map(wordsOf)
    .filter((word) => word.length > 0);
}

/**
 * The words that label a value one element reads itself: the name and title
 * of each field it reads, and of each member a `DataTable`'s columns name in
 * its items. Such a word, a `Metric`'s "Total" or a column headed "Paid", is
 * that value's own label, whatever member elsewhere shares it.
 */
function ownLabels(context: Context, key: string, own: readonly string[]): Set<string> {
  const labels = new Set<string>();
  for (const path of own) {
    const field = fieldOf(context, path);
    if (field) labelWords(field).forEach((word) => labels.add(word));
  }
  const element = context.spec.elements[key];
  const at = element?.type === 'DataTable' ? literalPath(context, key) : undefined;
  const table = at ? fieldOf(context, at) : undefined;
  if (table?.kind === 'list' && table.item.kind === 'object') {
    const columns = (element?.props as { columns?: unknown } | undefined)?.columns;
    for (const column of Array.isArray(columns) ? columns : []) {
      const member = (column as { path?: unknown } | null)?.path;
      if (typeof member !== 'string') continue;
      let found: RunField | undefined = table.item;
      for (const segment of member.split('/').filter((part) => part.length > 0)) {
        found = found?.kind === 'object' ? found.fields.find((f) => f.name === segment) : undefined;
      }
      if (found) labelWords(found).forEach((word) => labels.add(word));
    }
  }
  return labels;
}

/** Whether one of `reads` reaches `path`: the path itself, a structure above it or a member under it. */
function reaches(reads: readonly string[], path: string): boolean {
  return reads.some((at) => at === path || path.startsWith(`${at}/`) || at.startsWith(`${path}/`));
}

/**
 * The literal words one element writes out for a person, prop by prop. An
 * expression writes nothing literal, except a `$cond`, whose branches are
 * each a word it may write, under the prop that holds it. `value` is a word
 * only as the element's own prop (a `Metric`'s): inside an item of a list,
 * as a `Tabs` tab's, it is the item's identifier, which nobody reads.
 */
function wordedLiterals(props: unknown): string[] {
  const found: string[] = [];
  const walk = (value: unknown, key: string | undefined, own: boolean): void => {
    if (typeof value === 'string') {
      if (key !== undefined && WORDED_PROPS.has(key) && (key !== 'value' || own)) found.push(value);
      return;
    }
    if (Array.isArray(value)) {
      for (const inner of value) walk(inner, key, own);
      return;
    }
    const branches = condBranches(value);
    if (branches) {
      for (const branch of branches) walk(branch, key, own);
      return;
    }
    if (typeof value !== 'object' || value === null || isExpression(value)) return;
    for (const [inner, member] of Object.entries(value)) walk(member, inner, key === undefined);
  };
  walk(props, undefined, false);
  return found;
}

/**
 * The refusal of one literal, with both remedies spelled out: the block that
 * shows the value, and the `$cond` json-render reads, written in full because
 * a repair that guessed its form (`{ "$cond": { "if": ... } }`) wrote a
 * literal object the prop's schema refused.
 */
function literalProblem(
  key: string,
  type: string,
  literal: string,
  member: { path: string; field: RunField },
): string {
  const boolean = member.field.kind === 'boolean';
  const what = boolean ? 'a yes or no' : 'a choice';
  const show = valueBlock(member.field, member.path);
  const condition = boolean
    ? `{ "$state": "${member.path}" }`
    : `{ "$state": "${member.path}", "eq": "<option>" }`;
  return `${key}: ${type} writes "${literal}", which names ${member.path}, ${what} the layout never reads, so it states the same whatever the run returned; replace the word: show the value itself (${show}), or write the word from it as { "$cond": ${condition}, "$then": "<the word when it holds>", "$else": "<the word when it does not>" }`;
}

/**
 * A literal that states a value of the record without reading it: a word
 * such as "Paid" written as a header's eyebrow, the name of a yes or no or a
 * choice of the result (or one of its options) that the layout reads nowhere.
 * The page then says the same thing whatever the run returned, and over an
 * unpaid invoice it says the opposite of the record. Whole literals only: a
 * title such as "Billable lines" names no member. A word on an element that
 * reads a member it names, as a `$cond`'s branch or the text of an element
 * its `visible` condition shows, is written from that value, and a word that
 * labels a value its element reads (`ownLabels`), as a `Fact`'s label, is
 * that value's label, whatever other member shares the word.
 */
function literalProblems(context: Context): string[] {
  const result = context.result;
  if (!result || result.kind !== 'object') return [];
  const members = statedMembers(result.fields, RESULT_ROOT);
  if (members.length === 0) return [];
  const keys = Object.keys(context.spec.elements);
  const reads = keys.flatMap((key) => readsOf(context, key));
  const unread = members.filter((member) => !reaches(reads, member.path));
  if (unread.length === 0) return [];
  const problems: string[] = [];
  for (const key of keys) {
    const element = context.spec.elements[key];
    if (!element) continue;
    const own = readsOf(context, key);
    const labels = ownLabels(context, key, own);
    for (const literal of wordedLiterals(element.props)) {
      const words = wordsOf(literal);
      if (labels.has(words)) continue;
      const named = members.filter((candidate) => candidate.words.has(words));
      if (named.some((candidate) => reaches(own, candidate.path))) continue;
      const member = named.find((candidate) => unread.includes(candidate));
      if (!member) continue;
      problems.push(literalProblem(key, element.type, literal, member));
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
  problems.push(
    ...roleProblems(context),
    ...verdictProblems(context),
    ...readProblems(context),
    ...literalProblems(context),
  );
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
