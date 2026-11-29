'use client';

import * as React from 'react';
import { type BaseComponentProps, useStateValue } from '@json-render/react';
import { ArrowRight, Clock } from 'lucide-react';
import { readImageContent, viewableUrl } from '../core/native-content';
import { waitingFields } from '../core/readiness';
import { useFieldStrings, useResolveUrl } from '../react';
import { fieldLabel, useFieldPresentation } from '../react/field-presentation';
import { focusOutlineClass, linkTextClass } from '../react/role-tokens';
import { locatedProblemMessage } from '../react/value-problem';
import {
  actionShadowClass,
  headingClass,
  panelFlatShadowClass,
  panelSurfaceClass,
} from '../react/style-tokens';
import { cn } from '../react/utils';
import { textOf, withDeclaredProps } from './declared-props';
import { frameComponents } from './frame-definitions';
import { shareAmount } from './share-amount';
import { useFrameHost } from './frame-host';
import { formatAmount, formatDay } from './format';
import { INPUTS_ROOT, inputFieldAtPath, joinPath, resultFieldAtPath } from './paths';
import { type PlacedInput, usePlacedInputs } from './placed-inputs';
import { Unresolved, useAbsolutePath, useDescriptorScope } from './registry';
import { VerdictLine } from '../react/result-parts';

/**
 * The renderers of the two frames' vocabularies (`frame-definitions.ts`): the
 * composer of a host's compose-then-result app and its result page.
 *
 * Each reads the theme contract's tokens and the style tokens only, as the
 * product chrome does (`product-registry.tsx`): a title reads the style's
 * heading face, weight and tracking, a raised surface is the style's panel and
 * marks itself `data-style-panel`, the composer's run button wears the
 * style's call-to-action shadow. So a team's style reaches a designed page as
 * it reaches the kernel's controls, and a host that sets no style token sees
 * the look these components had before they read one.
 *
 * What the host knows and no descriptor says - how long a run takes, the
 * result's actions - comes in through `FrameHostProvider`; a picture the run
 * produced goes through the host's resolver and the kernel's URL gate, as
 * every file the result view shows does.
 */

const RADIUS = 'rounded-[calc(var(--radius,0.5rem)*1.5)]';

// ─── Composer ────────────────────────────────────────────────────────────────

interface ComposerProps {
  headline: string;
  lede?: string | null;
  runLabel: string;
  columns?: '1' | '2' | null;
  notes?: string[] | null;
}

/** How many of the inputs a run waits for the action row names before it counts the rest. */
const NAMED_WAITING = 3;

/**
 * What the run waits for, in the action row's words: the first value to fix,
 * with what is wrong with it, then the fields to fill for
 * the inputs the kernel's readiness counts as missing (`waitingFields`), or
 * nothing once none is. Inside a structure those are the members it refuses,
 * since a composer commonly spreads one structure's members over the page,
 * and "fill in Request" would name a field nobody can see. They are named and
 * ordered as the page words and orders them (`placedInputs`), and as the
 * descriptor labels and orders them where the page does not. The designer
 * method tells a model writing a composer that the host's action row says
 * this, so the page itself does not.
 */
