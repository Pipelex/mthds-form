import type { RunField } from '../core';
import {
  isNativeCompositeNode,
  isNativeDateNode,
  isNativeHtmlNode,
  isNativeValueNode,
} from '../core/native-content';
import { isFileField } from '../core/descriptor';
import { effectiveRole, formHasRoles } from '../core/field-roles';
import { intentOf, partOf, toneWord } from '../core/hints';
import type { Brief, OptionEntry, PathEntry } from '../generated/layout-design/types';
import type { Frame } from './frame-definitions';
import { INPUTS_ROOT, RESULT_ROOT, joinPath } from './paths';

/**
 * The brief: the model's view of the descriptor, as DATA.
 *
 * Rule 1, restated for a model. The model's input is the DESCRIPTOR, never JSON
 * Schema: it receives the kinds, the labels, the descriptions, the choices, the
 * presence and what gates the run - projected from `RunField[]` here, and from
 * nowhere else, into the `Brief` structure the designer method declares. On the
 * result side it also receives one real run's loaded state, so it can judge
 * magnitudes, but it never sees the wire: the state it reads is what
 * `payloadToState` produced, with the envelopes already gone.
 *
 * Nothing here is prose. The sentences a model reads - the headings, how a
 * path line is worded, what "delegated" says - are the method's own, in the
 * `render_brief` stage of `methods/layout-design.mthds`: a Jinja2 template
 * over this value, and the one place the brief's wording is edited. What this
 * module contributes is what only code can state: every path, flattened in
 * reading order with its depth, its kind in words, its constraints in words,
 * and which of them the kernel keeps. The shape is the method's own: codegen
 * projects its `Brief` and `PathEntry` structures into
 * `src/generated/layout-design/`, and the aliases below are those types,
 * imported type-only so the generated schemas stay out of the entry. A field
 * renamed in the bundle fails the type check on the literals here rather than
 * a run.
 *
 * Pure, no React, and the only place the descriptor is projected for a model.
 * What a path is marked as (delegated or not) is decided here too, so the
 * projection, the brief and the validator agree on which paths the kernel
 * renders.
 */

/** The `Brief` structure of `methods/layout-design.mthds`, as codegen projects it. */
export type DesignerBrief = Brief;
/** One path of the brief: where it is, what it holds, what constrains it, whether the kernel keeps it. */
export type DesignerPathEntry = PathEntry;
/** One option of a choice as the brief carries it: its value, and the words and the tone the method gives it. */
export type DesignerOptionEntry = OptionEntry;

/** The concept a run request names for the `brief` input: the method's own, domain-qualified. */
export const DESIGNER_BRIEF_CONCEPT = 'generative.Brief';

/**
 * The component that runs the page, handed over as the brief's `run_control`
 * so the brief and the catalog agree on which one it is - and so the method's
 * own prose can go on naming none of the catalog's chrome. A rename in the
 * catalog does not have to be caught here: a brief asking for a component the
 * catalog no longer has produces a layout the validator refuses, loudly, on
 * the pass that made it.
 */
const RUN_COMPONENT = 'Cta';
/** In a host's composer frame the composer itself runs the method: its foot is the host's action row. */
const COMPOSER_RUN_COMPONENT = 'Composer';

export interface BriefSubject {
  /** `results.nested_result`. */
  pipeRef: string;
  /** The pipe's description, when the wire carries one. */
  description?: string;
  /**
   * The method's name as a host lists it - an authored method's, since a host
   * has one for every method it lists; absent on a synthesized carrier, which
   * no host lists. The brief hands it to the layout as the one product name
   * the page may carry, because a page's headline wants one and a brief that
   * gives none gets one invented.
   */
  name?: string;
}

/**
 * On the input side, the kinds the catalog's inputs cannot enter - and one
 * shape of a kind they otherwise can. The standard puts no floor on a choice,
 * so an enum may carry `""`; the catalog's own choices may not, because no
 * dropdown row or pill can offer nothing, and the validator refuses an empty
 * option. A model told to list the brief's choices exactly would copy the
 * empty one into a layout the validator then refuses, so the brief hands the
 * input back to the kernel's own control instead.
 */
export function isDelegatedInput(field: RunField): boolean {
  return (
    isFileField(field) ||
    field.kind === 'date' ||
    field.kind === 'list' ||
    field.kind === 'unknown' ||
    (field.kind === 'enum' && field.options.includes(''))
  );
}

/**
 * On the result side, the kinds and concepts the catalog cannot show.
 *
 * A native value is one of them, and so is a list of one: the native
 * predicates refuse a `list` node, because a list of dates is a list and not a
 * date, but no catalog component reads a date's `{date, time}` either, so the
 * kernel renders the list whole - one value per line, as the result view does.
 *
 * The result frame's vocabulary shows two of them itself: a picture
 * (`Picture`) and a date in words (`DateText`), so on a result page written
 * for that frame neither is delegated. A date with a time stays delegated:
 * `DateText` writes the day alone, and the kernel's result shows the time.
 */
