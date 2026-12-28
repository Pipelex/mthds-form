'use client';

import type * as React from 'react';
import type { EnumRunField, NumberRunField, ObjectRunField, RunField } from '../core';
import { conceptCategory, isFileField } from '../core/descriptor';
import type {
  AudioContentView,
  CompositeMember,
  DateContentView,
  DocumentContentView,
  HtmlContentView,
  SearchResultContentView,
  SearchSourceView,
} from '../core/native-content';
import {
  TYPED_SCALAR_MARKERS,
  citedSource,
  formatDateContent,
  isNativeCompositeNode,
  isNativeDateNode,
  isNativeHtmlNode,
  isNativePageNode,
  isNativeSearchResultNode,
  isNativeValueNode,
  nativeVerdictOf,
  readAudioContent,
  readChoiceContent,
  readCompositeContent,
  readDateContent,
  readDocumentContent,
  readHtmlContent,
  readImageContent,
  readPageContent,
  readRatingContent,
  readSearchResultContent,
  readYesNoContent,
  viewableUrl,
} from '../core/native-content';
import { ownProp } from '../core/own-property';
import {
  absenceLine,
  isAbsence,
  readAbsence,
  readListEntries,
  readUndescribedEntries,
  type ListEntry,
} from '../core/absence';
import { isGap } from '../core/contracts';
import { unwrap } from './result-unwrap';
import { TranscriptResult, transcriptOf } from './transcript-view';
import { hasTones, memberWithPart, partOf } from '../core/hints';
import { optionLabeler } from './enum-field';
import { formatFieldNumber } from '../core/number-format';
import { Described, DescribedColumn } from './described';
import {
  AggregateRow,
  aggregateRuleName,
  columnAggregates,
  columnFace,
  columnHasCents,
  countableVerdict,
  footRows,
  hasMeter,
  Meter,
  MetricTiles,
  NumberText,
  ToneValue,
  VerdictCounts,
  VerdictLine,
  verdictDraws,
  type ColumnAggregate,
} from './result-parts';
import { planFileSave, splitFileName } from '../core/save-plan';
import { readStuffFile, type StuffFile, type StuffFileKind } from '../core/stuff-files';
import {
  inlineStoredValue,
  isStoredValueNode,
  readStoredReference,
  type StoredReferenceView,
} from '../core/stored-value';
import {
  useFileDownloadShown,
  useReadAbsenceReason,
  useLoadBytes,
  useLoadText,
  useOpenExternal,
  usePdfWorker,
  usePdfSaveShown,
  useResolveAudioCopy,
  useResolveDocumentPdf,
  useResolveRendition,
  useResolveShareUrl,
  useResolveUrl,
  PanelEnvOverride,
  useResultFramed,
  useSaveFiles,
  useTableColumns,
  useTableLayout,
  type AskDocumentPdf,
  type LoadBytes,
  type OpenExternal,
  type PdfWorkerConfig,
  type ResolveRendition,
  type ResolveUrl,
} from './result-env';
import { absoluteUrl } from './absolute-url';
import { ResultAt, ResultRoot, useResultLocation } from './result-location';
import { createContext, Fragment, use, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImageOff,
  Loader2,
  TriangleAlert,
} from 'lucide-react';
import { ConceptPill } from './concept-pill';
import { useHostAnswer } from './host-answer';
import { FocusFrame } from './focus-frame';
import { usePageOrigin } from './page-origin';
import { hasPdfWorker, PdfPages, type PdfPagesFailure } from './pdf-pages';
import { usePdfViewer } from './pdf-viewer';
import { HtmlPreview } from './html-preview';
import { AudioResult } from './spoken-result';
import { ImageViewer } from './image-viewer';
import { PdfDownloadButton } from './pdf-download-button';
import { StoredTextPreview, useStoredText } from './stored-text';
import { useFileNamePrompt } from './file-name-dialog';
import { Markdown, opensWithHeading } from './markdown';
import { ExtractedPageText } from './extracted-page-text';
import { splitExtractedText } from './extracted-text';
import { encodedFileSummary } from './encoded-file';
import { useFieldStrings, type FieldStrings } from './field-strings';
import { humanizeEnumValue, humanizeFieldName } from '../core/humanize';
import { fieldLabel, useFieldPresentation, type FieldPresentation } from './field-presentation';
import { focusOutlineClass, focusOutlineInsetClass } from './role-tokens';
import { cn } from './utils';
import { Absent, JsonView, foldedText, stringifyValue } from './json-view';
import { FormattedHtml, holdsHtml, opensWithHtmlHeading } from './formatted-html';
import { ScrollEdgeShadows, useScrollEdges } from './scroll-edges';
import { ViewControls } from './view-toggle';
import { ItemPosition, ListGap, MissingOutput, PinnedGap } from './missing-item';

/**
 * A pipe's RESULT, rendered read-only.
 *
 * The same `RunField` the input controls are driven by — because an output is a
 * concept ref exactly like an input is, so its kinds, its nesting and its list
 * bounds are the same questions with the same answers. `buildResultField` maps
 * an output descriptor through the very mapper `buildRunFields` uses.
 *
 * What is NOT shared is the presentation, and deliberately: a result is read,
 * not edited. Rendering it as a disabled form would say "you may not change
 * this" where the truth is "this is what came back". So these are values with
 * labels, not controls with values.
 *
 * ## The dispatch is exhaustive, and that is load-bearing
 *
 * Every `RunFieldKind` gets an arm and the fall-through asserts `never`, so a
 * kind added to the descriptor fails the BUILD here rather than rendering wrong.
 * It used to fall through to `String(value)`, which turned a `document` result
 * into the literal text `[object Object]` — silently, with no error anywhere.
 *
 * The arms that read a structure (`document`, `image`, `date`) read it through
 * `../core/native-content`, keyed by the kind the descriptor STATES. That is
 * reading the standard's pinned content models; working out which kind a value
 * is by inspecting its keys would be guessing at them, and this file no longer
 * does any of it.
 *
 * **`native.Html` is the one arm keyed by CONCEPT rather than by kind**, and not
 * as an exception grudgingly made: the standard's kind vocabulary has no `html`
 * member, so markup arrives as an `object` node over `{inner_html, css_class}`.
 * That is right for the descriptor — kinds name how a value is ENTERED, and
 * markup is entered as text — and useless for a result, which would otherwise
 * print a page's source at a reader. Asking `refines`/`concept_ref` whether a
 * node is `native.Html` is a membership test on stated facts, which the
 * standard's own page names as the supported way to ask it.
 *
 * The same membership test keys the other concepts the kind vocabulary cannot
 * name: `native.Date`, `native.Composite`, `native.Page`, and in `app` the
 * verdicts a judge returns: a yes or no (`native.YesNo`), a rating
 * (`native.Rating`) and a choice (`native.Choice`). See `docs/result-view.md`
 * for each.
 */

/**
 * The label row of a result node — exported so the panel that owns the top-level
 * header draws the SAME one rather than a second that drifts from it. `unseen`
 * says it to assistive technology without drawing it, as the panel does when
 * its whole result names itself (`resultHeadsItself`).
 */
export function ResultHeader({ field, unseen = false }: { field: RunField; unseen?: boolean }) {
  return <Label field={field} describe unseen={unseen} />;
}

function Label({
  field,
  describe = false,
  unseen = false,
}: {
  field: RunField;
  describe?: boolean;
  /**
   * Said to assistive technology and not drawn: the label of a text that
   * opens with a heading of its own, which names it on the page (the leaf arm
   * of `ResultNode`), and the title a host gave a panel whose whole result is
   * such a text (`StuffViewer`). With `describe`, the description a drawn
   * label carries in its tooltip is said after it, so a screen reader still
   * hears it.
   */
  unseen?: boolean;
}) {
  // The same rule the input side follows, and for the same reason: in `studio`
  // the label IS the identifier the method author wrote, so it is shown
  // verbatim in mono beside its concept pill; in `app` it becomes a humanised
  // sans label and the pill goes, because a person reading a result has never
  // seen the bundle. Reading `useFieldPresentation` here rather than
  // humanising unconditionally is what keeps a result's labels agreeing with
  // the form's for the very same fields. See `field-presentation.tsx`.
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  const labelText = fieldLabel(field.title, field.name, presentation);
  // An unseen label draws nothing, an empty one included: the pill below
  // stands in for a missing label where one is drawn, and drawing it here
  // would put a visible mark over the heading the label gave way to.
  if (unseen) {
    if (labelText.trim() === '') return null;
    return (
      <span className="sr-only">
        {describe && field.description ? `${labelText}: ${field.description}` : labelText}
      </span>
    );
  }
  if (labelText.trim() === '') {
    return <ConceptPill conceptRef={field.conceptRef} category={conceptCategory(field)} />;
  }
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <Described description={describe ? field.description : undefined}>
        <span
          className={cn(
            'text-[13px] font-semibold text-foreground',
            isApp ? 'text-[13.5px]' : 'font-mono',
          )}
        >
          {labelText}
        </span>
      </Described>
      {!isApp && <ConceptPill conceptRef={field.conceptRef} category={conceptCategory(field)} />}
    </div>
  );
}

function RawValue({
  value,
  compact,
  gapLine,
}: {
  value: object;
  compact: boolean;
  /** Draws a gap the value holds as one line, for a value that may hold some. */
  gapLine?: (gap: object) => string;
}) {
  const text = gapLine ? foldedText(value, gapLine) : stringifyValue(value);
  // `{}` and `[]` are the EMPTY half of the rule: a value that holds nothing is
  // an absence, and printing two braces at a reader is not more honest.
  if (text === undefined) return <Absent />;
  return compact ? (
    <span title={text} className="truncate font-mono text-[12px] text-foreground">
      {text}
    </span>
  ) : (
    <pre className="overflow-x-auto whitespace-pre-wrap wrap-break-word rounded-md border border-border bg-card/40 px-2.5 py-1.5 font-mono text-[12px] leading-relaxed text-foreground">
      {text}
    </pre>
  );
}

/**
 * A composite, or a part of one, as JSON: it keeps the gaps of what it is made
 * of, and each is told on one line, with the reason this reader may read.
 */
function UndescribedValue({ value, compact }: { value: object; compact: boolean }) {
  const s = useFieldStrings();
  const readReason = useReadAbsenceReason();
  return (
    <RawValue
      value={value}
      compact={compact}
      gapLine={(gap) => absenceLine(readAbsence(gap, readReason), s)}
    />
  );
}

/**
 * A value, as text.
 *
 * `compact` is the table-cell variant: a cell is one line, so the newlines a
 * stacked field preserves must not open a row to three. Set by `LeafValue` when
 * it renders into a `<td>`, never guessed from the value.
 */
function Scalar({ value, compact = false }: { value: unknown; compact?: boolean }) {
  if (value === null || value === undefined || value === '') return <Absent />;
  // The one branch that matters: `String()` is never reached by an object, so
  // `[object Object]` cannot be produced here however the payload drifts.
  if (typeof value === 'object') return <RawValue value={value} compact={compact} />;
  return (
    <span
      className={cn(
        'text-[13px] leading-relaxed text-foreground',
        compact ? 'whitespace-nowrap' : 'whitespace-pre-wrap',
      )}
    >
      {String(value)}
    </span>
  );
}

function Bool({ value, compact = false }: { value: unknown; compact?: boolean }) {
  const s = useFieldStrings();
  if (value === null || value === undefined || value === '') return <Absent />;
  if (typeof value !== 'boolean') return <Scalar value={value} compact={compact} />;
  return <span className="text-[13px] text-foreground">{value ? s.yes : s.no}</span>;
}

function DateValue({ value }: { value: unknown }) {
  const content = readDateContent(value);
  if (!content) return <Absent />;
  return <span className="text-[13px] text-foreground">{formatDateContent(content)}</span>;
}

/**
 * An enum value: its code in `studio`, its code in words in `app`.
 *
 * A builder's view shows `unit_price_differs_from_po`, because that is what the
 * bundle and the JSON say and what the builder will search for next. A method
 * app's reader has seen neither, and gets "Unit price differs from po" - in a
 * stacked row, a table cell and a chip alike, which is why this is an arm of
 * `LeafValue` rather than something one layout does. The wording is
 * `enumLabeler`'s, the same rule `EnumField` offers its options under, so a
 * result reads as the form that produced it did, codes included when two
 * options would read the same. Only a string is worded; anything else is the
 * payload disagreeing with its descriptor, and is shown as it is.
 */
function EnumValue({
  field,
  value,
  compact,
  chip,
}: {
  field: EnumRunField;
  value: unknown;
  compact: boolean;
  chip: boolean;
}) {
  const presentation = useFieldPresentation();
  const shown = typeof value === 'string' ? optionLabeler(field, presentation)(value) : value;
  // A badge in its option's tone (MTHDS 9.2.0), neutral where the method gives
  // none, never a colour guessed from the words. An entry of a list whose
  // options carry no tone stays words: its chip is already a neutral badge, and
  // a second one inside it would say nothing.
  if (typeof value === 'string' && shown !== '' && !(chip && !hasTones(field)))
    return <ToneValue field={field} value={value} />;
  return <Scalar value={shown} compact={compact} />;
}

/**
 * A table cell's tooltip: the value as the cell shows it. A cell is truncated
 * past its width cap, and the tooltip is then the only way to read it whole,
 * so an enum cell's tooltip carries the same `enumLabeler` label as the cell
 * rather than the code the payload holds. Every other kind keeps the payload's
 * text.
 */
function cellTitle(
  column: RunField,
  cell: string | number,
  presentation: FieldPresentation,
  numberLocale: string,
  cents = false,
) {
  if (column.kind === 'enum' && typeof cell === 'string')
    return optionLabeler(column, presentation)(cell);
  // A number cell shows the number in its unit (`NumberText`), so its tooltip
  // and its word floor are that text, not the payload's digits.
  if (column.kind === 'number' && typeof cell === 'number' && Number.isFinite(cell))
    return formatFieldNumber(column, cell, numberLocale, { cents });
  return String(cell);
}

/**
 * The name to put on a file: what it is CALLED, not where it lives.
 *
 * A `pipelex-storage://` reference is ninety characters of UUID and hash, and
 * printing it whole is five wrapped lines that say one thing — this is a file.
 * The last path segment is the part a person reads; the whole reference stays on
 * the `title`, because it is the part they occasionally need to copy.
 *
 * A `data:` URL has no path to take a segment from: it IS the file, and its
 * "last segment" was whatever base64 followed the final `/`. It is named by its
 * format and size instead.
 */
function fileLabel(url: string, filename: string | undefined, strings: FieldStrings): string {
  if (filename) return filename;
  const encoded = encodedFileSummary(url, strings);
  if (encoded !== undefined) return encoded;
  return pathLabel(url);
}

/** The last path segment of a URL, or the URL when it has none. */
function pathLabel(url: string): string {
  const path = url.split(/[?#]/)[0] ?? url;
  const segment = path.split('/').filter(Boolean).pop();
  return segment && segment.length > 0 ? segment : url;
}

/**
 * Put the WHOLE reference on the clipboard, while the page shows a short name.
 *
 * The two requirements pull opposite ways and this is what resolves them: a
 * ninety-character storage reference printed in full wraps across the panel and
 * says nothing, and a name alone is not something a person can paste into a
 * terminal. So the label is the name, and the button is the URL.
 *
 * Hidden when the API is absent rather than failing on click — `navigator
 * .clipboard` is undefined outside a secure context, and a button that does
 * nothing is worse than no button. The link and the `title` still carry the
 * reference there.
 */
/**
 * Copy a value to the clipboard.
 *
 * On a URL it is the obvious affordance; on TEXT it is the one that was
 * missing, and its absence was the more expensive of the two. A result view is
 * where a person goes to take something away — a report to paste into a
 * document, an extracted paragraph to send on — and the alternative it left
 * them was selecting a rendered heading, list and table by dragging, which
 * picks up the layout and loses the markdown. So every text value carries one,
 * markdown or not, and what it writes is the SOURCE the run produced rather
 * than the typeset rendering.
 *
 * It renders nothing where there is no clipboard (an insecure origin, an
 * environment without the API). A button that silently fails is worse than one
 * that was never offered.
 */
/**
 * The copy and download buttons below `sm`: 44px square around their 14px
 * icon, the area a finger is given. They grow where they stand rather than
 * reaching past their box, because they sit side by side, two pixels apart.
 */
const FILE_BUTTON_ON_A_PHONE = 'max-sm:grid max-sm:size-11 max-sm:place-items-center';

/**
 * An action that carries its word beside its icon, drawn as a document's
 * Preview is: a small bordered button, 44px tall below `sm`. Its colour is the
 * caller's.
 */
const CARD_ACTION =
  'inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2 py-1 text-[12px] hover:bg-card max-sm:min-h-11 max-sm:px-3';

function CopyButton({
  value,
  provide,
  label,
  title,
}: {
  value?: string;
  /** Produces the text at click time — for a URL that must be minted fresh. */
  provide?: () => Promise<string>;
  label: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);
  // The check mark reverts after a moment. The timer belongs to the effect, so
  // it is cleared when the control unmounts rather than firing into a
  // component, or a document, that is gone.
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);
  if (typeof navigator === 'undefined' || !navigator.clipboard) return null;
  return (
    <button
      type="button"
      onClick={() => {
        // `ClipboardItem` with a PROMISE, not `writeText` after an await.
        // Safari drops a clipboard write once the user gesture has been
        // consumed by an await, so minting a share URL first and writing second
        // silently copies nothing there. Handing the promise to the clipboard
        // keeps the write inside the gesture. `writeText` stays the path where
        // there is nothing to mint, and the fallback covers a browser without
        // `ClipboardItem`.
        const done = () => setCopied(true);
        if (!provide) {
          void navigator.clipboard.writeText(value ?? '').then(done);
          return;
        }
        const text = provide();
        if (typeof ClipboardItem === 'function' && 'write' in navigator.clipboard) {
          void navigator.clipboard
            .write([
              new ClipboardItem({
                'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })),
              }),
            ])
            .then(done, () => void text.then((t) => navigator.clipboard.writeText(t)).then(done));
          return;
        }
        void text.then((t) => navigator.clipboard.writeText(t)).then(done);
      }}
      {...(title ? { title } : {})}
      aria-label={label}
      className={cn(
        'shrink-0 rounded p-0.5 text-muted-foreground hover:bg-card hover:text-foreground',
        focusOutlineClass,
        FILE_BUTTON_ON_A_PHONE,
      )}
    >
      {copied ? (
        <Check aria-hidden className="size-3.5" />
      ) : (
        <Copy aria-hidden className="size-3.5" />
      )}
    </button>
  );
}

function CopyUrlButton({ url, storageUrl }: { url: string; storageUrl?: string }) {
  const s = useFieldStrings();
  const resolveShare = useResolveShareUrl();
  // What the page SHOWS and what the clipboard should CARRY are different URLs,
  // and this is the one control that wants the second.
  //
  // The display URL may be a path behind the host's session (`/api/assets/…`)
  // — right for an `<img>` under a strict `img-src 'self'`, useless to whoever
  // pastes it. So when the host can mint a share URL from the underlying
  // reference, this asks for one per click: it carries its own credential and
  // starts expiring immediately, so holding one would be worse than minting it.
  //
  // Absolutising is the fallback for a host with no minter: a relative path at
  // least becomes a link that works for someone already signed in.
  const provide = async () => {
    if (resolveShare && storageUrl) {
      const shared = await resolveShare(storageUrl);
      if (shared) return shared;
    }
    return absoluteUrl(url);
  };
  return <CopyButton provide={provide} label={s.copyUrl} title={url} />;
}

/**
 * A file reference, as one line.
 *
 * A `pipelex-storage://` URL is not something a browser can follow, and this
 * component takes no resolver — resolving one is the host's seam
 * ([../../docs/upload-seam.md]), and a read-only result view is not the place to
 * open a network call nobody asked for. So an unresolvable reference is named
 * rather than linked, and never wrapped across the panel: it truncates, with the
 * whole of it on the `title`.
 */
function FileRef({
  url,
  storageUrl,
  mimeType,
  filename,
  label: named,
  file,
}: {
  url: string;
  /** The underlying reference, so the copy control can mint a share URL from it. */
  storageUrl?: string;
  mimeType?: string;
  filename?: string;
  /** The name to show, when the caller has read it off the stored reference. */
  label?: string;
  /** The file as the download reads it, when this line may offer to save it. */
  file?: StuffFile;
}) {
  const s = useFieldStrings();
  // Read ONCE: counting a payload means walking it, and the payload is the
  // file. This component wants the summary twice - as the label a `data:` URL
  // has no path to give, and instead of a whole file in a `title` tooltip -
  // and the second call was a second walk of the same megabytes per render.
  const encoded = encodedFileSummary(url, s);
  const label = named ?? (filename ? filename : (encoded ?? pathLabel(url)));
  const reference = encoded ?? url;
  const title = mimeType ? `${reference} · ${mimeType}` : reference;
  // Judged here as well as by the caller, because this component is also given
  // the raw reference as the "nothing paintable" fallback - and the HREF is the
  // gate's own string, never the candidate, so an accepted URL and the one
  // opened on click cannot differ.
  const href = viewableUrl(url);
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          title={title}
          // A line 44px tall below `sm`, so a finger can follow the link.
          className={cn(
            'min-w-0 truncate rounded-sm font-mono text-[12px] text-foreground underline underline-offset-2 max-sm:min-w-11 max-sm:leading-11',
            focusOutlineClass,
          )}
        >
          {label}
        </a>
      ) : (
        <span
          title={title}
          // As tall as the link's line below `sm`, so a row beside it reads the
          // same whichever of the two it holds and whatever buttons follow.
          className="min-w-0 truncate font-mono text-[12px] text-muted-foreground max-sm:leading-11"
        >
          {label}
        </span>
      )}
      <FileActions copy={{ url, ...(storageUrl ? { storageUrl } : {}) }} file={file} />
    </span>
  );
}

/**
 * The controls beside a file: copy its URL, save it.
 *
 * One row, drawn in one place, for every file the result view shows — a
 * standalone image, a gallery tile, a document, an HTML page. That is so the
 * next control joins this row rather than growing a second seam: a host action
 * on a file, such as handing an image to an assistant, belongs beside Download.
 */
function FileActions({
  copy,
  file,
}: {
  /** The URL to copy, and the reference a share URL is minted from. Absent for inline content. */
  copy?: { url: string; storageUrl?: string };
  file: StuffFile | undefined;
}) {
  return (
    <span className="flex shrink-0 items-center gap-0.5">
      {copy && (
        <CopyUrlButton
          url={copy.url}
          {...(copy.storageUrl ? { storageUrl: copy.storageUrl } : {})}
        />
      )}
      {file && <FileDownloadButton file={file} />}
    </span>
  );
}

/**
 * The file a control is drawn beside, read as the whole-result download reads
 * it: same reader, same place in the result, so the file saves under the same
 * name whichever control the reader used. `undefined` outside a result tree.
 */
function useStuffFile(kind: StuffFileKind, value: unknown): StuffFile | undefined {
  const location = useResultLocation();
  return location ? readStuffFile(kind, value, location.path.join('.')) : undefined;
}

/** One press of a file's button, and the file it saved: its planned name and bytes. */
interface FileSaveAttempt {
  identity: string;
  state: 'saving' | 'saved' | 'failed';
}

/**
 * Save this one file — through the host's save function when it supplied one,
 * the browser tab's otherwise, exactly as the whole-result download does, with
 * a plan of one file and no JSON copy.
 *
 * Drawn only when the host's display settings want a button on this kind of
 * file, and only when the file CAN be saved: a stored reference nothing
 * resolves offers no download, because it would be a click that does nothing.
 *
 * A file that does not arrive says so, on the button and to assistive
 * technology, until the reader tries again. The success mark reverts after a
 * moment, as the copy control's does.
 *
 * `labelled` draws it as a button with its word beside the icon, for a card
 * whose actions are the point of it (a PDF the browser cannot show); beside a
 * file's reference it is the icon alone.
 */
function FileDownloadButton({ file, labelled = false }: { file: StuffFile; labelled?: boolean }) {
  const s = useFieldStrings();
  const location = useResultLocation();
  const resolve = useResolveUrl();
  const save = useSaveFiles();
  const shown = useFileDownloadShown(file.kind);
  const { ask, dialog } = useFileNamePrompt();
  const statusId = useId();
  // The state belongs to the file it was drawn for. Entries are keyed by their
  // index, so a rerun that puts another file at the same place keeps this
  // component; without the file's identity beside the state, the new file would
  // show the old one's failure, or be marked by a save still in flight for it.
  const [attempt, setAttempt] = useState<FileSaveAttempt | null>(null);
  useEffect(() => {
    if (attempt?.state !== 'saved') return;
    const timer = window.setTimeout(
      () => setAttempt((current) => (current === attempt ? null : current)),
      1500,
    );
    return () => window.clearTimeout(timer);
  }, [attempt]);
  // A file is only ever read inside a result location, so this is the case
  // that does not occur; without a base name there is nothing to name it by.
  if (!shown || !location) return null;
  const planned = planFileSave(file, {
    baseName: location.baseName,
    ...(resolve ? { resolveUrl: resolve } : {}),
  });
  if (!planned) return null;
  const identity = `${planned.name}\n${planned.url ?? planned.text}`;
  const state = attempt?.identity === identity ? attempt.state : 'idle';
  const failed = state === 'failed';
  const label = s.downloadFile(planned.name);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          // The reader's name, when the host asks for one, is the planned
          // file's name: the extension the plan chose stays, so a `data:` file
          // keeps the one its admitted type allows.
          const { stem, extension } = splitFileName(planned.name);
          const name = await ask(stem, extension);
          if (name === null) return;
          const started: FileSaveAttempt = { identity, state: 'saving' };
          setAttempt(started);
          const result = await save([name === planned.name ? planned : { ...planned, name }]);
          const settled = result.failed.length > 0 ? 'failed' : 'saved';
          // Only the latest press settles the button; an earlier one still in
          // flight answers for a state nobody is looking at any more.
          setAttempt((current) => (current === started ? { identity, state: settled } : current));
        }}
        disabled={state === 'saving'}
        aria-label={label}
        title={failed ? s.downloadFileFailed : label}
        {...(failed ? { 'aria-describedby': statusId } : {})}
        className={cn(
          labelled
            ? cn(CARD_ACTION, 'disabled:opacity-60')
            : cn(
                'shrink-0 rounded p-0.5 hover:bg-card disabled:opacity-60',
                FILE_BUTTON_ON_A_PHONE,
              ),
          focusOutlineClass,
          failed ? 'text-destructive' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {state === 'saving' ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
        ) : state === 'saved' ? (
          <Check aria-hidden className="size-3.5" />
        ) : failed ? (
          <TriangleAlert aria-hidden className="size-3.5" />
        ) : (
          <Download aria-hidden className="size-3.5" />
        )}
        {labelled && s.download}
      </button>
      <span id={statusId} role="status" className="sr-only">
        {failed ? s.downloadFileFailed : ''}
      </span>
      {dialog}
    </>
  );
}

