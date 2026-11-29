/**
 * Whether a value is a json-render expression - `{ "$state": ... }` and its
 * kin - rather than a literal. Both checks read a value as an expression by
 * this and by nothing else, so neither calls an object a literal that the
 * other calls an expression - a `{ "$label": ... }` a model wrote is a literal
 * to json-render, and to both.
 *
 * A key alone does not make one, and the test is json-render's own, member by
 * member: it resolves `$state`, `$item`, `$bindState`, `$bindItem`,
 * `$computed` and `$template` only when they hold a text, `$index` only when
 * it is `true`, and `$cond` only beside both `$then` and `$else`. Anything
 * else under those keys is a literal object, which it resolves member by
 * member and hands the renderer as an object. So `{ "$state": 7 }` is read
 * here as the literal it renders as, and the literal check holds it to the
 * prop's schema rather than waving it through as a binding nothing resolves.
 */
export function isExpression(value: unknown): boolean {
  return expressionForm(value) !== undefined;
}

/** The form json-render resolves an expression as, named by its key. */
export type ExpressionForm =
  '$state' | '$item' | '$index' | '$bindState' | '$bindItem' | '$cond' | '$computed' | '$template';

/**
 * The form json-render resolves `value` as, or nothing for a literal: its
 * forms tried in json-render's own order, so an object carrying two keys is
 * the first. The one place that order is written; every reader of an
 * expression asks this.
 */
export function expressionForm(value: unknown): ExpressionForm | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (typeof record.$state === 'string') return '$state';
  if (typeof record.$item === 'string') return '$item';
  if (record.$index === true) return '$index';
  if (typeof record.$bindState === 'string') return '$bindState';
  if (typeof record.$bindItem === 'string') return '$bindItem';
  if ('$cond' in record && '$then' in record && '$else' in record) return '$cond';
  if (typeof record.$computed === 'string') return '$computed';
  if (typeof record.$template === 'string') return '$template';
  return undefined;
}

/**
 * The two values a `$cond` resolves to - each resolved again in its turn -
 * when json-render reads `value` as one, or nothing.
 */
export function condBranches(value: unknown): readonly [unknown, unknown] | undefined {
  if (expressionForm(value) !== '$cond') return undefined;
  const record = value as Record<string, unknown>;
  return [record.$then, record.$else];
}

/**
 * The paths a template interpolates, resolved the way json-render resolves
 * them: `${/result/amount}` is absolute and read as written; a bare
 * `${amount}` is read off the item of the nearest repeat above the element,
 * and outside any repeat off the root of the state, as `/amount`. Inside a
 * repeat the runtime falls back to the root when the item has no such member,
 * but a layout that writes `${name}` in a repeat means the item's `name`, so
 * it is read as one here and a member the item has lost is stale rather than
 * quietly a root path. The pattern is json-render's own - one or more
 * characters - so an empty `${}` is the literal text it renders as, not an
 * interpolation of nothing.
 */
export function interpolatedPaths(
  template: string,
  itemPath: (field: string) => string | undefined,
): string[] {
  return [...template.matchAll(/\$\{([^}]+)\}/g)].flatMap((match) => {
    const raw = match[1];
    if (raw === undefined) return [];
    if (raw.startsWith('/')) return [raw];
    return [itemPath(raw) ?? `/${raw}`];
  });
}
