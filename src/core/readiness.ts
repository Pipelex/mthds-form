/**
 * Value readiness - the helpers the runner uses to decide whether the Run
 * button may fire and which inputs are still missing.
 */

import type { ObjectRunField, RunField } from './descriptor';
import { hasOwnProp, ownProp } from './own-property';
import { readStoredReference } from './stored-value';
import {
  firstValueProblem,
  valueProblem,
  type LocatedProblem,
  type ValueCheckOptions,
} from './value-checks';

/**
 * How deep `isFilled` walks a value before it stops looking, and the answer it
 * gives when it does.
 *
 * The walk is over CALLER-SUPPLIED data - a request body on a public run
 * endpoint, or a form's state - so its depth is whatever the caller sent, and
 * the schema is no bound on it: `pruneEmptyOptionals` copies a property the
 * schema does not declare straight through, so a key the validator never walks reaches
 * this function unwalked. Unbounded, a value a few thousand levels deep threw
 * `RangeError` out of the middle of a host's server gate - a gate whose whole
 * contract is that it returns a verdict instead of throwing.
 *
 * **The cap answers `false`, and that direction is the deliberate half.** Past
 * the cap this function cannot tell whether there is anything down there, and
 * the kernel's rule throughout is that an unanswerable absence fails closed.
 * The cost of the other choice is a run the method cannot use, started (and
 * billed) on a payload no schema validated. The cost of this one is nearly
 * nothing: `isFilled` combines branches with `some`, so a refused over-deep
 * branch only loses its own vote - a real value anywhere beside it still reads
 * filled - and no concept structure declares nesting anywhere near this deep,
 * so a value that reaches the cap is not one the method had a slot for.
 */
const MAX_FILLED_DEPTH = 64;

/** True when a value is meaningfully filled (not empty / blank / empty container). */
export function isFilled(value: unknown): boolean {
  return walkFilled(value, 0, undefined);
}

/**
 * `isFilled`'s walk, carrying the depth and the objects already judged.
 *
 * `seen` is a cycle guard first - a value that references itself would
 * otherwise recurse to the cap on every branch - and a memo second. Both uses
 * rest on the same fact: an object reached twice within ONE call answered
 * `false` the first time, because a `true` short-circuits every `some` above it
 * and the walk never gets back down here. So the map can only ever hold empty
 * subtrees, which is what makes it safe to keep entries after unwinding -
 * without that, a value shaped like a diamond chain costs exponential time.
 *
 * **It records the DEPTH each object was judged at, and that is not a detail.**
 * A `false` here has two causes - nothing was down there, or the cap stopped
 * the walk - and only the first travels. An object whose children sit one level
 * past the cap answers `false` at depth 63 and is perfectly filled at depth 5;
 * memoizing identity alone then reported a genuinely filled input as missing
 * the moment a shallower path reached the same object second. So a recorded
 * answer is reused only for a revisit at the SAME depth or deeper, where the
 * walk could see no more than the first one did, and a strictly shallower
 * arrival walks again. That keeps the cycle guard exact (depth rises along
 * every path, so a cycle always revisits deeper) and keeps the memo bounded:
 * an object's recorded depth strictly falls each time it is re-walked, over a
 * range the cap fixes, so the diamond stays linear in all but a constant.
 */
function walkFilled(value: unknown, depth: number, seen: Map<object, number> | undefined): boolean {
  if (value == null) return false;
  // Whitespace is not a value. The Run button lit up over a required text input
  // holding three spaces, ajv passed it (a content model carries no
  // `minLength`), and the run reached the runtime with nothing in it. The same
  // test is what makes a blank OPTIONAL input a real absence on the wire rather
  // than a supplied empty string - see `apiInputsFromSchemaData`.
  if (typeof value === 'string') return value.trim() !== '';
  // No concept in the taxonomy holds a function, so one here arrived by a route
  // that is already wrong - most plausibly an inherited `Object.prototype`
  // member read off a plain object by a colliding input name. `ownProp` closes
  // that route at every lookup; this branch is the backstop for the ones that
  // arrive by another.
  if (typeof value === 'function') return false;
  if (typeof value !== 'object') return true;

  if (depth >= MAX_FILLED_DEPTH) return false;
  const visited = seen ?? new Map<object, number>();
  const judgedAt = visited.get(value);
  if (judgedAt !== undefined && judgedAt <= depth) return false;
  visited.set(value, depth);

  if (Array.isArray(value)) return value.some((item) => walkFilled(item, depth + 1, visited));
  const obj = value as Record<string, unknown>;
  // A file value is { url } - filled when the url is set.
  if (hasOwnProp(obj, 'url')) return walkFilled(obj.url, depth + 1, visited);
  return Object.values(obj).some((child) => walkFilled(child, depth + 1, visited));
}