/**
 * The URL to actually paint, in order of DURABILITY rather than convenience.
 *
 * 1. **The host's resolver, applied to `url`.** `url` is the runtime's own
 *    reference (`pipelex-storage://…`) — the identity of the object, which does
 *    not rot. A host that can turn one into a fetchable URL should always be
 *    asked, because what it returns it can mint again tomorrow.
 * 2. **`public_url`.** Fetchable with no host help, and the reason this used to
 *    come first — but on the hosted platform it is a PRESIGNED S3 URL with an
 *    hour's life, baked into the stored result. A run opened the next morning
 *    shows a broken image, and the URL says `403` rather than anything about
 *    permissions, so it reads as "the app cannot see my own file" when it means
 *    "this signature expired at 20:42 yesterday". That is why the order flipped.
 * 3. **`url` unresolved**, for a producer that states only the required member
 *    and already puts something fetchable in it.
 *
 * `undefined` when nothing here can be painted — the arms then name the file
 * instead, which is the honest floor.
 */
function paintable(
  content: { url: string; publicUrl?: string },
  resolve?: ResolveUrl,
): PaintableUrl | undefined {
  // `viewableUrl` rather than a predicate over the raw member: what comes back
  // is the NORMALISED string, and every sink downstream takes that. A member
  // carrying a leading space parses as `https:` for a host that validated it and
  // failed a prefix match here, so the two used to act on different URLs.
  const resolved = viewableUrl(resolve?.(content.url));
  const own = viewableUrl(content.url);
  // A resolver that hands the payload's own member back unchanged has added
  // nothing, so what it returns is still the payload's choice: a pass-through
  // resolver (`(u) => map.get(u) ?? u`) must not turn a payload's
  // `/api/assets/x.svg` into a document the host chose to frame.
  if (resolved) return { url: resolved, fromResolver: resolved !== own };
  const stated = viewableUrl(content.publicUrl) ?? own;
  return stated ? { url: stated, fromResolver: false } : undefined;
}

/**
 * A URL the gate accepted, and WHO produced the candidate it accepted.
 *
 * Provenance is not decoration: only a document the host chose is framed, so
 * who chose the URL decides whether it may be. The gate cannot tell a
 * resolver's answer from a payload member — both are strings — but `paintable`
 * knows, because it asked them in order, and it counts a resolver's answer that
 * merely repeats the payload's member as the payload's. See
 * {@link frameableUrl}.
 */
interface PaintableUrl {
  url: string;
  /** True when the HOST's resolver produced it, rather than the payload. */
  fromResolver: boolean;
}

/** The paintable URL alone, for the sinks that do not care where it came from. */
function paintableUrl(
  content: { url: string; publicUrl?: string },
  resolve?: ResolveUrl,
): string | undefined {
  return paintable(content, resolve)?.url;
}

/** The extensions a browser renders in a frame with no plugin and no library. */
const PREVIEWABLE_EXT_RE = /\.(pdf|png|jpe?g|gif|webp|avif|svg)(\?|#|$)/i;
const PREVIEWABLE_MIME_RE = /^(application\/pdf|image\/)/i;

/**
 * The URL a document may be FRAMED at, which is stricter than the one it may be
 * painted or linked at: **only a URL the host's resolver produced, on the page's
 * own origin.**
 *
 * A frame is the one sink that turns a URL into a document with a DOM drawn
 * inside the host's page, so who chose the URL decides whether it may be
 * framed, and the scheme alone does not.
 *
 * **A payload's URL is never framed.** A run's document URL is written by the
 * method's code or by a model's structured output, so a method someone else
 * wrote (a shared catalog method, a published one, a showcase every reader
 * opens) chooses it. It used to be framed whenever it was `http:` or `https:`,
 * on the argument that a cross-origin document cannot read the host's data. It
 * cannot, and it can still draw its own page inside the host's: a sign-in form,
 * pop-ups, a top navigation after a click, all under the host's address bar,
 * with nothing between it and the reader but a `frame-src` policy that a host
 * may only be reporting. So a third-party document is shown as its link, which
 * opens it in a tab of its own under its own address. Framing it sandboxed is
 * not the alternative it looks like: every `sandbox` token set blanks a PDF in
 * Chrome, and the one Firefox needs is `allow-scripts` (`DocumentPreview`).
 *
 * **A resolver's answer is framed only on the page's own origin.** A
 * root-relative path is that origin by construction, which is exactly what the
 * resolver case (`/api/assets/…`) wants; an absolute `http(s)` URL is framed
 * when its origin is `origin`, the page's (`usePageOrigin`, `undefined` until
 * the browser has been asked, which frames nothing absolute). A resolver that
 * answers a URL on another origin (a CDN, a presigned storage URL) or hands a
 * payload's `https:` URL back unchanged gets the link, as the payload would:
 * the resolver is trusted to know where the host's objects live, not to vouch
 * for a third party's page. A host that wants its documents previewed resolves
 * them onto its own origin.
 *
 * Every other scheme stays refused. `data:` carries no origin of its own and
 * inherits the embedder's, which is how a payload's `data:text/html` once
 * reached an unsandboxed frame with the host's cookies; `blob:` is never what a
 * resolver answers. A root-relative path from the PAYLOAD is refused too: it is
 * the host's origin chosen by the payload, and the type gate below admits
 * `image/`, SVG included, so `/api/assets/anything.svg` would be a document with
 * a DOM on the host's origin.
 *
 * What a host's origin serves is the host's to make safe: a stored object
 * served there is a document on the host's origin, so serve it with its real
 * content type or with `Content-Disposition: attachment`. See
 * [../../docs/upload-seam.md].
 *
 * A refused URL costs the reader nothing but the inline view: the document's
 * link opens it, and a raster `data:` URL is painted by the image arm.
 */
function frameableUrl(
  candidate: PaintableUrl | undefined,
  origin: string | undefined,
): string | undefined {
  if (!candidate?.fromResolver) return undefined;
  // Safe as a prefix test only because `viewableUrl` normalised the string: an
  // accepted path starts with exactly one slash, `//host` and `/\host` having
  // been rejected as protocol-relative.
  if (candidate.url.startsWith('/')) return candidate.url;
  if (!origin || !/^https?:/.test(candidate.url)) return undefined;
  try {
    return new URL(candidate.url).origin === origin ? candidate.url : undefined;
  } catch {
    return undefined;
  }
}

/** Whether a browser renders this document with nothing installed, `url` naming it when its filename does not. */
function browserRenders(content: DocumentContentView, url: string): boolean {
  return content.mimeType
    ? PREVIEWABLE_MIME_RE.test(content.mimeType)
    : PREVIEWABLE_EXT_RE.test(content.filename ?? url);
}

/**
 * Whether a document can be shown here as it is, rather than only linked to.
 *
 * Two conditions, and both are necessary: the browser must be able to FRAME the
 * URL (`frameableUrl` — only the host's resolver's answer on the page's own
 * origin is framed, so a third party's document is linked instead, and a
 * `pipelex-storage://` reference resolves nowhere without that resolver) and
 * to RENDER it with nothing installed. A `.docx` satisfies the first and not the
 * second, and offering a preview that opens onto a download prompt is worse than
 * offering none; such a document is shown only as a PDF its host makes of it
 * (`ConvertedDocumentPreview`).
 *
 * The declared type is what decides RENDERABILITY, and reading it from the
 * payload is right — whether a preview is worth offering is a usability
 * question, and the producer is the one that knows. What the declared type may
 * no longer do is admit a URL: `{url: "data:text/html,…", filename: "report.pdf"}`
 * used to be framed on the strength of its own filename.
 */
function previewableUrl(
  content: DocumentContentView,
  resolve: ResolveUrl | undefined,
  origin: string | undefined,
): string | undefined {
  const url = frameableUrl(paintable(content, resolve), origin);
  return url && browserRenders(content, url) ? url : undefined;
}

/**
 * Whether a previewable document is a PDF, read as `previewableUrl` reads
 * renderability: the declared type when there is one, else the name's
 * extension. Only a PDF needs the browser's PDF viewer.
 */
function isPdfDocument(content: DocumentContentView, url: string): boolean {
  return content.mimeType
    ? /^application\/pdf\s*(;|$)/i.test(content.mimeType)
    : /\.pdf(\?|#|$)/i.test(content.filename ?? url);
}

/**
 * The document itself, in a frame.
 *
 * **Not the same question as `native.Html`, and the difference is the origin.**
 * Markup goes through a sandbox because injecting it into the host's document
 * would run it ON the host's origin, with the host's cookies. A URL in an
 * `<iframe>` is a separate document at its own origin — the browser's own
 * boundary, not one this package has to build.
 *
 * **That argument is sound and it used to be applied to a URL nobody had
 * checked.** A `data:` document does NOT get an origin of its own: it inherits
 * the embedder's, so `{url: "data:text/html,<script>…", filename: "report.pdf"}`
 * was framed with the host's cookies on the strength of its own filename. And
 * a document at its own origin is still a page drawn inside the host's: a
 * third party's sign-in form under the host's address bar. The fix for both is
 * upstream of this component — `frameableUrl` admits the host's resolver's
 * answer on the page's own origin and nothing else, so the only documents
 * framed here are ones the host serves.
 *
 * **There is deliberately no `sandbox` attribute, and the reason is a platform
 * constraint rather than a judgement.** Measured against a same-origin PDF on
 * Chrome 152 and Firefox 155, no token set renders in both.
 *
 * Chrome renders only with the attribute ABSENT: `sandbox` sets the
 * sandboxed-plugins flag unconditionally and no token unsets it — `allow-plugins`
 * is not in the specification — and Chrome's PDF viewer is plugin content, so
 * every token set fails, `allow-same-origin allow-scripts` included. Firefox
 * fails differently: pdf.js is a JavaScript viewer rather than plugin content,
 * so it renders exactly when `allow-scripts` is granted and paints its toolbar
 * over a blank page otherwise. The intersection is empty.
 *
 * The second half is the one that survives a browser changing its mind: the
 * token Firefox needs is `allow-scripts`, and a frame sandboxed to allow only
 * script execution is worse than a frame with no sandbox attribute. So a
 * sandbox here would not harden the preview; it would delete it, or cost the
 * one token that matters to buy nothing. That is also why a third party's
 * document is linked rather than framed sandboxed: the sandbox that would
 * contain it is the one that blanks its pages. `frameableUrl` above is what
 * makes the frame safe. See [../../docs/result-view.md] for the whole policy.
 *
 * `no-referrer` stays: a result view has no business telling a third party where
 * it was opened from.
 *
 * The frame is a tab stop, and `FocusFrame` draws its keyboard focus, which no
 * focus selector can (see `./focus-frame`).
 *
 * **A PDF is framed only where the browser can draw one** (`usePdfViewer`).
 * Where it cannot, as on Android, the frame would be blank, so the card saying
 * so takes its place (`PdfUnavailable`). Until the browser has been asked (a
 * render on a server, and the hydration after it) a box of the frame's size
 * holds the place, so no frame is drawn only to be taken away. A picture framed
 * as a document needs no PDF viewer and is framed at once.
 */
function DocumentPreview({
  url,
  name,
  pdf,
  file,
  whole,
}: {
  url: string;
  name: string;
  /** Whether the document is a PDF, which only a PDF viewer draws. */
  pdf: boolean;
  /** The file as the download reads it, for the card's own Download. */
  file: StuffFile | undefined;
  /** The frame is the whole result, and takes a page's size (`WHOLE_RESULT_FRAME`). */
  whole: boolean;
}) {
  const viewer = usePdfViewer();
  const size = whole ? WHOLE_RESULT_FRAME : NESTED_FRAME;
  if (pdf && viewer === 'no') return <PdfUnavailable url={url} name={name} file={file} />;
  if (pdf && viewer === 'unknown') {
    return (
      <div
        aria-hidden
        className={cn(
          size,
          'flex items-center justify-center rounded-lg border border-border bg-card/40',
        )}
      >
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return (
    <FocusFrame
      src={url}
      title={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={cn(size, 'rounded-lg border border-border bg-card/40')}
    />
  );
}

/**
 * The size of a document's frame.
 *
 * Inside a larger result, opened by its toggle, it is the 28rem it always was.
 * As the whole result it is a page: as wide as the result, as tall as an A4
 * page at that width (√2 times it), so a page fitted to the width shows whole,
 * and never taller than 80% of the screen, so on a desktop the document
 * scrolls inside its frame and the reader still sees the screen around it.
 * 20rem is its floor, for a phone held sideways.
 */
const NESTED_FRAME = 'h-112 w-full';
const WHOLE_RESULT_FRAME = 'aspect-[1/1.414] max-h-[80vh] min-h-80 w-full';

/**
 * In place of a PDF's frame, where the browser draws no PDF in a page.
 *
 * The file's name, a sentence saying it cannot be shown here, and the two ways
 * to it that work everywhere: a tab of its own, where a phone hands the file to
 * whatever reads PDFs on it, and the download every file has. The link is the
 * URL the frame would have had, the one `frameableUrl` admitted, and sends no
 * referrer, as nothing here does. The download is a file's own button with its
 * word beside it, so it follows the host's `downloads` setting as that button
 * does: a host that hides the file buttons leaves the card its link alone.
 */
function PdfUnavailable({
  url,
  name,
  file,
}: {
  url: string;
  name: string;
  file: StuffFile | undefined;
}) {
  const s = useFieldStrings();
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/40 px-3.5 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <FileText aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 space-y-0.5">
          <p title={name} className="truncate text-[13px] font-medium text-foreground">
            {name}
          </p>
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">
            {s.pdfViewerUnavailable}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className={cn(CARD_ACTION, 'text-foreground', focusOutlineClass)}
        >
          <ExternalLink aria-hidden className="size-3.5" />
          {s.openInNewTab}
        </a>
        {file && <FileDownloadButton file={file} labelled />}
      </div>
    </div>
  );
}

/**
 * How a host that cannot frame its documents has the view draw them: the
 * bytes seam, a worker for pdf.js, the host's way to open a link, and what the
 * document does when its pages cannot be drawn.
 */
interface DrawnPages {
  loadBytes: LoadBytes;
  worker: PdfWorkerConfig;
  openExternal: OpenExternal | undefined;
  onUnavailable: (failure: PdfPagesFailure) => void;
}

/**
 * The preview of a document the browser cannot render, as the PDF its host
 * makes of it, for as long as the preview is open.
 *
 * The answer is the host's, so it goes through the same two gates as a
 * resolver's: `viewableUrl`, and `frameableUrl`, which frames it only on the
 * page's own origin. Once framed, it is a PDF like any other, and
 * a browser with no PDF viewer gets the same card: there, its link opens the
 * PDF, because the link is the reader's way to the pages, and its download
 * saves the original, because that is the file the result holds.
 *
 * **An answer the frame rule refuses is drawn from its bytes** when the host
 * supplies them (`pages`), exactly as a stored PDF the frame refused is: the
 * host's `loadBytes` is asked with the answer's own `url`, so the host's guard
 * on what it reads applies unchanged, and `PdfPages` draws the pages in the
 * place the frame would have had. Only once the page's origin is known, as for
 * a stored PDF: until then an answer on this origin at an absolute URL looks
 * refused, so the preparing box holds the place for that render.
 *
 * As the whole result it takes a page's size from its first render: the
 * "Preparing" box and the failure that offers to try again hold the place the
 * pages will fill, so the result does not jump when the PDF arrives, nor when
 * a reader tries again. A failure the host says is final shows its sentence
 * with no Try again, since asking again cannot help.
 */
function ConvertedDocumentPreview({
  ask,
  name,
  file,
  whole,
  pages,
}: {
  ask: AskDocumentPdf;
  name: string;
  file: StuffFile | undefined;
  /** The preview is the whole result, and takes a page's size (`WHOLE_RESULT_FRAME`). */
  whole: boolean;
  /** How the view draws a PDF it cannot frame, when the host supplies it. */
  pages: DrawnPages | undefined;
}) {
  const s = useFieldStrings();
  const { answer, restart } = useHostAnswer(ask);
  const origin = usePageOrigin();
  const size = whole ? WHOLE_RESULT_FRAME : NESTED_FRAME;
  // The button a reader presses to try again is gone once the retry renders, so
  // focus lands on the region that replaced it rather than on the page's body.
  // Only that press sets `retried`, so neither the first render nor a poll
  // takes the focus.
  const preparing = useRef<HTMLDivElement>(null);
  const retried = useRef(false);
  useEffect(() => {
    if (!retried.current) return;
    retried.current = false;
    preparing.current?.focus();
  });
  const gated = answer.state === 'ready' ? viewableUrl(answer.url) : undefined;
  const url = gated && frameableUrl({ url: gated, fromResolver: true }, origin);
  if (answer.state === 'preparing' || (gated && !url && pages && origin === undefined)) {
    return (
      <div
        ref={preparing}
        role="status"
        tabIndex={-1}
        className={cn(
          size,
          'flex items-center justify-center gap-2 rounded-lg border border-border bg-card/40 text-[12px] text-muted-foreground outline-none',
        )}
      >
        <Loader2 aria-hidden className="size-4 animate-spin" />
        <span>{s.documentPdfPreparing}</span>
      </div>
    );
  }
  if (answer.state === 'failed') {
    return (
      <div
        className={cn(
          'flex flex-col gap-3 rounded-lg border border-border bg-card/40 px-3.5 py-3',
          whole ? cn(size, 'items-center justify-center') : 'sm:flex-row sm:items-center',
        )}
      >
        <p
          role="alert"
          className={cn(
            'flex min-w-0 items-start gap-2 text-[12.5px] leading-relaxed text-muted-foreground',
            !whole && 'flex-1',
          )}
        >
          <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span>{answer.message ?? s.documentPdfFailed}</span>
        </p>
        {!answer.final && (
          <button
            type="button"
            onClick={() => {
              retried.current = true;
              restart();
            }}
            className={cn(CARD_ACTION, 'text-foreground', focusOutlineClass)}
          >
            {s.tryAgain}
          </button>
        )}
      </div>
    );
  }
  if (url) return <DocumentPreview url={url} name={name} pdf file={file} whole={whole} />;
  if (gated && pages && answer.state === 'ready') {
    return (
      <PdfPages
        url={answer.url}
        name={name}
        href={gated}
        sizeClass={whole ? WHOLE_RESULT_FRAME : NESTED_FRAME}
        loadBytes={pages.loadBytes}
        worker={pages.worker}
        openExternal={pages.openExternal}
        onUnavailable={pages.onUnavailable}
      />
    );
  }
  return (
    <p
      role="status"
      className="rounded-lg border border-border bg-card/40 px-3.5 py-3 text-[12.5px] leading-relaxed text-muted-foreground"
    >
      {s.documentPdfUnavailable}
    </p>
  );
}

/**
 * A document: its name, its reference and snippet, and a preview where the
 * browser can both frame and render it, or where its host answers a PDF of it.
 *
 * **Every preview starts open, and the host is asked as it mounts.** A reader
 * opening a result came to see what is in it, and a toggle in front of every
 * document hid the answer behind a small button. The host's function is called
 * on every render, and says only whether it has a way to a PDF of this
 * document; the question that starts the work is asked while the preview is
 * open, so a reader who folds a document away stops the asking.
 *
 * **The whole result** (`whole`, the panel's own word: `PanelResult`) in `app`,
 * when it has any preview, is framed at a page's size and has no toggle, since
 * closing the only thing the result holds would leave it empty. Every other
 * document keeps its toggle, pressed, so a reader can fold it away.
 *
 * **The file is named once.** The link's label is the file's name (`fileLabel`:
 * its filename, else what a `data:` URL holds, else its URL's last segment), so
 * the line above it is drawn only for a title that says something else. A line
 * that fell back to the filename printed the same words twice over every
 * document a producer leaves untitled, and an exported presentation is one.
 */
function DocumentValue({
  value,
  whole = false,
}: {
  value: unknown;
  /** The whole result a panel shows, in any presentation: see {@link PanelResult}. */
  whole?: boolean;
}) {
  const s = useFieldStrings();
  // Above the early return: a hook after one runs conditionally, which React
  // forbids and which the `<Absent />` path would trigger on any payload
  // missing a URL.
  const resolve = useResolveUrl();
  const resolveDocumentPdf = useResolveDocumentPdf();
  const loadBytes = useLoadBytes();
  const pdfWorker = usePdfWorker();
  const openExternal = useOpenExternal();
  const origin = usePageOrigin();
  const isApp = useFieldPresentation() === 'app';
  // The document whose pages will not be drawn, which keeps its link alone
  // from then on: a renderer that failed must never leave a blank frame behind.
  // A stored PDF and the PDF a host made of a Word file are drawn alike, and a
  // document is only ever one of the two, so both share these.
  const [pagesRefusedFor, setPagesRefusedFor] = useState<string | null>(null);
  // The document whose pages failed in a way that may pass (a download that
  // failed or never came): its preview folds away with its toggle kept, even
  // as the whole result in `app`, and unfolding it tries again, which for a
  // converted document asks the host for its PDF again too.
  const [pagesFailedFor, setPagesFailedFor] = useState<string | null>(null);
  // Open from the first render, on the server and in the browser alike, so the
  // hydration starts from the server's state.
  const [open, setOpen] = useState(true);
  // A fold belongs to the document it folded: another document rendered here
  // opens again, adjusted during render so it never paints a frame closed.
  const documentKey = readDocumentContent(value)?.url ?? null;
  const [openFor, setOpenFor] = useState(documentKey);
  if (openFor !== documentKey) {
    setOpenFor(documentKey);
    setOpen(true);
  }
  const file = useStuffFile('document', value);
  const content = readDocumentContent(value);
  if (!content) return <Absent />;
  // The file's name, read off the stored reference rather than the URL a host
  // resolves it to, which may name nothing (`/api/assets/<id>`). The link shows
  // it, so the line above is drawn only for a title that differs from it, and a
  // blank title is no title. `name` names the preview's frame.
  const label = fileLabel(content.url, content.filename, s);
  const title = content.title?.trim();
  const heading = title && title !== label ? title : undefined;
  const name = title || label;
  const preview = previewableUrl(content, resolve, origin);
  const pdf = preview !== undefined && isPdfDocument(content, preview);
  // Only a document the browser cannot render is asked about: a PDF that cannot
  // be framed is still a PDF, and a PDF of it would change nothing.
  const askPdf =
    preview === undefined &&
    !browserRenders(content, content.url) &&
    pagesRefusedFor !== content.url
      ? resolveDocumentPdf?.(content.url, {
          filename: content.filename,
          mimeType: content.mimeType,
        })
      : undefined;
  // A PDF the frame rule refused is drawn by the view itself when the host
  // answers its bytes and supplies pdf.js's worker (`PdfPages`). Only once the
  // page's origin is known: until then (a server render, and the hydration
  // that follows it) a document the host serves on this origin at an absolute
  // URL looks refused, and would start the renderer for one render before the
  // frame took its place.
  const drawPages =
    origin !== undefined &&
    preview === undefined &&
    loadBytes !== undefined &&
    hasPdfWorker(pdfWorker) &&
    pagesRefusedFor !== content.url &&
    isPdfDocument(content, content.url);
  const pagesFailed = (drawPages || askPdf !== undefined) && pagesFailedFor === content.url;
  const onPagesUnavailable = (failure: PdfPagesFailure) => {
    if (failure === 'final') {
      setPagesRefusedFor(content.url);
    } else {
      setPagesFailedFor(content.url);
      setOpen(false);
    }
  };
  // The PDF a host makes of a Word file is drawn from its bytes, when the frame
  // rule refuses its link, under the same two settings as a stored PDF.
  const convertedPages: DrawnPages | undefined =
    askPdf && loadBytes && hasPdfWorker(pdfWorker)
      ? { loadBytes, worker: pdfWorker, openExternal, onUnavailable: onPagesUnavailable }
      : undefined;
  const opened =
    whole &&
    isApp &&
    (preview !== undefined || ((askPdf !== undefined || drawPages) && !pagesFailed));
  return (
    <div className="space-y-2">
      <div className="flex min-w-0 items-start gap-2.5">
        <FileText
          aria-hidden
          // Level with the first line: the title, or with none the link, whose
          // line is a finger's 44px below `sm`.
          className={cn(
            'mt-0.5 size-4 shrink-0 text-muted-foreground',
            !heading && 'max-sm:mt-3.5',
          )}
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          {heading && <span className="block truncate text-[13px] text-foreground">{heading}</span>}
          <FileRef
            url={paintableUrl(content, resolve) ?? content.url}
            label={label}
            storageUrl={content.url}
            mimeType={content.mimeType}
            {...(content.filename ? { filename: content.filename } : {})}
            file={file}
          />
          {content.snippet && (
            <p className="line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
              {content.snippet}
            </p>
          )}
        </div>
        {(preview || askPdf || drawPages) && !opened && (
          <button
            type="button"
            onClick={() => {
              setOpen((current) => !current);
              if (pagesFailed) setPagesFailedFor(null);
            }}
            aria-expanded={open}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2 py-1 text-[12px] text-muted-foreground hover:bg-card hover:text-foreground max-sm:min-h-11 max-sm:px-3',
              focusOutlineClass,
            )}
          >
            {open ? (
              <EyeOff aria-hidden className="size-3.5" />
            ) : (
              <Eye aria-hidden className="size-3.5" />
            )}
            {s.preview}
          </button>
        )}
      </div>
      {preview && (opened || open) && (
        <DocumentPreview url={preview} name={name} pdf={pdf} file={file} whole={opened} />
      )}
      {askPdf && (opened || open) && (
        <ConvertedDocumentPreview
          key={content.url}
          ask={askPdf}
          name={name}
          file={file}
          whole={opened}
          pages={convertedPages}
        />
      )}
      {drawPages && loadBytes && pdfWorker && (opened || open) && (
        <PdfPages
          key={content.url}
          url={content.url}
          name={name}
          href={viewableUrl(paintableUrl(content, resolve) ?? content.url)}
          sizeClass={opened ? WHOLE_RESULT_FRAME : NESTED_FRAME}
          loadBytes={loadBytes}
          worker={pdfWorker}
          openExternal={openExternal}
          onUnavailable={onPagesUnavailable}
        />
      )}
    </div>
  );
}

/**
 * An `audio` result: its file line (the recording's title when it says
 * something its file's name does not, then the link with its copy and download
 * controls, then its length when the payload states one), and the player. A
 * generated speech, one that carries `source_text`, is drawn as a spoken
 * result, whose file line is the canvas's plain "name · length · size" with the
 * download button alone beside it, with the label saying the voice is
 * generated and the text it read, folded (`AudioResult`, docs/result-view.md,
 * "A spoken result"). In a table's cell (`compact`) it is the linked file line
 * alone: the player, the label and the text are the opened row's.
 */
function AudioValue({ value, compact = false }: { value: unknown; compact?: boolean }) {
  const s = useFieldStrings();
  // Above the early return, as in `DocumentValue`: a hook after one would run
  // conditionally.
  const resolve = useResolveUrl();
  const resolveAudioCopy = useResolveAudioCopy();
  const file = useStuffFile('audio', value);
  const content = readAudioContent(value);
  if (!content) return <Absent />;
  const label = fileLabel(content.url, content.filename, s);
  const title = content.title?.trim();
  const heading = title && title !== label ? title : undefined;
  // The address the player streams, judged by the same gate as the link: the
  // host's resolver first, then `public_url`. A stored reference nothing
  // resolves keeps its line and draws no player.
  const playable = paintableUrl(content, resolve);
  const fileLine = (
    <div className="flex min-w-0 items-start gap-2.5">
      <AudioLines
        aria-hidden
        className={cn('mt-0.5 size-4 shrink-0 text-muted-foreground', !heading && 'max-sm:mt-3.5')}
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        {heading && <span className="block truncate text-[13px] text-foreground">{heading}</span>}
        <span className="flex min-w-0 items-center gap-2">
          <FileRef
            url={playable ?? content.url}
            label={label}
            storageUrl={content.url}
            mimeType={content.mimeType}
            {...(content.filename ? { filename: content.filename } : {})}
            file={file}
          />
          {content.durationSeconds !== undefined && (
            <span className="shrink-0 text-[12px] text-muted-foreground">
              {s.recordingLength(content.durationSeconds)}
            </span>
          )}
        </span>
      </div>
    </div>
  );
  if (compact) return fileLine;
  const askCopy = resolveAudioCopy?.(content.url, {
    filename: content.filename,
    mimeType: content.mimeType,
  });
  return (
    // Keyed by the recording, so another recording drawn in the same place is a
    // new result: its text folded again, its player fresh.
    <AudioResult
      key={content.url}
      fileLine={fileLine}
      {...(file ? { fileActions: <FileDownloadButton file={file} /> } : {})}
      {...(title ? { title } : {})}
      src={playable}
      {...(askCopy ? { askCopy } : {})}
      name={label}
      {...(content.durationSeconds !== undefined
        ? { durationSeconds: content.durationSeconds }
        : {})}
      {...(content.sourceText !== undefined ? { sourceText: content.sourceText } : {})}
    />
  );
}

/**
 * What a smaller copy of a picture must cover, in the picture's own pixels:
 * twice the box the view draws it in, so it stays sharp on a high-density
 * screen. A gallery's tile is a square narrower than 288 CSS pixels (a column
 * is at least 140, and one twice that wide would make room for another), and
 * a table cell's thumbnail is 40 CSS pixels tall. See `ResolveRendition`.
 */
const TILE_RENDITION_SIDE = 576;
const CELL_RENDITION_HEIGHT = 80;
/** The least a cell's copy is asked for, and all it is asked for with no shape to go on. */
const CELL_RENDITION_WIDTH = 256;

/**
 * The width to ask a picture's copy for, from the box it is drawn in and the
 * picture's shape, when the payload states its `width` and `height`.
 *
 * A tile is square and the picture covers it, so a landscape picture is
 * scaled to the tile's HEIGHT and overflows its width: its copy has to be the
 * tile's side times its aspect ratio wide, where a portrait or a square one
 * needs the side alone. A cell's thumbnail is drawn at the cell's height and
 * its own width, so its copy is the cell's height times the aspect ratio
 * wide, and never less than `CELL_RENDITION_WIDTH`, which keeps a host making
 * copies on demand to a few widths for every picture narrower than a
 * panorama. With no stated shape the view asks the widths a square needs.
 */
function renditionWidth(
  place: 'tile' | 'cell',
  content: { width?: number; height?: number },
): number {
  const { width, height } = content;
  const ratio =
    width !== undefined && height !== undefined && width > 0 && height > 0
      ? width / height
      : undefined;
  if (place === 'tile') {
    return ratio === undefined
      ? TILE_RENDITION_SIDE
      : Math.ceil(TILE_RENDITION_SIDE * Math.max(1, ratio));
  }
  return ratio === undefined
    ? CELL_RENDITION_WIDTH
    : Math.max(CELL_RENDITION_WIDTH, Math.ceil(CELL_RENDITION_HEIGHT * ratio));
}

/**
 * The host's smaller copy of a picture the view can already paint whole, or
 * the whole picture when the host has none: the copy is asked of the
 * picture's own `url`, as the resolver is, and passes the same gate. It is the
 * `src` of a small picture and nothing else; every other use of the picture
 * (its viewer, its link, its copy control, its download) keeps `whole`.
 */
function renditionUrl(
  content: { url: string },
  whole: string,
  resolveRendition: ResolveRendition | undefined,
  width: number,
): string {
  return viewableUrl(resolveRendition?.(content.url, { width })) ?? whole;
}

/**
 * What a picture is, in one muted line under it: its format and its size in
 * pixels, as its payload states them ("PNG · 1240 × 1754 px"). Empty when the
 * payload states neither.
 */
function imageFacts(content: { mimeType?: string; width?: number; height?: number }): string {
  const format = content.mimeType?.match(/^image\/([a-z0-9.+-]+)$/i)?.[1];
  const shownFormat = format
    ? format
        .replace(/^svg\+xml$/i, 'svg')
        .replace(/^jpeg$/i, 'jpg')
        .toUpperCase()
    : undefined;
  const size =
    content.width && content.height ? `${content.width} × ${content.height} px` : undefined;
  return [shownFormat, size].filter(Boolean).join(' · ');
}

/** A lone picture's caption, and the line of facts beside it. */
function ImageCaption({ caption, facts }: { caption: string | undefined; facts: string }) {
  if (!caption && !facts) return null;
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] leading-relaxed text-foreground">
      {caption && <span>{caption}</span>}
      {facts && (
        <span data-image-facts="" className="font-mono text-[11.5px] text-muted-foreground">
          {facts}
        </span>
      )}
    </p>
  );
}

