import * as React from 'react';
import type { OutputForm, PipeIOContracts, RunField } from '../core';
import { buildResultField, getPipeIOContract, getPipeOutputForm } from '../core';
import {
  FieldPresentationProvider,
  FieldStringsProvider,
  ResultEnvProvider,
  StuffViewer,
  type FieldPresentation,
  type ReadAbsenceReason,
  type ResolveRendition,
  type ResolveUrl,
  type StuffViewerView,
  type TableLayout,
} from '../react';

/**
 * The one harness every result story renders through — the output twin of
 * `case-form.tsx`.
 *
 * It takes the two wire artifacts a case generated and does exactly what a
 * consumer does with them: look the pipe up by domain and code, pair the
 * descriptor with the payload schema off the contract, derive one `RunField`,
 * and render it read-only. Nothing reaches around the kernel — the lookups are
 * the exported ones, so a story exercises the resolution path as well as the
 * rendering, and a fixture whose `pipe_ref` stops resolving fails loudly rather
 * than rendering nothing.
 *
 * **Two artifacts, not one.** The descriptor states what the field IS; the
 * contract's `output.json_schema` states the shape of the payload it arrives in
 * and names the property that payload sits under. Pairing them here rather than
 * in each story is the point — a story that reached for only one would be
 * demonstrating a consumer that has to guess.
 *
 * It renders through `StuffViewer`, the component a host actually mounts, so
 * every story carries the **Result / JSON** switch. That is deliberate: the JSON
 * view is not a feature of some results, it is the receipt for all of them.
 */

export interface ResultViewProps {
  contracts: PipeIOContracts;
  outputForm: OutputForm;
  /** The case's `domain` line, e.g. `results`. */
  domain: string;
  /** The synthesized carrier pipe's code, e.g. `nested_result`. */
  pipeCode: string;
  /** What the run produced. `undefined` renders the absence a successful run may leave. */
  value: unknown;
  /** Constrain the column the way a host panel would; results can be wide. */
  maxWidth?: number;
  /**
   * The panel's exact width, for a story about one width: the 343px a 375px
   * phone leaves, a 720px column. Unlike `maxWidth` it does not give way to a
   * narrower pane, so a container query reads the same width in every runner.
   */
  width?: number;
  /** The panel's table layout, passed to `StuffViewer` as a host passes it. */
  tableLayout?: TableLayout;
  /** The host's column budget, on `ResultEnvProvider`. Five when unset. */
  tableColumns?: number;
  /**
   * The same switch the input side carries, and it governs the same thing: in
   * `studio` a label is the identifier the method author wrote, shown verbatim
   * in mono beside its concept pill; in `app` it is a humanised sans label with
   * no pill. Defaulting to `studio` is what makes a result page readable AS the
   * bundle - `issued_on`, not "Issued on".
   */
  presentation?: FieldPresentation;
  /** The stuff's name, passed to `StuffViewer` as a host that knows it passes it. */
  name?: string;
  /** The views the panel offers, passed to `StuffViewer` as a host passes them. */
  views?: readonly StuffViewerView[];
  /** The host's resolver for a stored reference, on `ResultEnvProvider`. */
  resolveUrl?: ResolveUrl;
  /** The host's smaller copy of a picture, on `ResultEnvProvider`. */
  resolveRendition?: ResolveRendition;
  /** The host's locale, on `FieldStringsProvider`. The package's English when unset. */
  locale?: string;
  /** Whether the result is the run's only output, passed to `StuffViewer`. */
  onlyOutput?: boolean;
  /** The host's reading of a missing result's reason, on `ResultEnvProvider`. */
  readAbsenceReason?: ReadAbsenceReason;
}

export function resultFieldFor(
  contracts: PipeIOContracts,
  outputForm: OutputForm,
  domain: string,
  pipeCode: string,
): RunField {
  const descriptor = getPipeOutputForm(outputForm, domain, pipeCode);
  if (!descriptor) throw new Error(`No output descriptor for ${domain}.${pipeCode}`);
  const contract = getPipeIOContract(contracts, domain, pipeCode);
  if (!contract) throw new Error(`No contract for ${domain}.${pipeCode}`);
  return buildResultField(descriptor, contract.output.json_schema);
}

export function ResultView({
  contracts,
  outputForm,
  domain,
  pipeCode,
  value,
  maxWidth = 560,
  width,
  tableLayout,
  tableColumns,
  presentation = 'studio',
  name,
  views,
  resolveUrl,
  resolveRendition,
  locale,
  onlyOutput,
  readAbsenceReason,
}: ResultViewProps) {
  const field = React.useMemo(
    () => resultFieldFor(contracts, outputForm, domain, pipeCode),
    [contracts, outputForm, domain, pipeCode],
  );
  const panel = (
    <StuffViewer
      field={field}
      value={value}
      {...(tableLayout ? { tableLayout } : {})}
      {...(name ? { name } : {})}
      {...(views ? { views } : {})}
      {...(onlyOutput === undefined ? {} : { onlyOutput })}
    />
  );
  const env =
    tableColumns === undefined &&
    resolveUrl === undefined &&
    resolveRendition === undefined &&
    readAbsenceReason === undefined ? (
      panel
    ) : (
      <ResultEnvProvider
        {...(tableColumns === undefined ? {} : { tableColumns })}
        {...(resolveUrl ? { resolveUrl } : {})}
        {...(resolveRendition ? { resolveRendition } : {})}
        {...(readAbsenceReason ? { readAbsenceReason } : {})}
      >
        {panel}
      </ResultEnvProvider>
    );
  return (
    <div style={width === undefined ? { maxWidth } : { width }}>
      <FieldPresentationProvider presentation={presentation}>
        {locale === undefined ? (
          env
        ) : (
          <FieldStringsProvider locale={locale}>{env}</FieldStringsProvider>
        )}
      </FieldPresentationProvider>
    </div>
  );
}

/**
 * The items of a plural payload, whichever shape the wire gave them.
 *
 * A top-level plural arrives in the `ListContent {items}` envelope when the
 * runner could hydrate the item's content class - a native concept - and as a
 * bare array when it could not - a structure the bundle defines, which the
 * hosted worker renders from the raw content instead. Both shapes are in the
 * corpus, captured from the hosted route, and `ResultField` reads both. A
 * story's assertions read through this so they count what the renderer was
 * handed rather than assert which path the runner took.
 */
export function itemsOf(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: unknown[] }).items;
  }
  return [];
}