/**
 * True when a slot holds something AND every required field inside it has a
 * value.
 *
 * The two halves are both load-bearing, and the first one is the one that is
 * easy to leave out. A structure is satisfied only if there is something in it:
 * a struct whose concept declares no required child used to be *vacuously*
 * satisfied by an absent value - every child passed the `!f.required` test, so
 * `every` returned true over a value that was not there. Readiness reported
 * nothing missing and the Run button lit up, while the value bridge omitted the
 * untouched structure and the gate then rejected the run on the combined
 * schema's `required` list, naming an input the form had just declared ready.
 *
 * `isFilled` is the SAME predicate `toRjsf` uses to decide whether a structure
 * collapses to an absence (`values.ts`), which is what makes the two halves
 * agree by construction rather than by parallel edits: readiness calls an input
 * present exactly when the bridge keeps it. Absence is what a singular slot
 * expresses, so a required one has to be touched - the button stays dark until
 * the user puts a value somewhere inside, and then the whole shell travels,
 * empty children and all, so a required child left blank still fails loudly.
 *
 * Its own recursion follows the DESCRIPTOR, not the value, so it needs no depth
 * cap of its own: a `RunField` tree only exists because `buildRunFields`
 * finished walking a contract's schema, which bounds it. `isFilled` is where
 * the caller's data is walked, and where the cap lives.
 */
export function fieldFilled(field: RunField, value: unknown): boolean {
  // A stored value's reference stands for the value, which the runtime reads
  // where a step reads it: an HTML page held in storage holds none of the
  // members its inline form requires, and is filled all the same.
  if (readStoredReference(field, value)) return true;
  if (field.kind === 'object') {
    if (!isFilled(value)) return false;
    const obj = (value ?? {}) as Record<string, unknown>;
    // A required child must be filled. An OPTIONAL child the value holds
    // something in owes its own concept the same - the rule a touched optional
    // input follows at the top level (`computeReadiness`) and a started list
    // row follows below, applied at every depth. Asking required children
    // alone let a half-filled optional structure INSIDE a structure through:
    // `{bank: {holder: 'x', iban: ''}}` satisfied ajv (a present empty string
    // is present, a content model carries no `minLength`) and readiness never
    // looked below `bank`, so the button stayed live and the run went out with
    // a required child blank. An optional child that holds nothing is absent,
    // and absence blocks nothing - which is what closing it writes.
    return field.fields.every((f) => {
      const child = ownProp(obj, f.name);
      return f.required ? fieldFilled(f, child) : !isFilled(child) || fieldFilled(f, child);
    });
  }
  if (field.kind === 'list') {
    // Too many items is not filled, and this is asked of EVERY list, not only
    // one carrying a lower bound. `ListField` will not add past the bound, so
    // it answers the list that arrived from somewhere else - a restored draft,
    // a host seeding values, a bespoke surface calling these predicates over
    // data it did not render. Asking it only inside the `itemCount` branch
    // meant a model stating `maxItems` alone published its ceiling on the
    // descriptor and enforced it nowhere: the button stayed live on a list ajv
    // was about to refuse. Naming it in `missing` is a small stretch of that
    // word, and the alternative is the disagreement.
    if (
      field.maxItemCount !== undefined &&
      Array.isArray(value) &&
      value.length > field.maxItemCount
    )
      return false;
    // A list the method gave a count to (`Concept[N]`) is satisfied only by that
    // many items, each of them filled. Answering it by `isFilled` alone - "is
    // there anything in the array?" - left the button live on a `[3]` slot
    // holding two, and the gate then refused it on the very count the method
    // declared. `itemCount` comes off the same `minItems` the validator reads, so the two
    // halves phrase one rule.
    if (field.itemCount !== undefined) {
      if (!Array.isArray(value) || value.length < field.itemCount) return false;
      return value.every((item) => fieldFilled(field.item, item));
    }
    // A VARIABLE list never gates on being empty (see `mustBeFilled`) - a plural
    // slot's empty form IS the empty list. But a row the user STARTED owes its
    // concept every field the concept declares, which is the same rule a touched
    // optional input follows one level up, and `isFilled` alone does not say it:
    // a row holding `{name: 'x', other: ''}` reads filled by `some`, satisfies
    // ajv's `required` (a present empty string is present), and went out as an
    // item the runtime cannot use. An untouched row stays an absence and still
    // blocks nothing.
    if (Array.isArray(value))
      return (
        value.every((item) => !isFilled(item) || fieldFilled(field.item, item)) && isFilled(value)
      );
  }
  // A leaf holding a value its contract facts refuse is not filled: a number
  // past its bound, a text past its length or off its format. The gate's
  // validator refuses exactly that value, so readiness saying "ready" over it
  // was the disagreement docs/run-gate.md rules out - the button offered a run
  // its own gate then refused with nothing named. `valueProblem` judges as the
  // validator does and passes a value of another type, so this is harmless on
  // the gate's own tree too. A method's `pattern` is the one fact left out:
  // this answers on every keystroke, and a pattern with catastrophic
  // backtracking would freeze the page while the person types, so a pattern
  // is judged at the attempt (`gateRefusal`), where the gate judges it.
  // Leaving it out makes readiness looser than the gate, never stricter.
  return isFilled(value) && valueProblem(field, value, { patterns: false }) === undefined;
}