/**
 * How a gallery's tile opens the gallery's viewer at its own picture, and the
 * button focus goes back to when the viewer closes.
 */
interface TileOpener {
  open: () => void;
  ref: React.Ref<HTMLButtonElement>;
}

/**
 * A picture, as a result shows it: a button that opens it in the viewer
 * (`./image-viewer`), with the file's controls beside it.
 *
 * It used to be a link opening the raw file in a new tab, which left the
 * result behind and, for a list, showed one picture per tab. The viewer
 * shows it large over the result and moves through a list in place; the file
 * itself is still one click away, from the viewer's "open the original" and,
 * in `studio` and on a lone picture, from the file's name under it.
 *
 * Where it is drawn small (a gallery's tile, a table cell's thumbnail) its box
 * is reserved before the picture arrives and the spinner sits inside it, so
 * nothing moves when it lands, and it is drawn from the host's smaller copy
 * when the host supplies one (`resolveRendition`).
 */
function ImageValue({
  value,
  inGallery = false,
  inRow = false,
  compact = false,
  downloadable = true,
  opener,
  onFail,
  plain = false,
  position,
}: {
  value: unknown;
  inGallery?: boolean;
  inRow?: boolean;
  /** Rendering into a table cell: a thumbnail, not a picture. */
  compact?: boolean;
  /**
   * Whether the picture offers its own Download. A composite's member does
   * not: the whole-result download carries no file from inside a composite,
   * and a member has no place of its own in the result to name the file by.
   * Its URL can still be copied.
   */
  downloadable?: boolean;
  /** A gallery's tile: the gallery's viewer, rather than one of its own. */
  opener?: TileOpener;
  /** Told once the picture cannot be loaded at all, so the result can show its data instead. */
  onFail?: () => void;
  /**
   * The picture alone, with no file line, caption or facts under it: a page's
   * picture of itself, which its own caption names. It still opens the viewer,
   * where the file's controls are.
   */
  plain?: boolean;
  /**
   * A tile's position, in a gallery a picture is missing from: drawn under the
   * picture before its name, in `app` too, where the name is the payload's own
   * `filename` without its extension, or nothing.
   */
  position?: string;
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const resolve = useResolveUrl();
  const resolveRendition = useResolveRendition();
  const stuffFile = useStuffFile('image', value);
  const file = downloadable ? stuffFile : undefined;
  // A lone picture's own viewer. Above the early return, as every hook is.
  const [viewing, setViewing] = useState(false);
  const ownButton = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const content = readImageContent(value);
  const src = content ? paintableUrl(content, resolve) : undefined;
  // A picture that can no longer be painted closes its viewer, for good: kept
  // in state, the viewer would come back by itself when the picture did.
  if (viewing && src === undefined) setViewing(false);
  if (!content) return <Absent />;
  const place = inGallery ? 'tile' : compact ? 'cell' : undefined;
  const drawn =
    src !== undefined && place !== undefined
      ? renditionUrl(content, src, resolveRendition, renditionWidth(place, content))
      : src;
  // Named as the file's line under it names it, so a tile, its line and the
  // viewer's title agree.
  const name = src === undefined ? '' : fileLabel(src, content.filename, s);
  // A tile in `app` is the picture and the caption the payload states, and no
  // file name: a name like `22d29b4410c16562.png` under every tile tells a
  // reader nothing, and the viewer carries the name and the file's controls.
  // `studio` keeps the line, which a builder reads against the payload.
  const fileLine =
    src !== undefined && !compact && !plain && !(inGallery && presentation === 'app');
  const size =
    !inGallery && !compact && content.width && content.height
      ? { width: content.width, height: content.height }
      : undefined;
  return (
    <div ref={frame} className={inGallery ? 'space-y-1' : 'space-y-1.5'}>
      {src !== undefined && drawn !== undefined ? (
        // A button, not a link: the picture opens in the viewer over the
        // result. Enter and Space open it as a click does.
        <button
          ref={opener ? opener.ref : ownButton}
          type="button"
          onClick={opener ? opener.open : () => setViewing(true)}
          aria-label={s.viewImage(name)}
          aria-haspopup="dialog"
          className={cn(
            // BLOCK when the picture fills its column. A table cell's
            // thumbnail sizes itself. Every picture's button is 44px square at
            // the least below `sm`, where it is tapped, whatever the picture
            // measures and whether or not it has arrived: a lone picture's
            // button is as wide as its picture, which is nothing until it
            // loads, so without the floor its hit area was the 2px of the
            // picture's border while the picture was on its way.
            compact ? 'inline-flex items-center justify-center align-top' : 'block w-full',
            'max-sm:min-h-11 max-sm:min-w-11',
            'cursor-zoom-in',
            // On its own, the button is as wide as the picture it holds, so
            // its focus ring draws round the picture, not across the column.
            !compact && !inGallery && 'w-fit max-w-full',
            focusOutlineInsetClass,
          )}
        >
          <LoadingImage
            src={drawn}
            {...(drawn !== src ? { fallbackSrc: src } : {})}
            alt={content.caption ?? s.preview}
            lazy={inGallery || compact}
            {...(size ? { size } : {})}
            {...(onFail ? { onFail } : {})}
            {...(inGallery
              ? // The tile's box is square before anything arrives, and the
                // picture covers it once it does: tiles of one size, whatever
                // the pictures' shapes, and nothing moves when one lands.
                { box: 'aspect-square w-full overflow-hidden' }
              : compact
                ? { box: 'h-10 min-w-10' }
                : {})}
            className={cn(
              inGallery && 'absolute inset-0 size-full object-cover',
              // A cell is one line tall. An image column rendered at the
              // standalone height turns every row into a picture and the
              // table into a slideshow, so a cell gets a thumbnail and the
              // row's expansion gets the picture.
              compact && 'h-10 w-auto rounded border border-border object-cover',
              // On its own: the full width it is given, capped generously in
              // height. `max-h-64` was a 256px thumbnail in a panel several
              // times that tall — a generated report image is the RESULT here,
              // not a decoration beside one, and it was unreadable at that
              // size. `object-contain` keeps the aspect ratio when the cap
              // bites, and the payload's own width and height, when it states
              // them, reserve the box before the picture arrives.
              // Sized to the column, never wider, and never taller than about
              // 520px, at its own proportions: a picture result is shown as
              // the picture, not stretched to the panel's width.
              !inGallery &&
                !compact &&
                'h-auto max-h-130 w-auto max-w-full rounded-lg border border-border object-contain',
            )}
          />
        </button>
      ) : inRow ? (
        // The row variant of "nothing to paint": an icon and a name, exactly as
        // a document row reads, because that is what this has become.
        <div className="flex min-w-0 items-center gap-2.5">
          <ImageOff aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <FileRef
              url={content.url}
              mimeType={content.mimeType}
              {...(content.filename ? { filename: content.filename } : {})}
              file={file}
            />
          </div>
        </div>
      ) : inGallery ? (
        // Nothing to paint, so the tile says what it is rather than dumping a
        // ninety-character storage reference into a 140px box. This is what a
        // host with no resolver sees, so it has to be a design and not a
        // fallback.
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 px-2 text-center">
          <ImageOff aria-hidden className="size-5 text-muted-foreground" />
          <span
            title={content.url}
            className="w-full truncate font-mono text-[10.5px] text-muted-foreground"
          >
            {fileLabel(content.url, content.filename, s)}
          </span>
        </div>
      ) : (
        <FileRef
          url={content.url}
          mimeType={content.mimeType}
          {...(content.filename ? { filename: content.filename } : {})}
          file={file}
        />
      )}
      {position !== undefined && !fileLine && (
        <p className="truncate px-2.5 pb-1 text-[11.5px] text-muted-foreground">
          <ItemPosition position={position} className="text-[11.5px]" />
          {content.filename && src !== undefined && ` · ${stem(content.filename)}`}
        </p>
      )}
      {fileLine && (
        <div
          className={
            cn(
              inGallery && 'px-2.5',
              position !== undefined && 'flex items-center gap-1.5 *:last:min-w-0 *:last:flex-1',
            ) || undefined
          }
        >
          {position !== undefined && (
            <>
              <ItemPosition position={position} className="text-[11.5px]" />
              <span aria-hidden className="text-muted-foreground">
                ·
              </span>
            </>
          )}
          <FileRef
            // `src` IS `paintableUrl(content, resolve)`, and this branch only
            // renders when it is set — so asking the gate again here would be a
            // second full pass over the same string for the same answer.
            url={src}
            storageUrl={content.url}
            mimeType={content.mimeType}
            {...(content.filename ? { filename: content.filename } : {})}
            file={file}
          />
        </div>
      )}
      {plain ? null : inGallery || compact ? (
        content.caption && (
          <p
            className={cn(
              'text-[12px] leading-relaxed text-muted-foreground',
              inGallery && 'px-2.5 pb-1.5',
            )}
          >
            {content.caption}
          </p>
        )
      ) : (
        <ImageCaption caption={content.caption} facts={imageFacts(content)} />
      )}
      {viewing && src !== undefined && (
        <ImageViewer
          pictures={[
            {
              src,
              name,
              ...(content.caption ? { caption: content.caption } : {}),
              actions: <FileActions copy={{ url: src, storageUrl: content.url }} file={file} />,
            },
          ]}
          index={0}
          onIndexChange={() => {}}
          onClose={() => setViewing(false)}
          // The picture, or when it can no longer be painted the first
          // control of the file line that replaced it.
          returnFocus={() =>
            ownButton.current ?? frame.current?.querySelector<HTMLElement>('a[href], button')
          }
        />
      )}
    </div>
  );
}

/**
 * The kinds a table cell shows WHOLE, on one line: short scalars, and a list of
 * them, drawn as chips that wrap.
 *
 * It decides how a cell draws its value and whether the row opens, not which
 * fields get a column: every column a table shows has a cell, and a value of a
 * kind left out here is drawn there in short, with the row opening onto the
 * whole of it (`isInlineColumn`).
 *
 * `prose` is deliberately absent. A paragraph in a `<td>` forces one column to
 * the width of the longest answer and drags every other row's height with it,
 * so a cell shows its first line, and a list of prose is drawn as lines rather
 * than chips.
 *
 * `object` and `list` are absent because a cell names a record and counts a
 * list of structures. `document` and `image` are absent because a file's
 * chrome (its link, its copy control, its download, a preview) does not fit a
 * line: a cell draws a picture as a thumbnail, which opens the picture's
 * viewer, and the row's detail draws the file with its controls.
 */
const TABULAR_KINDS = new Set<RunField['kind']>(['text', 'number', 'boolean', 'date', 'enum']);

/**
 * Just the value, with no label chrome — shared by every layout.
 *
 * **It unwraps, and that is not a convenience.** Unwrapping is a property of the
 * FIELD (its `contentKey`), not of the layout that happens to be rendering it,
 * so every path has to do it: a `native.Text[]`'s entries are `TextContent`
 * records, and a chip, a line and a table cell each hold one. Leaving the unwrap
 * to the caller is what turned a list of planet names into eight rows of
 * `[object Object]` — the very failure this component exists to make impossible.
 */
function LeafValue({
  field,
  value: raw,
  compact = false,
  chip = false,
  cents,
}: {
  field: RunField;
  value: unknown;
  /** Rendering into a table cell: one line, no preserved newlines. */
  compact?: boolean;
  /** Rendering an entry of a list into its own chip, which draws the border. */
  chip?: boolean;
  /** Whether a cell's amount is written with its cents, as its column is (`columnHasCents`). */
  cents?: boolean;
}) {
  const value = unwrap(field, raw);
  if (isNativeCompositeNode(field) && isRecord(value)) {
    return <UndescribedValue value={value} compact={compact} />;
  }
  switch (field.kind) {
    case 'list': {
      const entries = Array.isArray(value) ? value : [];
      // A short scalar list inside a cell: chips wrap, so a column of them stays
      // a column. A list of STRUCTURES cannot be a cell at any width, so it says
      // how many there are and the row's detail shows them - the cell states the
      // fact, the expansion carries the content.
      // Empty, a cell reads a dash, and anywhere else a dash and "0 items".
      if (Array.isArray(value) && entries.length === 0) {
        return compact ? <Absent /> : <EmptyList />;
      }
      return TABULAR_KINDS.has(field.item.kind) ? (
        <ScalarChips field={field.item} items={entries} />
      ) : (
        <ItemCount count={entries.length} />
      );
    }
    case 'prose':
      // Prose is TYPESET, not just printed: what fills a `prose` slot is a
      // model's answer, and those answers are markdown. Rendered as plain text
      // a heading is a literal `#` and emphasis is a pair of asterisks, which
      // is a wrong rendering rather than a neutral one. See `markdown.tsx`.
      //
      // Not in a cell, though. `compact` means a table cell or a chip, where
      // the whole point is one line and the row expands for the rest - a
      // heading, a list and a table have no business in there, and the plain
      // string is the right thing at that size.
      return compact ? (
        <Scalar value={value} compact />
      ) : typeof value === 'string' && holdsHtml(value) ? (
        <FormattedHtml html={value} />
      ) : typeof value === 'string' && value !== '' ? (
        <Markdown text={value} />
      ) : (
        <Scalar value={value} />
      );
    case 'boolean':
      return <Bool value={value} compact={compact} />;
    case 'date':
      return <DateValue value={value} />;
    case 'document':
      return <DocumentValue value={value} />;
    case 'image':
      return <ImageValue value={value} compact={compact} />;
    case 'audio':
      return <AudioValue value={value} compact={compact} />;
    case 'object':
      // In a cell, a record is NAMED rather than printed. Anywhere else it never
      // reaches here - `ResultField` lays a record out as its own grid - so the
      // non-compact arm is only the payload-disagrees floor every kind has.
      return compact ? <RecordSummary field={field} value={value} /> : <Scalar value={value} />;
    case 'enum':
      return <EnumValue field={field} value={value} compact={compact} chip={chip} />;
    case 'number':
      // A number reads in the unit its method states, grouped and rounded
      // otherwise (`formatFieldNumber`), and against its bounds as a meter
      // when it has both - outside a cell, which keeps to one short line.
      // Anything but a finite number is the payload disagreeing with its
      // descriptor, and takes the floor every kind has.
      return typeof value === 'number' && Number.isFinite(value) ? (
        !compact && hasMeter(field) ? (
          <Meter field={field} value={value} />
        ) : (
          <NumberText field={field} value={value} cents={cents} />
        )
      ) : (
        <Scalar value={value} compact={compact} />
      );
    case 'text':
      // A text holding HTML, outside a cell, formatted rather than printed as
      // its tags (see `./formatted-html`). A cell keeps one plain line.
      return !compact && typeof value === 'string' && holdsHtml(value) ? (
        <FormattedHtml html={value} />
      ) : (
        <Scalar value={value} compact={compact} />
      );
    default:
      return <Scalar value={value} compact={compact} />;
  }
}

/**
 * Inside a record's card (a list of records drawn as cards, see the list arm),
 * where the record's head shows its title, verdict, summary and metrics and
 * the rest folds behind "Details". Reset to `false` around that rest, so a
 * record nested inside it is laid out as any other.
 */
const RecordCardContext = createContext(false);

/** Whether a value is there to show: not absent, and not an empty or blank text. */
function isFilledValue(value: unknown): boolean {
  return (
    value !== undefined && value !== null && !(typeof value === 'string' && value.trim() === '')
  );
}

/**
 * A record in a table cell, as the one line that names it.
 *
 * A structure is not a cell at any width, and the row expands to the whole of
 * it. What the cell showed until then was the default `Scalar`, which for an
 * object is its JSON: the collapsed table - what a person reads FIRST - said
 * `{ "candidate_name": "Amara Okafor", "criterion_s…` down one column and
 * `{ "subje…` down the next.
 *
 * What names a record is the descriptor's to say, not the value's: its first
 * `text` field in authored order (`candidate_name`, `subject`), else its first
 * `prose` field, shown as that field's own cell would show it. The pick is made
 * on the field list alone, so every row of a column is named by the same field
 * and an empty one reads as that field's absence. A record with neither says how
 * many fields it holds, as a nested list says how many entries.
 *
 * Two concepts are not records to a reader. A `native.Date` is a date, read by
 * the arm that reads one. `native.Html`'s first text field is its markup source,
 * which is exactly what a result view must not print, so it takes the count. In
 * `app`, a verdict (`native.YesNo`, `native.Rating`, `native.Choice`) is named
 * by its answer, as the verdict arm shows it.
 */
function RecordSummary({ field, value }: { field: ObjectRunField; value: unknown }) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  if (isNativeDateNode(field)) return <DateValue value={value} />;
  // A verdict in `app` is named by its answer, as the verdict arm draws it.
  const verdict = presentation === 'app' ? nativeVerdictOf(field) : undefined;
  const reading = verdict ? readVerdict(verdict, value, s) : undefined;
  if (reading) {
    return <span className="whitespace-nowrap text-[13px] text-foreground">{reading.answer}</span>;
  }
  if (!isRecord(value) || Object.keys(value).length === 0) return <Absent />;
  const naming = isNativeHtmlNode(field)
    ? undefined
    : (recordNameField(field.fields) ?? field.fields.find((member) => member.kind === 'prose'));
  if (naming === undefined) {
    return (
      <span className="whitespace-nowrap text-[12.5px] text-muted-foreground">
        {s.fieldsCount(field.fields.length)}
      </span>
    );
  }
  return <LeafValue field={naming} value={ownProp(value, naming.name)} compact />;
}

/**
 * An image that says it is coming.
 *
 * A run's images are fetched through the host's own route, and a generated PNG
 * on a cold cache takes long enough that the panel sat blank — indistinguishable
 * from the broken-image state it had just stopped being. A spinner is the
 * difference between "loading" and "failed", and those are the two states a
 * reader is actually trying to tell apart here.
 *
 * The `<img>` is mounted the whole time and only hidden, never swapped: React
 * would otherwise remount it on each state change and restart the download.
 * `onError` clears the spinner too — a failure that spins forever is the worst
 * of the three states.
 *
 * **Where the box comes from decides whether anything moves.** With a `box`,
 * the caller sizes the box (a gallery's square tile, a cell's 40px line) and
 * the picture fills it, so the spinner sits inside a box that is already the
 * size it will be. With a `size`, the payload's own width and height give the
 * picture its proportions before it arrives. With neither, nothing knows the
 * picture's height until it lands, so the spinner holds a minimum height and
 * the box settles once.
 *
 * A `fallbackSrc` is the whole picture behind a smaller copy (`src`): a copy
 * that fails to load gives way to it, so a host's missing copy costs the
 * reader the wait and never the picture.
 */
function LoadingImage({
  src,
  fallbackSrc,
  alt,
  className,
  box,
  size,
  lazy = false,
  onFail,
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  /** The classes that size the box the picture fills, when the caller sizes it. */
  box?: string;
  /** The picture's own width and height, when the payload states them. */
  size?: { width: number; height: number };
  /** Drawn below the fold in a list of them: leave it to the browser to fetch when near. */
  lazy?: boolean;
  /** Told when neither the picture nor its fallback could be loaded. */
  onFail?: () => void;
}) {
  const [state, setState] = useState<'loading' | 'done'>('loading');
  const [current, setCurrent] = useState({ src, fallbackSrc });
  const [shown, setShown] = useState(src);
  if (current.src !== src || current.fallbackSrc !== fallbackSrc) {
    // A different `src` is a different picture, drawn from its copy again. A
    // different `fallbackSrc` behind the same copy is the whole picture under
    // a new URL (a host re-presigning one that expired): it replaces the old
    // one where the old one is drawn, after the copy failed, and waits
    // otherwise, since the copy is what is drawn.
    const next =
      current.src !== src ? src : shown === current.fallbackSrc ? (fallbackSrc ?? src) : shown;
    setCurrent({ src, fallbackSrc });
    // Only a new URL loads, and only a load ends the spinner: an unchanged
    // `<img>` fires nothing, so it keeps the state it has.
    if (next !== shown) {
      setShown(next);
      setState('loading');
    }
  }
  const reserved = box !== undefined || size !== undefined;
  return (
    <span className={cn('relative block', box)}>
      {state === 'loading' && (
        <span
          role="status"
          aria-label={alt}
          className={cn(
            'absolute inset-0 flex items-center justify-center',
            // A box the caller drew is the frame; anything else gets one.
            box ? 'bg-muted/40' : 'rounded-lg border border-border bg-card/40',
          )}
        >
          <Loader2 aria-hidden className="size-4 animate-spin text-muted-foreground" />
        </span>
      )}
      <img
        src={shown}
        alt={alt}
        // A result view has no business telling a third party where it was
        // opened from, and a payload's image URL is a third party by default.
        // The document frame has said so since it was written; every `<img>`
        // this package paints says it now too.
        referrerPolicy="no-referrer"
        decoding="async"
        {...(lazy ? { loading: 'lazy' as const } : {})}
        {...(size ? { width: size.width, height: size.height } : {})}
        onLoad={() => setState('done')}
        onError={() => {
          if (fallbackSrc !== undefined && shown !== fallbackSrc) setShown(fallbackSrc);
          else {
            setState('done');
            onFail?.();
          }
        }}
        className={cn(
          className,
          // A picture whose box nothing reserves stands in a 160px square
          // while it loads, never wider than its column, so the spinner has a
          // frame to turn in and the button holding it a width to be tapped:
          // at its own `width: auto` an unloaded picture is as wide as its
          // border.
          state === 'loading' && (reserved ? 'opacity-0' : 'min-h-40 w-40 max-w-full opacity-0'),
        )}
      />
    </span>
  );
}

/**
 * The text a chip's word floor is laid out from, as `data-fit`: what a text,
 * number or choice chip shows, the same string a cell's floor would carry.
 * Anything else a chip can hold (a date, a yes or no) gets none, since its chip
 * writes it otherwise than its value reads.
 */