export function isDelegatedResult(field: RunField, frame: Frame = 'page'): boolean {
  if (isNativeValueNode(field)) return true;
  if (frame === 'result' && (field.kind === 'image' || (field.kind === 'date' && !field.datetime)))
    return false;
  if (field.kind === 'list' && isNativeValueNode(field.item)) return true;
  return (
    isFileField(field) ||
    field.kind === 'date' ||
    field.kind === 'prose' ||
    field.kind === 'unknown'
  );
}

/** What a path holds, in words - the one rendering of a kind the brief carries. */
function kindLabel(field: RunField): string {
  if (isNativeHtmlNode(field)) return 'markup (native.Html)';
  if (isNativeDateNode(field)) return 'date (native.Date)';
  if (isNativeCompositeNode(field)) return 'composite (native.Composite)';
  switch (field.kind) {
    case 'text':
      return 'text';
    case 'prose':
      return 'prose (markdown)';
    case 'number':
      return field.integer ? 'integer' : 'number';
    case 'boolean':
      return 'boolean';
    case 'enum':
      return `choice of ${field.options.map((option) => JSON.stringify(option)).join(' | ')}`;
    case 'date':
      return field.datetime ? 'date with time' : 'date';
    case 'document':
      return 'document (a file)';
    case 'image':
      return 'image (a file)';
    case 'audio':
      return 'audio (a file)';
    case 'object':
      return `structure${field.conceptRef ? ` ${field.conceptRef}` : ''}`;
    case 'list':
      return `list of ${kindLabel(field.item)}`;
    case 'unknown':
      return 'unknown';
    default:
      return field satisfies never;
  }
}

/** The hint keys the brief carries as facts of their own, so `notes` restates none of them. */
const NAMED_HINTS: ReadonlySet<string> = new Set(['intent', 'role', 'part']);

/**
 * The constraints of a field, each one fact in words, and any hint the
 * vocabulary does not name. The words the vocabulary does name (`intent`,
 * `role`, `part`) and the facts the method's template explains (`unit`,
 * `aggregate`, an option's words and tone) travel as fields of their own,
 * so the template can say what each asks of a page.
 */
function constraints(field: RunField): string[] {
  const notes: string[] = [];
  if (field.kind === 'number') {
    // The inclusive bound a control clamps to, else the exclusive one as written.
    if (field.min !== undefined) notes.push(`min ${field.min}`);
    else if (field.exclusiveMin !== undefined) notes.push(`more than ${field.exclusiveMin}`);
    if (field.max !== undefined) notes.push(`max ${field.max}`);
    else if (field.exclusiveMax !== undefined) notes.push(`less than ${field.exclusiveMax}`);
  }
  if (field.kind === 'text' || field.kind === 'prose') {
    if (field.minLength !== undefined) notes.push(`at least ${field.minLength} characters`);
    if (field.maxLength !== undefined) notes.push(`at most ${field.maxLength} characters`);
    if (field.format) notes.push(`format ${field.format}`);
    if (field.pattern !== undefined) notes.push(`matches the pattern ${field.pattern}`);
  }
  if (field.kind === 'list') {
    if (field.itemCount !== undefined) notes.push(`at least ${field.itemCount} items`);
    if (field.maxItemCount !== undefined) notes.push(`at most ${field.maxItemCount} items`);
  }
  if (field.defaultValue !== undefined) notes.push(`default ${JSON.stringify(field.defaultValue)}`);
  if (field.examples && field.examples.length > 0) {
    notes.push(`examples ${field.examples.map((example) => JSON.stringify(example)).join(', ')}`);
  }
  const otherHints = Object.entries(field.hints ?? {}).filter(([key]) => !NAMED_HINTS.has(key));
  if (otherHints.length > 0) {
    notes.push(`hints ${otherHints.map(([key, value]) => `${key}=${value}`).join(', ')}`);
  }
  return notes;
}

/** A choice's options with what the method says of each, when it says anything of any. */
function optionsOf(field: RunField): DesignerOptionEntry[] | undefined {
  if (field.kind !== 'enum' || !field.optionDetails) return undefined;
  const details = field.optionDetails;
  // A tone word this build does not know is no tone, as every renderer reads
  // it, and the brief's tone is a closed set its schema refuses any other in.
  if (!details.some((detail) => detail.label || detail.description || toneWord(detail.tone)))
    return undefined;
  return field.options.map((value, index) => {
    const detail = details[index];
    const tone = toneWord(detail?.tone);
    return {
      value,
      ...(detail?.label ? { label: detail.label } : {}),
      ...(detail?.description ? { description: detail.description } : {}),
      ...(tone ? { tone } : {}),
    };
  });
}

