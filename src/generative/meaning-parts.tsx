'use client';

import * as React from 'react';
import { type BaseComponentProps, useStateStore, useStateValue } from '@json-render/react';
import type { ObjectRunField, RunField } from '../core';
import { readListEntries } from '../core/absence';
import { intentOf } from '../core/hints';
import { isNativeDateNode } from '../core/native-content';
import { formatFieldNumber } from '../core/number-format';
import { useFieldStrings } from '../react';
import { DescribedColumn } from '../react/described';
import { ExampleChips as KernelExampleChips } from '../react/example-chips';
import { fieldLabel, useFieldPresentation } from '../react/field-presentation';
import { ItemPosition, ListGap } from '../react/missing-item';
import { numericExample } from '../react/number-field';
import { useReadAbsenceReason } from '../react/result-env';
import {
  Meter as KernelMeter,
  NumberText,
  ToneValue,
  aggregateRuleName,
  columnAggregates,
  columnFace,
  columnHasCents,
  footRows,
  hasMeter,
} from '../react/result-parts';
import { unwrap } from '../react/result-unwrap';
import { focusOutlineClass } from '../react/role-tokens';
import { cn } from '../react/utils';
import { RevealPanel } from './checked-fields';
import { useFrameHost } from './frame-host';
import {
  INPUTS_ROOT,
  RESULT_ROOT,
  inputFieldAtPath,
  resultFieldAtPath,
  segmentsUnder,
} from './paths';
import {
  MthdsField,
  Unresolved,
  formatColumnCell,
  useAbsolutePath,
  useDescriptorScope,
  valueAt,
} from './registry';

/**
 * The blocks that show what a method states a value means (MTHDS `9.2.0`):
 * a number in its unit and against its bounds, a choice in its option's words
 * and tone, an input's examples, a reference with the value it was given
 * last, the settings folded away, and a table whose cells and foot read the
 * same facts. Each names its path literally, as the escape hatches do, and
 * reads the fact from the descriptor at render time through the kernel's own
 * parts (`react/result-parts`, `react/example-chips`), so a layout states
 * none of it, cannot contradict the plain page, and never picks a colour: a
 * tone is drawn in the status tokens the kernel draws it in.
 */

/** The field a literal path names and its value: an `/inputs` path on the input side, a `/result` path on the result side. */
function useMeaningField(path: unknown): {
  path: string;
  field: RunField | undefined;
  value: unknown;
  side: 'input' | 'result';
} {
  const scope = useDescriptorScope();
  const absolute = useAbsolutePath(path) ?? '';
  const side = segmentsUnder(INPUTS_ROOT, absolute) ? 'input' : 'result';
  const field = !absolute
    ? undefined
    : side === 'input'
      ? scope.inputs
        ? inputFieldAtPath(scope.inputs, absolute)
        : undefined
      : scope.result && segmentsUnder(RESULT_ROOT, absolute)
        ? resultFieldAtPath(scope.result, absolute)
        : undefined;
  const raw = useStateValue<unknown>(absolute);
  return { path: absolute, field, value: field ? unwrap(field, raw) : raw, side };
}

/** The small label a figure is set under, as `Metric` sets its own. */
function FigureLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
      {children}
    </span>
  );
}

// ─── Amount ─────────────────────────────────────────────────────────────────

export function Amount({
  props,
}: BaseComponentProps<{ path: string; label: string; size?: 'md' | 'lg' | null }>) {
  const { field, value, side } = useMeaningField(props.path);
  if (!field || field.kind !== 'number') return <Unresolved path={props.path} side={side} />;
  const large = props.size === 'lg';
  return (
    <div className="flex flex-col gap-0.5" data-amount="">
      <FigureLabel>{props.label}</FigureLabel>
      {typeof value === 'number' && Number.isFinite(value) ? (
        <NumberText
          field={field}
          value={value}
          className={large ? 'text-3xl font-semibold' : 'text-2xl font-semibold'}
        />
      ) : (
        <span className="text-2xl text-muted-foreground">—</span>
      )}
    </div>
  );
}

// ─── Meter ──────────────────────────────────────────────────────────────────

export function Meter({ props }: BaseComponentProps<{ path: string; label?: string | null }>) {
  const { field, value, side } = useMeaningField(props.path);
  const presentation = useFieldPresentation();
  if (!field || field.kind !== 'number') return <Unresolved path={props.path} side={side} />;
  const label = props.label || fieldLabel(field.title, field.name, presentation);
  const finite = typeof value === 'number' && Number.isFinite(value);
  return (
    <div className="flex flex-col gap-1" data-meter-block="">
      <FigureLabel>{label}</FigureLabel>
      {!finite ? (
        <span className="text-[13px] text-muted-foreground">—</span>
      ) : hasMeter(field) ? (
        <KernelMeter field={field} value={value} numberClassName="text-[15px] font-semibold" />
      ) : (
        <NumberText field={field} value={value} className="text-[15px] font-semibold" />
      )}
    </div>
  );
}

// ─── ToneBadge ──────────────────────────────────────────────────────────────

