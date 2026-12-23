'use client';

import { mustBeFilled, shownAsOptional } from '../core/readiness';
import { valueProblem } from '../core/value-checks';
import { intentOf } from '../core/hints';
import {
  currencyAffix,
  currencyFractionDigits,
  decimalsOf,
  formatFieldLimit,
  formatFieldNumber,
  isCurrencyUnit,
  unitSymbol,
} from '../core/number-format';
import { Minus, Plus } from 'lucide-react';
import { checkedAccentClass, focusOutlineClass, selectedStateBorderClass } from './role-tokens';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import { cn } from './utils';
import type { NumberRunField } from '../core';
import { ExampleChips } from './example-chips';
import { FieldShell } from './field-shell';
import { fieldLabel, useFieldPresentation } from './field-presentation';
import { useFieldStrings } from './field-strings';
import { appControlHeight, controlClass } from './field-styles';
import { useFieldDomId } from './field-dom-id';
import { useCompactControl, useStructureDepth } from './field-context';

interface NumberFieldProps {
  field: NumberRunField;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  id: string;
  error?: string;
  disabled?: boolean;
}

/**
 * The keys that move a range input's value, the ones a key-up may take the
 * resting minimum on. Tab and Shift+Tab land on the slider without changing
 * anything, and taking the minimum then answered the field for the person.
 */
const SLIDER_KEYS: ReadonlySet<string> = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

/**
 * An example as a number field takes it: a number, or a text that writes one
 * whole (`"42"`, `"3.5"`), since a method may state its examples as text. Any
 * other text is no value this field can hold, so it draws no chip.
 */