export interface Readiness {
  total: number;
  ready: number;
  missing: string[];
}

/**
 * True when the user must put a value in this field before the run can start.
 *
 * Distinct from `required`, which also drives layout (a required field always
 * shows; an optional one may collapse). A **variable-plural** field stays
 * required - it is a first-class input and keeps its place in the form - but it
 * never gates: a plural slot is never "absent" in MTHDS, its empty form IS the
 * empty list, and no method can declare "at least one item". A **fixed-count**
 * list (`[N]`) is the exception the wire now states, and it gates like any other
 * slot - there the method HAS ruled the empty form out.
 *
 * **For a field this package built, the answer comes from `inputMustBeFilled`**
 * (`contracts.ts`) - the SAME predicate the method viewer's Run button, its schema's
 * `required` list and its missing-inputs toast all read. `buildRunFields`
 * stamps it onto `gating`. This used to be re-derived here as
 * `required && kind !== 'list'`: the same rule expressed against the MAPPED
 * field instead of the contract, and the two could disagree - `kind` is `'list'`
 * for a `conceptRef` ending in `[]` OR an array schema, while the contract's
 * plural test is the array schema alone, so a plural input carrying a non-array
 * schema gated on one surface and not the other.
 *
 * The shape heuristic survives only as the fallback for a **hand-authored**
 * `RunField` - story fixtures and unit tests, which have no contract to consult
 * and therefore nothing to disagree with. Every field a host renders comes from
 * `buildRunFields` and carries `gating`, so a host is on the contract's answer
 * alone. (The fallback cannot see a fixed count either - one more thing only the
 * contract knows.)
 */
export function mustBeFilled(field: RunField): boolean {
  return field.gating ?? (field.required && field.kind !== 'list');
}

/**
 * How many top-level inputs stand between the current values and a run.
 *
 * Two kinds count, and the second is easy to miss. An input the method DEMANDS
 * counts always (`mustBeFilled`). An input the method left optional counts once
 * the user has put something in it - because a structure that has been touched
 * owes its concept every field the concept declares, and the gate enforces
 * exactly that. Left out, an optional struct opened and half-filled was ignored
 * here and refused there: the button stayed live and the run came back rejected
 * on a required child, which is the same disagreement the demanded case had.
 *
 * So an optional input moves INTO the denominator the moment it is touched, and
 * out of `missing` as soon as it is complete: 3 of 3 while it is untouched, 3
 * of 4 once it is started, 4 of 4 once it is done. `total` answers "how many
 * things stand between me and Run", which is the number a host is displaying.
 */