export function ToneBadge({ props }: BaseComponentProps<{ path: string }>) {
  const { field, value, side } = useMeaningField(props.path);
  if (!field || field.kind !== 'enum') return <Unresolved path={props.path} side={side} />;
  if (typeof value !== 'string')
    return <span className="text-[13px] text-muted-foreground">—</span>;
  return <ToneValue field={field} value={value} />;
}

// ─── ExampleChips ───────────────────────────────────────────────────────────

export function ExampleChips({ props }: BaseComponentProps<{ path: string }>) {
  const { path, field } = useMeaningField(props.path);
  const { set } = useStateStore();
  const s = useFieldStrings();
  const scope = useDescriptorScope();
  if (!field) return <Unresolved path={props.path} side="input" />;
  if (!field.examples || field.examples.length === 0) return null;
  // A chip fills the field with a value it holds, as the kernel's own chips
  // do: a number field takes only an example that is or writes a number, read
  // as that number, and a text field takes the example as text.
  if (field.kind === 'number') {
    const numbers = field.examples.flatMap((example) => {
      const n = numericExample(example);
      return n === undefined ? [] : [n];
    });
    return (
      <KernelExampleChips
        examples={numbers}
        label={(example) =>
          typeof example === 'number'
            ? formatFieldNumber(field, example, s.numberLocale)
            : String(example)
        }
        onPick={(example) => {
          if (typeof example === 'number') set(path, example);
        }}
        disabled={scope.env?.disabled}
      />
    );
  }
  const asText = field.kind === 'text' || field.kind === 'prose';
  return (
    <KernelExampleChips
      examples={field.examples}
      onPick={(example) => set(path, asText ? String(example) : example)}
      disabled={scope.env?.disabled}
    />
  );
}

// ─── ReferencePicker ────────────────────────────────────────────────────────

export function ReferencePicker(
  ctx: BaseComponentProps<{ path: string; label?: string | null; hint?: string | null }>,
) {
  const host = useFrameHost();
  const scope = useDescriptorScope();
  const path = useAbsolutePath(ctx.props.path) ?? '';
  const { set } = useStateStore();
  const last = path && host.lastValue ? host.lastValue(path) : undefined;
  // The host holds the page still during a run, and the last value with it.
  const disabled = scope.env?.disabled === true;
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-reference-picker="">
      <MthdsField {...ctx} />
      {last ? (
        <button
          type="button"
          onClick={() => {
            if (!disabled) set(path, last.value);
          }}
          disabled={disabled}
          title={last.label}
          className={cn(
            'max-w-full self-start truncate rounded-full border border-border bg-input px-2.5 py-0.5 text-[12px] text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11',
            focusOutlineClass,
          )}
        >
          {last.label}
        </button>
      ) : null}
    </div>
  );
}

// ─── SettingsFold ───────────────────────────────────────────────────────────

export function SettingsFold({
  props,
  children,
}: BaseComponentProps<{ title?: string | null; lede?: string | null }>) {
  const details = React.useRef<HTMLDetailsElement>(null);
  const open = React.useCallback(() => {
    if (details.current) details.current.open = true;
  }, []);
  return (
    <details ref={details} data-settings-fold="" className="group min-w-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-baseline gap-3 rounded-md py-2 text-[13.5px] select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="font-medium text-foreground">{props.title || 'Settings'}</span>
        {props.lede ? (
          <span className="text-[12.5px] text-muted-foreground">{props.lede}</span>
        ) : null}
      </summary>
      <div className="flex flex-col gap-4 pt-2">
        <RevealPanel open={open}>{children}</RevealPanel>
      </div>
    </details>
  );
}

// ─── DataTable ──────────────────────────────────────────────────────────────

interface DataTableProps {
  path: string;
  columns: { path: string; label: string; format?: 'text' | 'date' | 'number' | null }[];
  caption?: string | null;
}

/** The member of a list's item a column names, by its relative path, through the structures it crosses, as the check reads it. */
function columnField(item: ObjectRunField | undefined, path: string): RunField | undefined {
  const segments = path.split('/').filter((segment) => segment.length > 0);
  if (!item || segments.length === 0) return undefined;
  let at: RunField | undefined = item;
  for (const segment of segments) {
    at = at?.kind === 'object' ? at.fields.find((field) => field.name === segment) : undefined;
  }
  return at;
}

/** One cell as the method says it reads: a number in its unit, a choice as a badge in its tone, the rest as the column's format says. */
function Cell({
  field,
  raw,
  format,
  cents,
}: {
  field: RunField | undefined;
  raw: unknown;
  format: DataTableProps['columns'][number]['format'];
  /** Whether the column's amounts are written with their cents (`columnHasCents`). */
  cents: boolean;
}) {
  const s = useFieldStrings();
  const value = field ? unwrap(field, raw) : raw;
  // A number the method says something of (a unit, an intent) reads in it;
  // one it says nothing of is written as the column's format says.
  if (
    field?.kind === 'number' &&
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (field.unit !== undefined || intentOf(field) !== undefined)
  ) {
    return <>{formatFieldNumber(field, value, s.numberLocale, { cents })}</>;
  }
  // A date reads as a day, whether written as text or as a native date's structure.
  if (field?.kind === 'date' || (field && isNativeDateNode(field))) {
    return <>{formatColumnCell(raw, 'date', s)}</>;
  }
  if (
    field?.kind === 'enum' &&
    typeof value === 'string' &&
    (value !== '' || field.optionDetails?.some((d) => d.value === '' && d.label))
  ) {
    return <ToneValue field={field} value={value} />;
  }
  // A yes or no, alone or in a list, reads in the kernel's words, in the
  // form's language, as every other block writes one: the column formatter
  // wrote English "no" until it was handed the form's.
  return <>{formatColumnCell(value, format, s)}</>;
}