function chipWords(
  field: RunField,
  item: unknown,
  presentation: FieldPresentation,
  numberLocale: string,
): { 'data-fit'?: string } {
  if (field.kind !== 'text' && field.kind !== 'number' && field.kind !== 'enum') return {};
  // A toned choice is a badge, which carries its own floor on its label
  // (`TONE_FLOOR`), its padding, border and dot counted.
  if (field.kind === 'enum' && hasTones(field)) return {};
  const value = unwrap(field, item);
  return typeof value === 'string' || typeof value === 'number'
    ? { 'data-fit': cellTitle(field, value, presentation, numberLocale) }
    : {};
}

/**
 * A list of SCALARS, inline.
 *
 * Rendering `["optics", "calibration"]` as two bordered cards with index numbers
 * spends a screenful of chrome on two words. Chips say the same thing in one
 * line, and the index a card carried was never information here — the entries of
 * a scalar list are the values, and they identify themselves.
 */
function ScalarChips({ field, items }: { field: RunField; items: readonly unknown[] }) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  // Under `tableLayout="stack"` a chip may sit in a table that fits its box,
  // whose cell draws the chip's own word floor from this text (`CHIP_FLOOR`).
  const floors = useTableLayout() === 'stack';
  return (
    // `data-chips` names a row of chips for a caller that lays them out (a
    // fitted table's cell reaches each chip's word floor through it). The
    // attribute keeps that selector out of this component's own class list:
    // chips are laid out the same way everywhere.
    <div data-chips className="flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        // A chip is never wider than its row: a long entry (a sentence in a
        // list of notes) wraps inside its chip, where a one-line chip wider
        // than the pane ran out of it - to the left, under the grid's
        // `justify-end`. The compact value inside is a line that may not wrap
        // by itself, so the chip lets its own child wrap, and keeps the line
        // breaks a text entry holds, which `whitespace-normal` folded away.
        <span
          key={index}
          {...(floors ? chipWords(field, item, presentation, s.numberLocale) : {})}
          className="max-w-full min-w-0 rounded-md border border-border bg-card/40 px-2 py-0.5 text-[12.5px] text-foreground wrap-break-word *:whitespace-pre-wrap"
        >
          {/* Compact: a chip is one short line, so a bounded number in it is
              its text, never a meter. */}
          <LeafValue field={field} value={item} compact chip />
        </span>
      ))}
    </div>
  );
}

/**
 * A list of objects of ONE shape, as the table it is.
 *
 * Every entry has the same keys, so the labels are column headers rather than
 * per-row labels — repeating them down the page is what made a fifteen-entry
 * result read as fifteen forms. The description and the type pill move to the
 * header too: on an INPUT they are guidance a person needs before typing, and on
 * a result they are the same sentence fifteen times. The description stays
 * reachable as the header's `title`, which is the honest place for a fact that
 * is worth having and not worth repeating.
 */
/** How many entries a cell stands for, when the entries themselves cannot fit. */
function ItemCount({ count }: { count: number }) {
  const s = useFieldStrings();
  return (
    <span className="whitespace-nowrap text-[12.5px] text-muted-foreground">
      {s.itemsCount(count)}
    </span>
  );
}

/**
 * Whether a column is shown WHOLE in its cell.
 *
 * A short scalar is, and so is a list of them (chips wrap). Prose is not — it is
 * the standard's way of saying "this may be long", so a cell shows its first
 * line. A structure is not, at any width.
 */
function isInlineColumn(field: RunField): boolean {
  if (field.kind === 'list') return TABULAR_KINDS.has(field.item.kind);
  return TABULAR_KINDS.has(field.kind);
}

/**
 * Beyond this a cell is a truncation rather than a value, so its row needs a way
 * to open. Chosen as roughly what fits one line of a table column at this size.
 */
const CELL_LENGTH_LIMIT = 80;

/**
 * The chevron column's width, stated ONCE because three places need to agree
 * on it: the header cell that reserves it, the pinned width of an open row's
 * detail panel, which begins after it and must therefore be that much narrower,
 * and the share of a fitting table's box its columns split (`FIT_SHARE_*`). It
 * is a custom property because it changes with the viewport, which an inline
 * width and a pixel sum cannot follow.
 *
 * They did not agree, and the failure was invisible until the detail's values
 * moved to the right edge. The panel spanned every column EXCEPT this one while
 * being pinned to the full visible width, so it overhung the scroller by exactly
 * this much - harmless while its content started at the left, and a clean cut
 * through the last characters of every value once they ended at the right.
 */
const EXPAND_COLUMN = 'var(--expand-column,2rem)';

/**
 * Its width, set on the scroller: `2rem` around a 24px chevron, and below `sm`
 * `3.25rem` around the 44px one a finger is given there (`TOGGLE`).
 */
const EXPAND_COLUMN_WIDTH = '[--expand-column:2rem] max-sm:[--expand-column:3.25rem]';

/**
 * A row's chevron: 24px, and 44px below `sm`, where it is tapped rather than
 * clicked. It grows where it stands rather than reaching past its box, because
 * the box is a table cell inside a scroller that clips.
 */
const TOGGLE = cn(
  'mt-0.5 flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-card hover:text-foreground max-sm:mt-0 max-sm:size-11',
  focusOutlineClass,
);

/**
 * When a table under `tableLayout="stack"` turns its rows into blocks of label
 * and value pairs, counted in the columns it SHOWS (after the budget).
 *
 * - **Up to three: never**, but for one case. Three columns that wrap, with no
 *   fixed width floor, fit the 343px a 375px phone leaves, and a table is how
 *   three values per row are read best.
 * - **Three whose rows open: on a phone**, below `sm`. There the chevron's
 *   column is 3.25rem around the 44px a finger is given, a fourth column in
 *   all but name, and it leaves the two columns beside the name about 48px
 *   each in a host's padded panel at 375px: a header such as "Obligation"
 *   could be held whole only by pushing the table past its box, and the
 *   values beside it were a column of broken words. A viewport rule rather
 *   than a container query, because the chevron's width is one; below `sm`
 *   every box is narrower than 640px anyway.
 * - **Four to six: while the table's own box is narrower than 640px**, a
 *   container query rather than the viewport, so a narrow panel on a wide
 *   screen stacks too. The 640 is written into the classes below rather than
 *   here, because Tailwind finds a class only where it is spelled out whole.
 * - **More than six: at every width.** Seven columns that wrap leave each about
 *   ninety pixels in a 720px column, which is a column of broken words, not a
 *   table.
 */
const STACK_NEVER_UP_TO = 3;
const STACK_ALWAYS_BEYOND = 6;

type Stacking = 'never' | 'phone' | 'narrow' | 'always';

function stackingFor(columns: number, rowsOpen: boolean): Stacking {
  if (columns <= STACK_NEVER_UP_TO) {
    return columns === STACK_NEVER_UP_TO && rowsOpen ? 'phone' : 'never';
  }
  return columns > STACK_ALWAYS_BEYOND ? 'always' : 'narrow';
}

/** What turns each part of a table into blocks, for one of the two ways it stacks. */
interface StackClasses {
  /**
   * A number column's header and cells while the table is a table, aligned
   * right so its digits line up; the blocks it turns into keep the start.
   */
  numberCell: string;
  table: string;
  head: string;
  body: string;
  /**
   * Each row: one block, the rows divided by the hairline every row already
   * carries. The block is a grid of two columns, its labels' sized to the
   * labels from 72px up to 200px (`fit-content(200px)`), which every cell
   * shares through `subgrid`, so each value of a block starts on one edge,
   * right after the longest label, whatever its own label's length.
   */
  row: string;
  /**
   * A row that opens: its pairs start after the chevron, which sits in that
   * margin. Below `sm` the chevron is 44px (`TOGGLE`), so the margin widens to
   * hold it and it moves to the block's corner. Under the container query those
   * two are `max-sm:@max-[640px]:`, both conditions at once, which Tailwind
   * emits after the container query's own rules, so they win over the row's
   * `px-3` and the chevron's `top-2 left-1` where both apply.
   */
  rowWithToggle: string;
  toggle: string;
  /**
   * Each value cell: one line of the block, its label beside its value. A block
   * has no columns to size, so the cell's word floor (`WORD_FLOOR`) is dropped.
   */
  cell: string;
  label: string;
  /** An item's position, in a list with gaps: the block's first line. */
  position: string;
  /** The two cells of a gap's row: its position, and its words beside it. */
  gapPosition: string;
  gapCell: string;
  /** An open row's detail: the whole record, across the block. */
  detail: string;
  detailInner: string;
}

/**
 * The box a table of records is drawn in. On a bare page it is its own
 * rounded hairline box, which is what says where the table ends. Inside a
 * host's panel (`framed`, `StuffViewer`'s or `ResultEnvProvider`'s), the panel
 * already says it, and a second box inside it read as a box in a box under
 * every app style: the table then draws no edge, keeping its header band and
 * its row rules, and rounds its band's corners a step under a control's, so a
 * style's radius reaches it and a panel's larger corner still encloses it.
 * A table inside an open row is inside the outer table, not the host's panel,
 * so it keeps its own box (the row opens under `framed: false`), which is what
 * sets it apart from the rows around it, and so does a table among a
 * structure's members, which is inside the structure (it carries
 * `data-in-structure`). The name is on the DOM as `data-table-box` (`box` or
 * `framed`), for a host's stylesheet and for tests, which cannot read an edge
 * from its classes.
 */
function useTableBox(): { name: 'box' | 'framed'; className: string } {
  return useResultFramed()
    ? { name: 'framed', className: 'rounded-md' }
    : { name: 'box', className: 'rounded-lg border border-border' };
}

/**
 * The same layout three times: behind the container query, behind the phone's
 * viewport (`max-sm:`, where the chevron is always 44px, so its margin and
 * corner need no second condition), and without either. Spelled out in full
 * each time, because Tailwind reads class names out of the source and would
 * find no `@max-[640px]:block` assembled from parts.
 *
 * A label beside its value, not above it: one line per field keeps a row of
 * five fields five lines tall, and one label column for every line of a block
 * lines each value up under the one above it, whatever its label's length. The
 * label column is sized to the block's labels, from 72px up to 200px, so a
 * block in a desktop column does not leave its values a long way from short
 * labels.
 */
const STACKED: Record<'phone' | 'narrow' | 'always', StackClasses> = {
  phone: {
    numberCell: 'sm:text-right',
    table: 'max-sm:block',
    head: 'max-sm:hidden',
    body: 'max-sm:block',
    row: 'max-sm:relative max-sm:grid max-sm:grid-cols-[fit-content(200px)_minmax(0,1fr)] max-sm:gap-x-3 max-sm:px-3 max-sm:py-2',
    rowWithToggle: 'max-sm:pl-12',
    toggle: 'max-sm:absolute max-sm:top-0 max-sm:left-0 max-sm:p-0',
    cell: 'max-sm:col-span-2 max-sm:grid max-sm:grid-cols-subgrid max-sm:items-baseline max-sm:px-0 max-sm:py-0.5 max-sm:after:hidden',
    label: 'max-sm:block max-sm:min-w-18',
    position: 'max-sm:col-span-2 max-sm:block max-sm:px-0 max-sm:py-0.5',
    gapPosition: 'max-sm:block max-sm:px-0 max-sm:py-1.5',
    gapCell: 'max-sm:block max-sm:px-0 max-sm:py-0.5',
    detail: 'max-sm:col-span-2 max-sm:block',
    detailInner: 'max-sm:px-0 max-sm:py-1',
  },
  narrow: {
    numberCell: '@min-[640px]:text-right',
    table: '@max-[640px]:block',
    head: '@max-[640px]:hidden',
    body: '@max-[640px]:block',
    row: '@max-[640px]:relative @max-[640px]:grid @max-[640px]:grid-cols-[fit-content(200px)_minmax(0,1fr)] @max-[640px]:gap-x-3 @max-[640px]:px-3 @max-[640px]:py-2',
    rowWithToggle: '@max-[640px]:pl-8 max-sm:@max-[640px]:pl-12',
    toggle:
      '@max-[640px]:absolute @max-[640px]:top-2 @max-[640px]:left-1 @max-[640px]:p-0 max-sm:@max-[640px]:top-0 max-sm:@max-[640px]:left-0',
    cell: '@max-[640px]:col-span-2 @max-[640px]:grid @max-[640px]:grid-cols-subgrid @max-[640px]:items-baseline @max-[640px]:px-0 @max-[640px]:py-0.5 @max-[640px]:after:hidden',
    label: '@max-[640px]:block @max-[640px]:min-w-18',
    position: '@max-[640px]:col-span-2 @max-[640px]:block @max-[640px]:px-0 @max-[640px]:py-0.5',
    gapPosition: '@max-[640px]:block @max-[640px]:px-0 @max-[640px]:py-1.5',
    gapCell: '@max-[640px]:block @max-[640px]:px-0 @max-[640px]:py-0.5',
    detail: '@max-[640px]:col-span-2 @max-[640px]:block',
    detailInner: '@max-[640px]:px-0 @max-[640px]:py-1',
  },
  always: {
    numberCell: '',
    table: 'block',
    head: 'hidden',
    body: 'block',
    row: 'relative grid grid-cols-[fit-content(200px)_minmax(0,1fr)] gap-x-3 px-3 py-2',
    rowWithToggle: 'pl-8 max-sm:pl-12',
    toggle: 'absolute top-2 left-1 p-0 max-sm:top-0 max-sm:left-0',
    cell: 'col-span-2 grid grid-cols-subgrid items-baseline px-0 py-0.5 after:hidden',
    label: 'block min-w-18',
    position: 'col-span-2 block px-0 py-0.5',
    gapPosition: 'block px-0 py-1.5',
    gapCell: 'block px-0 py-0.5',
    detail: 'col-span-2 block',
    detailInner: 'px-0 py-1',
  },
};

/**
 * A chip's floor at its longest word, in a cell of a table that fits its box:
 * the chip's half of `WORD_FLOOR`, which a chip needs since its cell carries no
 * copy of its own (`cellWords`).
 *
 * A chip keeps `overflow-wrap: break-word` everywhere, so a long entry wraps
 * inside its chip rather than running out of its row, and under `break-word`
 * the browser measures a word whole: the chip's longest word became its
 * column's minimum however long it was, and a table of a name, a record and a
 * list of plain text whose rows open, in a 309px box, was about ten pixels
 * wider than the box. So in a fitted cell a chip wraps anywhere, as the cell
 * does, and carries its own invisible, zero-height copy of its text
 * (`data-fit`, `chipWords`) laid out where words do not break, which puts its
 * longest word back into the column's minimum. The copy is capped at the
 * column's share (`--fit-share`) less the chip's padding and border (`1rem`
 * and `2px`), so a chip's border box never asks for more than the share, and a
 * word wider than that still breaks. It is laid out at the value's own 13px,
 * not the chip's 12.5px, and in tabular digits, which are never narrower than
 * a number's own, so the floor is never narrower than the word it holds.
 *
 * Only a chip that carries a copy (`[data-fit]`) wraps anywhere: a date or a
 * yes or no has none, and keeps `break-word`, which holds `2026-11-28` whole.
 * A toned choice is a badge, whose label carries its own copy (`TONE_FLOOR`).
 *
 * Reached from the cell rather than set on the chip, because only the cell
 * knows it is one of a table that fits: a chip in a record's grid, or in a
 * table that scrolls, keeps its `break-word` and has no floor.
 */
const CHIP_FLOOR =
  '[&_[data-chips]>[data-fit]]:wrap-anywhere [&_[data-chips]>[data-fit]]:after:block [&_[data-chips]>[data-fit]]:after:h-0 [&_[data-chips]>[data-fit]]:after:max-w-[max(0px,calc(var(--fit-share,0px)_-_1rem_-_2px))] [&_[data-chips]>[data-fit]]:after:overflow-hidden [&_[data-chips]>[data-fit]]:after:invisible [&_[data-chips]>[data-fit]]:after:wrap-normal [&_[data-chips]>[data-fit]]:after:whitespace-normal [&_[data-chips]>[data-fit]]:after:text-[13px] [&_[data-chips]>[data-fit]]:after:tabular-nums [&_[data-chips]>[data-fit]]:after:content-[attr(data-fit)]';

/**
 * A toned badge's floor at its longest word, in a cell of a table that fits
 * its box: the badge's half of `WORD_FLOOR`, alone or in a chip.
 *
 * A badge holds its label on one line and cuts it short with an ellipsis
 * (`truncate`), and a label held on one line is a minimum of its whole width:
 * a cell's `overflow-wrap: anywhere` and a chip's floor could not lower it, so
 * "Unit price differs from purchase order" set its column to the whole label
 * and a table in a 309px box was half as wide again as the box. So in a fitted
 * cell the label wraps anywhere instead, and carries its own invisible,
 * zero-height copy of its words (`data-fit`, which `ToneValue` hands the badge
 * under `tableLayout="stack"`) laid out where words do not break, which puts
 * its longest word back into the column's minimum. The copy inherits the
 * label's own type, so it measures exactly the label's words: set at the
 * value's 13px over the badge's 12.5px, it made every badge that keeps one
 * line wider than its words by the difference. The
 * copy is capped at the column's share (`--fit-share`) less what the badge
 * draws beside its words: its padding (`1rem`), its border (`2px`), its dot
 * (`0.5rem`) and the gap after it (`0.375rem`), and in a chip the chip's
 * padding and border as well, so the badge never asks for more than the
 * share and a word wider than that still breaks. A badge that may wrap takes
 * a radius a line tall rather than a pill's, which on two lines would cut
 * into its words.
 *
 * Reached from the cell, like `CHIP_FLOOR`: a badge anywhere else, a record's
 * grid or a table that scrolls, keeps its one truncated line.
 */
const TONE_FLOOR =
  '[&_[data-tone]]:rounded-xl [&_[data-tone]>[data-fit]]:whitespace-normal [&_[data-tone]>[data-fit]]:wrap-anywhere [&_[data-tone]>[data-fit]]:after:block [&_[data-tone]>[data-fit]]:after:h-0 [&_[data-tone]>[data-fit]]:after:max-w-[max(0px,calc(var(--fit-share,0px)_-_1.875rem_-_2px))] [&_[data-chips]_[data-tone]>[data-fit]]:after:max-w-[max(0px,calc(var(--fit-share,0px)_-_2.875rem_-_4px))] [&_[data-tone]>[data-fit]]:after:overflow-hidden [&_[data-tone]>[data-fit]]:after:invisible [&_[data-tone]>[data-fit]]:after:wrap-normal [&_[data-tone]>[data-fit]]:after:whitespace-normal [&_[data-tone]>[data-fit]]:after:content-[attr(data-fit)]';

/**
 * A cell under `tableLayout="stack"`, as a table or as a line of a block.
 *
 * It wraps anywhere, so no value can widen the table past its box: under
 * `break-word` the browser breaks a long token on screen but still sizes the
 * column to the whole token, and three French clauses at 343px scrolled by the
 * width of their longest words. Breaking anywhere would let auto table layout
 * squeeze a short column into a ribbon beside a long one, since it hands the
 * spare width to the columns with the most to say, so each cell keeps a floor,
 * and the floor is a share of the table's own box (`cqw`) as well as a length.
 * The record's name gets the larger one, `16ch` as under the scroller, because
 * it is what a reader finds a row by and a name broken mid-word reads worst;
 * every other cell gets half. The shares keep three floors and their padding
 * inside any box a phone leaves, where three fixed `16ch` floors did not fit;
 * the lengths keep six of them inside the 640px from which six columns are a
 * table, and keep a wide box from spending its width on short values.
 *
 * A floor alone still let a short column's words break: auto table layout gave
 * "Status" the floor and little more beside a column of web addresses, so
 * "Redirect" broke in the middle at a phone's width. So every column beside the
 * name also gets `WORD_FLOOR`, which keeps the column as wide as its longest
 * word, up to its share of the box. The name keeps its own floor and nothing
 * more, as before.
 *
 * `[&>span]` reaches the value's own span, which is one line in every cell.
 */
const FIT_CELL = cn(
  'min-w-[min(8ch,14cqw)] wrap-anywhere [&>span]:whitespace-normal',
  CHIP_FLOOR,
  TONE_FLOOR,
);
const FIT_NAME = 'min-w-[min(16ch,28cqw)] wrap-anywhere [&>span]:whitespace-normal';

/**
 * A value cell's floor at its longest word, on a table that fits its box: an
 * invisible, zero-height copy of the cell's text (`data-fit`), laid out where
 * words do not break, and capped at the column's share (`--fit-share`). A
 * header needs no copy, since it never wraps inside a word (see `ObjectTable`'s
 * header row).
 *
 * The cell itself still wraps anywhere, and that is what keeps an over-long
 * token from widening the table. What it gives up is the column's width: a
 * width that may break anywhere has a minimum of one letter, and auto table
 * layout pays a short column its minimum and little more. The copy puts the
 * longest word back into that minimum, but never past the share, so a token
 * wider than its share still wraps instead of pushing the table out of its
 * box. A copy rather than `overflow-wrap: break-word` on the cell, which would
 * size the column to the whole token, and a pseudo-element rather than an
 * element, so the text is in the page once: not read twice, not selectable
 * twice, and not found twice by a test.
 */
const WORD_FLOOR =
  'after:block after:h-0 after:max-w-[var(--fit-share,0px)] after:overflow-hidden after:invisible after:wrap-normal after:content-[attr(data-fit)]';

/**
 * `--fit-share`, set on a table that fits its box: an equal split, between the
 * columns beside the name, of what the name's floor, the cells' padding
 * (`1.5rem` each) and the chevron column leave of the box. The name's floor is
 * counted at `28cqw`, the larger it can be, so the shares and the floors never
 * add up to more than the box. A table with no name splits the whole box.
 * Spelled out per column count, because Tailwind finds a class only where it is
 * written whole; a table of more than six columns is blocks at every width and
 * has no columns to share.
 *
 * The chevron column is counted only when the rows open (`FIT_CHEVRON`, which
 * sets `--fit-chevron` to `EXPAND_COLUMN`). It used to be reserved whether or
 * not they did, so a table whose rows cannot open, as an invoice's lines of a
 * name and two numbers, took a part of a chevron column that was not there
 * from every column beside the name, and on a 375px phone, where the chevron
 * is 3.25rem, its header "Quantity" broke as "Quantit" over "y".
 *
 * A fitting table whose rows cannot open sets it to nothing (`FIT_NO_CHEVRON`)
 * rather than leaving it unset: a custom property inherits, and a table drawn
 * inside an open row's record is a descendant of the outer table, which does
 * open, so an unset variable would hand the inner table the outer one's
 * chevron and take it from the inner columns' share.
 */
const FIT_CHEVRON = '[--fit-chevron:var(--expand-column,2rem)]';
const FIT_NO_CHEVRON = '[--fit-chevron:0px]';
const FIT_SHARE_BESIDE_NAME: Readonly<Record<number, string>> = {
  2: '[--fit-share:calc(72cqw_-_3rem_-_var(--fit-chevron,0px))]',
  3: '[--fit-share:calc((72cqw_-_4.5rem_-_var(--fit-chevron,0px))/2)]',
  4: '[--fit-share:calc((72cqw_-_6rem_-_var(--fit-chevron,0px))/3)]',
  5: '[--fit-share:calc((72cqw_-_7.5rem_-_var(--fit-chevron,0px))/4)]',
  6: '[--fit-share:calc((72cqw_-_9rem_-_var(--fit-chevron,0px))/5)]',
};
const FIT_SHARE_WITHOUT_NAME: Readonly<Record<number, string>> = {
  1: '[--fit-share:calc(100cqw_-_1.5rem_-_var(--fit-chevron,0px))]',
  2: '[--fit-share:calc((100cqw_-_3rem_-_var(--fit-chevron,0px))/2)]',
  3: '[--fit-share:calc((100cqw_-_4.5rem_-_var(--fit-chevron,0px))/3)]',
  4: '[--fit-share:calc((100cqw_-_6rem_-_var(--fit-chevron,0px))/4)]',
  5: '[--fit-share:calc((100cqw_-_7.5rem_-_var(--fit-chevron,0px))/5)]',
  6: '[--fit-share:calc((100cqw_-_9rem_-_var(--fit-chevron,0px))/6)]',
};

/**
 * A header's text, free to wrap after each `_`. In `studio` a header is the
 * identifier the author wrote (`checked_on`, `unit_price_differs_from_po`),
 * whose words are joined by underscores rather than spaces, and a header that
 * wraps only between words would otherwise hold the whole identifier on one
 * line. `<wbr>` adds the break and nothing to the text, so the header still
 * reads, copies and is named exactly as written. In `app` a header is a
 * humanised name or an authored title, whose words are spaced already, so it
 * is left as it is.
 */
function identifierWords(label: string): React.ReactNode {
  const words = label.split('_');
  if (words.length === 1) return label;
  return words.map((word, index) =>
    index === words.length - 1 ? (
      word
    ) : (
      <Fragment key={index}>
        {word}_<wbr />
      </Fragment>
    ),
  );
}

/**
 * The text a cell's word floor is laid out from: what a text or number cell
 * shows, the same string its tooltip carries. Anything else - a date, a yes or
 * no, a count, chips, a file - gets no copy on the cell; chips carry their own,
 * one per chip (`CHIP_FLOOR`).
 */
function cellWords(
  column: RunField,
  cell: unknown,
  presentation: FieldPresentation,
  numberLocale: string,
  cents: boolean,
) {
  return typeof cell === 'string' || typeof cell === 'number'
    ? cellTitle(column, cell, presentation, numberLocale, cents)
    : undefined;
}

/**
 * Whether a cell under `tableLayout="stack"` shows the start of its value and
 * leaves the rest to the open row, as a cell cut at one line does without the
 * option. Text a cell can only start: prose, unbounded text, a record named by
 * its text. Never the name, which is shown whole in every table, and never a
 * list or a file, whose cells are chips, a count or a file's own line.
 */
function clampsInStack(column: RunField, name: RunField | undefined): boolean {
  if (column === name || fitsACellWhole(column)) return false;
  return column.kind !== 'list' && !isFileField(column);
}

/**
 * Whether a column is GUARANTEED to fit its cell — a stronger question than
 * `isInlineColumn`, and the one the expand toggle is keyed on.
 *
 * The two came apart the first time a real method was rendered. `text` is the
 * standard's "short single-line string", so it was treated as always-fitting and
 * a table of nothing but `text` columns got no toggle at all. But *short* is not
 * a property the kind carries: a `text` node is bounded only when the author
 * wrote `max_length`, and an unbounded one is a slot a model will happily fill
 * with three sentences — which is exactly what `gaps` and `overall_assessment`
 * hold in the CV corpus. The cell then truncated with no way to read the rest,
 * which is the one outcome a result view must not produce.
 *
 * So the guarantee is read from the CONSTRAINT rather than assumed from the
 * kind. A boolean, a date, a number and an enum are bounded by what they are; a
 * `text` is bounded when it says so. Everything else may be long, and its row
 * gets a toggle. Still descriptor-driven — no value is measured, so a table's
 * shape does not change with the data it happens to be showing.
 *
 * A `native.Date` member is a date too, although its node is an `object`: a
 * cell reads it as one compact date (`RecordSummary`), whole. And a list fits
 * only when its cell shows the entries at all, which is when they are chips; a
 * list of anything else is a count in its cell, and its entries are in the
 * row's detail however short each one is.
 */