export function computeReadiness(fields: RunField[], values: Record<string, unknown>): Readiness {
  const gating = gatingFields(fields, values);
  const missing = missingAmong(gating, values).map((f) => f.title ?? f.name);
  return { total: gating.length, ready: gating.length - missing.length, missing };
}

/**
 * The top-level fields that stand between the current values and a run, as
 * fields rather than names, in the descriptor's order: the inputs
 * `computeReadiness` counts as missing. A surface that names them in its own
 * words - a humanised label, a run button's description - reads them here, so
 * it names exactly what the count says.
 */
export function missingFields(
  fields: readonly RunField[],
  values: Record<string, unknown> | undefined,
): RunField[] {
  return missingAmong(gatingFields(fields, values), values);
}

/**
 * Why the run gate refuses a field, as the structure or the form holding it
 * holds it: a field that must be filled (`mustFill`) and is not is
 * `required`, and a field that need not be but holds something short of what
 * its concept demands is `incomplete`. This is `fieldFilled`'s own rule for a
 * structure's members, so a structure the gate refuses has at least one
 * member it refuses, unless it is a structure that must be touched and holds
 * nothing at all.
 */
export function gateRefusal(
  field: RunField,
  value: unknown,
  mustFill: boolean,
  options: ValueCheckOptions = {},
): GateRefusal | undefined {
  // A leaf holding a value its contract facts refuse is `invalid` whether or
  // not it must be filled: it is not missing, it is wrong, and the person is
  // told what is wrong with it (`valueProblem`) rather than that it is empty.
  // So is a list holding such an item, which `refusedValue` locates, since a
  // list draws no mark of its own on an item. A structure's members carry
  // their own marks, so a structure is refused as before.
  if (field.kind !== 'object' && isFilled(value) && refusedValue(field, value, options)) {
    return 'invalid';
  }
  if (mustFill) return fieldFilled(field, value) ? undefined : 'required';
  return isFilled(value) && !fieldFilled(field, value) ? 'incomplete' : undefined;
}

/**
 * Why the gate refuses a field: it must be filled and is empty (`required`),
 * it was started and is short of what its concept demands (`incomplete`), or
 * it is a value its contract facts refuse (`invalid`: a bound, a length, a
 * pattern or a format, which `valueProblem` names).
 */
export type GateRefusal = 'required' | 'incomplete' | 'invalid';

/**
 * What its contract facts refuse in a leaf or a list that holds a value: the
 * leaf's own problem, or the first list item holding one, with its index. A
 * structure answers `undefined`: its members are judged, and marked, one by
 * one. What a form names under an `invalid` field.
 */
export function refusedValue(
  field: RunField,
  value: unknown,
  options: ValueCheckOptions = {},
): LocatedProblem | undefined {
  if (field.kind === 'object' || !isFilled(value)) return undefined;
  return firstValueProblem(field, value, options);
}

/**
 * A value a method's `pattern` refuses, as the attempt to run finds it
 * (`patternBreaches`): the leaf, where it sits, and the value judged.
 *
 * A pattern is judged once, at the attempt, and never while the person types
 * (`ValueCheckOptions`), so what a form marks afterwards is this verdict, kept
 * beside the values: it stands while the leaf still holds exactly the value
 * judged (`standingBreaches`), and goes the moment that value changes, to be
 * judged again at the next attempt.
 */
export interface PatternBreach {
  /** From the inputs to the leaf: the input's name, then members' names and list indexes. */
  path: readonly (string | number)[];
  /** The leaf whose pattern refuses the value. */
  field: RunField;
  /** The value judged. */
  value: string;
}