/**
 * The meaning the method states for one field, as the brief's own fields: its
 * unit and aggregate, its intent word, its part on a result page, its role on
 * an input page (handed in, since a role's default depends on the whole form),
 * and its options' words and tones. Every word is one the kernel reads, read
 * the way the kernel reads it (`intentOf`, `partOf`), so the brief never names
 * a meaning the plain page would not draw.
 */
function meaningOf(
  field: RunField,
  side: Side,
  role: DesignerPathEntry['role'],
): Partial<DesignerPathEntry> {
  const unit = field.kind === 'number' ? field.unit : undefined;
  const aggregate = field.kind === 'number' ? field.aggregate : undefined;
  const intent = intentOf(field);
  const part = side === 'result' ? partOf(field) : undefined;
  const options = optionsOf(field);
  return {
    ...(unit ? { unit } : {}),
    ...(aggregate ? { aggregate } : {}),
    ...(intent ? { intent } : {}),
    ...(role ? { role } : {}),
    ...(part ? { part } : {}),
    ...(options ? { options } : {}),
  };
}

type Side = 'input' | 'result';

/**
 * One path as the brief carries it. Presence is an input-page fact, so it is
 * stated on that side only; `relative` marks a path spelled from one item of
 * the list above, which is how a DataTable column or `$item` reads it.
 * `seeded` says an ancestor already carries a default: the seed is the
 * OUTERMOST default, exactly as `seedInputs` seeds it, so a member beneath a
 * defaulted structure lists none of its own - two `/state` patches on one
 * subtree would make the seed depend on the order a model emits them in -
 * while its notes still state it, as a fact about the field rather than an
 * instruction. An optional structure with no default of its own seeds nothing
 * beneath it, for the same reason `seedInputs` leaves it absent.
 */
function entryOf(
  field: RunField,
  path: string,
  depth: number,
  side: Side,
  relative: boolean,
  seeded: boolean,
  frame: Frame = 'page',
  role?: DesignerPathEntry['role'],
): DesignerPathEntry {
  const notes = constraints(field);
  return {
    depth,
    path,
    kind: kindLabel(field),
    name: field.name,
    title: field.title && field.title !== field.name ? field.title : undefined,
    description: field.description,
    required: side === 'input' ? field.required : undefined,
    gating: side === 'input' && field.gating ? true : undefined,
    notes: notes.length > 0 ? notes : undefined,
    ...meaningOf(field, side, role),
    default:
      seeded || field.defaultValue === undefined ? undefined : JSON.stringify(field.defaultValue),
    delegated: side === 'input' ? isDelegatedInput(field) : isDelegatedResult(field, frame),
    relative: relative ? true : undefined,
  };
}

/**
 * A path and, beneath it, what the page can lay out: a structure's members at
 * their own paths, and - on a result page - a list's item, whose members
 * follow spelled relative to one item. A delegated path ends the walk: the
 * kernel renders it whole, so its members are nobody else's to bind.
 */
function describe(
  field: RunField,
  path: string,
  depth: number,
  side: Side,
  entries: DesignerPathEntry[],
  seeded = false,
  frame: Frame = 'page',
  role?: DesignerPathEntry['role'],
): void {
  const entry = entryOf(field, path, depth, side, false, seeded, frame, role);
  entries.push(entry);
  if (entry.delegated) return;
  if (field.kind === 'object') {
    // Beneath an optional structure with no default of its own nothing is
    // seeded either: whether it is there at all is the person's choice, made
    // with its disclosure, and `seedInputs` leaves it absent. Listing its
    // members' defaults as seeds would have a layout open it.
    const seededBelow =
      seeded || field.defaultValue !== undefined || (side === 'input' && !field.required);
    for (const child of field.fields) {
      describe(child, joinPath(path, child.name), depth + 1, side, entries, seededBelow, frame);
    }
  }
  if (field.kind === 'list' && side === 'result') {
    const item = field.item;
    entry.item_kind = kindLabel(item);
    entry.item_description = item.description;
    if (item.kind === 'object' && !isDelegatedResult(item, frame)) {
      entry.item_laid_out = true;
      for (const child of item.fields) {
        describeRelative(child, child.name, depth + 2, entries, side, frame);
      }
    }
  }
}