export function numericExample(example: unknown): number | undefined {
  if (typeof example === 'number') return Number.isFinite(example) ? example : undefined;
  if (typeof example !== 'string' || example.trim() === '') return undefined;
  const parsed = Number(example);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** The widest span a rating is drawn as a row of steps for: one to ten, as a scale reads. */
const SCALE_MAX_STEPS = 11;

/**
 * How a number is entered, read from what the method says of it (MTHDS
 * `9.2.0`), never from a value:
 *
 * - `scale`: a `rating` whose bounds are both whole and at most ten apart - a
 *   row of steps, one per whole value, as a judgment on a scale reads. A
 *   float rating takes whole steps too: each is a value its schema accepts.
 * - `slider`: any other number with both bounds, unless the method calls it a
 *   `quantity` or counts it in a currency - a slider beside the input, which
 *   still takes a typed value. An amount of money or of something counted is
 *   typed, where a slider would make an exact value a hunt.
 * - `stepper`: everything else, the input with its two steppers.
 */
export function numberEntry(field: NumberRunField): 'scale' | 'slider' | 'stepper' {
  const { min, max } = field;
  if (min === undefined || max === undefined || !(max > min)) return 'stepper';
  const intent = intentOf(field);
  if (
    intent === 'rating' &&
    Number.isInteger(min) &&
    Number.isInteger(max) &&
    max - min + 1 <= SCALE_MAX_STEPS
  )
    return 'scale';
  if (intent === 'quantity' || isCurrencyUnit(field.unit)) return 'stepper';
  return 'slider';
}

/**
 * A number's input: a scale, a slider or a stepper by `numberEntry`, with the
 * field's unit drawn beside the value - a currency's symbol where the reader's
 * locale writes it, `%` after a percentage, a unit of measure's symbol after
 * the number - and the method's examples as chips that fill it.
 *
 * The stepper clamps its own steps to the bounds; a typed value is kept as
 * typed, and readiness names it if it breaks a bound (`valueProblem`), so the
 * person sees what to change rather than a value silently moved.
 */
export function NumberField({ field, value, onChange, id, error, disabled }: NumberFieldProps) {
  const s = useFieldStrings();
  const domId = useFieldDomId(id);
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  const compact = useCompactControl();
  // Inside a structure the range has no line of its own under the control:
  // a structure's row says only what its label and description say.
  const inStructure = useStructureDepth() > 0;
  // An app draws every number as the canvas's InputNumber does: the input
  // with its two steppers and the range under it, whatever the method's hint.
  const entry = isApp ? 'stepper' : numberEntry(field);
  const currency = isCurrencyUnit(field.unit) ? field.unit : undefined;
  const step = numberStep(field);
  const write = (n: number) => formatFieldNumber(field, n, s.numberLocale);
  const writeLimit = (n: number) => formatFieldLimit(field, n, s.numberLocale);

  // A step from an empty field starts at zero; when no step lands inside the
  // bounds, the empty field stays empty rather than taking a zero it refuses.
  const nudge = (delta: number) => {
    const from = value ?? 0;
    const next = stepped(field, from, delta, step);
    if (value === undefined && next === from) return;
    onChange(next);
  };
  const label = fieldLabel(field.title, field.name, presentation);

  const rangeHint =
    entry === 'scale'
      ? undefined
      : field.min !== undefined || field.max !== undefined
        ? `${field.min !== undefined ? writeLimit(field.min) : '−∞'} – ${field.max !== undefined ? writeLimit(field.max) : '∞'}`
        : undefined;

  const affix = currency
    ? currencyAffix(currency, s.numberLocale)
    : field.unit === 'percent'
      ? { symbol: '%', position: 'after' as const }
      : field.unit !== undefined
        ? { symbol: unitSymbol(field.unit), position: 'after' as const }
        : undefined;

  const input = (
    <div className="relative min-w-0 flex-1">
      <input
        id={domId}
        type="number"
        inputMode={field.integer ? 'numeric' : 'decimal'}
        value={value ?? ''}
        // A decimal is typed at any precision: a host's own `<form>` checks
        // the input's step on submit, and the computed step would refuse 2.5
        // in a field stepping by 1. The steppers and the slider keep it.
        step={field.integer ? 1 : 'any'}
        min={field.min}
        max={field.max}
        disabled={disabled}
        aria-invalid={!!error}
        placeholder={numberPlaceholder(field)}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        style={
          affix
            ? {
                [affix.position === 'before' ? 'paddingInlineStart' : 'paddingInlineEnd']:
                  `calc(${affix.symbol.length}ch + 1.25rem)`,
              }
            : undefined
        }
        className={cn(
          controlClass(isApp),
          'px-3 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
          // A number is a value, not an identifier: mono in a studio, beside
          // the field's mono name, and the page's own face in an app, set
          // right as a figure is.
          isApp ? [appControlHeight(compact), !affix && 'text-right'] : 'h-11 font-mono',
        )}
      />
      {affix && (
        <span
          aria-hidden="true"
          data-unit-affix={affix.position}
          className={cn(
            'pointer-events-none absolute inset-y-0 flex items-center text-sm text-muted-foreground',
            affix.position === 'before' ? 'start-3' : 'end-3',
          )}
        >
          {affix.symbol}
        </span>
      )}
    </div>
  );

  return (
    <FieldShell
      name={field.name}
      title={field.title}
      conceptRef={field.conceptRef}
      category="number"
      description={field.description}
      // In an app the range is its own line under the control, as "1 – 5", or
      // "1 – ∞" with a lower bound only; the description keeps its place.
      hint={isApp ? undefined : rangeHint}
      required={!shownAsOptional(field)}
      error={error}
      htmlFor={entry === 'scale' ? undefined : domId}
    >
      {entry === 'scale' ? (
        <RatingScale
          field={field}
          value={value}
          onChange={onChange}
          disabled={disabled}
          label={label}
        />
      ) : (
        <div
          className={cn(
            'flex items-stretch gap-1.5',
            // As an input of its own a stepper's value and its steppers take
            // 280 pixels, the width a number needs; in a structure they fill
            // the column.
            isApp && !compact && entry === 'stepper' && 'max-w-[280px]',
          )}
        >
          {entry === 'slider' && (
            // A range input always holds a value, so an unset number rests at
            // its minimum: drawn faded and announced as not set, so it does
            // not read as answered, and taken as soon as the person presses
            // it or moves it with a key - a press on the thumb where it rests
            // fires no change, and without this the minimum could never be
            // picked. Only a key that moves a slider counts: Tab lands on it.
            <input
              type="range"
              min={field.min}
              max={field.max}
              step={step}
              value={value ?? field.min}
              disabled={disabled}
              aria-label={label}
              aria-valuetext={value === undefined ? s.sliderUnset : write(value)}
              data-number-slider=""
              data-unset={value === undefined ? '' : undefined}
              onChange={(e) => onChange(Number(e.target.value))}
              onPointerUp={(e) => {
                if (value === undefined) onChange(Number(e.currentTarget.value));
              }}
              onKeyUp={(e) => {
                if (value === undefined && SLIDER_KEYS.has(e.key))
                  onChange(Number(e.currentTarget.value));
              }}
              className={cn(
                'h-11 min-w-0 flex-[2] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                value === undefined && 'opacity-40',
                checkedAccentClass,
                focusOutlineClass,
              )}
            />
          )}
          {input}
          {entry === 'stepper' && (
            <>
              <StepButton
                onClick={() => nudge(-step)}
                disabled={disabled}
                label={s.decrease}
                isApp={isApp}
                compact={compact}
              >
                <Minus className="h-4 w-4" />
              </StepButton>
              <StepButton
                onClick={() => nudge(step)}
                disabled={disabled}
                label={s.increase}
                isApp={isApp}
                compact={compact}
              >
                <Plus className="h-4 w-4" />
              </StepButton>
            </>
          )}
        </div>
      )}
      {isApp && rangeHint && !inStructure && (
        <p className="mt-3 text-[12px] leading-4 text-muted-foreground tabular-nums">{rangeHint}</p>
      )}
      {field.examples && (
        <ExampleChips
          // A chip fills the field, so only an example the field can hold is
          // one: a number, or a text that writes one, read as that number.
          examples={field.examples.flatMap((example) => {
            const n = numericExample(example);
            return n === undefined ? [] : [n];
          })}
          disabled={disabled}
          label={(example) => (typeof example === 'number' ? write(example) : example)}
          onPick={(example) => {
            if (typeof example === 'number') onChange(example);
          }}
        />
      )}
    </FieldShell>
  );
}

/**
 * A rating as a row of steps, one per whole value between its bounds: a
 * radio group (the vendored toggle group's single mode, with its roving focus
 * and arrow keys) named by the field's label, each step named "4 out of 5".
 * Pressing the chosen step again clears an optional rating; a rating the run
 * needs (`mustBeFilled`) keeps its step, since clearing it only takes away a
 * value the run cannot start without.
 */
function RatingScale({
  field,
  value,
  onChange,
  disabled,
  label,
}: {
  field: NumberRunField;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  disabled?: boolean;
  label: string;
}) {
  const s = useFieldStrings();
  const min = field.min!;
  const max = field.max!;
  const whole = Array.from({ length: max - min + 1 }, (_, index) => min + index);
  // A value between two steps - a float rating restored from a run, an
  // example or a default of 3.5 - is a value its schema accepts, so it is
  // shown as a step of its own, in its place and chosen, rather than leaving
  // the row with nothing chosen while the form holds it.
  const steps =
    value !== undefined && Number.isFinite(value) && !whole.includes(value)
      ? [...whole, value].sort((a, b) => a - b)
      : whole;
  return (
    <ToggleGroup
      type="single"
      value={value === undefined ? '' : String(value)}
      onValueChange={(next) => {
        if (next === '') {
          if (!mustBeFilled(field)) onChange(undefined);
          return;
        }
        onChange(Number(next));
      }}
      disabled={disabled}
      aria-label={label}
      data-rating-scale=""
      className="flex flex-wrap justify-start gap-1.5"
    >
      {steps.map((step) => (
        <ToggleGroupItem
          key={step}
          value={String(step)}
          variant="outline"
          aria-label={s.scaleStepAria(formatScaleStep(step), String(max))}
          className={cn(
            'h-10 min-w-10 border-border bg-input px-0 text-[14px] tabular-nums text-muted-foreground hover:bg-muted hover:text-foreground data-[state=on]:font-semibold data-[state=on]:text-foreground max-sm:h-11 max-sm:min-w-11',
            selectedStateBorderClass,
          )}
        >
          {formatScaleStep(step)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function StepButton({
  onClick,
  disabled,
  label,
  isApp,
  compact,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  isApp: boolean;
  compact: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'flex shrink-0 items-center justify-center text-muted-foreground transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isApp
          ? [
              // A well of the field's own fill, with no edge, as the input beside it.
              'rounded-lg bg-input hover:bg-[color-mix(in_oklab,var(--foreground,hsl(240_10%_3.9%))_6%,var(--input,hsl(240_4.8%_95.9%)))] hover:text-foreground',
              compact ? 'size-9 max-md:size-11' : 'size-10 max-md:size-11',
            ]
          : 'h-11 w-11 rounded-md border border-border bg-input hover:border-border hover:bg-muted hover:text-foreground',
        focusOutlineClass,
      )}
    >
      {children}
    </button>
  );
}

/** A step of a rating scale as its button says it: the value, with no float noise. */
function formatScaleStep(step: number): string {
  return String(Number(step.toPrecision(12)));
}

/** The step's own power of ten: no coarser than a hundredth of the span, and fine enough to land on both bounds. */
function slidingStep(min: number, max: number): number {
  const coarse = 10 ** Math.floor(Math.log10((max - min) / 100));
  const exact = 10 ** -Math.max(decimalsOf(min), decimalsOf(max));
  return Math.min(coarse, exact);
}

/**
 * What an empty number input shows in grey: always a value the field accepts,
 * since a placeholder reads as what the field would take. The method's
 * default when it states one (what the run uses when the field is left empty),
 * otherwise `0`, otherwise the inclusive minimum (`1` for a count that starts
 * at one), and nothing when none of them is accepted (an open interval on a
 * float). A `0` under a minimum of one showed a value the field refuses.
 */
export function numberPlaceholder(field: NumberRunField): string {
  const accepted = (n: unknown): n is number =>
    typeof n === 'number' && Number.isFinite(n) && valueProblem(field, n) === undefined;
  const candidate = [field.defaultValue, 0, field.min].find(accepted);
  return candidate === undefined ? '' : formatScaleStep(candidate);
}

/**
 * How far one step moves a number: `1` for a whole number, a currency's
 * smallest unit (a cent of a euro, a whole yen, a thousandth of a Kuwaiti
 * dinar), and for any other number with both bounds a power of ten
 * derived from them - at most a hundredth of the span, and fine enough that
 * both bounds are steps from the minimum, so `0..0.05` slides and `0.05`
 * reaches `1`. An unbounded number steps by a tenth.
 */
export function numberStep(field: NumberRunField): number {
  if (field.integer) return 1;
  if (isCurrencyUnit(field.unit)) return 10 ** -currencyFractionDigits(field.unit);
  const { min, max } = field;
  if (min !== undefined && max !== undefined && max > min) return slidingStep(min, max);
  return 0.1;
}

/**
 * `from` moved by `delta`, rounded to the step's decimals so no floating-point
 * noise (`0.15000000000000002`) reaches the value or the run, and kept inside
 * the bounds: an inclusive bound is a value it may land on, an excluded one
 * (`exclusiveMin`, `exclusiveMax`) is not, so a step that would land on or past
 * it stops one step inside, or stays where it was when there is no room.
 */
export function stepped(field: NumberRunField, from: number, delta: number, step: number): number {
  const places = Math.min(20, Math.max(decimalsOf(step), decimalsOf(from)));
  const round = (n: number) => Number(n.toFixed(places));
  let next = round(from + delta);
  if (field.min !== undefined) next = Math.max(field.min, next);
  if (field.max !== undefined) next = Math.min(field.max, next);
  if (field.exclusiveMin !== undefined && next <= field.exclusiveMin)
    next = round(field.exclusiveMin + step);
  if (field.exclusiveMax !== undefined && next >= field.exclusiveMax)
    next = round(field.exclusiveMax - step);
  if (field.integer) next = Math.round(next);
  // Moving off one bound can cross another (`min: 10` and `exclusiveMax:
  // 10.05` stepping by 0.1 left 9.95), and an open interval narrower than one
  // step has no step inside it: every bound is asked again of the result, and
  // the value stays where it was when one refuses it.
  const inside =
    (field.min === undefined || next >= field.min) &&
    (field.max === undefined || next <= field.max) &&
    (field.exclusiveMin === undefined || next > field.exclusiveMin) &&
    (field.exclusiveMax === undefined || next < field.exclusiveMax);
  return inside ? next : from;
}