/**
 * Every value a method's `pattern` refuses among `values`, at any depth, in
 * the order a form draws them: what an attempt to run judges, with patterns
 * on, beside readiness, which leaves them out. A leaf holding a value another
 * fact already refuses is not listed, since readiness names that problem on
 * every keystroke; a stored value's reference holds no text to judge.
 */
export function patternBreaches(
  fields: readonly RunField[],
  values: Record<string, unknown> | undefined,
): PatternBreach[] {
  const found: PatternBreach[] = [];
  const walk = (field: RunField, value: unknown, path: readonly (string | number)[]): void => {
    if (readStoredReference(field, value)) return;
    if (field.kind === 'object') {
      if (!optionalStructureOpen(value)) return;
      for (const member of field.fields) {
        walk(member, ownProp(value as Record<string, unknown>, member.name), [
          ...path,
          member.name,
        ]);
      }
      return;
    }
    if (field.kind === 'list') {
      if (Array.isArray(value))
        value.forEach((item, index) => walk(field.item, item, [...path, index]));
      return;
    }
    if (
      (field.kind === 'text' || field.kind === 'prose') &&
      field.pattern !== undefined &&
      typeof value === 'string' &&
      valueProblem(field, value, { patterns: false }) === undefined &&
      valueProblem(field, value)?.code === 'pattern'
    ) {
      found.push({ path, field, value });
    }
  };
  for (const field of fields) walk(field, ownProp(values, field.name), [field.name]);
  return found;
}

/**
 * The breaches that still stand over `values`: each whose leaf holds exactly
 * the value it was judged on. The same array when every one does.
 */
export function standingBreaches(
  breaches: readonly PatternBreach[],
  values: Record<string, unknown> | undefined,
): readonly PatternBreach[] {
  if (breaches.length === 0) return breaches;
  const standing = breaches.filter((breach) => valueAtPath(values, breach.path) === breach.value);
  return standing.length === breaches.length ? breaches : standing;
}

/**
 * The first breach at `path` or below it: the leaf's own, a list item's, or a
 * member's anywhere inside a structure. A path's segments compare as text, so
 * a form's dotted id split on `.` names a list item as its index does.
 */
export function breachWithin(
  breaches: readonly PatternBreach[],
  path: readonly (string | number)[],
): PatternBreach | undefined {
  return breaches.find(
    (breach) =>
      path.length <= breach.path.length &&
      path.every((segment, index) => String(segment) === String(breach.path[index])),
  );
}

/** What `values` holds at `path`, read through own properties and array indexes alone. */
function valueAtPath(
  values: Record<string, unknown> | undefined,
  path: readonly (string | number)[],
): unknown {
  let at: unknown = values;
  for (const segment of path) {
    if (typeof segment === 'number') at = Array.isArray(at) ? at[segment] : undefined;
    else
      at = optionalStructureOpen(at) ? ownProp(at as Record<string, unknown>, segment) : undefined;
  }
  return at;
}

/**
 * The fields a person fills to let the run go, at the depth a form draws
 * them: each missing input (`missingFields`), and in place of a structure the
 * members it refuses (`gateRefusal`), at every depth, which is where a form
 * marks them and where a layout that spreads a structure's members over the
 * page puts them. A structure that refuses no member of its own - one that
 * must be touched and holds nothing, with no required member - is itself the
 * field to fill. A list is one field: its rows are the person's own.
 */
export function waitingFields(
  fields: readonly RunField[],
  values: Record<string, unknown> | undefined,
): WaitingField[] {
  return missingFields(fields, values).flatMap((field) =>
    refusedWithin(field, ownProp(values, field.name), [field.name]),
  );
}

/**
 * A field the run waits for, and the names that lead to it from the inputs,
 * its own last. `problem` is set when it holds a value its contract facts
 * refuse rather than nothing - the leaf's own problem, or a list's first
 * refused item - so a surface says what to fix instead of what to fill.
 * Judged as readiness judges, so a method's `pattern` is not read here.
 */
export interface WaitingField {
  field: RunField;
  path: readonly string[];
  problem?: LocatedProblem;
}

