'use client';

import * as React from 'react';
import { type BaseComponentProps, useStateStore, useStateValue } from '@json-render/react';
import type { ObjectRunField, RunField } from '../core';
import { formatFieldNumber } from '../core/number-format';
import { useFieldStrings } from '../react';
import { ExampleChips as KernelExampleChips } from '../react/example-chips';
import { fieldLabel, useFieldPresentation } from '../react/field-presentation';
import {
  AggregateRow,
  Meter as KernelMeter,
  NumberText,
  ToneValue,
  columnAggregates,
  hasMeter,
} from '../react/result-parts';
import { unwrap } from '../react/result-unwrap';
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
  const label =
    field.kind === 'number'
      ? (example: string | number) =>
          typeof example === 'number'
            ? formatFieldNumber(field, example, s.numberLocale)
            : String(example)
      : undefined;
  return (
    <KernelExampleChips
      examples={field.examples}
      label={label}
      onPick={(example) => set(path, example)}
      disabled={scope.env?.disabled}
    />
  );
}

// ─── ReferencePicker ────────────────────────────────────────────────────────

export function ReferencePicker(
  ctx: BaseComponentProps<{ path: string; label?: string | null; hint?: string | null }>,
) {
  const host = useFrameHost();
  const path = useAbsolutePath(ctx.props.path) ?? '';
  const { set } = useStateStore();
  const last = path && host.lastValue ? host.lastValue(path) : undefined;
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-reference-picker="">
      <MthdsField {...ctx} />
      {last ? (
        <button
          type="button"
          onClick={() => set(path, last.value)}
          title={last.label}
          className="max-w-full self-start truncate rounded-full border border-border bg-input px-2.5 py-0.5 text-[12px] text-foreground hover:bg-muted max-sm:min-h-11"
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

/** The member of a list's item a column names, when it names one by a single segment. */
function columnField(item: ObjectRunField | undefined, path: string): RunField | undefined {
  if (!item || path.includes('/')) return undefined;
  return item.fields.find((field) => field.name === path);
}

/** One cell as the method says it reads: a number in its unit, a toned choice in its tone, the rest as the column's format says. */
function Cell({
  field,
  raw,
  format,
}: {
  field: RunField | undefined;
  raw: unknown;
  format: DataTableProps['columns'][number]['format'];
}) {
  const s = useFieldStrings();
  const value = field ? unwrap(field, raw) : raw;
  if (field?.kind === 'number' && typeof value === 'number' && Number.isFinite(value)) {
    return <>{formatFieldNumber(field, value, s.numberLocale)}</>;
  }
  if (
    field?.kind === 'enum' &&
    typeof value === 'string' &&
    field.optionDetails?.some((d) => d.tone || d.label)
  ) {
    return <ToneValue field={field} value={value} />;
  }
  return <>{formatColumnCell(value, format)}</>;
}

export function DataTable({ props }: BaseComponentProps<DataTableProps>) {
  const { field, value, side } = useMeaningField(props.path);
  if (!field || field.kind !== 'list') return <Unresolved path={props.path} side={side} />;
  const item = field.item.kind === 'object' ? field.item : undefined;
  const rows = Array.isArray(value) ? value : [];
  const columns = props.columns ?? [];
  const shown = new Set(columns.map((column) => column.path));
  const aggregates = item
    ? columnAggregates(item, rows).filter((aggregate) => shown.has(aggregate.field.name))
    : [];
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
              {columns.map((column) => (
                <th
                  key={column.path}
                  scope="col"
                  className="px-2.5 py-1.5 text-start font-semibold whitespace-nowrap text-foreground"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-b border-border/60 last:border-b-0">
                {columns.map((column) => {
                  const member = columnField(item, column.path);
                  return (
                    <td
                      key={column.path}
                      className={cn(
                        'px-2.5 py-1.5 align-top text-foreground',
                        member?.kind === 'number' && 'text-end tabular-nums',
                      )}
                    >
                      <Cell field={member} raw={valueAt(row, column.path)} format={column.format} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AggregateRow aggregates={aggregates} />
    </div>
  );
}
