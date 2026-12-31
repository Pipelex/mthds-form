/**
 * Whether a value holds anything: the one emptiness rule, read by readiness,
 * the value checks, the value bridge and the gate alike.
 *
 * Pure module: no React.
 */

import { hasOwnProp } from './own-property';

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
  return walkFilled(value, 0, undefined, true);
}

/**
 * `isFilled` for a person's own JSON, where `url` is a member like any other.
 * `isFilled` lets a `url` answer for the object that holds it, which is right
 * of a file and hides the rest of `{"url": null, "id": 5}`.
 */
export function isJsonFilled(value: unknown): boolean {
  return walkFilled(value, 0, undefined, false);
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
function walkFilled(
  value: unknown,
  depth: number,
  seen: Map<object, number> | undefined,
  files: boolean,
): boolean {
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

  if (Array.isArray(value))
    return value.some((item) => walkFilled(item, depth + 1, visited, files));
  const obj = value as Record<string, unknown>;
  // A file value is { url } - filled when the url is set.
  if (files && hasOwnProp(obj, 'url')) return walkFilled(obj.url, depth + 1, visited, files);
  return Object.values(obj).some((child) => walkFilled(child, depth + 1, visited, files));
}