function refusedWithin(field: RunField, value: unknown, path: readonly string[]): WaitingField[] {
  if (field.kind !== 'object') {
    const problem = refusedValue(field, value, { patterns: false });
    return [problem ? { field, path, problem } : { field, path }];
  }
  const members = optionalStructureOpen(value) ? (value as Record<string, unknown>) : undefined;
  const refused = field.fields.flatMap((member) => {
    const held = ownProp(members, member.name);
    return gateRefusal(member, held, member.required, { patterns: false })
      ? refusedWithin(member, held, [...path, member.name])
      : [];
  });
  return refused.length > 0 ? refused : [{ field, path }];
}

/** The fields that gate: every one the method demands, and an optional one once it is touched. */
function gatingFields(
  fields: readonly RunField[],
  values: Record<string, unknown> | undefined,
): RunField[] {
  return fields.filter((f) => mustBeFilled(f) || isFilled(ownProp(values, f.name)));
}

function missingAmong(
  gating: readonly RunField[],
  values: Record<string, unknown> | undefined,
): RunField[] {
  return gating.filter((f) => !fieldFilled(f, ownProp(values, f.name)));
}

/**
 * Whether a person should see this field as optional: not required AND carrying no authored
 * default. The standard marks a defaulted field `required: false` (it can never be missing), but it
 * is always filled, so presenting it as optional — the badge, the fold behind the optional toggle —
 * misreads it: a choice defaulted to one of its options is still a choice the user must see.
 * Presentation only; what gates a run is `mustBeFilled`.
 */
export function shownAsOptional(field: RunField): boolean {
  return !field.required && field.defaultValue === undefined;
}

/**
 * Whether a field is an optional structure: an OPTIONAL structured concept, at
 * any depth - a structure inside a structure, or an optional structured input
 * at the top level.
 *
 * Its value is either absent (closed) or an object (open), and closing it is
 * the one way a person says "none of this" once the structure's children carry
 * defaults - a half-filled optional structure otherwise reads as a choice
 * nobody made. It folds behind its container's "+ N optional" disclosure while
 * closed, and that disclosure opens and closes it
 * (`openOptionalStructures`, `closeOptionalStructures`).
 *
 * An item of a list is never one: a row is in the array because the person
 * added it.
 */
export function isOptionalStructure(field: RunField): field is ObjectRunField {
  return field.kind === 'object' && !field.required;
}

/**
 * Whether an optional structure reads open for this value: a plain object,
 * even `{}`. `undefined` and `null` read closed.
 *
 * Derived from the value, never held beside it, so a host that seeds the value
 * (`seedObjectValue`) has opened the structure, and one that clears it has
 * closed it. Open is presentation; what the run makes of the value is
 * `isFilled`'s answer as everywhere else - an open structure holding nothing
 * at all is still absent on the wire, exactly as an opened optional section
 * left blank always was, while one holding anything owes its concept every
 * required child (`fieldFilled`).
 */
export function optionalStructureOpen(value: unknown): boolean {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Whether a field takes part in its container's "+ N optional" disclosure:
 * shown as optional (`shownAsOptional`), or an optional structure
 * (`isOptionalStructure`) whatever its defaults.
 */
export function foldsBehindOptionalDisclosure(field: RunField): boolean {
  return shownAsOptional(field) || isOptionalStructure(field);
}

/**
 * Whether a field is folded behind the disclosure right now, for this value:
 * it takes part in the disclosure and is empty - for an optional structure,
 * closed (`optionalStructureOpen`); for any other field, not `isFilled`. The
 * disclosure's count, "+ N optional", is the number of fields this answers
 * `true` for while it is collapsed.
 */
export function isFoldedOptional(field: RunField, value: unknown): boolean {
  if (!foldsBehindOptionalDisclosure(field)) return false;
  return isOptionalStructure(field) ? !optionalStructureOpen(value) : !isFilled(value);
}

/** Whether any optional structure among `fields` is open in `values`. */
export function anyOptionalStructureOpen(
  fields: readonly RunField[],
  values: Record<string, unknown> | undefined,
): boolean {
  return fields.some(
    (f) => isOptionalStructure(f) && optionalStructureOpen(ownProp(values, f.name)),
  );
}
