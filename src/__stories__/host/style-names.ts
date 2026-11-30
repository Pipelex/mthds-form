/**
 * The app styles of the story harness's stand-in host: each style's id, its
 * name and its direction in one sentence. A style is a host's (docs/theming.md,
 * "Style tokens"), and the designer's brief no longer carries one: the brief
 * names the host's page shell, and the shell and the team's design system
 * dress the page. The stories still paint one layout in each style, to show
 * that a layout reads in any of them.
 */

/** The id of an app style, as a host stores it. */
export type AppStyleId = 'quiet' | 'soft' | 'editorial' | 'bold';

/** A style's words, as the brief carries them. */
export interface StyleDirection {
  name: string;
  /** The direction, in one sentence, as a designer reads it. */
  direction: string;
}

/** Every style's words, keyed by its id. */
export const STYLE_DIRECTIONS: Readonly<Record<AppStyleId, StyleDirection>> = Object.freeze({
  quiet: Object.freeze({
    name: 'Quiet',
    direction:
      'The host’s own look, unstyled: its light titles and hairline panels, generous air, nothing decorated.',
  }),
  soft: Object.freeze({
    name: 'Soft',
    direction:
      'Friendly and rounded: generous corners, panels that float on a soft shadow with no outline, warm medium-weight titles.',
  }),
  editorial: Object.freeze({
    name: 'Editorial',
    direction:
      'Considered and literary: serif display titles, fine hairlines, wide margins and a reading rhythm.',
  }),
  bold: Object.freeze({
    name: 'Bold',
    direction:
      'Confident and graphic: heavy, tightly set titles, solid panels with firm edges, a compact rhythm.',
  }),
});

/** The style ids, in the order a sweep over them takes. */
export const APP_STYLE_IDS: readonly AppStyleId[] = Object.freeze([
  'quiet',
  'soft',
  'editorial',
  'bold',
]);

/** Whether `value` names one of the app styles. */
export function isAppStyle(value: unknown): value is AppStyleId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(STYLE_DIRECTIONS, value);
}