function useRunWaitsFor(): string | undefined {
  const { inputs } = useDescriptorScope();
  const values = useStateValue<Record<string, unknown>>(INPUTS_ROOT);
  const placed = usePlacedInputs();
  const presentation = useFieldPresentation();
  const strings = useFieldStrings();
  const waiting = waitingFields(inputs ?? [], isRecord(values) ? values : undefined)
    .map(({ field, path, problem }) => {
      const at = joinPath(INPUTS_ROOT, ...path);
      return { field, path, problem, on: placed.get(at), rank: rankOf(placed, at) };
    })
    // A stable sort: what the page does not place keeps the descriptor's order, after the rest.
    .sort((a, b) => a.rank - b.rank);
  if (waiting.length === 0) return undefined;
  // An input holding a value its facts refuse is not to fill but to fix, and
  // the line says what is wrong with it - the first one, before the inputs
  // still to fill. A method's pattern is judged at the run's own checks, not
  // here, since this line follows every keystroke.
  const fixing = waiting.find((entry) => entry.problem !== undefined);
  const fixLabel = fixing
    ? (fixing.on?.label ?? fieldLabel(fixing.field.title, fixing.field.name, presentation))
    : undefined;
  const fixMessage = fixing?.problem
    ? locatedProblemMessage(fixing.problem, strings, (leaf) =>
        fieldLabel(leaf.title, leaf.name, presentation),
      )
    : undefined;
  const fix =
    fixLabel !== undefined && fixMessage !== undefined
      ? strings.runWaitsToFix(fixLabel, fixMessage, 0)
      : undefined;
  const toFill = waiting.filter((entry) => entry.problem === undefined);
  // Every input holding a refused value blocks the run as an empty one does,
  // so the ones past the first, which the line does not name, are counted in
  // its "N more": with what is still to fill when there is any, else after
  // the fix itself.
  const unnamedFixes = waiting.filter((entry) => entry.problem !== undefined).length - 1;
  if (toFill.length === 0)
    return fixLabel !== undefined && fixMessage !== undefined
      ? strings.runWaitsToFix(fixLabel, fixMessage, unnamedFixes)
      : undefined;
  const labelAt = (path: readonly string[]): string | undefined => {
    const field = inputFieldAtPath(inputs ?? [], joinPath(INPUTS_ROOT, ...path));
    if (!field) return undefined;
    return (
      placed.get(joinPath(INPUTS_ROOT, ...path))?.label ??
      fieldLabel(field.title, field.name, presentation)
    );
  };
  const named = toFill.slice(0, NAMED_WAITING);
  const labels = named.map(
    ({ field, on }) => on?.label ?? fieldLabel(field.title, field.name, presentation),
  );
  // One concept used for two inputs gives two members one label: each is then
  // said with the structure it belongs to, "Name (Sender)".
  const names = labels.map((label, index) => {
    const parent = named[index]!.path.slice(0, -1);
    const shared = labels.filter((other) => other === label).length > 1;
    const around = shared && parent.length > 0 ? labelAt(parent) : undefined;
    return around ? `${label} (${around})` : label;
  });
  const fill = strings.runWaitsFor(names, toFill.length - names.length + Math.max(unnamedFixes, 0));
  return fix ? `${fix} ${fill}` : fill;
}

/**
 * Where the page shows a field: where it places the field itself, else where
 * it places the nearest structure around it whole (an `MthdsField` over the
 * structure draws its members), else where it places the first of the
 * field's own members, and after everything the page places otherwise.
 */