/** A member of a list's item, spelled relative to that item; a nested list's members go through `<i>`. */
function describeRelative(
  field: RunField,
  relativePath: string,
  depth: number,
  entries: DesignerPathEntry[],
  side: Side = 'result',
  frame: Frame = 'page',
): void {
  const entry = entryOf(field, relativePath, depth, side, true, false, frame);
  entries.push(entry);
  if (entry.delegated) return;
  if (field.kind === 'object') {
    for (const child of field.fields) {
      describeRelative(child, joinPath(relativePath, child.name), depth + 1, entries, side, frame);
    }
  }
  if (field.kind === 'list' && side === 'result') {
    const item = field.item;
    entry.item_kind = kindLabel(item);
    entry.item_description = item.description;
    if (item.kind === 'object' && !isDelegatedResult(item, frame)) {
      entry.item_laid_out = true;
      for (const child of item.fields) {
        describeRelative(
          child,
          joinPath(relativePath, '<i>', child.name),
          depth + 2,
          entries,
          side,
          frame,
        );
      }
    }
  }
}

/**
 * What one run gives back, one line per member of the result (of one item,
 * for a list), from the result's own titles and descriptions - so a composer
 * can say what comes back before the run.
 */
function returnsOf(result: RunField): string[] {
  const shape = result.kind === 'list' ? result.item : result;
  const members = shape.kind === 'object' ? shape.fields : [shape];
  return members.map((member) => {
    const title = member.title ?? member.name.replace(/_/g, ' ');
    return member.description && member.description !== title
      ? `${title}: ${member.description}`
      : title;
  });
}

/** How an input page's brief is built: the frame it is written for, the host's shell, and what a run returns. */
export interface InputBriefOptions {
  /** `page` (the default), a whole product page; `composer`, the inputs of a host's compose-then-result app. */
  frame?: Extract<Frame, 'page' | 'composer'>;
  /**
   * The page shell the host draws the app in, by its name (`Workspace`,
   * `Masthead`, ...): the host's own list, which this package does not keep.
   * The brief carries the name alone, never the team's design system, which
   * the shell and the components draw; the page decides its composition
   * inside it. Absent, the brief names no shell.
   */
  shell?: string;
  /** The result's descriptor, from which a composer's brief says what one run gives back. */
  result?: RunField;
}

/** How a result page's brief is built: the frame it is written for and the host's shell. */
export interface ResultBriefOptions {
  /** `page` (the default), a whole product page; `result`, the result page of a host's compose-then-result app. */
  frame?: Extract<Frame, 'page' | 'result'>;
  /** The page shell the host draws the app in (see `InputBriefOptions.shell`). */
  shell?: string;
}

/** The brief for an INPUT page: the form a run is started from. */
export function inputBrief(
  subject: BriefSubject,
  fields: readonly RunField[],
  { frame = 'page', shell, result }: InputBriefOptions = {},
): DesignerBrief {
  const paths: DesignerPathEntry[] = [];
  // A role is the method's to state; once one input states one, every input
  // takes the standard's default for it, as the kernel lays the form out.
  const roles = formHasRoles(fields);
  for (const field of fields) {
    const role = roles ? effectiveRole(field, roles) : undefined;
    describe(field, joinPath(INPUTS_ROOT, field.name), 0, 'input', paths, false, frame, role);
  }
  return {
    side: 'input',
    frame,
    pipe_ref: subject.pipeRef,
    description: subject.description,
    name: subject.name,
    paths,
    run_control: frame === 'composer' ? COMPOSER_RUN_COMPONENT : RUN_COMPONENT,
    ...(frame === 'composer' && result ? { returns: returnsOf(result) } : {}),
    ...(shell ? { shell } : {}),
  };
}

/**
 * The brief for a RESULT page: what one run produced, laid out. With no run to
 * read, `state` is left `undefined` and the brief carries no sample: it is then
 * for the method's `layout_sample.design_from_written_sample` entry, which
 * writes one itself.
 */
export function resultBrief(
  subject: BriefSubject,
  field: RunField,
  state: unknown,
  { frame = 'page', shell }: ResultBriefOptions = {},
): DesignerBrief {
  const paths: DesignerPathEntry[] = [];
  if (field.kind === 'object' && !isDelegatedResult(field, frame)) {
    // The result itself is the root, and its line names no member: it IS the
    // structure, whose members then follow one level down.
    paths.push({
      depth: 0,
      path: RESULT_ROOT,
      kind: kindLabel(field),
      description: field.description,
      delegated: false,
    });
    for (const child of field.fields) {
      describe(child, joinPath(RESULT_ROOT, child.name), 1, 'result', paths, false, frame);
    }
  } else {
    describe(field, RESULT_ROOT, 0, 'result', paths, false, frame);
  }
  return {
    side: 'result',
    frame,
    pipe_ref: subject.pipeRef,
    description: subject.description,
    paths,
    ...(shell ? { shell } : {}),
    ...(state === undefined ? {} : { sample_state: JSON.stringify(state, null, 2) }),
  };
}
