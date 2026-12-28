'use client';

/**
 * The pieces of a result page the method's meaning draws (MTHDS `9.2.0`):
 * a number in its unit with a meter between its bounds, a choice in its
 * tone, a record's verdict, the counts of a list by verdict, and a column's
 * total or average. Each reads only what the descriptor states - a `unit`, a
 * pair of bounds, an option's `tone`, a field's `part` or `aggregate` - and
 * never infers one from a value. See docs/result-view.md, "What the method's
 * meaning draws".
 */

import type { EnumRunField, NumberRunField, ObjectRunField, RunField } from '../core';
import { intentOf, memberWithPart, optionTone, partOf } from '../core/hints';
import { amountsHaveCents, formatFieldNumber, isCurrencyUnit } from '../core/number-format';
import { ownProp } from '../core/own-property';
import { optionLabeler } from './enum-field';
import { fieldLabel, useFieldPresentation } from './field-presentation';
import { useFieldStrings, type FieldStrings } from './field-strings';
import { useTableLayout } from './result-env';
import { unwrap } from './result-unwrap';
import { ToneBadge } from './tone-badge';
import { cn } from './utils';

/** Whether a number states both bounds, so it reads against them as a meter. */
export function hasMeter(field: NumberRunField): boolean {
  return field.min !== undefined && field.max !== undefined && field.max > field.min;
}

/**
 * A number as the method says to read it: money in its currency, a
 * percentage, a measure with its unit, or grouped and rounded
 * (`formatFieldNumber`), in tabular figures so a column of them lines up.
 * Anything that is not a finite number is the payload disagreeing with its
 * descriptor, and is left to the caller's floor.
 */
export function NumberText({
  field,
  value,
  className,
  cents,
}: {
  field: NumberRunField;
  value: number;
  /** Where the number is drawn larger: a verdict's prominent size overrides the 13px a line reads at. */
  className?: string;
  /** Whether a whole amount is written with its cents, as its table's column is (`columnHasCents`). */
  cents?: boolean;
}) {
  const s = useFieldStrings();
  return (
    <span className={cn('whitespace-nowrap text-[13px] tabular-nums text-foreground', className)}>
      {formatFieldNumber(field, value, s.numberLocale, { cents })}
    </span>
  );
}

/**
 * A number with both bounds, read against them: the value as written beside
 * a bar filled to where it stands between the bounds, a `meter` to assistive
 * technology with the value and its bounds as its text. The fill is the
 * muted foreground, never a tone: a position between two bounds says nothing
 * of whether it is good, which only a choice's tone may say.
 */