function rankOf(placed: ReadonlyMap<string, PlacedInput>, path: string): number {
  const own = placed.get(path);
  if (own) return own.order;
  for (
    let at = path.lastIndexOf('/');
    at > INPUTS_ROOT.length;
    at = path.lastIndexOf('/', at - 1)
  ) {
    const around = placed.get(path.slice(0, at));
    if (around) return around.order;
  }
  let first = Number.MAX_SAFE_INTEGER;
  for (const [inside, { order }] of placed) {
    if (inside.startsWith(`${path}/`)) first = Math.min(first, order);
  }
  return first;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function Composer({ props, children, emit }: BaseComponentProps<ComposerProps>) {
  const host = useFrameHost();
  // The host's `env.disabled` holds the run while one is going, as it holds
  // the plain form's submit: a second press would be a second billed run.
  const busy = useDescriptorScope().env?.disabled ?? false;
  const waitsFor = useRunWaitsFor();
  const waitsForId = React.useId();
  const two = props.columns === '2';
  return (
    <div
      className={cn('mx-auto flex w-full flex-col gap-7', two ? 'max-w-[980px]' : 'max-w-[740px]')}
    >
      <div>
        <h1
          className={cn(
            'text-[32px] leading-[1.1] text-balance text-foreground @lg:text-[38px] @lg:leading-[1.08]',
            headingClass(700, true),
          )}
        >
          {props.headline}
        </h1>
        {props.lede ? (
          <p className="mt-3.5 max-w-[62ch] text-[17px] leading-relaxed text-muted-foreground">
            {props.lede}
          </p>
        ) : null}
      </div>
      {/* The composer's panel is the host's panel, so with no style it is the
          host's hairline with no shadow, as `quiet` asks, and a style's
          shadow floats it. */}
      <div
        data-style-panel=""
        className={cn(RADIUS, panelSurfaceClass, panelFlatShadowClass, 'p-7 @max-lg:p-5')}
      >
        {/* Two columns flow the groups down one column and on into the next,
            balanced, rather than a grid's rows: a row as tall as its tallest
            group left a hole beside every long list. A group may continue into
            the next column between its fields, but never inside a field (a
            list is one, so its last row never opens the next column alone)
            and never right after a title.
            The space between groups is a top margin, which a column break
            truncates. */}
        <div
          className={cn(
            'grid gap-8',
            two &&
              '@lg:block @lg:columns-2 @lg:gap-x-10 @lg:[&>*+*]:mt-8 @lg:[&>*>h2]:break-after-avoid @lg:[&>*>*:not(h2)]:break-inside-avoid',
          )}
        >
          {children}
        </div>
        <div className="sticky bottom-0 z-[2] -mx-7 -mb-7 mt-7 flex items-center justify-between gap-4 rounded-b-[calc(var(--radius,0.5rem)*1.5)] border-t border-border [background-color:var(--panel-fill,var(--card,hsl(0_0%_100%)))] px-7 pt-[18px] pb-7 @max-lg:-mx-5 @max-lg:-mb-5 @max-lg:flex-col-reverse @max-lg:items-stretch @max-lg:px-5 @max-lg:pb-5">
          {/* What the run waits for, which describes the button, and how long
              a run takes. The run is not held by it: a press runs the page's
              checks and the host's gate, which say what is wrong where. */}
          <div className="flex min-w-0 flex-col gap-1 text-sm text-muted-foreground @max-lg:items-center @max-lg:text-center">
            {waitsFor ? <p id={waitsForId}>{waitsFor}</p> : null}
            {host.eta ? (
              <span className="inline-flex items-center gap-2">
                <Clock className="size-4" aria-hidden="true" /> {host.eta}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            disabled={busy}
            aria-describedby={waitsFor ? waitsForId : undefined}
            onClick={() => emit('press')}
            className={cn(
              'inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius,0.5rem)] bg-primary px-[22px] text-[15px] font-semibold text-primary-foreground transition-all hover:bg-primary/90',
              actionShadowClass,
              focusOutlineClass,
              'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary',
            )}
          >
            {props.runLabel} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {props.notes && props.notes.length > 0 ? (
        <ul className="grid gap-x-8 gap-y-2.5 px-1 @lg:grid-cols-2">
          {props.notes.map((note, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <span aria-hidden="true" className={linkTextClass}>
                ✓
              </span>
              <span className="min-w-0">{note}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function FieldGroup({ props, children }: BaseComponentProps<{ title?: string | null }>) {
  return (
    <section className="flex min-w-0 flex-col gap-5">
      {props.title ? (
        <h2 className={cn('text-[17px] leading-snug text-foreground', headingClass(600))}>
          {props.title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}

// ─── Result: ResultHeader ────────────────────────────────────────────────────

interface ResultHeaderProps {
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
}

function ResultHeader({ props }: BaseComponentProps<ResultHeaderProps>) {
  return (
    <div className="flex items-start justify-between gap-6 @max-lg:flex-col">
      <div className="min-w-0">
        {props.eyebrow ? (
          <p className={cn('mb-1.5 text-[13px] font-semibold', linkTextClass)}>{props.eyebrow}</p>
        ) : null}
        <h1
          className={cn(
            'text-[28px] leading-[1.12] text-balance text-foreground @lg:text-[32px]',
            headingClass(700, true),
          )}
        >
          {props.title}
        </h1>
        {props.subtitle ? (
          <p className="mt-2 text-[15px] text-muted-foreground">{props.subtitle}</p>
        ) : null}
      </div>
      <HostActions />
    </div>
  );
}

/** The host's actions on the result, primary first, at the header's right. */
function HostActions() {
  const host = useFrameHost();
  if (!host.actions || host.actions.length === 0 || !host.onAction) return null;
  return (
    <div className="flex shrink-0 gap-2">
      {host.actions.map((label, i) => (
        <button
          key={`${i}-${label}`}
          type="button"
          onClick={() => host.onAction?.(label)}
          className={cn(
            'inline-flex min-h-11 items-center rounded-[var(--radius,0.5rem)] px-4 text-sm font-semibold @lg:min-h-9',
            focusOutlineClass,
            i === 0
              ? 'bg-primary text-primary-foreground'
              : 'border border-border bg-background text-foreground',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── Result: VerdictHeader ───────────────────────────────────────────────────

interface VerdictHeaderProps {
  path: string;
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
}

/**
 * The result's heading when its record states a verdict (`part = "verdict"`):
 * the title as the h1 and, beside it, the verdict drawn as the plain page
 * draws it first (`VerdictLine`): a choice in its option's words and tone, a
 * yes or no as the word, a number in its unit. The verdict's path is literal,
 * so the descriptor, never the layout, says what it reads as.
 */
function VerdictHeader({ props }: BaseComponentProps<VerdictHeaderProps>) {
  const scope = useDescriptorScope();
  const path = useAbsolutePath(props.path) ?? '';
  const field = scope.result && path ? resultFieldAtPath(scope.result, path) : undefined;
  const value = useStateValue<unknown>(path);
  return (
    <div className="flex items-start justify-between gap-6 @max-lg:flex-col">
      <div className="min-w-0">
        {props.eyebrow ? (
          <p className={cn('mb-1.5 text-[13px] font-semibold', linkTextClass)}>{props.eyebrow}</p>
        ) : null}
        <h1
          className={cn(
            'text-[28px] leading-[1.12] text-balance text-foreground @lg:text-[32px]',
            headingClass(700, true),
          )}
        >
          {props.title}
        </h1>
        <div className="mt-3" data-verdict-header="">
          {field ? (
            <VerdictLine field={field} value={value} prominent />
          ) : (
            <Unresolved path={props.path} side="result" />
          )}
        </div>
        {props.subtitle ? (
          <p className="mt-2 text-[15px] text-muted-foreground">{props.subtitle}</p>
        ) : null}
      </div>
      <HostActions />
    </div>
  );
}

// ─── Result: ProportionBar ───────────────────────────────────────────────────

interface ProportionBarProps {
  label: string;
  /** Read as written (`asWritten` below): a number, a numeric text, or what the layout check let by. */
  total?: unknown;
  of?: unknown;
  unit?: string | null;
  items?: unknown[] | null;
  labelKey: string;
  valueKey: string;
}

/**
 * A segment's share of the accent, mixed into the muted fill: an even ramp
 * from the full accent down to a quarter of it, in the order the parts come,
 * so two segments are never a near shade of each other the way a fixed
 * cycle's neighbours (85 after 100, 60 after 70) were.
 */
function segmentMix(index: number, count: number): number {
  return count <= 1 ? 100 : Math.round(100 - (index * 75) / (count - 1));
}

function segmentColor(index: number, count: number): string {
  return `color-mix(in oklab, var(--link, var(--primary, hsl(240 5.9% 10%))) ${segmentMix(index, count)}%, var(--muted, hsl(240 4.8% 95.9%)))`;
}

/**
 * A total or a ceiling as the layout wrote it: `null` when it wrote none, the
 * number a number or a text writes out (a payload's decimal may arrive as
 * text, and the prop's schema would otherwise drop a `$state` read of it to
 * nothing), and `undefined` for anything else, which is shown as no figure.
 * `null` is none whoever wrote it: the layout, or a run that left the path a
 * `$state` read names empty, which the renderer cannot tell apart, since it
 * sees the value resolved. Only an unreadable total is never read as the
 * parts' sum: a total of 2,400 shown as the 100 its parts add up to was a
 * wrong figure in large type.
 */
function statedAmount(raw: unknown): number | null | undefined {
  if (raw === null || raw === undefined) return null;
  const amount = shareAmount(raw);
  return Number.isFinite(amount) ? amount : undefined;
}

function ProportionBar({ props }: BaseComponentProps<ProportionBarProps>) {
  // A part is a structure with a label member and a number member; an entry
  // that is not one - a null, a word, an expression that resolved to nothing -
  // is no part of the share, and is skipped rather than read into.
  const rows = (Array.isArray(props.items) ? props.items : []).filter(
    (row): row is Record<string, unknown> =>
      typeof row === 'object' && row !== null && !Array.isArray(row),
  );
  const parts = rows
    .map((row) => ({
      label: textOf(row[props.labelKey]),
      value: shareAmount(row[props.valueKey]),
    }))
    .filter((p) => Number.isFinite(p.value) && p.value > 0);
  const sum = parts.reduce((s, p) => s + p.value, 0);
  const stated = statedAmount(props.total);
  const total = stated === null ? sum : stated;
  const ceiling = statedAmount(props.of) ?? undefined;
  const scale = Math.max(sum, total ?? 0, ceiling ?? 0) || 1;
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <div
      data-style-panel=""
      className={cn(
        RADIUS,
        panelSurfaceClass,
        panelFlatShadowClass,
        'flex flex-col gap-3.5 px-6 py-5',
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-[15px] text-muted-foreground">{props.label}</span>
        {total !== undefined ? (
          <strong className="text-2xl font-semibold tabular-nums text-foreground">
            {formatAmount(total, props.unit)}
          </strong>
        ) : null}
        {ceiling !== undefined ? (
          <span className="text-[15px] text-muted-foreground">
            of {formatAmount(ceiling, props.unit)}
          </span>
        ) : null}
      </div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        {parts.map((p, i) => (
          <span
            key={`${i}-${p.label}`}
            style={{
              width: `${(p.value / scale) * 100}%`,
              background: segmentColor(i, parts.length),
            }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {parts.map((p, i) => (
          <li
            key={`${i}-${p.label}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground"
          >
            <span
              className="size-2 rounded-[2px]"
              style={{
                background: segmentColor(i, parts.length),
              }}
              aria-hidden="true"
            />
            {cap(p.label)} {formatAmount(p.value, props.unit)}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Result: Swatches, Picture, Fact, Detail ─────────────────────────────────

/**
 * A colour value a swatch may paint: a hex code, a colour function, or a
 * keyword. Anything else is result text a model wrote, and painting it would
 * let `url(…)` or `image-set(…)` fetch on paint, the channel the prose
 * renderer closes for images; such an entry draws no swatch.
 */
const COLOR_VALUE =
  /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([\w\s.,%/+-]*\)|[a-z]+)$/i;

function Swatches({ props }: BaseComponentProps<{ colors: string[] }>) {
  const colors = (props.colors ?? []).filter(
    (c): c is string => typeof c === 'string' && COLOR_VALUE.test(c.trim()),
  );
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((color, i) => (
        <div key={`${color}-${i}`} className="flex flex-col gap-1">
          <span
            className="h-7 w-11 rounded-[3px] border border-border"
            style={{ backgroundColor: color.trim() }}
          />
          <span className="font-mono text-[11px] text-muted-foreground">{color}</span>
        </div>
      ))}
    </div>
  );
}

const ASPECT: Record<string, string> = {
  '16:9': 'aspect-video',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square',
};

function Picture({
  props,
}: BaseComponentProps<{ path: string; alt?: string | null; aspect?: string | null }>) {
  // The checks hold `path` to a literal; a layout rendered past them may still
  // hand an expression's value here, which shows no picture, as does a
  // relative path outside any repeat. Neither is read as the empty path,
  // which inside a repeat is the item itself (`useAbsolutePath`).
  const path = useAbsolutePath(props.path, true);
  const value = useStateValue<unknown>(path ?? '');
  const resolve = useResolveUrl();
  // In the result view's order, each through the kernel's gate: the host's
  // resolver on the stored reference, then the file's own public URL, then the
  // reference itself, so a picture shows wherever the result view shows it.
  const content = path === undefined ? undefined : readImageContent(value);
  const src = content
    ? (viewableUrl(resolve?.(content.url)) ??
      viewableUrl(content.publicUrl) ??
      viewableUrl(content.url))
    : undefined;
  const aspect = props.aspect && props.aspect !== 'auto' ? ASPECT[props.aspect] : undefined;
  if (!src) return null;
  return (
    <img
      src={src}
      alt={props.alt ?? content?.caption ?? ''}
      // A result's URL is the result's to choose, so the host page's address
      // is never sent to it, as with every other picture the package draws.
      referrerPolicy="no-referrer"
      className={cn(
        'block w-full rounded-[var(--radius,0.5rem)] border border-border bg-muted object-cover',
        aspect,
      )}
    />
  );
}

/**
 * What a value writes out as text: a yes or no in the kernel's own words, as
 * the kernel's result view and a verdict write one, and anything else as
 * `textOf` writes it. A `Fact` over an unpaid invoice's `paid` read "false".
 */
function useValueText(value: unknown): string {
  const s = useFieldStrings();
  if (typeof value === 'boolean') return value ? s.yes : s.no;
  return textOf(value);
}

function Fact({
  props,
}: BaseComponentProps<{ label: string; value?: unknown; detail?: string | null }>) {
  // What the value writes out, so a structure, which writes out as nothing,
  // shows the dash an absent value shows.
  const text = useValueText(props.value);
  return (
    <div className="flex flex-col gap-1 rounded-[var(--radius,0.5rem)] border border-border bg-background px-4 py-3">
      <span className="text-[13px] text-muted-foreground">{props.label}</span>
      <span className="text-[16px] font-medium text-foreground tabular-nums">
        {text !== '' ? text : '—'}
      </span>
      {props.detail ? (
        <span className="text-[13px] text-muted-foreground">{props.detail}</span>
      ) : null}
    </div>
  );
}

function Detail({ props }: BaseComponentProps<{ label: string; value?: unknown }>) {
  const text = useValueText(props.value);
  if (text === '') return null;
  return (
    // A rule between the rows of a list of details, never under one set in a
    // row: there it read as an underline on every detail but the last.
    <div className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] gap-3 border-b border-border py-2.5 text-[14px] last:border-b-0 [.flex-row>&]:border-b-0 [.flex-row>&]:grid-cols-[auto_minmax(0,1fr)]">
      <span className="text-muted-foreground">{props.label}</span>
      <span className="text-foreground">{text}</span>
    </div>
  );
}

interface DateTextProps {
  value?: string | null;
  style?: 'long' | 'short' | 'weekday' | null;
  tone?: 'default' | 'muted' | 'accent' | null;
}

function DateText({ props }: BaseComponentProps<DateTextProps>) {
  // A day written as text, its leading day read through the layer's one
  // formatter (`formatDay`) at noon UTC, so no time zone moves it. The prop is
  // a text, so a native date's structure never reaches here: a `native.Date`
  // is delegated to the result view, which reads its structure.
  const day = formatDay(props.value, props.style ?? 'long');
  if (day === undefined) return null;
  const tone =
    props.tone === 'accent'
      ? cn('text-[13px] font-semibold', linkTextClass)
      : props.tone === 'muted'
        ? 'text-sm text-muted-foreground'
        : 'text-[15px] text-foreground';
  return <span className={cn('block', tone)}>{day}</span>;
}

interface TextListProps {
  items?: unknown;
  marker?: 'bullet' | 'number' | 'check' | null;
}

function TextList({ props }: BaseComponentProps<TextListProps>) {
  const items = Array.isArray(props.items)
    ? props.items.filter((x) => typeof x === 'string' && x.trim())
    : [];
  if (items.length === 0) return null;
  const marker = props.marker ?? 'bullet';
  // Only numbered items are ordered; bullets and checks are a plain list.
  const List = marker === 'number' ? 'ol' : 'ul';
  return (
    <List className="flex flex-col gap-2.5">
      {items.map((text, index) => (
        <li key={index} className="flex gap-3 text-[15px] leading-relaxed text-foreground">
          <span
            aria-hidden="true"
            className={cn(
              'mt-[0.55em] shrink-0',
              marker === 'bullet' &&
                'size-1.5 rounded-full bg-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]',
              marker === 'number' &&
                cn('mt-0 min-w-5 text-sm font-semibold tabular-nums', linkTextClass),
              marker === 'check' && cn('mt-0', linkTextClass),
            )}
          >
            {marker === 'number' ? `${index + 1}.` : marker === 'check' ? '✓' : null}
          </span>
          <span className="min-w-0">{String(text)}</span>
        </li>
      ))}
    </List>
  );
}

/**
 * Each renderer is handed its props held to the frame's definitions
 * (`declared-props.ts`), as the base catalog's are.
 */
export const frameRenderers = withDeclaredProps(
  frameComponents,
  {
    TextList: (ctx: BaseComponentProps<TextListProps>) => <TextList {...ctx} />,
    DateText: (ctx: BaseComponentProps<DateTextProps>) => <DateText {...ctx} />,
    Composer: (ctx: BaseComponentProps<ComposerProps>) => <Composer {...ctx} />,
    FieldGroup: (ctx: BaseComponentProps<{ title?: string | null }>) => <FieldGroup {...ctx} />,
    ResultHeader: (ctx: BaseComponentProps<ResultHeaderProps>) => <ResultHeader {...ctx} />,
    VerdictHeader: (ctx: BaseComponentProps<VerdictHeaderProps>) => <VerdictHeader {...ctx} />,
    ProportionBar: (ctx: BaseComponentProps<ProportionBarProps>) => <ProportionBar {...ctx} />,
    Swatches: (ctx: BaseComponentProps<{ colors: string[] }>) => <Swatches {...ctx} />,
    Picture: (
      ctx: BaseComponentProps<{ path: string; alt?: string | null; aspect?: string | null }>,
    ) => <Picture {...ctx} />,
    Fact: (ctx: BaseComponentProps<{ label: string; value?: unknown; detail?: string | null }>) => (
      <Fact {...ctx} />
    ),
    Detail: (ctx: BaseComponentProps<{ label: string; value?: unknown }>) => <Detail {...ctx} />,
  },
  // A refused `path` reaches the renderer as refused: its nearest value, the
  // empty text, is the item itself inside a repeat. A share's total and its
  // ceiling are read as written too: a decimal a payload carries as text is
  // a number the bar can draw, where its nearest value, nothing, would put
  // the parts' sum in its place.
  { Picture: ['path'], VerdictHeader: ['path'], ProportionBar: ['total', 'of'] },
);