function fitsACellWhole(field: RunField): boolean {
  switch (field.kind) {
    case 'boolean':
    case 'date':
    case 'number':
    case 'enum':
      return true;
    case 'text':
      return field.maxLength !== undefined && field.maxLength <= CELL_LENGTH_LIMIT;
    case 'object':
      return isNativeDateNode(field);
    case 'list':
      return isInlineColumn(field) && fitsACellWhole(field.item);
    default:
      return false;
  }
}

/**
 * How wide a table's column of positions is, from the longest one it shows: a
 * folded gap's range (`105–120`) as well as a number. The mono face at 12px is
 * about 0.46rem a character, beside the cell's own padding.
 */
function positionColumnWidth(entries: readonly ListEntry[]): string {
  const longest = Math.max(1, ...entries.map(({ position }) => position.length));
  return `${(longest * 0.46 + 1.25).toFixed(2)}rem`;
}

/**
 * A list of records, as the table it is — with the rest of each record one click
 * away.
 *
 * **Every record list is a table now**, including the ones carrying prose and
 * the ones carrying more records. The old answer was to fall back to a card per
 * entry, and it was the wrong trade: a table is how you READ a list of records —
 * scannable, aligned, one row each — and giving that up over the widest column
 * loses it for every other column too.
 *
 * What a table genuinely cannot do is hold a paragraph or a nested structure in
 * a cell. So it does not try: the cell shows the first line (or how many entries
 * there are), and the row expands to a full rendering of the record underneath —
 * the same stacked layout a card used, arriving only when asked for. That keeps
 * the scannable shape and loses nothing, which the fallback could not claim.
 *
 * The toggle appears only when a row HAS more to show; a table of short scalars
 * of nothing but bounded scalars — numbers, dates, enums, `max_length` text —
 * gets no column of chevrons that reveal nothing. Bounded is read from the
 * descriptor's constraint rather than assumed from the kind; see
 * `fitsACellWhole` for why that distinction had to be made.
 *
 * **A record wider than the host's budget shows the top of a ranking** — its
 * name, then the values that fit a cell whole — and a row opens whenever a
 * column is hidden, because the open row is the whole record. See
 * `chooseColumns`.
 */