export function DataTable({ props }: BaseComponentProps<DataTableProps>) {
  const { field, value, side } = useMeaningField(props.path);
  const s = useFieldStrings();
  const readReason = useReadAbsenceReason();
  if (!field || field.kind !== 'list') return <Unresolved path={props.path} side={side} />;
  const item = field.item.kind === 'object' ? field.item : undefined;
  // The records, and a gap in the place of each one the run left out: a row
  // that says why, never a figure of the foot's.
  const {
    entries,
    held: rows,
    missing,
  } = readListEntries(field, Array.isArray(value) ? value : [], readReason);
  const numbered = missing > 0;
  // Each column with the member it shows, however its path is written; a total
  // or an average is the kernel's, over the item's own members.
  const shown = (props.columns ?? []).map((column) => ({
    ...column,
    member: columnField(item, column.path),
  }));
  const aggregates = item ? columnAggregates(item, rows) : [];
  const columns = shown.map((column) => ({
    ...column,
    face: columnFace(column.member).cell,
    cents: columnHasCents(column.member, rows, aggregates, (row) => valueAt(row, column.path)),
  }));
  const foot = footRows(
    aggregates.filter(({ field: summed }) => shown.some(({ member }) => member === summed)),
  );
  return (
    <div className="flex flex-col gap-2" data-data-table="">
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-full border-collapse text-[13px]">
          {props.caption ? (
            <caption className="px-2.5 py-1.5 text-start text-[12px] text-muted-foreground">
              {props.caption}
            </caption>
          ) : null}
          <thead>
            <tr className="border-b border-border bg-muted">
              {numbered && (
                <th
                  scope="col"
                  className="w-px py-1.5 ps-2.5 pe-1 text-start font-mono text-[12px] font-medium text-muted-foreground"
                >
                  <span aria-hidden>#</span>
                  <span className="sr-only">{s.positionColumn}</span>
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.path}
                  scope="col"
                  className="px-2.5 py-1.5 text-start font-semibold whitespace-nowrap text-foreground"
                >
                  {column.member ? (
                    <DescribedColumn field={column.member}>{column.label}</DescribedColumn>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.index} className="border-b border-border/60 last:border-b-0">
                {numbered && (
                  <td className="py-1.5 ps-2.5 pe-1 align-top">
                    <ItemPosition position={entry.position} />
                  </td>
                )}
                {entry.gap && (
                  <td colSpan={columns.length} className="px-2.5 py-1.5 align-top">
                    <ListGap form="row" absence={entry.absence} count={entry.count} />
                  </td>
                )}
                {(entry.gap ? [] : columns).map((column) => (
                  <td
                    key={column.path}
                    className={cn(
                      'px-2.5 py-1.5 align-top text-foreground',
                      column.member?.kind === 'number' && 'text-end tabular-nums',
                      column.face,
                    )}
                  >
                    <Cell
                      field={column.member}
                      raw={entry.gap ? undefined : valueAt(entry.item, column.path)}
                      format={column.format}
                      cents={column.cents}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {foot.length > 0 && (
            <tfoot data-aggregates="" className="border-t border-border bg-muted">
              {foot.map(({ rule, values }) => (
                <tr
                  key={rule}
                  className="border-b border-border/60 font-semibold text-foreground last:border-b-0"
                >
                  {numbered && <td />}
                  {columns.map(({ path, member, face, cents }, index) => {
                    const total = member ? values.get(member) : undefined;
                    const rowName = index === 0 ? aggregateRuleName(rule, missing, s) : undefined;
                    if (member?.kind !== 'number' || total === undefined) {
                      return rowName === undefined ? (
                        <td key={path} />
                      ) : (
                        <th
                          key={path}
                          scope="row"
                          className="px-2.5 py-1.5 text-start font-semibold"
                        >
                          {rowName}
                        </th>
                      );
                    }
                    // The first cell names the row even when it holds a figure.
                    const FootCell = rowName === undefined ? 'td' : 'th';
                    return (
                      <FootCell
                        key={path}
                        {...(rowName === undefined ? {} : { scope: 'row' })}
                        data-aggregate={rule}
                        className={cn('px-2.5 py-1.5 text-end font-semibold', face)}
                      >
                        {rowName !== undefined && `${rowName} `}
                        <NumberText field={member} value={total} cents={cents} />
                      </FootCell>
                    );
                  })}
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