export function Meter({
  field,
  value,
  numberClassName,
}: {
  field: NumberRunField;
  value: number;
  /** Passed to the number beside the bar, so a prominent verdict's number keeps its size. */
  numberClassName?: string;
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const min = field.min!;
  const max = field.max!;
  const share = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const write = (n: number) => formatFieldNumber(field, n, s.numberLocale);
  return (
    <span className="inline-flex items-center gap-2.5">
      <NumberText field={field} value={value} className={numberClassName} />
      <span
        role="meter"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={s.meterValueText(write(value), write(min), write(max))}
        aria-label={fieldLabel(field.title, field.name, presentation)}
        data-meter=""
        className="relative inline-block h-1.5 w-20 overflow-hidden rounded-full bg-muted sm:w-28"
      >
        <span
          className="absolute inset-y-0 start-0 rounded-full bg-muted-foreground"
          style={{ width: `${share * 100}%` }}
        />
      </span>
    </span>
  );
}

/**
 * A choice as a badge in its option's tone and words (`optionLabeler`); an
 * option the method gave no tone, or any option of a choice with none, reads
 * neutral, as the standard rules. A value that is not one of the options is shown as
 * written, neutral.
 *
 * Under `tableLayout="stack"` the badge may sit in a cell of a table that fits
 * its box, which lets its label wrap above a floor of its longest word, so it
 * hands the badge its words for that floor (`fit`).
 */
export function ToneValue({ field, value }: { field: EnumRunField; value: string }) {
  const presentation = useFieldPresentation();
  const label = optionLabeler(field, presentation)(value);
  const fits = useTableLayout() === 'stack';
  return (
    <ToneBadge tone={optionTone(field, value)} {...(fits ? { fit: label } : {})}>
      {label}
    </ToneBadge>
  );
}

/**
 * Whether a record's verdict holds something its line draws: a choice's
 * option, a yes or no, a finite number, or a structure. Anything else - an
 * absent value, one of another type - is drawn nowhere by the head, so the
 * record keeps it in its grid.
 */
export function verdictDraws(field: RunField, raw: unknown): boolean {
  const value = unwrap(field, raw);
  switch (field.kind) {
    case 'enum':
      return typeof value === 'string';
    case 'boolean':
      return typeof value === 'boolean';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'object':
      return typeof value === 'object' && value !== null && !Array.isArray(value);
    default:
      return false;
  }
}

/**
 * A record's verdict, drawn first and large: the answer the reader came for.
 * A choice reads as its option in its tone, a yes or no as the word, and a
 * number in its unit, against its bounds when it has them.
 */
export function VerdictLine({
  field,
  value: raw,
  prominent,
}: {
  field: RunField;
  value: unknown;
  prominent: boolean;
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const value = unwrap(field, raw);
  let shown;
  if (field.kind === 'enum' && typeof value === 'string') {
    shown = (
      <ToneBadge tone={optionTone(field, value)} size={prominent ? 'large' : 'small'}>
        {optionLabeler(field, presentation)(value)}
      </ToneBadge>
    );
  } else if (field.kind === 'boolean' && typeof value === 'boolean') {
    shown = (
      <ToneBadge tone="neutral" size={prominent ? 'large' : 'small'}>
        {value ? s.yes : s.no}
      </ToneBadge>
    );
  } else if (field.kind === 'number' && typeof value === 'number' && Number.isFinite(value)) {
    shown = (
      <span className={cn('tabular-nums', prominent && 'text-[20px] font-semibold')}>
        {hasMeter(field) ? (
          <Meter
            field={field}
            value={value}
            numberClassName={prominent ? 'text-[20px] font-semibold' : undefined}
          />
        ) : (
          formatFieldNumber(field, value, s.numberLocale)
        )}
      </span>
    );
  } else {
    return null;
  }
  return (
    <div data-verdict-line="" className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-[12.5px] text-muted-foreground">
        {fieldLabel(field.title, field.name, presentation)}
      </span>
      {shown}
    </div>
  );
}

/**
 * A record's headline numbers (`part = "metric"`), as tiles: the label small
 * over the value large, in its unit.
 */
export function MetricTiles({
  fields,
  record,
}: {
  fields: readonly NumberRunField[];
  record: Record<string, unknown>;
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const tiles = fields.flatMap((field) => {
    const value = unwrap(field, ownProp(record, field.name));
    return typeof value === 'number' && Number.isFinite(value) ? [{ field, value }] : [];
  });
  if (tiles.length === 0) return null;
  return (
    <div data-metric-tiles="" className="flex flex-wrap gap-2">
      {tiles.map(({ field, value }) => (
        <div
          key={field.name}
          className="min-w-[8rem] rounded-lg border border-border bg-card/40 px-3 py-2"
        >
          <div className="text-[12px] text-muted-foreground">
            {fieldLabel(field.title, field.name, presentation)}
          </div>
          <div className="text-[18px] font-semibold tabular-nums text-foreground">
            {formatFieldNumber(field, value, s.numberLocale)}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The verdict a list of records is counted by: the element's `verdict` part,
 * when it is a choice or a yes or no, the two a count by value means
 * something for.
 */
export function countableVerdict(element: RunField): RunField | undefined {
  if (element.kind !== 'object') return undefined;
  const verdict = memberWithPart(element.fields, 'verdict');
  return verdict && (verdict.kind === 'enum' || verdict.kind === 'boolean') ? verdict : undefined;
}

/**
 * How many records of a list hold each verdict, at the top of the list:
 * "4 Up · 1 Redirect · 1 Down", each a badge in its option's tone, in the
 * options' declared order, an option no record holds left out. A record with
 * no readable verdict is not counted.
 */
export function VerdictCounts({
  verdict,
  items,
}: {
  verdict: RunField;
  items: readonly unknown[];
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const values = items.map((item) =>
    typeof item === 'object' && item !== null
      ? unwrap(verdict, ownProp(item as Record<string, unknown>, verdict.name))
      : undefined,
  );
  let entries: { key: string; label: string; tone: ReturnType<typeof optionTone>; count: number }[];
  if (verdict.kind === 'enum') {
    const label = optionLabeler(verdict, presentation);
    entries = verdict.options.map((option) => ({
      key: option,
      label: label(option),
      tone: optionTone(verdict, option),
      count: values.filter((value) => value === option).length,
    }));
  } else {
    entries = [true, false].map((answer) => ({
      key: String(answer),
      label: answer ? s.yes : s.no,
      tone: 'neutral' as const,
      count: values.filter((value) => value === answer).length,
    }));
  }
  const shown = entries.filter((entry) => entry.count > 0);
  if (shown.length === 0) return null;
  return (
    <ul aria-label={s.verdictCountsAria} data-verdict-counts="" className="flex flex-wrap gap-1.5">
      {shown.map((entry) => (
        <li key={entry.key}>
          <ToneBadge tone={entry.tone} title={`${entry.count} ${entry.label}`}>
            <span className="font-semibold tabular-nums">{entry.count}</span> {entry.label}
          </ToneBadge>
        </li>
      ))}
    </ul>
  );
}

/** A number column's aggregate over a list of records: the field, its rule and the result. */
export interface ColumnAggregate {
  field: NumberRunField;
  rule: 'sum' | 'average';
  value: number;
}

/** The numbers a column of a list holds, a record without one left out, `read` reading a record's cell. */
function columnNumbers(
  field: RunField,
  items: readonly unknown[],
  read: (item: unknown) => unknown,
): number[] {
  return items.flatMap((item) => {
    const value = unwrap(field, read(item));
    return typeof value === 'number' && Number.isFinite(value) ? [value] : [];
  });
}

/** A record's own member, or nothing when the entry is no record. */
function memberOf(item: unknown, name: string): unknown {
  return typeof item === 'object' && item !== null
    ? ownProp(item as Record<string, unknown>, name)
    : undefined;
}

/**
 * The totals and averages a list of records shows: one per number field that
 * declares an `aggregate`, computed over the records that carry a number for
 * it. A field that declares none gets none - whether numbers add up is the
 * method's to say, never a guess - and a column no record fills is left out.
 */
export function columnAggregates(
  element: ObjectRunField,
  items: readonly unknown[],
): ColumnAggregate[] {
  return element.fields.flatMap((field) => {
    if (field.kind !== 'number' || field.aggregate === undefined) return [];
    const numbers = columnNumbers(field, items, (item) => memberOf(item, field.name));
    if (numbers.length === 0) return [];
    const sum = numbers.reduce((total, n) => total + n, 0);
    return [
      {
        field,
        rule: field.aggregate,
        value: field.aggregate === 'sum' ? sum : sum / numbers.length,
      },
    ];
  });
}

/**
 * Whether a table's column of money is written with its cents: when one of
 * its amounts has some, the total or average under it included, since the
 * figures of a column line up from its head to its foot. `read` reads a
 * record's cell, by default the record's own member.
 */
export function columnHasCents(
  field: RunField | undefined,
  items: readonly unknown[],
  aggregates: readonly ColumnAggregate[],
  read?: (item: unknown) => unknown,
): boolean {
  if (field?.kind !== 'number' || !isCurrencyUnit(field.unit)) return false;
  return amountsHaveCents(field, [
    ...columnNumbers(field, items, read ?? ((item) => memberOf(item, field.name))),
    ...aggregates.filter((aggregate) => aggregate.field === field).map(({ value }) => value),
  ]);
}

/** One row of a table's foot: the totals, or the averages, by the column each stands under. */
export interface FootRow {
  rule: ColumnAggregate['rule'];
  values: ReadonlyMap<RunField, number>;
}

/**
 * The rows of a table's foot: the totals, then the averages, each only when a
 * column asks for it, so a table whose method asks for neither has no foot.
 */
export function footRows(aggregates: readonly ColumnAggregate[]): FootRow[] {
  return (['sum', 'average'] as const).flatMap((rule) => {
    const values = new Map(
      aggregates.filter((aggregate) => aggregate.rule === rule).map((a) => [a.field, a.value]),
    );
    return values.size === 0 ? [] : [{ rule, values }];
  });
}

/**
 * What a total or an average is called: "Total", or "Total · 2 missing" over a
 * list with gaps, since the figure is made over the records there are.
 */
export function aggregateRuleName(
  rule: ColumnAggregate['rule'],
  missing: number,
  strings: FieldStrings,
): string {
  const name = rule === 'sum' ? strings.aggregateSum : strings.aggregateAverage;
  return missing > 0 ? `${name} · ${strings.missingCount(missing)}` : name;
}

/**
 * How a table's column is set by what the method says of it: the record's
 * title (`part = "title"`) in bold, and a reference (`intent = "identifier"`)
 * in the mono face, a step smaller on the line height of the cells beside it.
 * `cell` is for the element around the value, and `floor`
 * for the invisible copy a fitting table sizes the column from (`WORD_FLOOR`
 * in `./result-field`), which has to be as wide as the words it stands for.
 */
export function columnFace(field: RunField | undefined): { cell: string; floor: string } {
  const title = field !== undefined && partOf(field) === 'title';
  const reference = field !== undefined && intentOf(field) === 'identifier';
  return {
    cell: cn(
      title && 'font-semibold',
      reference && 'font-mono text-[12px] [&>span]:text-[12px] [&>span]:leading-[1.32rem]',
    ),
    floor: cn(title && 'after:font-semibold', reference && 'after:font-mono after:text-[12px]'),
  };
}

/**
 * The totals and averages that stand under no column, as a strip: those of a
 * list drawn as cards, and of a table's columns its budget hides. Each is
 * named by its rule and its field, its value in the field's unit.
 */
export function AggregateRow({
  aggregates,
  missing = 0,
}: {
  aggregates: readonly ColumnAggregate[];
  /** How many records are missing, which the figures are made without. */
  missing?: number;
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  if (aggregates.length === 0) return null;
  return (
    <div
      data-aggregates=""
      className="flex flex-wrap justify-end gap-x-6 gap-y-1 rounded-lg border border-border bg-muted px-3 py-2"
    >
      {aggregates.map(({ field, rule, value }) => (
        <div
          key={field.name}
          data-aggregate={rule}
          className="flex items-baseline gap-2 text-[13px]"
        >
          <span className="text-muted-foreground">
            {aggregateRuleName(rule, 0, s)}
            {' · '}
            {fieldLabel(field.title, field.name, presentation)}
            {missing > 0 && ` · ${s.missingCount(missing)}`}
          </span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatFieldNumber(field, value, s.numberLocale)}
          </span>
        </div>
      ))}
    </div>
  );
}