function ObjectTable({
  columns,
  element,
  entries,
  items,
  missing,
  label,
  aggregates,
}: {
  /** Every field the element declares; the table shows the ones it chooses. */
  columns: readonly RunField[];
  /** The element descriptor, used to render an expanded row in full. */
  element: RunField;
  /** The rows: a record each, or a gap in its place. */
  entries: readonly ListEntry[];
  /** The records alone, which a column's figures are read over. */
  items: readonly unknown[];
  /** How many records are missing. Any at all, and every row shows its position. */
  missing: number;
  /** Names the scroll region, so a screen reader says which table it is. */
  label: string;
  /** The totals and averages the element's fields ask for (`columnAggregates`). */
  aggregates: readonly ColumnAggregate[];
}) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const budget = useTableColumns();
  const layout = useTableLayout();
  const box = useTableBox();
  const inStructure = use(InStructureContext);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(scrollerRef);
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set());
  const [viewportWidth, setViewportWidth] = useState<number>();
  const { shown, hidden, name } = chooseColumns(columns, budget);
  // A hidden column is more to show, exactly as a clipped cell is: the open row
  // renders the whole record, so nothing the budget leaves out is lost. The
  // name is left out of the clipped-cell half, because it wraps and is never
  // clipped: a record whose only long field is its name has nothing more to
  // show, and a chevron opening onto the same values is chrome, not a feature.
  const canExpand =
    hidden > 0 || shown.some((column) => column !== name && !fitsACellWhole(column));
  // Under `tableLayout="stack"` the table fits its box, as a table that wraps
  // or as blocks, so there is no scroll for any of the scroller's machinery to
  // serve. `stacked` is what turns it into blocks, and when.
  const fits = layout === 'stack';
  const stacking = fits ? stackingFor(shown.length, canExpand) : 'never';
  const stacked = stacking === 'never' ? undefined : STACKED[stacking];
  // The share a column beside the name may claim for its values' longest word,
  // and whether a value cell has a word floor at all: only while it can be a
  // table that fits, and never the name, which keeps its own floor.
  const nameShown = name !== undefined && shown.includes(name);
  const fitShare = fits
    ? (nameShown ? FIT_SHARE_BESIDE_NAME : FIT_SHARE_WITHOUT_NAME)[shown.length]
    : undefined;
  const floorsWords = (column: RunField) => fitShare !== undefined && column !== name;
  // The table's foot: the totals and averages of the columns it shows, each
  // under its own. One the budget hides has no column to stand under, so it is
  // named in the strip below the table rather than lost.
  const foot = footRows(aggregates.filter(({ field }) => shown.includes(field)));
  const unplaced = aggregates.filter(({ field }) => !shown.includes(field));
  // The column of positions, which a table has only while a record is missing.
  // Its width is stated, because what is pinned to the visible width beside it
  // (a gap's words, an open row) takes it off.
  const positionWidth = missing > 0 ? positionColumnWidth(entries) : undefined;
  const withCents = new Set(shown.filter((column) => columnHasCents(column, items, aggregates)));

  // The width of what is VISIBLE, not of the table.
  //
  // An expanded row is a cell spanning every column, so it inherits the table's
  // width - and the table is deliberately wider than its container whenever the
  // columns do not fit. Left alone, the detail then runs off into the scroll: a
  // paragraph readable only by scrolling sideways, which is the failure the
  // expansion exists to avoid. Measuring the scroller and pinning the detail to
  // it makes the panel stay put while the columns above it scroll. A table that
  // fits its box is never wider than it, so it has nothing to measure.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || fits) return;
    const measure = () => setViewportWidth(scroller.clientWidth);
    measure();
    // Guarded rather than assumed: a host rendering on the server, or a test
    // environment without the API, gets a detail that simply wraps at the
    // table's width instead of a component that throws.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [fits]);

  // Whether a table that fits its box is wider than it after all. Its values
  // wrap, so only its headers can make it so: a header never breaks inside a
  // word, and a box too narrow for every header's longest word beside the
  // name's floor lets the table scroll inside it rather than split one. A
  // scroll is then a place a keyboard must reach, so the box takes focus for as
  // long as it overflows, and only then. Measured, because only the browser
  // knows a word's width; what it decides is a tab stop, never the table's
  // shape, so a server and the first paint render the same table.
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !fits) return;
    const measure = () => setOverflows(scroller.scrollWidth > scroller.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    // The table too: a row opening, or a host's new rows, changes what the box
    // holds without changing the box.
    const content = scroller.firstElementChild;
    if (content) observer.observe(content);
    return () => observer.disconnect();
  }, [fits]);

  const toggle = (index: number) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    // `min-w-full` rather than `w-full`, and a floor under each cell: with
    // `w-full` the table is pinned to the container's width, so twelve columns
    // do not overflow - they crush, and a reading's date wraps onto four lines.
    // A floor makes the table wider than the panel instead, which is what the
    // scroller is for.
    //
    // A scrollable region must be reachable by keyboard. A table of values has
    // nothing to tab to, so the region itself takes focus; without `tabIndex` the
    // columns past the fold are reachable with a mouse and by no other means,
    // which the a11y gate catches as `scrollable-region-focusable`. The name
    // makes the focus stop announce itself rather than being a silent one.
    //
    // `group` rather than `region`, and that is not a detail: `region` is a
    // LANDMARK, so every table would enter the document's landmark list, and two
    // of them with the same name - which is what a result rendered twice, or a
    // structure holding two lists, produces - is `landmark-unique`. A group is
    // named without claiming to be a section of the page.
    //
    // Under `tableLayout="stack"` the box is the SIZE CONTAINER its stacking
    // rules query, so the table answers to its own width rather than the
    // viewport's, and it takes no focus while nothing scrolls, since the stop
    // would have nothing to do. It still clips to its rounded border, and takes
    // focus again only while its headers' words or a total make it overflow
    // (`overflows`).
    <>
      {/* A table wider than its box scrolls inside it, with a soft shadow on
          each side that hides more (`ScrollEdgeShadows`), so a reader sees
          there is more that way before scrolling. A table that fits its box
          has nothing hidden, and shows neither. */}
      <div className="relative">
        <div
          ref={scrollerRef}
          role="group"
          aria-label={label}
          {...(fits && !overflows ? {} : { tabIndex: 0 })}
          data-table-box={box.name}
          {...(inStructure ? { 'data-in-structure': '' } : {})}
          className={cn(
            'overflow-x-auto',
            box.className,
            focusOutlineInsetClass,
            EXPAND_COLUMN_WIDTH,
            fits && '@container',
          )}
        >
          {/* `w-full` BESIDE `min-w-full`, not instead of it. `min-w-full` alone
          left the table content-sized whenever the columns were narrower than
          the panel, so the header band and every row rule stopped mid-box with
          empty bordered space to their right - the table looked half-drawn. The
          pair fixes that without giving up the overflow this scroller exists
          for: `width` and `min-width` agree at 100% while the content is narrow,
          and once the columns need more than that, auto table layout grows past
          both rather than crushing them (headers are `whitespace-nowrap` and
          cells `truncate`, so nothing wraps to buy the space back). A table
          that fits its box wraps instead, so it grows past either only when
          its headers' longest words do not fit beside one another. */}
          <table
            className={cn(
              'w-full min-w-full border-collapse text-[13px]',
              stacked?.table,
              fitShare,
              fitShare !== undefined && (canExpand ? FIT_CHEVRON : FIT_NO_CHEVRON),
            )}
            // The positions take their width from the columns' shares, as the
            // chevron does.
            {...(positionWidth !== undefined && fitShare !== undefined
              ? {
                  style: {
                    '--fit-chevron': canExpand
                      ? `calc(${EXPAND_COLUMN} + ${positionWidth})`
                      : positionWidth,
                  } as React.CSSProperties,
                }
              : {})}
          >
            {/* Gone while the rows are blocks: each value then carries its own
            label, so the header row would only repeat them out of place. */}
            <thead className={stacked?.head}>
              {/* A filled band, not a hairline. The header is the one row that is
              not data, and on a long list the reader scrolls it out of sight and
              back; a rule alone leaves it reading as the first entry. `bg-muted`
              rather than a literal grey so it follows the host's light and dark
              palettes - the same token the rest of the kernel's surfaces use. */}
              <tr className="border-b border-border bg-muted text-left">
                {positionWidth !== undefined && (
                  <th
                    scope="col"
                    style={{ width: positionWidth }}
                    className="py-2 pr-1 pl-3 font-mono text-[12px] font-medium text-muted-foreground"
                  >
                    <span aria-hidden>#</span>
                    <span className="sr-only">{s.positionColumn}</span>
                  </th>
                )}
                {/* Named, not empty: a header cell with no text is `empty-table-header`
                to an auditor and an unlabelled column to a screen reader. The
                name is visually hidden because the chevron below it is the whole
                affordance a sighted reader needs. */}
                {canExpand && (
                  <th scope="col" style={{ width: EXPAND_COLUMN }} className="px-1">
                    <span className="sr-only">{s.rowDetailsColumn}</span>
                  </th>
                )}
                {shown.map((column) => (
                  <th
                    key={column.name}
                    scope="col"
                    className={cn(
                      // One line, or, in a table that fits its box, wrapped between
                      // words and never inside one: "Quantity" over three digits is
                      // a header, "Quantit" over "y" is damage. So a header's
                      // longest word is its column's floor, with no share capping
                      // it, as a value's is capped: a header's words are the label
                      // the descriptor states, not a payload's token of any length.
                      // Where the box cannot hold every header's longest word, the
                      // table scrolls inside it (see `overflows`).
                      fits ? 'wrap-normal' : 'whitespace-nowrap',
                      'px-3 py-2 text-[12px] font-semibold text-foreground',
                      column.kind === 'number' && (stacked ? stacked.numberCell : 'text-right'),
                      presentation === 'app' ? undefined : 'font-mono',
                    )}
                  >
                    {/* What the column is, once, on the header: its name in the
                    method, its type and its authored description, worth having
                    and not worth repeating under every value. */}
                    <DescribedColumn field={column}>
                      {presentation === 'studio'
                        ? identifierWords(fieldLabel(column.title, column.name, presentation))
                        : fieldLabel(column.title, column.name, presentation)}
                    </DescribedColumn>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={stacked?.body}>
              {entries.map((entry) => {
                const index = entry.index;
                if (entry.gap) {
                  return (
                    <tr
                      key={index}
                      className={cn(
                        'border-b border-border/60 last:border-b-0',
                        stacked?.row,
                        canExpand && stacked?.rowWithToggle,
                      )}
                    >
                      <td className={cn('py-2 pr-1 pl-3 align-top', stacked?.gapPosition)}>
                        <ItemPosition position={entry.position} />
                      </td>
                      <td
                        colSpan={shown.length + (canExpand ? 1 : 0)}
                        className={cn('p-0 align-top', stacked?.gapCell)}
                      >
                        {/* Whole in view however far the table scrolls: pinned to
                            the box's edge and as wide as what is visible, as an
                            open row is. */}
                        <div
                          className={cn(
                            !fits && 'sticky left-0',
                            'px-3 py-2',
                            stacked?.detailInner,
                          )}
                          {...(viewportWidth && !fits
                            ? { style: { width: `calc(${viewportWidth}px - ${positionWidth})` } }
                            : {})}
                        >
                          <ListGap form="row" absence={entry.absence} count={entry.count} />
                        </div>
                      </td>
                    </tr>
                  );
                }
                const item = entry.item;
                // Open only while there is a toggle to close it with. The host may
                // raise the budget while a row is open, and a row whose columns
                // then all fit would otherwise stay open with no chevron at all.
                const isOpen = canExpand && expanded.has(index);
                return (
                  <ResultAt key={index} segment={String(index)}>
                    <tr
                      className={cn(
                        'border-b border-border/60 last:border-b-0',
                        stacked?.row,
                        canExpand && stacked?.rowWithToggle,
                      )}
                    >
                      {positionWidth !== undefined && (
                        <td className={cn('py-1.5 pr-1 pl-3 align-top', stacked?.position)}>
                          <ItemPosition position={entry.position} />
                        </td>
                      )}
                      {canExpand && (
                        <td className={cn('px-1 pt-px align-top', stacked?.toggle)}>
                          <button
                            type="button"
                            onClick={() => toggle(index)}
                            aria-expanded={isOpen}
                            aria-label={s.toggleRowDetails(index + 1)}
                            className={TOGGLE}
                          >
                            {isOpen ? (
                              <ChevronDown aria-hidden className="size-3.5" />
                            ) : (
                              <ChevronRight aria-hidden className="size-3.5" />
                            )}
                          </button>
                        </td>
                      )}
                      {/* OPEN: the row BECOMES the record. It used to keep its
                      truncated cells and grow a second row underneath, which
                      showed every value twice — clipped above, whole below —
                      and left the reader scrolling sideways through the clipped
                      copy of what they had just opened. A row is one thing, so
                      opening it replaces it rather than annotating it.

                      Column alignment is what that costs, and only while a row
                      is open: an open row is not being scanned against its
                      neighbours, it is being read. */}
                      {isOpen ? (
                        <td
                          colSpan={shown.length}
                          className={cn('bg-card/40 p-0', stacked?.detail)}
                        >
                          <div
                            className={cn(
                              !fits && 'sticky left-0',
                              'px-3.5 py-3',
                              stacked?.detailInner,
                            )}
                            {...(viewportWidth && !fits
                              ? {
                                  style: {
                                    // Minus the chevron column: this cell starts
                                    // after it, so pinning it to the FULL visible
                                    // width pushes its right edge that far past the
                                    // scroller. See `EXPAND_COLUMN`.
                                    // The positions' column, too.
                                    width: canExpand
                                      ? `calc(${viewportWidth}px - ${EXPAND_COLUMN}${positionWidth === undefined ? '' : ` - ${positionWidth}`})`
                                      : viewportWidth,
                                  },
                                }
                              : {})}
                          >
                            {/* Inside the row's own `ResultAt`, so a file in the
                            record is placed at this entry's index; and out of
                            the host's panel, as far as a table in it knows,
                            since the outer table is what frames it. */}
                            <PanelEnvOverride
                              downloads={undefined}
                              tableLayout={undefined}
                              framed={false}
                            >
                              <ResultField field={element} value={item} hideLabel />
                            </PanelEnvOverride>
                          </div>
                        </td>
                      ) : (
                        shown.map((column) => {
                          const cell =
                            typeof item === 'object' && item !== null
                              ? ownProp(item as Record<string, unknown>, column.name)
                              : undefined;
                          const columnLabel = fieldLabel(column.title, column.name, presentation);
                          const cents = withCents.has(column);
                          const face = columnFace(column);
                          const words = floorsWords(column)
                            ? cellWords(column, cell, presentation, s.numberLocale, cents)
                            : undefined;
                          return (
                            <td
                              key={column.name}
                              {...(words === undefined ? {} : { 'data-fit': words })}
                              className={cn(
                                'px-3 py-1.5 align-top',
                                // A column of numbers aligns right, so its digits
                                // line up, while the table is a table.
                                column.kind === 'number' &&
                                  (stacked ? stacked.numberCell : 'text-right'),
                                floorsWords(column) && cn(WORD_FLOOR, face.floor),
                                stacked?.cell,
                              )}
                            >
                              {/* The column's header, said again beside its value
                              once the header row is gone, and hidden while the
                              table is a table.

                              What the header says goes with it only when the
                              column has a description and the row cannot open. A row that opens shows the
                              record, which carries every description, so its
                              label stays plain text: a tooltip there would be a
                              tab stop per value for something one click away.
                              A row that cannot open has no other way to it once
                              the header is hidden, and a description nobody can
                              reach on a phone is the worse failure. The hidden
                              label takes no focus, so a table that is still a
                              table gains no tab stop. */}
                              {stacked && (
                                <span
                                  className={cn(
                                    'hidden text-[12px] text-muted-foreground wrap-anywhere',
                                    presentation === 'app' ? undefined : 'font-mono',
                                    stacked.label,
                                  )}
                                >
                                  {canExpand || !column.description ? (
                                    columnLabel
                                  ) : (
                                    <DescribedColumn field={column}>{columnLabel}</DescribedColumn>
                                  )}
                                </span>
                              )}
                              {/* One line per cell, and a cap on how wide one may push
                            the column. Wrapping is what a `w-full` table does
                            instead of overflowing, and it is the worse failure: a
                            date broken over two lines to save a scrollbar. The
                            cap stops the opposite failure - one long label making
                            a 200-character column - and the full value is a click
                            or a hover away.

                            A record's NAME is the one cell that wraps, in every
                            table, and the one with no cap. It is what a reader
                            identifies a row by, and a name cut at the cap is the
                            fault this rule was built for. It wraps ANYWHERE, and
                            that is what lets it wrap at all when a name is one
                            long token - an address, an identifier. Auto table
                            layout sizes a column by its cell's narrowest width,
                            and only `overflow-wrap: anywhere` counts the breaks
                            inside a word toward it: `break-word` breaks the
                            token on screen but still measures it whole, so the
                            table grew as wide as the name's longest word. Wrapped
                            anywhere, the cell cannot push the table wider, so a
                            cap has nothing to stop there and the name takes the
                            width the panel leaves it. Wrapping also makes it the
                            one column that can give width back, so auto table
                            layout squeezes it first when the panel is narrow -
                            into a ribbon, but for the floor under it, which is
                            the chip column's floor for the same reason.
                            `[&>span]` reaches the value's own span, which is
                            `whitespace-nowrap` in every cell: only this caller
                            knows the name may wrap.

                            A table that fits its box gives every cell the
                            name's treatment instead, with no cap and a floor
                            that is a share of the box (`FIT_CELL`, the name's
                            larger), and shows the start of a text it can only
                            start in three lines rather than one. */}
                              <div
                                className={cn(
                                  fits
                                    ? column === name
                                      ? FIT_NAME
                                      : cn(FIT_CELL, clampsInStack(column, name) && 'line-clamp-3')
                                    : cn(
                                        'max-w-[44ch]',
                                        column === name
                                          ? inStructure
                                            ? // Inside a structure, a name wraps
                                              // between its words and never
                                              // inside one, and the table
                                              // scrolls for the rest.
                                              'min-w-[16ch] wrap-break-word [&>span]:whitespace-normal'
                                            : 'max-w-none min-w-[16ch] wrap-anywhere [&>span]:whitespace-normal'
                                          : column.kind === 'list' && isInlineColumn(column)
                                            ? 'min-w-[16ch]'
                                            : 'truncate',
                                      ),
                                  face.cell,
                                )}
                                {...(typeof cell === 'string' || typeof cell === 'number'
                                  ? {
                                      title: cellTitle(
                                        column,
                                        cell,
                                        presentation,
                                        s.numberLocale,
                                        cents,
                                      ),
                                    }
                                  : {})}
                              >
                                <ResultAt segment={column.name}>
                                  <LeafValue field={column} value={cell} compact cents={cents} />
                                </ResultAt>
                              </div>
                            </td>
                          );
                        })
                      )}
                    </tr>
                  </ResultAt>
                );
              })}
            </tbody>
            {/* Each total under its own column, the row named in the first one. As
            blocks, the row is a block like the others, keeping only the cells
            that hold something. */}
            {foot.length > 0 && (
              <tfoot
                data-aggregates=""
                className={cn('border-t border-border bg-muted', stacked?.body)}
              >
                {foot.map(({ rule, values }) => (
                  <tr
                    key={rule}
                    className={cn(
                      'border-b border-border/60 text-left font-semibold text-foreground last:border-b-0',
                      stacked?.row,
                      canExpand && stacked?.rowWithToggle,
                    )}
                  >
                    {positionWidth !== undefined && <td className={stacked?.head} />}
                    {canExpand && <td className={stacked?.head} />}
                    {shown.map((column, index) => {
                      const value = values.get(column);
                      const rowName = index === 0 ? aggregateRuleName(rule, missing, s) : undefined;
                      if (column.kind !== 'number' || value === undefined) {
                        return rowName === undefined ? (
                          <td key={column.name} className={stacked?.head} />
                        ) : (
                          <th
                            key={column.name}
                            scope="row"
                            className={cn('px-3 py-2 align-top font-semibold', stacked?.cell)}
                          >
                            {rowName}
                          </th>
                        );
                      }
                      // A table whose first column is itself a total has no empty
                      // cell to name the row in, so that cell is the row's header
                      // and holds the word beside the figure.
                      const FootCell = rowName === undefined ? 'td' : 'th';
                      return (
                        <FootCell
                          key={column.name}
                          {...(rowName === undefined ? {} : { scope: 'row' })}
                          data-aggregate={rule}
                          className={cn(
                            'px-3 py-2 align-top font-semibold',
                            stacked ? stacked.numberCell : 'text-right',
                            stacked?.cell,
                          )}
                        >
                          {stacked && (
                            <span
                              className={cn(
                                'hidden text-[12px] font-normal text-muted-foreground wrap-anywhere',
                                presentation === 'app' ? undefined : 'font-mono',
                                stacked.label,
                              )}
                            >
                              {fieldLabel(column.title, column.name, presentation)}
                            </span>
                          )}
                          {/* Never `FIT_CELL`, in a table that fits its box: a
                          total is wider than the amounts above it, and one
                          broken inside its digits is misread. The space is
                          where the word and the figure part when they must. */}
                          <div className={columnFace(column).cell}>
                            {rowName !== undefined && `${rowName} `}
                            <NumberText
                              field={column}
                              value={value}
                              cents={withCents.has(column)}
                            />
                          </div>
                        </FootCell>
                      );
                    })}
                  </tr>
                ))}
              </tfoot>
            )}
          </table>
        </div>
        {!fits && <ScrollEdgeShadows edges={edges} />}
      </div>
      <AggregateRow aggregates={unplaced} missing={missing} />
    </>
  );
}

/**
 * A `native.Composite` — its members, named, each rendered as what it is.
 *
 * ## Why this one reads the value, when nothing else here does
 *
 * Every other layout in this file is decided by the descriptor, and that rule
 * is load-bearing. This arm is the documented exception, and the reason is that
 * there is nothing to read: a composite declares no members, so the standard's
 * own honest answer is `kind: "unknown"` with a payload schema of
 * `{additionalProperties: true}` and no properties. Both are true. The
 * standard's note on `unknown` says a renderer then "falls back to raw entry
 * against the contract's `json_schema`" — and that schema says *any object*.
 *
 * So the descriptor has abdicated, deliberately, and the choice left is between
 * printing the whole thing as a JSON blob and reading the members as the
 * `StuffContent`s they are BY DEFINITION. A composite is a named composition of
 * contents; that is not a guess about this payload, it is what the concept
 * means.
 *
 * ## And the readers are the standard's, not sniffing
 *
 * `readHtmlContent`, `readDateContent`, `readDocumentContent` and the rest
 * already exist and are already payload readers — elsewhere in this file the
 * DESCRIPTOR chooses which one to call. Here nothing can, so a member's record
 * is read as a content model only when every member it holds is one that model
 * declares (`readMemberContent`), and a member that matches none is shown raw.
 * What that costs is precision on a member whose content model this version
 * does not know; what it buys is that a composite of two summaries reads as two
 * summaries instead of forty lines of escaped JSON, while a structure that
 * happens to carry a `date`, a `url` or a `text` keeps every other member.
 *
 * A bare string is text and a bare array is a list. A record holding only
 * `inner_html` and `css_class` is a page, only a date's members a date, only an
 * image's a picture, only a recording's or a document's a file, only `items` a
 * list and only `text` a text; a picture, a recording and a document share
 * their `url`, so the media type decides between them when the record holds
 * only the members they share. A
 * list whose entries are all records none of those claim is a list of
 * structures, and is drawn as a table.
 */
function CompositeValue({ members }: { members: readonly CompositeMember[] }) {
  // A member's name is the identifier the method composed it under. A builder
  // reads it as written, in mono, as every other identifier in `studio`; a
  // method app's reader has never seen the bundle, and reads it in words, as a
  // field's label reads in `app`.
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  return (
    <div className="space-y-3">
      {members.map((member) => {
        const label = isApp ? humanizeFieldName(member.name) : member.name;
        // A member that is a text heading itself is named by that heading in
        // `app`, and its name is said rather than drawn, as a text field's
        // label is in `ResultNode`'s leaf arm.
        const text = memberText(member.value);
        const headed = isApp && text !== undefined && opensWithHeading(text);
        return (
          <div key={member.name} className="space-y-1">
            <span
              className={cn(
                'font-semibold text-foreground',
                isApp ? 'text-[13.5px]' : 'font-mono text-[12px]',
                headed && 'sr-only',
              )}
            >
              {label}
            </span>
            <NativeValue value={member.value} label={label} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * One content of unknown model, rendered as the most specific thing it matches.
 *
 * Only reachable from `CompositeValue` — see that component for why reading a
 * value is allowed there and nowhere else in this file. `label` is the name the
 * member is shown under, which a table drawn here is named by.
 */
function NativeValue({ value, label }: { value: unknown; label: string }) {
  // Above the early returns: a hook after one would run conditionally.
  const s = useFieldStrings();
  const resolve = useResolveUrl();
  const resolveAudioCopy = useResolveAudioCopy();
  const readReason = useReadAbsenceReason();
  if (value === null || value === undefined || value === '') return <Absent />;
  // A part the run left absent. No concept can declare `_absent`, so the mark
  // is safe to read where no descriptor says what the part is.
  if (isGap(value)) {
    const absence = readAbsence(value as Record<string, unknown>, readReason);
    return <ListGap form="row" absence={absence} count={1} />;
  }
  // A bare string names no model, and is text: read as a date, a member that
  // is one printed Markdown as a line.
  if (typeof value === 'string') return <Markdown text={value} />;
  // A plural member rendered raw, as a plural result can arrive.
  if (Array.isArray(value)) return <NativeList items={value} label={label} />;
  if (!isRecord(value)) return <Scalar value={value} />;

  const content = readMemberContent(value);
  switch (content?.model) {
    case 'html':
      // A composite member carries no file controls, as its download carries none.
      return <HtmlPreview content={content.html} downloadPdf={false} />;
    case 'date':
      return <span className="text-[13px] text-foreground">{formatDateContent(content.date)}</span>;
    case 'image':
      // Drawn, as an image result is, rather than named as a link to a file.
      return <ImageValue value={value} downloadable={false} />;
    case 'document':
      // Linked at the URL a `document` result is, as a recording member is
      // below: a stored file, or a recording that states no audio type and so
      // reads as a file, is not left unlinked under its storage reference.
      return (
        <FileRef
          url={paintableUrl(content.document, resolve) ?? content.document.url}
          label={fileLabel(content.document.url, content.document.filename, s)}
          storageUrl={content.document.url}
          {...(content.document.mimeType !== undefined
            ? { mimeType: content.document.mimeType }
            : {})}
          {...(content.document.filename !== undefined
            ? { filename: content.document.filename }
            : {})}
        />
      );
    case 'audio': {
      // Named as its file, with no file controls, and linked at the URL an
      // `audio` result is: the host's resolver first, then `public_url`, so a
      // stored recording is not left unlinked (`paintable`). Under it the
      // player, and for a generated speech the label and the text it read, as
      // for an `audio` result: a member's speech says its voice is generated
      // too, under the same plain "name · length · size" line, with its URL to
      // copy at the end, the one way to the file a member has, since it has no
      // download and the whole-result download does not reach inside a composite.
      const audio = content.audio;
      const playable = paintableUrl(audio, resolve);
      const audioLabel = fileLabel(audio.url, audio.filename, s);
      const askCopy = resolveAudioCopy?.(audio.url, {
        filename: audio.filename,
        mimeType: audio.mimeType,
      });
      return (
        <AudioResult
          key={audio.url}
          fileActions={
            <FileActions
              copy={{ url: playable ?? audio.url, storageUrl: audio.url }}
              file={undefined}
            />
          }
          fileLine={
            <FileRef
              url={playable ?? audio.url}
              label={audioLabel}
              storageUrl={audio.url}
              {...(audio.mimeType !== undefined ? { mimeType: audio.mimeType } : {})}
              {...(audio.filename !== undefined ? { filename: audio.filename } : {})}
            />
          }
          src={playable}
          {...(askCopy ? { askCopy } : {})}
          name={audioLabel}
          {...(audio.title?.trim() ? { title: audio.title.trim() } : {})}
          {...(audio.durationSeconds !== undefined
            ? { durationSeconds: audio.durationSeconds }
            : {})}
          {...(audio.sourceText !== undefined ? { sourceText: audio.sourceText } : {})}
        />
      );
    }
    case 'list':
      // A plural member in the `ListContent` envelope, as the runner hydrates one.
      return <NativeList items={content.items} label={label} />;
    case 'text':
      return content.text === '' ? <Absent /> : <Markdown text={content.text} />;
    case undefined:
      // A record no content model claims, a structure's or one that carries a
      // model's member beside members of its own: shown whole, never with the
      // members a model does not declare dropped.
      // One made of other parts keeps their gaps, each told on one line.
      return <UndescribedValue value={value} compact={false} />;
  }
}

/**
 * The text `NativeValue` typesets as Markdown for a member, or `undefined`
 * for a member it draws as anything else: the same two arms, a bare string and
 * a record the text model claims, so `CompositeValue` asks whether a member
 * heads itself of exactly the text that will be drawn.
 */
function memberText(value: unknown): string | undefined {
  if (typeof value === 'string') return value === '' ? undefined : value;
  if (!isRecord(value)) return undefined;
  const content = readMemberContent(value);
  return content?.model === 'text' && content.text !== '' ? content.text : undefined;
}

/** A composite member that is a list: a table of structures, or one content per line. */
function NativeList({ items, label }: { items: readonly unknown[]; label: string }) {
  const readReason = useReadAbsenceReason();
  if (items.length === 0) return <Absent />;
  const list = readUndescribedEntries(items, readReason);
  // A composite keeps the gaps of the lists it is made of.
  if (list.missing > 0) {
    if (list.held.length > 0 && list.held.every(isPlainRecord)) {
      return <RecordsTable items={list.held} entries={list.entries} label={label} />;
    }
    return (
      <NumberedLines entries={list.entries}>
        {(item) => <NativeValue value={item} label={label} />}
      </NumberedLines>
    );
  }
  // Records that are none of the content models are structures, and a list of
  // structures reads as a table, as it does wherever a descriptor states one.
  if (items.every(isPlainRecord)) return <RecordsTable items={items} label={label} />;
  return (
    // `overflow-clip` rather than `overflow-hidden`, as in `FileRows`: a list of
    // speeches holds spoken results, whose sticky band a scroll container of
    // this box's own would hold in place while the panel scrolls.
    <div className="divide-y divide-border/60 overflow-clip rounded-lg border border-border">
      {items.map((item, index) => (
        <div key={index} className="bg-card/40 px-3 py-1.5">
          <NativeValue value={item} label={label} />
        </div>
      ))}
    </div>
  );
}

/**
 * The members each content model a composite member may be declares, as the
 * runtime's models state them, never as the readers below read them: a record
 * is read as a model only when every member it holds is one of these.
 *
 * Without that rule a record was claimed by the first model whose one member
 * it carried, and every member that model does not declare was dropped: a
 * structure's `{date, amount, payee}` read as a date, `{name, url, price}` as a
 * file and `{text, score}` as a text, each losing the rest. A date also arrives
 * in the serializer's typed envelope, so its two markers are a date's members.
 */
const TEXT_MEMBERS: ReadonlySet<string> = new Set(['text']);
const DATE_MEMBERS: ReadonlySet<string> = new Set(['date', 'time', ...TYPED_SCALAR_MARKERS]);
const HTML_MEMBERS: ReadonlySet<string> = new Set(['inner_html', 'css_class']);
const DOCUMENT_MEMBERS: ReadonlySet<string> = new Set([
  'url',
  'public_url',
  'mime_type',
  'filename',
  'title',
  'snippet',
]);
const IMAGE_MEMBERS: ReadonlySet<string> = new Set([
  'url',
  'public_url',
  'source_prompt',
  'source_negative_prompt',
  'caption',
  'mime_type',
  'width',
  'height',
  'filename',
]);
const AUDIO_MEMBERS: ReadonlySet<string> = new Set([
  'url',
  'public_url',
  'mime_type',
  'filename',
  'title',
  'duration_seconds',
  'source_text',
]);
const LIST_MEMBERS: ReadonlySet<string> = new Set(['items']);

/** Whether every member the record holds is one the model declares. */
function holdsOnly(record: Record<string, unknown>, members: ReadonlySet<string>): boolean {
  return Object.keys(record).every((key) => members.has(key));
}

/** A composite member read as the content model that claims it. */
type MemberContent =
  | { model: 'html'; html: HtmlContentView }
  | { model: 'date'; date: DateContentView }
  | { model: 'image' }
  | { model: 'document'; document: DocumentContentView }
  | { model: 'audio'; audio: AudioContentView }
  | { model: 'list'; items: readonly unknown[] }
  | { model: 'text'; text: string };

/**
 * The content model a composite member's record is, read through the
 * standard's readers, or `undefined` when none claims it. The one answer both
 * `NativeValue` and `isPlainRecord` read, so a record drawn as a table row is
 * never one a member would have drawn as a content, nor the other way round.
 *
 * Each model claims a record only when the record holds nothing that model
 * does not declare and carries the member its reader requires. A picture, a
 * recording and a document all carry a `url`: a record holding a member only an
 * image declares (a caption, a prompt, a pixel size) is a picture, one holding a
 * member only a recording declares (a duration, the text spoken) is a
 * recording, and one holding only the members they share is a picture when its
 * media type is an image's, a recording when it is an audio type, and a
 * document otherwise.
 */
function readMemberContent(record: Record<string, unknown>): MemberContent | undefined {
  if (holdsOnly(record, HTML_MEMBERS)) {
    const html = readHtmlContent(record);
    if (html) return { model: 'html', html };
  }
  if (holdsOnly(record, DATE_MEMBERS)) {
    const date = readDateContent(record);
    if (date) return { model: 'date', date };
  }
  if (holdsOnly(record, IMAGE_MEMBERS)) {
    const image = readImageContent(record);
    if (
      image &&
      (!holdsOnly(record, DOCUMENT_MEMBERS) ||
        image.mimeType?.toLowerCase().startsWith('image/') === true)
    ) {
      return { model: 'image' };
    }
  }
  if (holdsOnly(record, AUDIO_MEMBERS)) {
    const audio = readAudioContent(record);
    if (
      audio &&
      (!holdsOnly(record, DOCUMENT_MEMBERS) ||
        audio.mimeType?.toLowerCase().startsWith('audio/') === true)
    ) {
      return { model: 'audio', audio };
    }
  }
  if (holdsOnly(record, DOCUMENT_MEMBERS)) {
    const document = readDocumentContent(record);
    if (document) return { model: 'document', document };
  }
  if (holdsOnly(record, LIST_MEMBERS)) {
    const items = ownProp(record, 'items');
    if (Array.isArray(items)) return { model: 'list', items };
  }
  if (holdsOnly(record, TEXT_MEMBERS)) {
    const text = ownProp(record, 'text');
    if (typeof text === 'string') return { model: 'text', text };
  }
  return undefined;
}

/**
 * A record no content model claims: a structure the composite holds, whose
 * members are values rather than a page, a date, a file, a list or a text.
 * Asked of every entry of a list before it is drawn as a table.
 */
function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value) || Object.keys(value).length === 0) return false;
  return readMemberContent(value) === undefined;
}

/**
 * A composite member that is a list of structures, as a table.
 *
 * No descriptor states the structure's fields, so the columns are its members
 * in the order the entries first state them, every entry contributing the ones
 * it adds. A column is headed by its member's name, in words in `app` and as
 * written in `studio`, like a composite member's own name. A value the entry
 * leaves out is an absence, and a nested value is read the way any member is,
 * a table in a cell named as its column is headed.
 *
 * The box scrolls sideways rather than widening the panel, like every table in
 * the result view, so it is a named, focusable group.
 */
function RecordsTable({
  items,
  entries,
  label,
}: {
  items: readonly Record<string, unknown>[];
  /** The rows of a list with gaps, whose records are `items`. */
  entries?: readonly ListEntry[];
  label: string;
}) {
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  const s = useFieldStrings();
  const box = useTableBox();
  const rows = entries ?? valueEntries(items);
  const columns: string[] = [];
  for (const item of items) {
    for (const key of Object.keys(item)) if (!columns.includes(key)) columns.push(key);
  }
  // A column's name as this presentation shows it: its header, and the name of
  // a table drawn in one of its cells, which must read as the header does.
  const columnLabel = (column: string) => (isApp ? humanizeFieldName(column) : column);
  return (
    <div
      role="group"
      aria-label={label}
      tabIndex={0}
      data-table-box={box.name}
      className={cn('overflow-x-auto', box.className, focusOutlineClass)}
    >
      <table className="min-w-full border-collapse text-[12.5px] text-foreground">
        <thead>
          <tr className="border-b border-border bg-card/40">
            {entries && (
              <th
                scope="col"
                className="w-px py-1.5 pr-1 pl-2.5 text-start align-bottom font-mono font-medium text-muted-foreground"
              >
                <span aria-hidden>#</span>
                <span className="sr-only">{s.positionColumn}</span>
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  'px-2.5 py-1.5 text-start align-bottom font-semibold',
                  !isApp && 'font-mono text-[12px]',
                )}
              >
                {columnLabel(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.index} className="border-b border-border/60 last:border-b-0">
              {entries && (
                <td className="py-1.5 pr-1 pl-2.5 align-top">
                  <ItemPosition position={row.position} />
                </td>
              )}
              {row.gap && (
                <td colSpan={columns.length} className="px-2.5 py-1.5 align-top">
                  <PinnedGap absence={row.absence} count={row.count} />
                </td>
              )}
              {(row.gap ? [] : columns).map((column) => {
                const cell = row.gap
                  ? undefined
                  : ownProp(row.item as Record<string, unknown>, column);
                return (
                  <td key={column} className="px-2.5 py-1.5 align-top">
                    {typeof cell === 'boolean' ? (
                      <Bool value={cell} />
                    ) : typeof cell === 'object' && cell !== null ? (
                      // Out of the host's panel, as far as a table in the
                      // cell knows, since this table is what frames it.
                      <PanelEnvOverride
                        downloads={undefined}
                        tableLayout={undefined}
                        framed={false}
                      >
                        <NativeValue value={cell} label={columnLabel(column)} />
                      </PanelEnvOverride>
                    ) : (
                      <Scalar value={cell} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A plain object, for the one arm that has to ask. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * A list of PROSE, as plain lines.
 *
 * `prose` is the standard's way of saying "this may be long", and `native.Text`
 * always derives to it — so this is what a list of plain strings actually is,
 * and it is the most common result list there is. Chips are wrong for it: a chip
 * containing a paragraph is a box with a paragraph in it. Cards are worse: a
 * bordered box and an index number around the word `Mercury`.
 *
 * So: the values, one per line, divided by a hairline. Nothing else — the index
 * a card carried labels nothing, because the entries of a scalar list are the
 * values.
 */
function ScalarLines({ field, items }: { field: RunField; items: readonly unknown[] }) {
  return (
    <div className="divide-y divide-border/60 overflow-hidden rounded-lg border border-border">
      {items.map((item, index) => (
        <div key={index} className="bg-card/40 px-3 py-1.5">
          <LeafValue field={field} value={item} />
        </div>
      ))}
    </div>
  );
}

/** The entries of a list nothing can be missing from: every item a value, in its place. */
function valueEntries(items: readonly unknown[]): readonly ListEntry[] {
  return items.map((item, index) => ({ gap: false, index, position: String(index + 1), item }));
}

/**
 * A list as numbered lines: what a list of values becomes when one is missing.
 *
 * Chips and bare lines carry no number, because the entries of a list of values
 * identify themselves. A missing one does not: its line says that something is
 * not there, and which one is the first thing to ask. So every line then has
 * its position, and a list nothing is missing from keeps none.
 */
function NumberedLines({
  entries,
  children,
}: {
  entries: readonly ListEntry[];
  children: (item: unknown, index: number) => React.ReactNode;
}) {
  return (
    <ol className="divide-y divide-border/60 overflow-clip rounded-lg border border-border">
      {entries.map((entry) => (
        <li key={entry.index} className="flex items-start gap-3 bg-card/40 px-3 py-1.5">
          <ItemPosition position={entry.position} className="min-w-6" />
          <div className="min-w-0 flex-1 text-[13px] leading-5">
            {entry.gap ? (
              <ListGap form="row" absence={entry.absence} count={entry.count} />
            ) : (
              children(entry.item, entry.index)
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** An item's drawing with its position before it, in a list that shows positions. */
function Placed({ position, children }: { position?: string; children: React.ReactNode }) {
  if (position === undefined) return children;
  return (
    <div className="flex items-start gap-2.5">
      <ItemPosition position={position} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/**
 * A list of IMAGES is a gallery, not a stack of cards.
 *
 * The card layout gives every entry a bordered box, an index and a label row —
 * a screenful per picture, when the picture is the entire content. A grid shows
 * them the way a person looks at images: several at once, compared side by side.
 * An entry whose URL the browser cannot paint keeps its reference, because a
 * grid of identical broken-image glyphs would be worse than the text.
 *
 * A tile opens the gallery's one viewer at its own picture, and the viewer
 * moves through the pictures the gallery can paint, in the gallery's order;
 * one it cannot paint is a name in the grid and not a stop in the viewer.
 * Each picture's controls in the viewer sit at that picture's place in the
 * result, so its download is named as the tile's own would be.
 */
function ImageGallery({
  entries,
  numbered,
}: {
  entries: readonly ListEntry[];
  /** Whether a picture is missing, so each one shows its position under it. */
  numbered: boolean;
}) {
  const s = useFieldStrings();
  // A grid of empty squares is not a gallery. When NOTHING here can be painted -
  // every URL a storage reference the host has no resolver for - the tiles carry
  // no picture, and three large blanks say less than three lines would. So the
  // layout follows what is actually showable rather than what the kind promises,
  // asked exactly as each tile asks it (`paintableUrl`, the host's resolver
  // first): a stored picture the host resolves is showable, and a gallery of
  // them is a gallery.
  const resolve = useResolveUrl();
  // The entry shown, and the tile that opened the viewer, which focus goes
  // back to when it closes whichever picture it was moved to.
  const [viewing, setViewing] = useState<{ entry: number; opener: number } | null>(null);
  const tiles = useRef(new Map<number, HTMLButtonElement>());
  const gallery = useRef<HTMLDivElement>(null);
  const pictures = entries.flatMap((held) => {
    if (held.gap) return [];
    const { item, index: entry } = held;
    const content = readImageContent(item);
    const src = content ? paintableUrl(content, resolve) : undefined;
    return content && src !== undefined ? [{ entry, item, content, src }] : [];
  });
  const shown = viewing ? pictures.findIndex((picture) => picture.entry === viewing.entry) : -1;
  // The picture shown is gone (the list changed, or the host's resolver
  // stopped answering for it): the viewer closes, and stays closed. Kept open
  // on another picture it would show one the reader did not ask for, and
  // kept in state while it cannot be drawn it would come back by itself
  // when the picture did. The same adjustment during render `LoadingImage`
  // makes when its picture changes.
  if (viewing && shown === -1) setViewing(null);
  // Where focus goes as the viewer closes: the tile that opened it, or when
  // that tile is gone the first tile left, or the gallery itself, so focus
  // never falls back to the page's body.
  const returnFocus = (opener: number) => () => {
    const first = [...tiles.current.entries()].sort(([a], [b]) => a - b)[0]?.[1];
    return tiles.current.get(opener) ?? first ?? gallery.current;
  };
  // The one element both layouts share, so focus has somewhere to land when
  // a gallery whose viewer was open becomes rows.
  const frame = (children: React.ReactNode) => (
    <div ref={gallery} tabIndex={-1} className="outline-none">
      {children}
    </div>
  );
  // A gallery every picture is missing from has nothing it failed to paint, and
  // keeps its frames.
  if (pictures.length === 0 && entries.some((entry) => !entry.gap)) {
    return frame(<FileRows entries={entries} numbered={numbered} kind="image" />);
  }
  return frame(
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
        {entries.map((entry) => {
          const index = entry.index;
          if (entry.gap) {
            return (
              <div key={index} className="space-y-1">
                <ListGap form="tile" absence={entry.absence} count={entry.count} />
                <ItemPosition position={entry.position} className="block px-2.5 text-[11.5px]" />
              </div>
            );
          }
          return (
            <div key={index} className="overflow-hidden rounded-lg border border-border bg-card/40">
              <ResultAt segment={String(index)}>
                <ImageValue
                  value={entry.item}
                  inGallery
                  {...(numbered ? { position: entry.position } : {})}
                  opener={{
                    open: () => setViewing({ entry: index, opener: index }),
                    ref: (button) => {
                      if (button) tiles.current.set(index, button);
                      else tiles.current.delete(index);
                    },
                  }}
                />
              </ResultAt>
            </div>
          );
        })}
      </div>
      {viewing && shown !== -1 && (
        <ImageViewer
          pictures={pictures.map(({ entry, item, content, src }) => ({
            src,
            name: fileLabel(src, content.filename, s),
            ...(content.caption ? { caption: content.caption } : {}),
            actions: (
              <ResultAt segment={String(entry)}>
                <ViewerFileActions value={item} src={src} />
              </ResultAt>
            ),
          }))}
          index={shown}
          onIndexChange={(position) => {
            const picture = pictures[position];
            if (picture) setViewing({ entry: picture.entry, opener: viewing.opener });
          }}
          onClose={() => setViewing(null)}
          returnFocus={returnFocus(viewing.opener)}
        />
      )}
    </>,
  );
}

/**
 * A gallery's picture's controls in the viewer, drawn at the picture's place
 * in the result: its URL to copy, and its download, named as its tile's would
 * be.
 */
function ViewerFileActions({ value, src }: { value: unknown; src: string }) {
  const file = useStuffFile('image', value);
  const content = readImageContent(value);
  return (
    <FileActions copy={{ url: src, ...(content ? { storageUrl: content.url } : {}) }} file={file} />
  );
}

/**
 * A list of FILES is a list of rows, not a list of cards.
 *
 * A document's whole content is a name and a link; wrapping each in a card with
 * an index spends the chrome of a structure on two fields. Rows keep them
 * scannable, which is what a list of sources is for.
 */
function FileRows({
  entries,
  numbered,
  kind,
}: {
  entries: readonly ListEntry[];
  /** Whether a file is missing, so each row shows its position. */
  numbered: boolean;
  kind: 'document' | 'image' | 'audio';
}) {
  return (
    // `overflow-clip`, not `overflow-hidden`: it clips the rows' fills at the
    // rounded corners without making this box a scroll container, which would
    // hold a spoken result's sticky band in place while the panel scrolls.
    <div className="divide-y divide-border overflow-clip rounded-lg border border-border">
      {entries.map((entry) => (
        <div key={entry.index} className="bg-card/40 px-3.5 py-2">
          <Placed {...(numbered ? { position: entry.position } : {})}>
            {entry.gap ? (
              <ListGap form="row" absence={entry.absence} count={entry.count} />
            ) : (
              <ResultAt segment={String(entry.index)}>
                {kind === 'document' ? (
                  <DocumentValue value={entry.item} />
                ) : kind === 'audio' ? (
                  <AudioValue value={entry.item} />
                ) : (
                  <ImageValue value={entry.item} inRow />
                )}
              </ResultAt>
            )}
          </Placed>
        </div>
      ))}
    </div>
  );
}

/**
 * The columns a list's element contributes — every field it declares.
 *
 * There is no longer a shape that disqualifies a record from being a row. Prose
 * and nesting used to send the whole list back to cards, which lost the
 * scannable shape for every other column to accommodate the widest one; they are
 * now shown in the row's expansion instead. What is left is the one case that is
 * not a record at all.
 *
 * Which of them a table SHOWS is a second question, answered by `chooseColumns`
 * against the host's budget.
 */
function recordColumns(item: RunField): readonly RunField[] | undefined {
  if (item.kind !== 'object' || item.fields.length === 0) return undefined;
  return item.fields;
}

/**
 * The field that NAMES a record: its first `text` field in authored order.
 *
 * One rule, read in two places. A nested record's cell is named by it
 * (`RecordSummary`), and a table of records ranks it first and gives it a floor.
 * It is read off the field list alone, never off a value, so every row of a
 * column is named by the same field.
 */
function recordNameField(fields: readonly RunField[]): RunField | undefined {
  return fields.find((member) => member.kind === 'text');
}

/**
 * Where a column ranks when a record has more fields than its table shows —
 * the lower tier is kept first, and within a tier the authored order decides.
 *
 * 1. **The record's name** — the column a reader identifies a row by.
 * 2. **A field that fits a cell whole** — an enum, a number, a date, a boolean,
 *    a bounded `text` (see `fitsACellWhole`). These are the values a reader
 *    compares down a column, and they cost the table the least width.
 * 3. **Any other `text`, and a list of scalars** — a cell shows them, but may
 *    have to cut them short.
 * 4. **Everything else** — prose, a nested record, a list of records, a file. A
 *    cell shows only a first line or a count for these anyway, and they are
 *    where a wide table's width went.
 *
 * Read from the descriptor and never from a value, like every other layout rule
 * here: a table has the same columns in every row, and its shape does not move
 * with the data it happens to be showing.
 */
function columnTier(field: RunField, name: RunField | undefined): 1 | 2 | 3 | 4 {
  if (field === name) return 1;
  // A list of bounded scalars fits whole too, since chips wrap; but its row
  // height grows with its length, so it ranks with the lists, below the values.
  if (field.kind !== 'list' && fitsACellWhole(field)) return 2;
  if (field.kind === 'text' || (field.kind === 'list' && isInlineColumn(field))) return 3;
  return 4;
}

/** What a table of records shows, once its budget has been applied. */
interface ChosenColumns {
  /** The columns shown, in AUTHORED order. */
  shown: readonly RunField[];
  /** How many of the record's fields only the row's detail shows. */
  hidden: number;
  /** The name column, in every table that has one. It is the one given a floor. */
  name?: RunField;
}

/**
 * The columns a table shows: the top of the ranking, up to the budget, laid out
 * in the order the method's author wrote them.
 *
 * **The ranking selects and does not reorder.** Authored order is a fact the
 * descriptor carries deliberately, and a table whose columns moved whenever a
 * field was added would read differently from the record its rows open into.
 *
 * **Within the budget nothing is hidden and nothing moves.** Every field is a
 * column, in authored order, and no row gains a toggle it did not have. The
 * name is still named, because the name rule is not a budget rule: a long name
 * cut at the cell cap is as wrong in a table of three columns as in one of
 * twelve.
 */
function chooseColumns(fields: readonly RunField[], budget: number): ChosenColumns {
  const name = recordNameField(fields);
  if (fields.length <= budget) return { shown: fields, hidden: 0, ...(name ? { name } : {}) };
  const kept = new Set(
    fields
      .map((field, index) => ({ field, index, tier: columnTier(field, name) }))
      .sort((a, b) => a.tier - b.tier || a.index - b.index)
      .slice(0, budget)
      .map(({ field }) => field),
  );
  return {
    shown: fields.filter((field) => kept.has(field)),
    hidden: fields.length - kept.size,
    ...(name ? { name } : {}),
  };
}

/**
 * What a page's raw markup may load in its frame: inline `data:` pictures and
 * faces, and nothing from the network.
 *
 * A method's own page embeds the pictures that method produced, which is why
 * the frame's default lets it load them. Raw markup is a page an extractor
 * fetched from somewhere else, and holds that page's images, faces, CSS
 * `url()`s and `<noscript>` tracking pixels, which would load as the result is
 * shown; its relative URLs would also resolve against the host's page and be
 * fetched from the host's own origin, with the host's cookies.
 */
const RAW_PAGE_SOURCES = 'data:';

/**
 * One page of an extracted document, as the document it is.
 *
 * `native.Page` is `{text_and_images: {text, images, raw_html}, page_view}`,
 * an `object` node, and the structural renderer drew it as a record: in a
 * list, a table whose name column was `raw_html`, which an extractor leaves
 * empty. It is drawn as the page instead: on the left, under "Text and
 * images", the page's text typeset (formatted when it is HTML, with the
 * extractor's comments dropped and its tables drawn as tables when it is
 * Markdown), then the pictures found on the page, or a dash and "0 items"
 * when there are none; on the right, the page's picture of itself, captioned
 * "Page view" (`studio` names it as the method does), which moves above the
 * text once the page is narrower than 560px. A reader compares the two, which
 * is why the picture is shown in both presentations.
 *
 * Whether the page HAS text is the reading's answer, not the string's: a page
 * whose text is only the extractor's comments (`<!-- PageNumber="1" -->`) has
 * none to show. A page with no text whose extractor kept its raw markup shows
 * that markup instead, framed by `HtmlPreview` under a policy that lets it load
 * nothing from the network (`RAW_PAGE_SOURCES`), and never injected; a page
 * with text leaves it out, since the text already carries the page's content.
 */
function PageValue({ field, value }: { field: RunField; value: unknown }) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const content = readPageContent(value);
  const text = content?.text;
  // A page whose text is HTML (what a document reader writes when it keeps a
  // page's structure) is formatted as such; one in Markdown with HTML tables
  // is read by `splitExtractedText`, as it always was.
  const html = text !== undefined && holdsHtml(text) ? text : undefined;
  const segments = useMemo(
    () => (text === undefined || html !== undefined ? [] : splitExtractedText(text)),
    [text, html],
  );
  const hasText = html !== undefined || segments.length > 0;
  const rawHtml = hasText ? undefined : content?.rawHtml;
  const rawPage = useMemo(
    () => (rawHtml === undefined ? undefined : { innerHtml: rawHtml }),
    [rawHtml],
  );
  if (!content) return <Absent />;
  const showView = content.pageView !== undefined;
  // A page with nothing in it, no text, no picture of itself and no images,
  // reads as one dash, never as a heading over a dash over "Images, 0 items".
  if (!hasText && !rawPage && content.images.length === 0 && !showView) return <Absent />;
  // The descriptor's own node for the page view, so `studio` names it as the
  // method names it.
  const viewField =
    field.kind === 'object'
      ? field.fields.find((member) => member.name === 'page_view')
      : undefined;
  const viewCaption =
    presentation === 'studio' && viewField
      ? fieldLabel(viewField.title, viewField.name, presentation)
      : s.pageView;
  return (
    // The page's picture on the right and its text and images on the left,
    // the picture moving above them once the page is narrower than 560px.
    <div className="@container">
      <div className={cn('grid gap-4', showView && '@min-[560px]:grid-cols-[minmax(0,1fr)_168px]')}>
        {showView && (
          <figure className="m-0 flex max-w-45 flex-col gap-1.5 @min-[560px]:order-2 @min-[560px]:max-w-none">
            <ResultAt segment="page_view">
              <ImageValue value={content.pageView} plain />
            </ResultAt>
            <figcaption className="font-mono text-[11.5px] text-muted-foreground">
              {viewCaption}
            </figcaption>
          </figure>
        )}
        <div className="min-w-0 space-y-3">
          <span className="block text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            {s.textAndImages}
          </span>
          {html !== undefined ? (
            <FormattedHtml html={html} />
          ) : hasText ? (
            <ExtractedPageText segments={segments} />
          ) : null}
          {rawPage && (
            <HtmlPreview
              content={rawPage}
              downloadPdf={false}
              imgSrc={RAW_PAGE_SOURCES}
              fontSrc={RAW_PAGE_SOURCES}
            />
          )}
          <div className="space-y-2">
            {content.images.length > 0 ? (
              <>
                <span className="block text-[13px] text-muted-foreground">{s.pageImages}</span>
                <ResultAt segment="text_and_images">
                  <ResultAt segment="images">
                    <ImageGallery entries={valueEntries(content.images)} numbered={false} />
                  </ResultAt>
                </ResultAt>
              </>
            ) : (
              <div className="flex items-baseline gap-4">
                <span className="text-[13px] text-muted-foreground">{s.pageImages}</span>
                <EmptyList />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A verdict as a reader takes it in: the answer, and how sure its producer was. */
interface VerdictReading {
  answer: string;
  measure?: string;
}

/**
 * A verdict's value, read into the words it is shown in. `undefined` when the
 * value is not the model its concept states, which leaves the node to the
 * structural arms, as any value that disagrees with its descriptor is.
 */
function readVerdict(
  verdict: 'yes_no' | 'rating' | 'choice',
  value: unknown,
  s: FieldStrings,
): VerdictReading | undefined {
  if (verdict === 'yes_no') {
    const content = readYesNoContent(value);
    if (!content) return undefined;
    return {
      answer: content.yesNo ? s.yes : s.no,
      ...(content.probability !== undefined
        ? { measure: s.yesProbability(content.probability) }
        : {}),
    };
  }
  if (verdict === 'rating') {
    const content = readRatingContent(value);
    if (!content) return undefined;
    return {
      // A scale that names its levels says which one in words; one that does
      // not is counted from one, as a reader counts.
      answer: content.label ?? s.ratingLevel(content.level + 1),
      ...(content.confidence !== undefined
        ? { measure: s.verdictConfidence(content.confidence) }
        : {}),
    };
  }
  const content = readChoiceContent(value);
  if (!content) return undefined;
  return {
    answer: humanizeEnumValue(content.choice),
    ...(content.confidence !== undefined
      ? { measure: s.verdictConfidence(content.confidence) }
      : {}),
  };
}

/**
 * A verdict, drawn as one: the answer large, and the producer's measure under
 * it. `prominent` is the whole result a panel shows (`PanelResult`), where
 * the answer is the whole of what the reader came for; a verdict anywhere else,
 * inside a structure, in a list or in a subtree a layout delegates, is one
 * value among others, and reads at the size of a value.
 */
function VerdictValue({ reading, prominent }: { reading: VerdictReading; prominent: boolean }) {
  return (
    <div className="space-y-0.5">
      <p
        className={cn(
          'font-semibold text-foreground',
          prominent ? 'text-[22px] leading-tight' : 'text-[15px] leading-snug',
        )}
      >
        {reading.answer}
      </p>
      {reading.measure !== undefined && (
        <p className="text-[12.5px] text-muted-foreground">{reading.measure}</p>
      )}
    </div>
  );
}

/**
 * A search result, drawn as one: the answer, typeset at the result's full
 * width with each inline citation a link to the source it names, then the
 * sources, each once.
 *
 * A source is a web page, not a file, so it has no download, no copy control
 * and no file name. A source with a web address is drawn as a link opening in a
 * tab of its own: its title (or its address, when it has none) and its site's
 * host name. A source with any other address is the same entry in plain text,
 * with no host name and no link. Each source is
 * marked with the citations that name it (`[1]`, or `[1][3]` for a page the
 * payload listed twice), so a reader can find the source behind a number.
 */
function SearchResultValue({ content }: { content: SearchResultContentView }) {
  const s = useFieldStrings();
  const headingId = useId();
  // Made afresh on each render, with no memo: `content` is read from the value
  // on every render of the arm, so a memo keyed on it would never hit.
  const citations = (citation: number) => {
    const source = citedSource(content, citation);
    return source?.href ? { href: source.href, label: source.title ?? source.address } : undefined;
  };
  return (
    <div className="space-y-3">
      {content.answer.trim() === '' ? (
        <Absent />
      ) : (
        <Markdown text={content.answer} citations={citations} />
      )}
      {content.sources.length > 0 && (
        <div className="space-y-1.5">
          <p id={headingId} className="text-[12px] font-medium text-muted-foreground">
            {s.searchSources}
          </p>
          {/* One marker column for the whole list, as wide as its widest
              marker, so every title starts at one edge: after `[10]` and
              after a merged `[4][5]` as after `[1]`. Each entry spans both
              columns as a subgrid of the list's, and stays a list item. */}
          <ul
            aria-labelledby={headingId}
            className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-2 gap-y-1"
          >
            {content.sources.map((source) => (
              <li
                key={source.citations[0]}
                className="col-span-2 grid grid-cols-subgrid items-baseline"
              >
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {source.citations.map((citation) => `[${citation}]`).join('')}
                </span>
                <SearchSource source={source} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * One source: its title, else its address, and the site's host name under it.
 * The whole entry is the link, so it is one tab stop, and below `sm` it is 44
 * pixels tall at least, so a finger can follow it. An address that is not a
 * web one is shown as text and links nowhere.
 */
function SearchSource({ source }: { source: SearchSourceView }) {
  const body = (
    <>
      <span
        className={cn(
          'text-[13px] leading-5 wrap-anywhere text-foreground',
          source.href && 'underline underline-offset-2',
        )}
      >
        {source.title ?? source.address}
      </span>
      {source.host && (
        <span className="block text-[12px] leading-4 text-muted-foreground wrap-anywhere">
          {source.host}
        </span>
      )}
    </>
  );
  if (!source.href) return <div className="min-w-0">{body}</div>;
  return (
    <a
      href={source.href}
      target="_blank"
      // `noreferrer` as well as `noopener`: a result view has no business
      // telling a site which page its reader came from.
      rel="noopener noreferrer"
      className={cn('block min-w-0 rounded-sm max-sm:py-1.5', focusOutlineClass)}
    >
      {body}
    </a>
  );
}

/**
 * Whether a `text` value is LONG: it holds a line break, or runs past what one
 * line of a table cell holds (`CELL_LENGTH_LIMIT`).
 *
 * `text` is the standard's kind for a value with no promise about its length,
 * and a method fills it with a name in one run and a memo in the next. A short
 * one is a value, and sits beside its label; a long one is something written,
 * so in `app` it takes the full width under its label and is typeset as the
 * Markdown a model writes. Read off the value because nothing else can say:
 * the descriptor states the kind, and the kind is the same either way.
 */
/**
 * The value of a text that holds HTML (`holdsHtml`), for the arms that format
 * it; `undefined` for any other value. Only the two text kinds are read: a
 * `native.Html` page has its own arm, framed.
 */
function htmlTextOf(field: RunField, value: unknown): string | undefined {
  return (field.kind === 'text' || field.kind === 'prose') &&
    typeof value === 'string' &&
    holdsHtml(value)
    ? value
    : undefined;
}

/**
 * Whether a list of texts holds one that holds HTML: such a list is drawn by
 * the list arm, each text formatted under its number, never as chips of tags.
 */
function holdsHtmlTexts(field: RunField, value: unknown): boolean {
  if (field.kind !== 'list' || !Array.isArray(value)) return false;
  const item = field.item;
  return value.some((entry) => htmlTextOf(item, unwrap(item, entry)) !== undefined);
}

/** A text as written, in a block: a formatted text's source. */
function SourceText({ text }: { text: string }) {
  return (
    <pre className="whitespace-pre-wrap wrap-break-word rounded-lg border border-border bg-muted/60 px-3.5 py-3 font-mono text-[12px] leading-relaxed text-foreground">
      {text}
    </pre>
  );
}

/** Whether a member is a list that arrived empty: drawn as one line beside its label. */
function isEmptyList(field: RunField, value: unknown): boolean {
  if (field.kind !== 'list') return false;
  const items = unwrap(field, value);
  return Array.isArray(items) && items.length === 0;
}

/**
 * Set around the members of a structure that take the full width: a table
 * among them is a list of records inside a structure, which keeps every word
 * whole, its record's name included, and scrolls sideways instead (see
 * `ObjectTable`). A table at the top of a result, or in an open row, has none.
 */
const InStructureContext = createContext(false);

/**
 * An empty list, on one line: a dash with a muted "0 items" beside it, at
 * every depth, where it used to be a count over a sentence. Inside a table's
 * cell an empty list is the dash alone (`LeafValue`).
 */
function EmptyList() {
  const s = useFieldStrings();
  return (
    <span data-empty-list="" className="inline-flex items-baseline gap-2.5 text-[13px]">
      <span aria-hidden className="text-muted-foreground">
        {s.resultAbsent}
      </span>
      <span className="text-[12px] text-muted-foreground">{s.itemsCount(0)}</span>
    </span>
  );
}

function isLongText(value: unknown): value is string {
  return typeof value === 'string' && (value.includes('\n') || value.length > CELL_LENGTH_LIMIT);
}

/**
 * The text a leaf node typesets as Markdown, or `undefined` for one it prints
 * plain: a `prose` value in either presentation, as `LeafValue` sets it, and a
 * long `text` value in `app` (see `isLongText`). The leaf arm of `ResultNode`
 * draws the text from this answer and hides a label over a text that heads
 * itself from the same one, so the two cannot drift apart. The kind is the
 * descriptor's; the value is read only for what is written in it.
 */
function typesetText(field: RunField, value: unknown, isApp: boolean): string | undefined {
  if (typeof value !== 'string' || value === '') return undefined;
  if (field.kind === 'prose') return value;
  return isApp && field.kind === 'text' && isLongText(value) ? value : undefined;
}

/**
 * Whether a text names itself, in `app`: it opens with a heading of its own,
 * an HTML heading when it holds HTML (`htmlTextOf`, drawn formatted) and a
 * Markdown one when the view typesets it as Markdown (`typesetText`). `value` is the
 * node's value as unwrapped by its content key.
 */
function namesItself(field: RunField, value: unknown, isApp: boolean): boolean {
  if (!isApp) return false;
  const html = htmlTextOf(field, value);
  if (html !== undefined) return opensWithHtmlHeading(html);
  const typeset = typesetText(field, value, isApp);
  return typeset !== undefined && opensWithHeading(typeset);
}

/**
 * Whether a whole result names itself, as a panel's title would: in `app`, a
 * text the view typesets that opens with a heading of its own. `value` is the
 * payload as it arrived, unwrapped here exactly as `ResultField` unwraps it.
 *
 * For `StuffViewer`, which then draws no title over it, even one its host
 * named, for the reason a label gives way to such a text in the leaf arm: the
 * name set over the heading read as the same title twice ("Executive summary"
 * over "Launch Executive Summary"). The heading is the one kept because the
 * run wrote it for this result, where a host's name is the output's for every
 * run, and because dropping it would draw a text other than the one the copy
 * control and the download hand over. One predicate for both, so the panel and
 * the leaf arm cannot disagree about which texts head themselves.
 */
export function resultHeadsItself(
  field: RunField,
  value: unknown,
  presentation: FieldPresentation,
): boolean {
  return namesItself(field, unwrap(field, value), presentation === 'app');
}

export interface ResultFieldProps {
  field: RunField;
  value: unknown;
  /**
   * Nesting depth. `0`, the default, is a node a host mounts: a panel's
   * result, a host's row, a generative layout's `MthdsResult` hatch. Such a
   * node is a result of its own and carries its view's toggle (a picture's
   * data, a formatted text's source, pages' data). The view draws every node
   * inside another at `depth + 1`, which carries none. A host leaves it unset.
   */
  depth?: number;
  /**
   * Suppress the field's own label. Set on a LIST ITEM, where the index already
   * identifies the entry: the standard says an element descriptor's `name` is
   * unused, and rendering it repeats the parent's label on every row.
   */
  hideLabel?: boolean;
}

/**
 * What the panel says of the `ResultField` beneath it: that it is the whole
 * result the panel shows, and whether the panel's host heads it. `null` for
 * every other node.
 *
 * Only `StuffViewer` says so, around the one field it renders. A verdict that
 * is the whole result is drawn large. And when the panel draws no title of its
 * own, which in `app` is when the host passes no `name`, the host heads the
 * result in its own words ("7 results"), so that node draws no count of its
 * own under the host's; a panel that draws the host's name as its title leaves
 * the count under it, since a title says no count.
 *
 * It is said explicitly because nothing else can stand in for it. A node's
 * depth cannot: the generative layer's result hatch (`MthdsResult`) mounts a
 * subtree of a result at depth 0, with a label the layout chose, and that
 * subtree is a part of the result, not the whole of it. Neither can
 * `hideLabel`, which a hatch sets as freely as the panel does. A `ResultField`
 * a host renders on its own, and every node beneath the panel's, is a part too.
 */
interface PanelResultMark {
  hostHeaded: boolean;
}

const PanelResultContext = createContext<PanelResultMark | null>(null);

/** The two marks, made once, so a panel's re-render hands the field the same value. */
const TITLED_PANEL: PanelResultMark = { hostHeaded: false };
const HOST_HEADED_PANEL: PanelResultMark = { hostHeaded: true };

/**
 * Marks the `ResultField` inside it as the whole result a panel shows, and says
 * whether the panel's host heads it. For `StuffViewer` alone.
 */
export function PanelResult({
  hostHeaded,
  children,
}: {
  hostHeaded: boolean;
  children: React.ReactNode;
}) {
  return (
    <PanelResultContext value={hostHeaded ? HOST_HEADED_PANEL : TITLED_PANEL}>
      {children}
    </PanelResultContext>
  );
}

/**
 * The single dispatch point, mirroring `FieldRenderer` on the input side.
 *
 * The outermost one also marks the root of the result, when no panel above it
 * has: a file's own download button names the file by its place in the result,
 * and the place starts here. Every nested one finds the root already there.
 */
export function ResultField(props: ResultFieldProps) {
  const location = useResultLocation();
  // Read by the one node it was set around, and cleared for every node beneath
  // it, each of which is a part of the result rather than the whole.
  const panel = use(PanelResultContext);
  const node = panel ? (
    <PanelResultContext value={null}>
      <ResultNode {...props} whole hostHeaded={panel.hostHeaded} />
    </PanelResultContext>
  ) : (
    <ResultNode {...props} />
  );
  if (location) return node;
  return (
    <ResultRoot baseName={props.field.name} path={[props.field.name]}>
      {node}
    </ResultRoot>
  );
}

function ResultNode({
  field,
  value,
  depth = 0,
  hideLabel = false,
  whole = false,
  hostHeaded = false,
}: ResultFieldProps & {
  /** The whole result a panel shows: see {@link PanelResult}. */
  whole?: boolean;
  /** The whole result, headed by the panel's host rather than by a title: see {@link PanelResult}. */
  hostHeaded?: boolean;
}) {
  const s = useFieldStrings();
  const unwrapped = unwrap(field, value);
  // Read up here, before any arm returns, because hooks may not follow one.
  const pageDownloadShown = useFileDownloadShown('markup');
  const pdfShown = usePdfSaveShown();
  const location = useResultLocation();
  const inCard = use(RecordCardContext);
  const isApp = useFieldPresentation() === 'app';
  // The result's own view and what it is made of (docs/result-view.md, "A
  // view and its source"): a picture and its data, a text holding HTML and its
  // source, pages and their data. Offered on every node a host mounts (depth
  // 0: a panel, a host's row, a generative layout's hatch, each a result of
  // its own), and never on a value the view draws inside another.
  const [raw, setRaw] = useState(false);
  // The picture that failed to load, by its address: a new address (a host
  // re-signing an expired link, another run's picture) is tried again rather
  // than left on its data.
  const [failedPicture, setFailedPicture] = useState<string | undefined>(undefined);
  const resolvePicture = useResolveUrl();
  const readReason = useReadAbsenceReason();
  // A node a host mounted, rather than one drawn inside another: see `depth`.
  const toggles = depth === 0;
  const flip = () => setRaw((shown) => !shown);

  // The description rides the label's `title`, at every depth including this
  // one.
  //
  // On an INPUT it is guidance a person needs before typing, so it is printed
  // under every label. On a RESULT it is a sentence beside a value the reader is
  // there to read — one line of chrome at the top, ten inside a structure of
  // ten. The fact is worth having and is not worth printing, so it stays
  // reachable, and the dotted underline is what says it is there.
  const header = hideLabel ? null : <Label field={field} describe />;

  // A whole output the run left absent, before every arm: what stands here is
  // no value of the field's. Read on a node a host mounts, since the value of
  // one drawn inside another is absent as a gap of its list or as nothing.
  if (toggles && isAbsence(value, field)) {
    return (
      <div className="space-y-2">
        {header}
        <MissingOutput absence={readAbsence(value, readReason)} onlyOutput={false} />
      </div>
    );
  }

  // A value kept in the run's storage, before every arm: a `Text`, `Markdown`,
  // `Html` or `JSON` value (or one refining it) that arrived as its reference,
  // `{url, size, mime_type, preview}`, with no value to draw. The concept says
  // the value may be stored, and only then is the documented stored form read
  // off it. It shows its start until the host's loader answers, then the value
  // through this very node, so every arm below draws a loaded value exactly as
  // it draws one that arrived inline. See docs/stored-values.md.
  const reference = readStoredReference(field, value);
  if (reference) {
    return (
      <StoredResult
        field={field}
        value={value}
        depth={depth}
        hideLabel={hideLabel}
        whole={whole}
        hostHeaded={hostHeaded}
        reference={reference}
        header={header}
      />
    );
  }

  // The text a copy control would write, or `undefined` where there is none to
  // offer: only the two text kinds, and only when the value actually is a
  // non-empty string. A button that copies "[object Object]" or an empty string
  // is worse than no button - it reports success and hands over nothing.
  const copyText =
    (field.kind === 'text' || field.kind === 'prose') &&
    typeof unwrapped === 'string' &&
    unwrapped !== ''
      ? unwrapped
      : undefined;

  // A DATE, before the kind switch, for the same reason markup is: `native.Date`
  // is `{date, time}`, two properties, so nothing unwraps it and its node is an
  // `object`. Rendered structurally that is a two-field card whose second field
  // says "not provided", where the answer is a date. `readDateContent` already
  // takes exactly this model - the arm just never fired, because the kind says
  // `object`.
  if (isNativeDateNode(field)) {
    return (
      <div className="space-y-0.5">
        {header}
        <DateValue value={unwrapped} />
      </div>
    );
  }

  // Markup, before the kind switch: a `native.Html` node's KIND is `object`, so
  // the switch below would render its two members as text and call it done.
  if (isNativeHtmlNode(field)) {
    const content = readHtmlContent(unwrapped);
    // The page is a file too, and the one a reader most wants to keep: its save
    // control rides the label row as a text value's copy control does, and
    // survives `hideLabel` for the same reason. It is the same row every other
    // file's controls sit in.
    const pagePath = location?.path.join('.');
    const pageFile =
      pagePath === undefined ? undefined : readStuffFile('markup', unwrapped, pagePath);
    const page = pageDownloadShown ? pageFile : undefined;
    // Its "Download PDF" joins the same row, and the PDF is named as the page's
    // own download is, with its own extension: `<downloadBaseName>.pdf` for a
    // result that is one page, the page's place after it for one inside a
    // structure, so the two files a reader saves of one page share a name.
    const pdfName =
      pdfShown && content && pageFile && location
        ? stem(planFileSave(pageFile, { baseName: location.baseName })?.name)
        : undefined;
    return (
      <div className="space-y-2">
        {page || pdfName !== undefined ? (
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">{header}</div>
            {content && pdfName !== undefined ? (
              <PdfDownloadButton
                content={content}
                {...(pagePath === undefined ? {} : { path: pagePath })}
                {...(pdfName ? { fileName: pdfName } : {})}
              />
            ) : null}
            <FileActions file={page} />
          </div>
        ) : (
          header
        )}
        {content ? <HtmlPreview content={content} downloadPdf={false} /> : <Absent />}
      </div>
    );
  }

  // A named bag of contents, before the kind switch for the same reason - and
  // with the weakest descriptor of the three: a composite declares no members,
  // so its node is `kind: "unknown"` and its payload schema is an open object.
  // The default fallback for that is a JSON blob, which is the worst available
  // answer to a value that is by definition a map of ordinary contents.
  if (isNativeCompositeNode(field)) {
    const members = readCompositeContent(unwrapped);
    return (
      <div className="space-y-2">
        {header}
        {members && members.length > 0 ? <CompositeValue members={members} /> : <Absent />}
      </div>
    );
  }

  // A page of an extracted document, before the kind switch: its node is an
  // `object` over `{text_and_images, page_view}`, and drawn as a record the
  // page's text sat two levels down, under a column named by `raw_html`.
  if (isNativePageNode(field)) {
    return (
      <div className="space-y-2">
        {header}
        {toggles && <ViewControls toggle={{ shows: raw ? 'pages' : 'json', onToggle: flip }} />}
        {toggles && raw ? (
          <JsonView value={unwrapped} />
        ) : (
          <PageValue field={field} value={unwrapped} />
        )}
      </div>
    );
  }

  // A verdict, in `app`: a judge's yes or no, rating or choice, which the
  // structural arms draw as a record of its measures ("Yes no: Yes /
  // Probability: 1"). Keyed by the concept the descriptor states, never by the
  // keys the value holds; a value that is not the concept's model falls
  // through to those arms, as any value that disagrees with its descriptor
  // does. `studio` keeps the record, which is what a builder checks a judge
  // against.
  const verdict = isApp ? nativeVerdictOf(field) : undefined;
  const reading = verdict ? readVerdict(verdict, unwrapped, s) : undefined;
  if (reading) {
    return (
      <div className="space-y-1">
        {header}
        <VerdictValue reading={reading} prominent={whole} />
      </div>
    );
  }

  // A search result, in `app`: the answer a search wrote and the web pages it
  // was written from, which the structural arms draw as a record, the answer
  // squeezed beside its label and each page a file to download. Keyed by the
  // concept the descriptor states, never by the keys the value holds; a value
  // that is not the concept's model falls through to those arms, as a verdict
  // does. `studio` keeps the record, which is what a builder checks a search
  // against: the answer as written, and every source as the run returned it.
  const search =
    isApp && isNativeSearchResultNode(field) ? readSearchResultContent(unwrapped) : undefined;
  if (search) {
    return (
      <div className="space-y-2">
        {/* The answer is a text, and it can be copied as every text value can:
            the source as written, citations included. */}
        {search.answer.trim() === '' ? (
          header
        ) : (
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">{header}</div>
            <CopyButton value={search.answer} label={s.copyText} />
          </div>
        )}
        <SearchResultValue content={search} />
      </div>
    );
  }

  // A transcript, in both presentations: what was said in a recording, read
  // beside its player, which the structural arms drew as a record of its text
  // and a table of its segments. See `./transcript-view`.
  const transcript = transcriptOf(field, unwrapped);
  if (transcript) return <TranscriptResult transcript={transcript} header={header} />;

  switch (field.kind) {
    case 'object': {
      const memberValue = (child: RunField) =>
        typeof unwrapped === 'object' && unwrapped !== null
          ? ownProp(unwrapped as Record<string, unknown>, child.name)
          : undefined;
      // A long `text` value leaves the label's line in `app`, for the full
      // width under it, where it is typeset (see `isLongText`). `studio` keeps
      // every value beside its label, where a builder compares them.
      const sharesALine = (child: RunField) =>
        (isInlineColumn(child) &&
          !(isApp && child.kind === 'text' && isLongText(unwrap(child, memberValue(child)))) &&
          htmlTextOf(child, unwrap(child, memberValue(child))) === undefined &&
          !holdsHtmlTexts(child, unwrap(child, memberValue(child)))) ||
        isEmptyList(child, memberValue(child));
      // The record's anatomy (MTHDS 9.2.0 `part` hints), in `app`: its verdict
      // first, in its tone, then the words that name it, its summary and its
      // headline numbers, above the fields that remain. `studio` keeps every
      // field in its authored place, the record a builder checks. A record
      // with no part keeps the grid alone, as it always did.
      const record =
        typeof unwrapped === 'object' && unwrapped !== null && !Array.isArray(unwrapped)
          ? (unwrapped as Record<string, unknown>)
          : undefined;
      // A member leaves the grid for the head only when the head draws it: a
      // title that holds words, a summary that holds something, a verdict and
      // a metric of the kind their part reads. An absent value, one of
      // another type, a title still in storage - each stays in the grid,
      // where it is drawn as every value is, rather than disappearing.
      const titleCandidate = isApp ? memberWithPart(field.fields, 'title') : undefined;
      const titleValue = titleCandidate
        ? unwrap(titleCandidate, memberValue(titleCandidate))
        : undefined;
      const titleMember =
        typeof titleValue === 'string' && titleValue !== '' ? titleCandidate : undefined;
      const summaryCandidate = isApp ? memberWithPart(field.fields, 'summary') : undefined;
      const summaryMember =
        summaryCandidate && isFilledValue(unwrap(summaryCandidate, memberValue(summaryCandidate)))
          ? summaryCandidate
          : undefined;
      const verdictCandidate = isApp ? memberWithPart(field.fields, 'verdict') : undefined;
      const verdictMember =
        verdictCandidate && verdictDraws(verdictCandidate, memberValue(verdictCandidate))
          ? verdictCandidate
          : undefined;
      const metricMembers = isApp
        ? field.fields.filter((member): member is NumberRunField => {
            if (member.kind !== 'number' || partOf(member) !== 'metric') return false;
            const held = unwrap(member, memberValue(member));
            return typeof held === 'number' && Number.isFinite(held);
          })
        : [];
      const headed = new Set<RunField>(
        [titleMember, summaryMember, verdictMember, ...metricMembers].filter(
          (member): member is RunField => member !== undefined,
        ),
      );
      const hasHead = record !== undefined && headed.size > 0;
      const rest = hasHead ? field.fields.filter((member) => !headed.has(member)) : field.fields;
      const head = hasHead ? (
        <div data-record-head="" className="space-y-2.5">
          {verdictMember &&
            (verdictMember.kind === 'object' ? (
              <ResultAt segment={verdictMember.name}>
                <ResultField
                  field={verdictMember}
                  value={memberValue(verdictMember)}
                  depth={depth + 1}
                />
              </ResultAt>
            ) : (
              <VerdictLine
                field={verdictMember}
                value={memberValue(verdictMember)}
                prominent={!inCard}
              />
            ))}
          {titleMember && typeof titleValue === 'string' && (
            <p
              data-record-title=""
              className="text-[16px] font-semibold leading-snug wrap-break-word text-foreground"
            >
              {titleValue}
            </p>
          )}
          {summaryMember && (
            // An absent summary leaves no line: the head says what the
            // record holds, and the fields below say what it lacks. Drawn by
            // `ResultField` without its label, so a summary is the value the
            // record's own field would be: a stored text loaded, Markdown
            // typeset, the copy button beside it.
            <div data-record-summary="" className="text-[13.5px] text-foreground">
              <ResultAt segment={summaryMember.name}>
                <ResultField
                  field={summaryMember}
                  value={memberValue(summaryMember)}
                  depth={depth + 1}
                  hideLabel
                />
              </ResultAt>
            </div>
          )}
          {metricMembers.length > 0 && <MetricTiles fields={metricMembers} record={record!} />}
        </div>
      ) : null;
      // Plain elements, NOT a `<dl>`, and that is a decision rather than an
      // oversight. A definition list may hold only ordered `<dt>`/`<dd>`
      // groups, and this grid also holds tables, frames and galleries - blocks
      // a `<dl>` rejects (`definition-list` in the a11y gate). The only way to
      // keep the semantics would be to separate the short fields from the
      // rest, which reorders them, and authored order is a fact the descriptor
      // carries deliberately. So: a layout, honestly labelled as one.
      const grid = rest.length > 0 && (
        <div
          className={cn(
            // A definition grid, not a stack. Label above value spends two
            // lines on every field, so a structure of ten is twenty lines of
            // alternating label and answer with nothing aligned. Beside each
            // other they take one line and the values line up, which is what
            // makes a record scannable.
            //
            // The label column is SIZED TO ITS LABELS, from 72px up to
            // 200px, so the values start right after them rather than halfway
            // across (`fit-content(200px)`, and `min-w-18` on each label). It
            // used to be a share of the width, up to 40%, which in a wide
            // panel left a short label a long way from its answer. A label
            // longer than 200px wraps between its words inside the column, so
            // one long field name cannot starve the values beside it. A value
            // that spans both columns (a table, prose) spans the flexible one,
            // so it never widens the labels.
            'grid grid-cols-[fit-content(200px)_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5',
            // A list item already sits in its own bordered row; nesting a
            // second card inside it draws a box in a box for no information
            // gained.
            !hideLabel && 'rounded-lg border border-border bg-card/40 px-3.5 py-3',
          )}
        >
          {rest.map((child) =>
            // Only a SHORT value shares a line. Prose needs the full width, and
            // so does anything with chrome of its own - a table, a gallery, a
            // frame - which beside a label would be squeezed into whatever the
            // longest label left over.
            sharesALine(child) ? (
              <Fragment key={child.name}>
                <div className="min-w-18">
                  <Label field={child} describe />
                </div>
                {/* The value starts right after its label and reads left to
                      right, one line or several: with the label column sized
                      to its labels, every value of the record starts on one
                      edge, which is the column the reader runs down. It used
                      to sit at the right edge of a column that began at 40%
                      of the width, which put short answers a long way from
                      their labels. An empty list reads a dash and "0 items"
                      on its label's line, never a count over a sentence. */}
                <div className="min-w-0 text-left wrap-break-word">
                  {isEmptyList(child, memberValue(child)) ? (
                    <EmptyList />
                  ) : (
                    <LeafValue field={child} value={memberValue(child)} />
                  )}
                </div>
              </Fragment>
            ) : (
              <div key={child.name} className="col-span-2 min-w-0">
                {/* A list of records inside a structure is a table that
                    scrolls sideways and never breaks a word, whatever layout
                    the host asked of the result's own tables: squeezed into a
                    structure's column, a table that fits its box was a column
                    of broken words. See `InStructureContext`. */}
                <PanelEnvOverride downloads={undefined} tableLayout="scroll" framed={false}>
                  <InStructureContext value={true}>
                    <ResultAt segment={child.name}>
                      <ResultField field={child} value={memberValue(child)} depth={depth + 1} />
                    </ResultAt>
                  </InStructureContext>
                </PanelEnvOverride>
              </div>
            ),
          )}
        </div>
      );
      return (
        <div className="space-y-2">
          {header}
          {head}
          {grid &&
            (inCard && hasHead ? (
              // On a card, the head is what the reader scans; the rest of the
              // record opens on demand, as a table's row does.
              <details data-record-details="" className="group">
                <summary
                  className={cn(
                    'w-fit cursor-pointer rounded-sm text-[12.5px] text-muted-foreground hover:text-foreground max-sm:min-h-11',
                    focusOutlineClass,
                  )}
                >
                  {s.recordDetails}
                </summary>
                <div className="pt-2">
                  <RecordCardContext value={false}>{grid}</RecordCardContext>
                </div>
              </details>
            ) : (
              <RecordCardContext value={false}>{grid}</RecordCardContext>
            ))}
        </div>
      );
    }

    case 'list': {
      // A bare array, always: a plural payload's `ListContent {items}` wrapper is
      // unwrapped by `contentKey` above, exactly as a scalar's is, and a nested
      // array property is bare on the wire to begin with. The `items`-key sniff
      // that used to stand in for the schema is gone.
      const slots = Array.isArray(unwrapped) ? unwrapped : [];
      // A list whose items may be absent holds a gap in a missing one's place.
      // `entries` is the list as it is drawn, gaps included and neighbours
      // folded, and `items` the results alone, which every count, total and
      // choice of layout is made over: a gap is never a result.
      const { entries, held: items, missing } = readListEntries(field, slots, readReason);
      // One missing, and every item shows its position; none, and no list does.
      const numbered = missing > 0;
      const columns = recordColumns(field.item);
      // What the method's meaning adds to a list of records (MTHDS 9.2.0):
      // the records counted by their verdict above them, the totals and
      // averages their fields declare below them, and, in `app`, a card per
      // record whose element names a title and a verdict or a summary, where
      // a table would bury the summary in a cell.
      const element = field.item.kind === 'object' ? field.item : undefined;
      const countBy = items.length > 0 ? countableVerdict(field.item) : undefined;
      const aggregates = element && items.length > 0 ? columnAggregates(element, items) : [];
      const asCards =
        isApp &&
        element !== undefined &&
        memberWithPart(element.fields, 'title') !== undefined &&
        (memberWithPart(element.fields, 'summary') !== undefined ||
          memberWithPart(element.fields, 'verdict') !== undefined);
      const asValues =
        isNativeValueNode(field.item) ||
        (isStoredValueNode(field.item) &&
          items.some((item) => readStoredReference(field.item, item)));
      const asPages = isNativePageNode(field.item);
      // A list of texts that hold HTML (a document reader's parts of a page):
      // each text formatted under its number, never a chip or a line of tags.
      const asHtmlTexts =
        (field.item.kind === 'text' || field.item.kind === 'prose') &&
        items.length > 0 &&
        items.some((item) => htmlTextOf(field.item, unwrap(field.item, item)) !== undefined);
      // The toggle over the list's own view, where the list offers one: never
      // over an empty list, which draws its one line whichever view is chosen.
      const listToggle =
        toggles && slots.length > 0 && (asPages || asHtmlTexts)
          ? {
              shows: asPages
                ? raw
                  ? ('pages' as const)
                  : ('json' as const)
                : raw
                  ? ('formatted' as const)
                  : ('source' as const),
              onToggle: flip,
            }
          : undefined;
      const asVerdicts = isApp && nativeVerdictOf(field.item) !== undefined;
      // The columns of a list drawn as a table, whose totals are its last row.
      // Every other layout names them in a strip under the list. A list of
      // search results in `app` is not a table: a row would hide each answer's
      // citations and its sources until it is opened, so each search takes a
      // card of its own and is drawn by the search arm. `studio` keeps the table.
      const tableColumns =
        asCards ||
        asValues ||
        asPages ||
        asHtmlTexts ||
        asVerdicts ||
        (isApp && isNativeSearchResultNode(field.item))
          ? undefined
          : columns;
      return (
        <div className="space-y-2">
          {/* `hideLabel` is honoured here as everywhere else - it was not, and
              the panel showed the label twice: once as its own header and again
              on the list beneath it. The COUNT is not part of the label though,
              so it survives on its own; it is a fact about this value rather
              than a name for it, and the panel's header does not carry it. */}
          {/* In `app`, the whole result a panel shows carries no count when
              the panel draws no title of its own: the host that mounts it
              heads the result with its own ("7 results"), and a second count
              under that heading says the same thing again. A panel the host
              names draws that name, which says no count, so the list keeps
              its own under it. Every other list keeps its count, a subtree a
              generative layout delegates included (see `PanelResult`). */}
          {isApp && hostHeaded ? null : slots.length === 0 ? (
            header
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-2">
              {header}
              <span className="font-mono text-[10.5px] text-muted-foreground">
                {numbered ? s.resultsCount(items.length, missing) : s.itemsCount(items.length)}
              </span>
            </div>
          )}
          {countBy && <VerdictCounts verdict={countBy} items={items} />}
          {listToggle && <ViewControls toggle={listToggle} />}
          {slots.length === 0 ? (
            // An empty list is one line, a dash and "0 items", never a count
            // over a sentence.
            <div>
              <EmptyList />
            </div>
          ) : raw && listToggle && asPages ? (
            <JsonView value={slots} field={field} />
          ) : asHtmlTexts ? (
            // Each text under its number, formatted, or as written once the
            // toggle shows the source.
            <div className="divide-y divide-border/60">
              {entries.map((entry) => {
                if (entry.gap) {
                  return (
                    <div key={entry.index} className="py-3 first:pt-0 last:pb-0">
                      <ListGap
                        form="row"
                        absence={entry.absence}
                        count={entry.count}
                        position={entry.position}
                      />
                    </div>
                  );
                }
                const { item, index } = entry;
                const text = unwrap(field.item, item);
                const source = typeof text === 'string' ? text : undefined;
                return (
                  <article
                    key={index}
                    aria-label={s.textNumber(index + 1)}
                    className="space-y-2 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="block text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {s.textNumber(index + 1)}
                    </span>
                    {source !== undefined && holdsHtml(source) ? (
                      raw && listToggle ? (
                        <SourceText text={source} />
                      ) : (
                        <FormattedHtml html={source} />
                      )
                    ) : (
                      // Any other item (a plain text, one kept in storage) is
                      // drawn by its own arm, as it is in any list of texts.
                      <ResultAt segment={String(index)}>
                        <ResultField field={field.item} value={item} depth={depth + 1} hideLabel />
                      </ResultAt>
                    )}
                  </article>
                );
              })}
            </div>
          ) : asCards ? (
            <div data-record-cards="" className="space-y-2">
              {entries.map((entry) =>
                entry.gap ? (
                  <ListGap
                    key={entry.index}
                    form="card"
                    absence={entry.absence}
                    count={entry.count}
                    position={entry.position}
                  />
                ) : (
                  <article
                    key={entry.index}
                    className="rounded-lg border border-border bg-card/40 px-3.5 py-3"
                  >
                    <Placed {...(numbered ? { position: entry.position } : {})}>
                      <ResultAt segment={String(entry.index)}>
                        <RecordCardContext value={true}>
                          <ResultField
                            field={field.item}
                            value={entry.item}
                            depth={depth + 1}
                            hideLabel
                          />
                        </RecordCardContext>
                      </ResultAt>
                    </Placed>
                  </article>
                ),
              )}
            </div>
          ) : asValues ? (
            // A list of dates, pages or composites is a list of VALUES, each read
            // by its own arm - one per line. Their nodes are `object` (or, for a
            // composite, `unknown`), so the branches below would tabulate a
            // date's `date` and `time`, print a page's markup source down a
            // column named by it, and show a composite as JSON. The arm keyed by
            // concept is the one that knows what each entry is. So is a list of
            // texts holding one kept in storage: a chip or a line cannot show a
            // reference loading, and the node arm can. `overflow-clip`, as in
            // `FileRows`: a composite's speech is a spoken result, and a list of
            // transcripts holds each transcript's player, whose sticky band must
            // stick to the panel, not to this box. `overflow-hidden` would make
            // the list a scroll container that never scrolls.
            <div className="divide-y divide-border/60 overflow-clip rounded-lg border border-border">
              {entries.map((entry) => (
                <div key={entry.index} className="bg-card/40 px-3 py-1.5">
                  <Placed {...(numbered ? { position: entry.position } : {})}>
                    {entry.gap ? (
                      <ListGap form="row" absence={entry.absence} count={entry.count} />
                    ) : (
                      <ResultAt segment={String(entry.index)}>
                        <ResultField
                          field={field.item}
                          value={entry.item}
                          depth={depth + 1}
                          hideLabel
                        />
                      </ResultAt>
                    )}
                  </Placed>
                </div>
              ))}
            </div>
          ) : asPages ? (
            // A document's pages, one after the other, each drawn by the page
            // arm and captioned with its number: a page is a document's unit,
            // and a table of pages had a row per page and the text nowhere.
            <div className="space-y-3">
              {entries.map((entry) =>
                entry.gap ? (
                  <ListGap
                    key={entry.index}
                    form="card"
                    absence={entry.absence}
                    count={entry.count}
                    position={entry.position}
                  />
                ) : (
                  // An article, not a section: a named section is a landmark,
                  // and a landmark's name must be unique on the page, which
                  // "Page 1" is not once a host shows two results.
                  <article
                    key={entry.index}
                    aria-label={s.pageNumber(entry.index + 1)}
                    className="overflow-hidden rounded-lg border border-border bg-card/40"
                  >
                    <header className="border-b border-border bg-muted/60 px-3.5 py-2 text-[13px] font-semibold text-foreground">
                      {s.pageNumber(entry.index + 1)}
                    </header>
                    <div className="px-3.5 py-3">
                      <ResultAt segment={String(entry.index)}>
                        <ResultField
                          field={field.item}
                          value={entry.item}
                          depth={depth + 1}
                          hideLabel
                        />
                      </ResultAt>
                    </div>
                  </article>
                ),
              )}
            </div>
          ) : asVerdicts ? (
            // Verdicts in `app`, one per line, each drawn by the verdict arm.
            <div className="divide-y divide-border/60 overflow-hidden rounded-lg border border-border">
              {entries.map((entry) => (
                <div key={entry.index} className="bg-card/40 px-3 py-1.5">
                  <Placed {...(numbered ? { position: entry.position } : {})}>
                    {entry.gap ? (
                      <ListGap form="row" absence={entry.absence} count={entry.count} />
                    ) : (
                      <ResultAt segment={String(entry.index)}>
                        <ResultField
                          field={field.item}
                          value={entry.item}
                          depth={depth + 1}
                          hideLabel
                        />
                      </ResultAt>
                    )}
                  </Placed>
                </div>
              ))}
            </div>
          ) : tableColumns ? (
            // Same shape every row: the labels are column headers, not per-row
            // labels. See `ObjectTable`.
            <ObjectTable
              columns={tableColumns}
              element={field.item}
              entries={entries}
              items={items}
              missing={missing}
              label={field.title ?? humanizeFieldName(field.name)}
              aggregates={aggregates}
            />
          ) : numbered &&
            (TABULAR_KINDS.has(field.item.kind) ||
              field.item.kind === 'prose' ||
              field.item.kind === 'unknown') ? (
            <NumberedLines entries={entries}>
              {(item) => <LeafValue field={field.item} value={item} />}
            </NumberedLines>
          ) : TABULAR_KINDS.has(field.item.kind) ? (
            <ScalarChips field={field.item} items={items} />
          ) : field.item.kind === 'prose' || field.item.kind === 'unknown' ? (
            // `unknown` shares the LINES layout, and that is a reading of the
            // standard rather than a convenience. `unknown` is the deliberate
            // escape hatch: the producer could not map the node honestly and
            // said so, which is what an untyped `type = "list"` field derives
            // to. A card per entry would spend a bordered box and an index on
            // each value to say nothing extra - the card earns its place around
            // a STRUCTURE, and this is precisely the node we have been told is
            // not known to be one. Lines cost nothing and read the same whether
            // the entries turn out to be words or objects, because `LeafValue`
            // falls through to `RawValue` either way.
            <ScalarLines field={field.item} items={items} />
          ) : field.item.kind === 'image' ? (
            <ImageGallery entries={entries} numbered={numbered} />
          ) : field.item.kind === 'document' || field.item.kind === 'audio' ? (
            <FileRows entries={entries} numbered={numbered} kind={field.item.kind} />
          ) : (
            // Nested, or carrying prose: a card per entry is what a table cell
            // cannot hold. The index label earns its place here, where the
            // entries are structures rather than values.
            <div className="space-y-2">
              {entries.map((entry) =>
                entry.gap ? (
                  <ListGap
                    key={entry.index}
                    form="card"
                    absence={entry.absence}
                    count={entry.count}
                    position={entry.position}
                  />
                ) : (
                  <div
                    key={entry.index}
                    className="space-y-2 rounded-lg border border-border bg-card/40 px-3.5 py-3"
                  >
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {entry.position}
                    </span>
                    <ResultAt segment={String(entry.index)}>
                      <ResultField
                        field={field.item}
                        value={entry.item}
                        depth={depth + 1}
                        hideLabel
                      />
                    </ResultAt>
                  </div>
                ),
              )}
            </div>
          )}
          {!tableColumns && <AggregateRow aggregates={aggregates} missing={missing} />}
        </div>
      );
    }

    case 'boolean':
    case 'date':
    case 'document':
    case 'image':
    case 'audio':
    case 'text':
    case 'prose':
    case 'number':
    case 'enum':
    case 'unknown': {
      // A text typeset as Markdown that opens with a heading of its own names
      // itself, in `app`: its label is said rather than drawn, because the
      // label set over the heading read as the same title twice ("Executive
      // summary" over "Launch Executive Summary"). `studio` keeps it, since
      // there the label is the identifier, not a title. Under `hideLabel`
      // there is no label to give way: a panel whose whole result this is has
      // already left out its own title by the same predicate
      // (`resultHeadsItself`), and says it rather than draws it.
      // A text holding HTML, as a document reader returns a page's parts:
      // formatted, never its tags, with its source one toggle away. The copy
      // control writes the source, as it does for every text.
      const html = htmlTextOf(field, unwrapped);
      if (html !== undefined) {
        // One that opens on its own heading names itself in `app`, as a
        // Markdown text does: its label is said, not drawn over the heading.
        const htmlHeaded = !hideLabel && namesItself(field, unwrapped, isApp);
        return (
          <div className="space-y-2">
            {htmlHeaded ? <Label field={field} describe unseen /> : header}
            <ViewControls
              {...(toggles
                ? { toggle: { shows: raw ? 'formatted' : 'source', onToggle: flip } }
                : {})}
            >
              <CopyButton value={html} label={s.copyText} />
            </ViewControls>
            {toggles && raw ? <SourceText text={html} /> : <FormattedHtml html={html} />}
          </div>
        );
      }

      // A picture, on the result itself: the picture by default, its data one
      // toggle away, and its data with a short note when it cannot be loaded.
      const picture = field.kind === 'image' && toggles ? readImageContent(unwrapped) : undefined;
      if (picture) {
        // Keyed on the address the picture is painted from, the host's
        // resolver's answer included, so a link it re-signs is tried again.
        const pictureKey = paintableUrl(picture, resolvePicture) ?? picture.url;
        const pictureFailed = failedPicture === pictureKey;
        return (
          <div className="space-y-2">
            {header}
            {pictureFailed ? (
              <p role="status" className="text-[12.5px] text-muted-foreground">
                {s.imageNotShown}
              </p>
            ) : (
              <ViewControls toggle={{ shows: raw ? 'picture' : 'json', onToggle: flip }} />
            )}
            {raw || pictureFailed ? (
              <JsonView value={unwrapped} />
            ) : (
              <ImageValue value={unwrapped} onFail={() => setFailedPicture(pictureKey)} />
            )}
          </div>
        );
      }

      const typeset = typesetText(field, unwrapped, isApp);
      const headed = !hideLabel && namesItself(field, unwrapped, isApp);
      const labelDrawn = !hideLabel && !headed;
      return (
        <div
          className={cn(
            field.kind === 'image' ? 'space-y-1.5' : 'space-y-0.5',
            // Holds the copy control's float, when it floats.
            copyText !== undefined && !labelDrawn && 'flow-root',
          )}
        >
          {/* The copy control rides the label row, and it is on every TEXT
              value whether or not it turns out to be markdown. A result view is
              where a person goes to take something away, and the alternative
              was selecting a rendered heading, list and table by dragging -
              which picks up the layout and loses the source. What it writes is
              the source the run produced, not the typeset rendering.

              It survives `hideLabel`, which is the top-level case `StuffViewer`
              uses: the header moves up to the panel, the button does not follow
              it, and a text result with no way to copy it would be exactly the
              one worth copying. With no label drawn - that case, or a text that
              heads itself - it floats at the text's top right and the text's
              first lines run beside it, where a row of its own left it alone
              in a corner over an empty band. */}
          {copyText === undefined ? (
            // A text that heads itself always has something to copy, so this
            // arm draws the label exactly when it is not hidden.
            header
          ) : labelDrawn ? (
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">{header}</div>
              <CopyButton value={copyText} label={s.copyText} />
            </div>
          ) : (
            <>
              {headed && <Label field={field} describe unseen />}
              <div className="float-right ml-2">
                <CopyButton value={copyText} label={s.copyText} />
              </div>
            </>
          )}
          {/* The RAW value: `LeafValue` owns the unwrap, so that a chip, a line,
              a table cell and this stacked row cannot disagree about it. A text
              typeset as Markdown is the exception, drawn from the one decision
              (`typesetText`) that also decides whether it heads itself: a
              `prose` value, as `LeafValue` would set it, and a long `text`
              value in `app`, typeset as the prose it is (see `isLongText`),
              where a chip and a cell keep it plain. So is a document that is
              the whole result a panel shows, which is told so: in `app` its
              preview fills the result with no toggle (see `DocumentValue`). */}
          {typeset !== undefined ? (
            <Markdown text={typeset} />
          ) : field.kind === 'document' && whole ? (
            <DocumentValue value={unwrapped} whole />
          ) : (
            <LeafValue field={field} value={value} />
          )}
        </div>
      );
    }
  }

  // Unreachable while the switch covers `RunFieldKind`. A kind added to the
  // descriptor fails to compile HERE — which is the point of the assertion,
  // and is what a `default:` returning `String(value)` cost: a `document` result
  // rendered as `[object Object]`, silently, with nothing to notice it.
  field satisfies never;
  return null;
}

/**
 * A stored value, drawn by its reference until the host's loader answers, then
 * as the value through the same node.
 *
 * The loaded text becomes the value's inline form (`inlineStoredValue`), so the
 * node beneath draws it as it draws a value that arrived inline: a text
 * typeset and copyable, an HTML page framed with its downloads, a JSON value as
 * its record. A text that is not a value of the concept (a JSON text that is
 * not an object) is read as a failed load. A failure shows the reference's
 * description, its size and its start, and never takes the view down.
 */
function StoredResult({
  reference,
  header,
  ...node
}: ResultFieldProps & {
  whole: boolean;
  hostHeaded: boolean;
  reference: StoredReferenceView;
  header: React.ReactNode;
}) {
  const load = useLoadText();
  const state = useStoredText(reference.url, load);
  const loadedText = state.status === 'loaded' ? state.text : undefined;
  const inline = useMemo(
    () =>
      loadedText === undefined ? undefined : inlineStoredValue(node.field, node.value, loadedText),
    [loadedText, node.field, node.value],
  );
  if (inline) return <ResultNode {...node} value={inline} />;
  const status =
    state.status === 'idle' ? 'idle' : state.status === 'loading' ? 'loading' : 'failed';
  return (
    <div className="space-y-1">
      {header}
      <StoredTextPreview reference={reference} status={status} />
    </div>
  );
}

/** A saved file's name without its extension: what a PDF of the same page is called. */
function stem(name: string | undefined): string {
  return name === undefined ? '' : name.replace(/\.[^.]+$/, '');
}
