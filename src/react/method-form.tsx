'use client';

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  PatternBreach,
  PipeIOContract,
  PipeInputFormDescriptor,
  Readiness,
  RunField,
} from '../core';
import { isFileField } from '../core/descriptor';
import { buildRunFields } from '../core/derive';
import { ownProp } from '../core/own-property';
import { isNativeDateNode } from '../core/native-content';
import {
  anyOptionalStructureOpen,
  computeReadiness,
  isOptionalStructure,
  mustBeFilled,
  patternBreaches as findPatternBreaches,
  standingBreaches,
} from '../core/readiness';
import { closeOptionalStructures, openOptionalStructures, seedInputs } from '../core/seed';
import { formGroupOf, formHasRoles, orderByRole } from '../core/field-roles';
import { Minus, Plus } from 'lucide-react';
import { focusOutlineClass } from './role-tokens';
import { locatedProblemMessage } from './value-problem';
import { apiInputsFromRunValues, sameRunValues, setValueAtPath } from '../core/values';
import type { LoadText } from '../core/stored-value';
import { FillWithExample, type ExamplePickerSource } from './example-fill';
import { FieldRenderer, type FieldEnv } from './field-renderer';
import type { FormResolveUrl, LoadFileSize, UploadedFile } from './file-field';
import {
  FramedFormContext,
  InputCardContext,
  PatternBreachesContext,
  RefusedStructureContext,
  attemptRefusal,
} from './object-field';
import {
  ChosenFileSizesContext,
  GeneratedInputContext,
  InputFillContext,
  useChosenFileSizes,
} from './field-context';
import type { FilePickerSource } from './file-picker';
import {
  FieldPresentationProvider,
  fieldLabel,
  useFieldPresentation,
  type FieldPresentation,
} from './field-presentation';
import { FieldStringsProvider, useFieldStrings, type FieldStrings } from './field-strings';
import {
  fillingFadeClass,
  InputsFillingProvider,
  useFillingCard,
  useInputsFilling,
} from './inputs-filling';
import { OptionalToggle } from './optional-toggle';
import { useStandingFields } from './standing-fields';
import type { LoadBytes, OpenExternal, PdfWorkerConfig } from './result-env';
import { destinationOf, movedId, type RowMove } from './row-moves';
import { cn } from './utils';
import { allowUrlKey, allowUrlOfKey, type AllowUrl } from './allow-url';
import { pictureOriginsKey, pictureOriginsOfKey, type PictureOrigins } from './picture-origins';

/**
 * A whole method's input form: every input of one pipe, built from its
 * input-form descriptor and its contract, with the state a host would
 * otherwise hand-write around `FieldRenderer` - the seed, the uploads, the
 * top-level optional disclosure, the required marks and the run gate.
 *
 * It is two pieces, so the consumer keeps what is its own. `useMethodForm`
 * holds the state and hands back the values, the run inputs and whether they
 * are ready, wherever in the host's tree it is called - typically beside the
 * run button. `MethodForm` renders the fields for that state and nothing else:
 * no panel, no heading, no run button, no history, no `<form>` element. See
 * docs/method-form.md.
 */

/** The form's values, keyed by input name, in the controls' own shape. */
export type MethodFormValues = Record<string, unknown>;

/**
 * Where a dropped file goes: its field's id, which is its value path, split.
 * It is the id the file was dropped at; if `removeItem` or `moveItem` moves
 * that row while the file is arriving, the form writes the result at the
 * row's new id.
 */
export interface MethodFormUploadContext {
  /** The field's id, a dotted value path (`photos.1`, `invoice.source`). */
  id: string;
  /** The same path, split: what `setValueAtPath` takes. */
  path: string[];
}

export interface UseMethodFormOptions {
  /** The pipe's input-form descriptor (`getPipeInputForm`). */
  descriptor: PipeInputFormDescriptor;
  /** The pipe's entry in `pipe_io_contracts` (`getPipeIOContract`). */
  contract: PipeIOContract;
  /**
   * A transform over the derived fields, applied once before anything else
   * reads them: narrowing a file slot (`narrowFileFormats`), dropping a child
   * the host never sends. Pass a stable function (module-level or memoized):
   * the fields are re-derived when it changes.
   */
  prepareFields?: (fields: RunField[]) => RunField[];
  /**
   * Input names to show first, in this order. Every input not named keeps its
   * descriptor order after them; a name no input has is ignored.
   */
  order?: readonly string[];
  /**
   * What the form holds until its first edit. Absent or `null`, the method's
   * own seed (`seedInputs`: the authored defaults, every optional structure
   * closed). A function receives that seed and returns the values, for a host
   * that lays something the method cannot know over it (today's date). Read on
   * every render until the first edit, so it may change after hydration; from
   * the first edit the form owns its values, and `reset` goes back to it.
   */
  initialValues?: MethodFormValues | ((seed: MethodFormValues) => MethodFormValues) | null;
  /**
   * Stores a dropped or picked file and resolves to what the field holds. Its
   * presence is the capability: without it every file field is link-only (see
   * docs/upload-seam.md). A rejection marks the field's upload as failed with
   * `FieldStrings.uploadFailed`, unless another file was written in its place
   * while it was in flight. The next file dropped there clears the mark, and
   * so does any write that changes the file at that path: a file chosen from
   * `fileSource`, a typed link, a clear, a `setValues`. When it resolves to a
   * bare URL, or omits the name, the file's own name is kept.
   */
  uploadFile?: (file: File, context: MethodFormUploadContext) => Promise<UploadedFile>;
  /**
   * Where a file field can take a file the host already stores. Its presence
   * is the capability, as `uploadFile`'s is: every empty file field then offers
   * "Choose from your team's files", and a list of files offers it for several
   * at once. The choice is written as `{ url, filename }`, as an upload's
   * result is. Its `renderPicker` draws the host's own picker while it is
   * open. See docs/sources.md.
   */
  fileSource?: FilePickerSource;
  /**
   * Where the form can take a saved example of the method. When given,
   * `MethodForm` offers "Fill with an example" above the fields, which sets
   * every value at once (as `reset` does) and never starts a run; a touched
   * form asks before it replaces what was entered. Its `open`, when given,
   * hands a row's example to the host's own surface, and its `renderDetail`
   * draws a line under each row's name. See docs/sources.md.
   */
  exampleSource?: ExamplePickerSource;
}

/** What the form says to its consumer: the values, the run inputs, the gate. */
export interface MethodFormState {
  /** The fields the form renders, derived, prepared and ordered. */
  fields: RunField[];
  /** The current values, in the controls' shape. */
  values: MethodFormValues;
  /**
   * The values as a run takes them: each input as `{ concept, content }`, an
   * unfilled optional input left out, an empty plural input sent as `[]`
   * (`apiInputsFromRunValues`). What a run call's `inputs` takes.
   */
  inputs: Record<string, unknown>;
  /** How many of the inputs that gate a run are filled, and which are not. */
  readiness: Readiness;
  /**
   * Whether a file upload is still in flight, or a file field is still making
   * a file it has not handed over yet (`preparingIds`): either way, the values
   * do not yet hold the file the person gave.
   */
  uploading: boolean;
  /**
   * Whether a run may start: every gating input filled, no upload in flight
   * or file being made, no control holding an entry it cannot write
   * (`unwritableIds`), and no value standing that a method's `pattern`
   * refused at the last attempt (`patternBreaches`).
   */
  ready: boolean;
  /** Whether `attempt` has been called since the last reset: required marks show. */
  attempted: boolean;
  /**
   * The values a method's `pattern` refused at the last `attempt`, each while
   * its leaf still holds the value judged: a pattern is judged at the attempt
   * alone, never on a keystroke (docs/run-gate.md), and the verdict on a leaf
   * goes the moment its value changes. `MethodForm` marks each one.
   */
  patternBreaches: readonly PatternBreach[];
  /**
   * Whether the form holds work of the person's own: a value that sends a
   * different run from the one it was given (its initial values as they stood
   * at the first edit, or the last `reset`), or a file still arriving or being made. A value typed and erased again, or an
   * optional structure opened and left empty, sends the same run and does not
   * count. "Fill with an example" asks before replacing a touched form.
   */
  touched: boolean;
}

/** The handle `useMethodForm` returns, and `MethodForm` renders. */
export interface MethodFormController extends MethodFormState {
  /**
   * Replace the values, or update them from the previous ones. A write that
   * changes the file at an id in `failedUploadIds` ends that failure.
   *
   * A write is read by position: what the form keeps by id (a failed upload,
   * an upload in flight) stays at its id, whatever the write did to the rows
   * of a list. A value carries no identity for its rows, so a write that moves
   * them cannot be told from one that replaces them; rows are moved with
   * `removeItem` and `moveItem`, which carry all of it along.
   */
  setValues: (next: MethodFormValues | ((previous: MethodFormValues) => MethodFormValues)) => void;
  /**
   * Removes the row at `index` of the list at `listId` (an id, the list's
   * dotted value path: `attachments`, `candidates.1.letters`), and moves with
   * every later row what the form keeps by its id: a failed upload's mark, an
   * upload in flight, and the file that upload was dropped over. What it kept
   * for the removed row goes with it, and an upload still arriving there
   * writes nothing. `MethodForm` hands this to its lists as
   * `FieldEnv.onRemoveItem`, so their remove buttons use it; a host rendering
   * its own fields passes it the same way. A call naming no row of a list
   * changes nothing.
   */
  removeItem: (listId: string, index: number) => void;
  /**
   * Moves the row at `from` of the list at `listId` to `to`, the rows between
   * them shifting by one, and carries what the form keeps by each moved row's
   * id along with it, as `removeItem` does. A host reordering a list moves its
   * rows with this rather than through `setValues`, which is read by
   * position. A call naming no row of a list changes nothing.
   */
  moveItem: (listId: string, from: number, to: number) => void;
  /**
   * Every move `removeItem` and `moveItem` have made since the last reset,
   * oldest first. `MethodForm` hands it to its lists as `FieldEnv.rowMoves`,
   * and a list replays it on the identities of its rows, so a row's controls
   * move with the row whoever moved it; a host rendering its own fields passes
   * it the same way, beside `removeItem`.
   */
  rowMoves: readonly RowMove[];
  /**
   * Back to `values` (a past run's inputs, say), or to the initial values when
   * none is given. Forgets the edits, the attempt, the failed uploads and any
   * upload still in flight, whose result is then dropped.
   */
  reset: (values?: MethodFormValues | null) => void;
  /**
   * The run button's press: marks the attempt, so every gating input still
   * empty shows its required mark, judges every value against its method's
   * `pattern`, which nothing judges while the person types, and answers
   * whether the run may start: `false` while an input is missing, a file is
   * still arriving or a value breaks its pattern. A host starts the run only
   * on `true`.
   */
  attempt: () => boolean;
  /**
   * How many times `reset` has run. `MethodForm` keys its fields by it, so a
   * reset remounts them and nothing a control kept for the values it replaced
   * outlives them: the preview of a file still arriving, a refused drop, an
   * open preview. A host rendering its own fields keys them the same way.
   */
  resets: number;
  /**
   * Ids (value paths) with an upload in flight, each at its row's id as it is
   * now: `removeItem` and `moveItem` carry an upload along with its row. Read
   * by `MethodForm`.
   */
  uploadingIds: ReadonlySet<string>;
  /**
   * Ids (value paths) whose file field is making a file it has not handed to
   * `dropFile` yet: photos taken on its camera, being read into pages or made
   * into one PDF (docs/camera.md). Counted in `uploading`, so `ready` is false
   * while it is not empty, and in `touched`. Each is at its row's id as it is
   * now, as an upload in flight is: `removeItem` and `moveItem` carry it along
   * with its row and drop it with a removed one, and a reset empties it.
   */
  preparingIds: ReadonlySet<string>;
  /**
   * The seam a file field reports a file being made through: `MethodForm`
   * hands it to its fields as `FieldEnv.onPreparingFile`, and a host rendering
   * its own fields passes it the same way. It adds `id` to `preparingIds` and
   * returns the release that ends this one report, wherever its row has moved
   * by then; a report whose row was removed, or that a reset forgot, is gone
   * already, and its release changes nothing.
   */
  preparingFile: (id: string) => () => void;
  /**
   * Ids (value paths) whose control holds an entry it cannot write as a
   * value: a date-time typed at a local time the clocks skip that day, which
   * the control shows with its own problem while the value stays empty.
   * `ready` is false and `attempt` answers `false` while it is not empty, so
   * an optional input the person sees filled is never left out of a run.
   */
  unwritableIds: ReadonlySet<string>;
  /**
   * The seam a control reports such an entry through: `MethodForm` hands it
   * to its fields as `FieldEnv.onUnwritableInput`, and a host rendering its
   * own fields passes it the same way. It adds `id` to `unwritableIds` and
   * returns the release that ends this one report.
   */
  unwritableInput: (id: string) => () => void;
  /**
   * Ids whose last upload failed, and whose file nothing has replaced since:
   * an upload marks its id only if its place still holds the file it was
   * dropped over, and an id leaves the set when a new file is dropped there,
   * when a write changes the file at its path (to another file or to none),
   * when `removeItem` removes its row, and on a reset. `removeItem` and
   * `moveItem` carry it to its row's new id. Read by `MethodForm`.
   */
  failedUploadIds: ReadonlySet<string>;
  /**
   * The upload seam `MethodForm` hands its file fields, when the host uploads:
   * stores the file through `uploadFile` and writes it at the id's path, or at
   * its row's new id when `removeItem` or `moveItem` moved that row while the
   * file was arriving. It returns the upload, which resolves to the file it
   * wrote once it lands, and rejects when it writes nothing: when it fails,
   * or when a newer file dropped at the same id, a reset or the removal of its
   * row replaces it. A file field matches that answer to its value, so a host
   * rendering its own fields passes this as `FieldEnv.onDropFile` unchanged.
   * Ignoring the promise is safe: the form handles its rejection itself.
   */
  dropFile: ((id: string, file: File) => Promise<{ url: string; filename: string }>) | undefined;
  /** The host's file source, which `MethodForm` hands its file fields. */
  fileSource: FilePickerSource | undefined;
  /** The host's example source, which `MethodForm` offers above the fields. */
  exampleSource: ExamplePickerSource | undefined;
}

const EMPTY_IDS: ReadonlySet<string> = new Set<string>();
const NO_UNWRITABLE: ReadonlyMap<number, string> = new Map();
const NO_BREACHES: readonly PatternBreach[] = [];

function withId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  if (ids.has(id)) return ids;
  const next = new Set(ids);
  next.add(id);
  return next;
}

function withoutId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  if (!ids.has(id)) return ids;
  const next = new Set(ids);
  next.delete(id);
  return next;
}

/** An upload in flight, as the form keeps it under the id it writes back to. */
interface InFlight {
  /** Which drop started it: a newer drop at the same id replaces the entry. */
  token: number;
  /**
   * The address of the file its place held when it was dropped (`undefined`
   * for none): the file a failure of that upload would be about.
   */
  over: string | undefined;
}

/**
 * What the form holds of its own: the values since the first edit, the
 * uploads that failed, the uploads in flight and the rows it has moved. One
 * state rather than several, because one write changes them together: a file put where an upload
 * failed ends that failure (`written`), an upload's failure counts only while
 * its place holds what it was dropped over (`uploadFailed`), and a row moved
 * in a list carries both with it (`rowsMoved`).
 *
 * The failures and the uploads are keyed by id, a value path, and a list's
 * rows have no identity in the values: an empty row is nothing at all, and a
 * structure row is a new object after every keystroke. So the form follows a
 * row only through the moves it makes itself, and reads every other write by
 * position.
 */
interface HeldState {
  /** `null` while nothing is edited, when the form shows the live initial values. */
  edited: MethodFormValues | null;
  /** Ids whose last upload failed, and whose file nothing has replaced since. */
  failed: ReadonlySet<string>;
  /** The uploads in flight, by the id each one writes back to. */
  uploads: ReadonlyMap<string, InFlight>;
  /**
   * The reports of a file field making a file it has not handed over yet, by
   * the token of each report, at the id its row has now.
   */
  preparing: ReadonlyMap<number, string>;
  /**
   * The rows moved since the last reset, oldest first: what the lists replay
   * on the identities of their rows, so they agree with the ids above.
   */
  moves: readonly RowMove[];
}

const NO_UPLOADS: ReadonlyMap<string, InFlight> = new Map();
const NO_MOVES: readonly RowMove[] = [];
const NO_PREPARING: ReadonlyMap<number, string> = new Map();
const NOTHING_HELD: HeldState = {
  edited: null,
  failed: EMPTY_IDS,
  uploads: NO_UPLOADS,
  preparing: NO_PREPARING,
  moves: NO_MOVES,
};

/** `entries` without `id`, the same map when it held none. */
function withoutEntry<V>(entries: ReadonlyMap<string, V>, id: string): ReadonlyMap<string, V> {
  if (!entries.has(id)) return entries;
  const next = new Map(entries);
  next.delete(id);
  return next;
}

/**
 * The address of the file the values hold at a field id (a dotted value path,
 * `photos.1` or `invoice.source`), or `undefined` when there is none. The URL
 * is the file's identity, as everywhere a file value is compared: it is what
 * the run sends, and what the file field itself watches to tell that another
 * file was written in.
 */
function fileUrlAt(values: MethodFormValues, id: string): string | undefined {
  const node = valueAt(values, id);
  if (node === null || typeof node !== 'object') return undefined;
  const url = ownProp(node as Record<string, unknown>, 'url');
  return typeof url === 'string' && url !== '' ? url : undefined;
}

/** What the values hold at a field id (a dotted value path), `undefined` for nothing. */
function valueAt(values: MethodFormValues, id: string): unknown {
  let node: unknown = values;
  for (const key of id.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    node = ownProp(node as Record<string, unknown>, key);
  }
  return node;
}

/**
 * The form after a write of its values, with every failed upload whose file
 * the write replaced left out of the failed ids.
 *
 * A failure is about a file that never arrived, so whatever stands in its
 * place afterwards is a newer answer than it, whoever wrote it: a file chosen
 * from the host's files, a typed link, a list's sheet filling the row, the
 * host's own `setValues`. A clear counts too: the field's own controls take
 * every one of these, the clear included, as the person moving past the
 * failure, and a mark the kernel kept after the control had dismissed it came
 * back as "upload failed" on the next control mounted over that id. A write
 * that leaves the file at that path as it was (another input, a row added
 * after the failed one) keeps the failure.
 *
 * The write is read by position, as everything but `rowsMoved` is: a failure
 * and an upload in flight stay at their ids. A write that moved rows reads as
 * one that replaced them, since the values cannot say which it was.
 *
 * A write that hands back the values it was given returns `held` itself, so
 * React skips the render, as it did when the values were a state of their own.
 */
function written(
  held: HeldState,
  initial: MethodFormValues,
  update: (before: MethodFormValues) => MethodFormValues,
): HeldState {
  const before = held.edited ?? initial;
  const after = update(before);
  // While nothing is edited, even the initial values handed back are a first
  // edit: the form owns its values from then on.
  if (after === held.edited) return held;
  const replaced = [...held.failed].filter((id) => fileUrlAt(before, id) !== fileUrlAt(after, id));
  if (replaced.length === 0) return { ...held, edited: after };
  const failed = new Set(held.failed);
  for (const id of replaced) failed.delete(id);
  return { ...held, edited: after, failed };
}

/**
 * The form as a file is dropped at `id`: a new attempt, which no failure is
 * about yet, and which replaces any upload still arriving there.
 */
function uploadDropped(
  held: HeldState,
  initial: MethodFormValues,
  id: string,
  token: number,
): HeldState {
  const uploads = new Map(held.uploads);
  uploads.set(id, { token, over: fileUrlAt(held.edited ?? initial, id) });
  return { ...held, failed: withoutId(held.failed, id), uploads };
}

/**
 * Where the upload started by drop `token` writes back now, with what the
 * form keeps of it, or `undefined` once nothing waits on it: a newer drop at
 * its id, a reset or the removal of its row replaced it.
 */
function placeOf(held: HeldState, token: number): [string, InFlight] | undefined {
  for (const entry of held.uploads) if (entry[1].token === token) return entry;
  return undefined;
}

/**
 * The form as the upload started by drop `token` fails: marked failed only
 * while its place still holds the file it was dropped over. A file written
 * there while it was in flight (a host's `setValues`, a list's sheet) is a
 * newer answer than the failure, exactly as one written after it would be, so
 * it marks nothing. An upload nothing waits on any more changes nothing.
 */
function uploadFailed(held: HeldState, initial: MethodFormValues, token: number): HeldState {
  const place = placeOf(held, token);
  if (!place) return held;
  const [id, upload] = place;
  const stillThere = fileUrlAt(held.edited ?? initial, id) === upload.over;
  return {
    ...held,
    failed: stillThere ? withId(held.failed, id) : held.failed,
    uploads: withoutEntry(held.uploads, id),
  };
}

/**
 * The form as the upload started by drop `token` lands: its file written at
 * its place, over whatever was written there while it was in flight, since
 * the newest file dropped at a field wins. Its place is its row's id as it is
 * now, which `rowsMoved` carried along while the file was arriving.
 */
function uploadLanded(
  held: HeldState,
  initial: MethodFormValues,
  token: number,
  value: { url: string; filename: string },
): HeldState {
  const place = placeOf(held, token);
  if (!place) return held;
  const [id] = place;
  const next = written(held, initial, (before) => setValueAtPath(before, id.split('.'), value));
  return { ...next, uploads: withoutEntry(next.uploads, id) };
}

/**
 * The form after the rows of the list at `listId` are put in a new order:
 * `order` is handed the rows and answers, for each row of the new list, the
 * index that row held before, leaving out a row that is removed, or `null`
 * when there is nothing to do. Everything the form keeps by id moves with its
 * row: a failure, an upload in flight and what it was dropped over, at the row
 * itself (`attachments.2`) or anywhere inside it (`candidates.2.resume`,
 * `candidates.2.letters.0`). What it kept for a removed row goes with the row.
 *
 * This is the one write the form reads by row rather than by position, and it
 * can because it makes the move itself: a value cannot say that a row moved,
 * so a write handed to `written` could only be guessed at. The move joins the
 * log under `seq`, for the lists to move their rows' identities the same way.
 */
function rowsMoved(
  held: HeldState,
  initial: MethodFormValues,
  listId: string,
  order: (rows: readonly unknown[]) => readonly number[] | null,
  seq: number,
): HeldState {
  const before = held.edited ?? initial;
  const rows = valueAt(before, listId);
  if (!Array.isArray(rows)) return held;
  const sources = order(rows);
  if (!sources) return held;
  const after = setValueAtPath(
    before,
    listId.split('.'),
    sources.map((source) => rows[source]),
  );
  const destination = destinationOf(sources);
  const failed = new Set<string>();
  for (const id of held.failed) {
    const moved = movedId(id, listId, destination);
    if (moved !== undefined) failed.add(moved);
  }
  const uploads = new Map<string, InFlight>();
  for (const [id, upload] of held.uploads) {
    const moved = movedId(id, listId, destination);
    if (moved !== undefined) uploads.set(moved, upload);
  }
  const preparing = new Map<number, string>();
  for (const [token, id] of held.preparing) {
    const moved = movedId(id, listId, destination);
    if (moved !== undefined) preparing.set(token, moved);
  }
  const moves = [...held.moves, { seq, listId, order: sources }];
  return { edited: after, failed, uploads, preparing, moves };
}

/** Whether `index` names a row of `rows`. */
function isRow(rows: readonly unknown[], index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < rows.length;
}

/** The rows' old indices once the row at `index` is removed, or `null` for no row there. */
function withoutRow(index: number) {
  return (rows: readonly unknown[]): number[] | null =>
    isRow(rows, index) ? rows.map((_, i) => i).filter((i) => i !== index) : null;
}

/** The rows' old indices once the row at `from` moves to `to`, or `null` for no move. */
function rowMovedTo(from: number, to: number) {
  return (rows: readonly unknown[]): number[] | null => {
    if (!isRow(rows, from) || !isRow(rows, to) || from === to) return null;
    const order = rows.map((_, i) => i).filter((i) => i !== from);
    order.splice(to, 0, from);
    return order;
  };
}

/**
 * The fields in the host's order: the named ones first, in the order given,
 * then the rest in descriptor order. Stable, and never drops a field.
 */
function orderFields(fields: RunField[], order: readonly string[] | undefined): RunField[] {
  if (!order || order.length === 0) return fields;
  const rank = (field: RunField) => {
    const index = order.indexOf(field.name);
    return index === -1 ? order.length : index;
  };
  return fields
    .map((field, index) => ({ field, index }))
    .sort((a, b) => rank(a.field) - rank(b.field) || a.index - b.index)
    .map(({ field }) => field);
}

/**
 * The state of one method's input form. See `UseMethodFormOptions` for what it
 * takes and `MethodFormController` for what it gives back; render it with
 * `<MethodForm form={...} />`.
 *
 * A different method is a different form: remount (a new `key`) when the
 * descriptor changes, as values belong to the inputs they were typed for.
 */
export function useMethodForm({
  descriptor,
  contract,
  prepareFields,
  order,
  initialValues,
  uploadFile,
  fileSource,
  exampleSource,
}: UseMethodFormOptions): MethodFormController {
  // A joined key rather than the array, so an inline `order` literal does not
  // re-derive the fields on every render.
  const orderKey = order ? order.join('\u0000') : '';
  const fields = useMemo(() => {
    const derived = buildRunFields(descriptor, contract.inputs);
    const prepared = prepareFields ? prepareFields(derived) : derived;
    // The role layout first (subject, then context and guidance, then the
    // references and settings, when the method states roles), then the host's
    // own order over it, which a host states for a reason the method cannot.
    return orderFields(orderByRole(prepared), orderKey ? orderKey.split('\u0000') : undefined);
  }, [descriptor, contract.inputs, prepareFields, orderKey]);

  const initial = useMemo<MethodFormValues>(() => {
    if (typeof initialValues === 'function') return initialValues(seedInputs(fields));
    return initialValues ?? seedInputs(fields);
  }, [initialValues, fields]);

  // The held state's truth is `store`, which every change reads and replaces
  // at once, from an event handler or an upload's callback, never in render;
  // `held` is the same state as last rendered. An upload's callback has to
  // know, when it runs, whether anything still waits on it and where its row
  // has moved, and a state updater could only tell it during the next render.
  // A change that hands back the state it was given renders nothing.
  const store = useRef<HeldState>(NOTHING_HELD);
  const [held, setHeld] = useState<HeldState>(NOTHING_HELD);
  const commit = useCallback((next: HeldState) => {
    if (next === store.current) return;
    store.current = next;
    setHeld(next);
  }, []);
  const edited = held.edited;
  const failedUploadIds = held.failed;
  const uploadingIds = useMemo<ReadonlySet<string>>(
    () => (held.uploads.size === 0 ? EMPTY_IDS : new Set(held.uploads.keys())),
    [held.uploads],
  );
  const preparingIds = useMemo<ReadonlySet<string>>(
    () => (held.preparing.size === 0 ? EMPTY_IDS : new Set(held.preparing.values())),
    [held.preparing],
  );

  // What the person's edits are measured against: the values of the last
  // `reset`, or the initial values as they stood at the first edit since.
  // `null` while nothing is edited, when the form shows the live initial
  // values. Taken once, so a host changing its initial values later does not
  // move it, and an edit stays the person's own. `touched` compares with it.
  const [given, setGiven] = useState<MethodFormValues | null>(null);
  const [attempted, setAttempted] = useState(false);
  // The pattern verdicts of the last attempt, with the values they judged.
  const [breaches, setBreaches] = useState<readonly PatternBreach[]>(NO_BREACHES);
  const [resets, setResets] = useState(0);
  const uploadCounter = useRef(0);
  // Numbers the reports of a file being made, and is never reset either: a
  // field mounted before a reset must not end a report made after it.
  const preparingCounter = useRef(0);
  // Numbers the row moves, and is never reset: a list mounted before a reset
  // must not mistake a move made after it for one it has already replayed.
  const moveCounter = useRef(0);

  const values = edited ?? initial;

  const setValues = useCallback<MethodFormController['setValues']>(
    (next) => {
      setGiven((previous) => previous ?? initial);
      commit(
        written(store.current, initial, (before) =>
          typeof next === 'function' ? next(before) : next,
        ),
      );
    },
    [initial, commit],
  );

  const moveRows = useCallback(
    (listId: string, order: (rows: readonly unknown[]) => readonly number[] | null) => {
      const seq = moveCounter.current + 1;
      const next = rowsMoved(store.current, initial, listId, order, seq);
      if (next === store.current) return;
      moveCounter.current = seq;
      setGiven((previous) => previous ?? initial);
      commit(next);
    },
    [initial, commit],
  );
  const removeItem = useCallback<MethodFormController['removeItem']>(
    (listId, index) => moveRows(listId, withoutRow(index)),
    [moveRows],
  );
  const moveItem = useCallback<MethodFormController['moveItem']>(
    (listId, from, to) => moveRows(listId, rowMovedTo(from, to)),
    [moveRows],
  );

  const reset = useCallback<MethodFormController['reset']>(
    (next) => {
      commit({
        edited: next ?? null,
        failed: EMPTY_IDS,
        uploads: NO_UPLOADS,
        preparing: NO_PREPARING,
        moves: NO_MOVES,
      });
      setGiven(next ?? null);
      setAttempted(false);
      setBreaches(NO_BREACHES);
      setResets((count) => count + 1);
    },
    [commit],
  );

  const dropFile = useMemo(() => {
    if (!uploadFile) return undefined;
    return (id: string, file: File) => {
      // The drop is told apart by its token rather than its id, since its row
      // may move while the file is arriving and its id with it.
      const token = ++uploadCounter.current;
      commit(uploadDropped(store.current, initial, id, token));
      const path = id.split('.');
      let upload: Promise<UploadedFile>;
      try {
        upload = Promise.resolve(uploadFile(file, { id, path }));
      } catch (error) {
        upload = Promise.reject(error);
      }
      // What this upload wrote, handed back to whoever dropped the file: the
      // field matches its URL to the value, which is how it knows its upload's
      // own result whatever render the result lands in. An upload that writes
      // nothing rejects, the one a newer drop, a reset or the removal of its
      // row replaced included, since the field must not wait on a file that
      // will never arrive.
      const landed = upload.then((stored) => {
        if (!placeOf(store.current, token)) {
          throw new Error(
            `A newer file, a reset or the removal of its row replaced the upload dropped at "${id}".`,
          );
        }
        const value =
          typeof stored === 'string'
            ? { url: stored, filename: file.name }
            : { url: stored.url, filename: stored.filename ?? file.name };
        setGiven((previous) => previous ?? initial);
        commit(uploadLanded(store.current, initial, token, value));
        return value;
      });
      // The form handles the rejection itself, so a caller that ignores the
      // promise leaves no unhandled rejection behind. One that nothing waits
      // on any more changes nothing.
      landed.then(undefined, () => commit(uploadFailed(store.current, initial, token)));
      return landed;
    };
  }, [uploadFile, initial, commit]);

  // A file field's camera says it is making a file, at the id it renders under
  // now. The report is told apart by its token, as an upload in flight is by
  // its drop's, because its row may move or go before the field is done:
  // `rowsMoved` carries it along with its row and drops it with a removed one,
  // and the release ends this report alone, so a field unmounting with its
  // removed row never ends the report of the row moved into its place.
  const preparingFile = useCallback<MethodFormController['preparingFile']>(
    (id) => {
      const token = ++preparingCounter.current;
      const held = store.current;
      const preparing = new Map(held.preparing);
      preparing.set(token, id);
      commit({ ...held, preparing });
      return () => {
        const current = store.current;
        if (!current.preparing.has(token)) return;
        const rest = new Map(current.preparing);
        rest.delete(token);
        commit({ ...current, preparing: rest });
      };
    },
    [commit],
  );

  // The controls holding an entry they cannot write, each report by its own
  // token, since two controls may report and each releases only its own. Kept
  // in a ref as well as in state, so `attempt` reads the reports as they are
  // when it runs rather than as last rendered.
  const unwritableStore = useRef<ReadonlyMap<number, string>>(NO_UNWRITABLE);
  const [unwritable, setUnwritable] = useState<ReadonlyMap<number, string>>(NO_UNWRITABLE);
  const unwritableCounter = useRef(0);
  const unwritableInput = useCallback<MethodFormController['unwritableInput']>((id) => {
    const token = ++unwritableCounter.current;
    const next = new Map(unwritableStore.current);
    next.set(token, id);
    unwritableStore.current = next;
    setUnwritable(next);
    return () => {
      if (!unwritableStore.current.has(token)) return;
      const rest = new Map(unwritableStore.current);
      rest.delete(token);
      unwritableStore.current = rest;
      setUnwritable(rest);
    };
  }, []);
  const unwritableIds = useMemo<ReadonlySet<string>>(
    () => (unwritable.size === 0 ? EMPTY_IDS : new Set(unwritable.values())),
    [unwritable],
  );

  const readiness = useMemo(() => computeReadiness(fields, values), [fields, values]);
  const inputs = useMemo(
    () => apiInputsFromRunValues(values, fields, contract.inputs),
    [values, fields, contract.inputs],
  );
  const uploading = uploadingIds.size > 0 || preparingIds.size > 0;
  const patternBreaches = useMemo(() => standingBreaches(breaches, values), [breaches, values]);
  const complete = readiness.ready === readiness.total && !uploading;
  const ready = complete && unwritableIds.size === 0 && patternBreaches.length === 0;
  const touched = useMemo(
    () => uploading || (edited !== null && given !== null && !sameRunValues(edited, given, fields)),
    [uploading, edited, given, fields],
  );

  // The one place a method's patterns run: readiness leaves them out, so the
  // press is what refuses a value its pattern breaks, before any run goes
  // out. Everything is judged as it stands when the press runs, read from the
  // stores rather than from the last render, so a handler that writes the
  // values and then attempts is judged on what it wrote.
  const attempt = useCallback(() => {
    const now = store.current;
    const latest = now.edited ?? initial;
    const found = findPatternBreaches(fields, latest);
    setAttempted(true);
    setBreaches(found.length === 0 ? NO_BREACHES : found);
    const filled = computeReadiness(fields, latest);
    const busy = now.uploads.size > 0 || now.preparing.size > 0;
    return (
      filled.ready === filled.total &&
      !busy &&
      unwritableStore.current.size === 0 &&
      found.length === 0
    );
  }, [fields, initial]);

  return {
    fields,
    values,
    inputs,
    readiness,
    uploading,
    ready,
    attempted,
    patternBreaches,
    touched,
    setValues,
    removeItem,
    moveItem,
    rowMoves: held.moves,
    reset,
    attempt,
    resets,
    uploadingIds,
    preparingIds,
    preparingFile,
    unwritableIds,
    unwritableInput,
    failedUploadIds,
    dropFile,
    fileSource,
    exampleSource,
  };
}

export interface MethodFormProps {
  /** The state to render, from `useMethodForm`. */
  form: MethodFormController;
  /** Holds every control read-only, as a host does while a run is in flight. */
  disabled?: boolean;
  /**
   * `FieldEnv.allowUrl`: `false` takes the "Paste a link instead" link away,
   * and a list of file kinds keeps it on those kinds only (`['document']`).
   */
  allowUrl?: AllowUrl;
  /**
   * `FieldEnv.pictureOrigins`: the web origins, beside the page's own, a file
   * field paints a picture from; `[]` keeps every picture at a third party's
   * address a link. Absent, every web address is painted.
   */
  pictureOrigins?: PictureOrigins;
  /** `FieldEnv.resolveUrl`: turns a stored reference into a URL a preview can load. */
  resolveUrl?: FormResolveUrl;
  /** `FieldEnv.loadBytes`: a stored file's bytes, from which a stored PDF's pages are drawn. */
  loadBytes?: LoadBytes;
  /** `FieldEnv.loadFileSize`: a stored file's size, which a recording's card shows. */
  loadFileSize?: LoadFileSize;
  /** `FieldEnv.pdfWorker`: pdf.js's worker, which draws a PDF's pages in its field. */
  pdfWorker?: PdfWorkerConfig;
  /** `FieldEnv.openExternal`: how the host opens a link to another page. */
  openExternal?: OpenExternal;
  /** `FieldEnv.loadText`: reads a stored text, so an input holding one can be edited. */
  loadText?: LoadText;
  /**
   * Whether the empty optional inputs fold behind a "+ N optional inputs"
   * disclosure (the default), as they do inside a structure. `false` shows
   * every input; a closed optional structure still folds, since the
   * disclosure is what opens it.
   */
  foldOptional?: boolean;
  /**
   * A message per input name, shown on that input over the form's own marks:
   * a server gate's verdict, say.
   */
  errors?: Readonly<Record<string, string>>;
  /** Mounts `FieldStringsProvider` with this locale (`fr`, `fr-FR`…). */
  locale?: string;
  /** Mounts `FieldStringsProvider` with these keys over the locale's pack. */
  strings?: Partial<FieldStrings>;
  /** Mounts `FieldPresentationProvider`; absent, the nearest one applies. */
  presentation?: FieldPresentation;
  /**
   * The host draws the form inside a panel of its own, so the form draws no
   * card inside it: a structure among the inputs is a section, its name a
   * heading over its fields, set off from the inputs beside it by a hairline
   * rather than boxed. A section the run gate refuses draws a red bar down
   * its side, 4 pixels off the form, and sets its message beside its
   * heading, where a card would turn its outline red, so the panel leaves
   * the form 7 pixels of unclipped room at its start edge. Absent, a
   * structure that is an input draws its own card, which is what says where
   * it ends on a bare page.
   */
  framed?: boolean;
  /**
   * How the inputs are laid out. `stack` (the default): one under the other,
   * with no card. `grid`: each input in a card of its own, on a twelve-column
   * grid packed by kind (`packInputs`): two big inputs share a row, up to three
   * small ones stack beside a lone big one, the rest share rows of up to
   * three, and on a narrow screen every card takes the whole width. Every card
   * is as tall as its content, except an empty file input beside a neighbour,
   * whose drop zone grows to the row's height. See docs/method-form.md, "The
   * grid".
   */
  layout?: 'stack' | 'grid';
  /**
   * The inputs a host's synthetic inputs filled and that have not been changed
   * since, by name: each shows "Generated" with a sparkle beside its label.
   * The host removes a name once that input changes.
   */
  generated?: ReadonlySet<string>;
  /**
   * Whether the host is filling the inputs: its synthetic inputs are being
   * made, and land in the form once they are. Every control is held read-only,
   * as with `disabled`, and the inputs show that their values are on their
   * way: in `app` each control fades under its header, and in the grid a
   * sheen sweeps across each card, kept still under `prefers-reduced-motion`.
   * Each card, or a stack as a whole, is `aria-busy`. The host announces what
   * it is doing in its own live region, since it alone knows what it is
   * making. Absent, the nearest `InputsFillingProvider` applies. See
   * docs/method-form.md, "Inputs being filled".
   */
  filling?: boolean;
  /** `FieldEnv.maxFileBytes`: the upload limit, checked in the browser before anything is sent. */
  maxFileBytes?: number;
  /** `FieldEnv.upgradeHref`: where the over-the-limit line's "Upgrade plan" goes. */
  upgradeHref?: string;
  /** Classes for the stack the fields sit in. */
  className?: string;
}

/**
 * Every input of the method `form` holds, rendered through `FieldRenderer`.
 *
 * Each input's id is its name, so a file's upload id is its value path. A
 * gating input still empty after `form.attempt()` is marked `requiredField`,
 * and an optional input started but not complete `incompleteField`; a host's
 * `errors` entry replaces either. A structure the gate refuses marks each
 * field inside it that the gate refuses the same way, at every depth; a
 * host's entry for the structure adds no mark to them and removes none of the
 * gate's. The top-level "+ N optional inputs"
 * disclosure folds and opens exactly as the one inside a structure does,
 * optional structures included.
 */
export function MethodForm({
  locale,
  strings,
  presentation,
  framed,
  filling,
  ...props
}: MethodFormProps) {
  // Always mounted, around whatever `filling` comes to: a host that gives the
  // prop for the fill alone would otherwise remount every input as it starts
  // and ends, and lose what each holds of its own (a file being made, pasted
  // JSON, an open group).
  const inherited = useInputsFilling();
  let body: ReactNode = (
    <InputsFillingProvider filling={filling ?? inherited}>
      <FramedFormContext value={framed ?? false}>
        <MethodFormFields {...props} framed={framed} />
      </FramedFormContext>
    </InputsFillingProvider>
  );
  if (presentation) {
    body = (
      <FieldPresentationProvider presentation={presentation}>{body}</FieldPresentationProvider>
    );
  }
  if (locale !== undefined || strings !== undefined) {
    body = (
      <FieldStringsProvider locale={locale} strings={strings}>
        {body}
      </FieldStringsProvider>
    );
  }
  return body;
}

type MethodFormFieldsProps = Omit<
  MethodFormProps,
  'locale' | 'strings' | 'presentation' | 'filling'
>;

/**
 * The hairline a framed form sets between a structure's section and any
 * input, disclosure or example row beside it: under a section that anything
 * follows, and over a section that follows anything but another section, so
 * two sections share one rule. It is the edge the section's card drew when
 * the form was not framed, drawn once between two neighbours rather than
 * around one of them, so a section last in the form leaves no rule over the
 * host's own action row. Each rule is the section's own: a neighbour's root
 * may be a box of its own (a boolean's row is filled, bordered and padded),
 * and a border or padding set on it would reshape that box. Tailwind reads
 * the classes whole in source, so they are spelled out.
 */
const SECTION_RULES =
  '[&>[data-form-section]:not(:last-child)]:border-b [&>[data-form-section]:not(:last-child)]:border-border [&>[data-form-section]:not(:last-child)]:pb-6 [&>:not([data-form-section])+[data-form-section]]:border-t [&>:not([data-form-section])+[data-form-section]]:border-border [&>:not([data-form-section])+[data-form-section]]:pt-6';

function MethodFormFields({
  form,
  disabled: disabledGiven,
  allowUrl: allowUrlGiven,
  pictureOrigins: pictureOriginsGiven,
  resolveUrl,
  loadBytes,
  loadFileSize,
  pdfWorker,
  openExternal,
  loadText,
  foldOptional = true,
  errors,
  framed,
  layout = 'stack',
  generated,
  maxFileBytes,
  upgradeHref,
  className,
}: MethodFormFieldsProps) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const filling = useInputsFilling();
  // A value typed while the host fills the form would be lost to the fill.
  const disabled = disabledGiven || filling;
  const [showOptional, setShowOptional] = useState(false);
  // The folded group's disclosure: the person's own choice, which a refusal or
  // a host's error on one of its inputs opens once (see below) and which only
  // the person closes again.
  const [showFoldedGroup, setShowFoldedGroup] = useState(false);
  const [flaggedSeen, setFlaggedSeen] = useState('');
  const {
    fields: allFields,
    values,
    setValues,
    removeItem,
    rowMoves,
    reset,
    attempted,
    patternBreaches,
    touched,
    resets,
    uploadingIds,
    preparingIds,
    preparingFile,
    unwritableInput,
    failedUploadIds,
    dropFile,
    fileSource,
    exampleSource,
  } = form;

  // The same answer on every render for a list the host writes inline, so the
  // environment below is not remade for a new array saying the same thing.
  const urlKey = allowUrlKey(allowUrlGiven);
  const allowUrl = useMemo(() => allowUrlOfKey(urlKey), [urlKey]);
  const originsKey = pictureOriginsKey(pictureOriginsGiven);
  const pictureOrigins = useMemo(() => pictureOriginsOfKey(originsKey), [originsKey]);
  const uploadErrors = useMemo(
    () => new Map([...failedUploadIds].map((id) => [id, s.uploadFailed] as const)),
    [failedUploadIds, s.uploadFailed],
  );
  // One record for the whole form, so a size survives a control that unmounts.
  const chosenSizes = useChosenFileSizes();
  const env = useMemo<FieldEnv>(
    () => ({
      disabled,
      onDropFile: dropFile,
      onPreparingFile: preparingFile,
      onUnwritableInput: unwritableInput,
      uploadingIds,
      uploadErrors,
      // A list's remove button goes through the form, which carries a failed
      // upload, or one in flight, along with the rows it renumbers, and logs
      // the move for every list to move its rows' identities the same way,
      // whether the button or the host moved them.
      onRemoveItem: removeItem,
      rowMoves,
      allowUrl,
      pictureOrigins,
      resolveUrl,
      loadBytes,
      loadFileSize,
      pdfWorker,
      openExternal,
      loadText,
      fileSource,
      maxFileBytes,
      upgradeHref,
    }),
    [
      maxFileBytes,
      upgradeHref,
      disabled,
      dropFile,
      preparingFile,
      unwritableInput,
      uploadingIds,
      uploadErrors,
      removeItem,
      rowMoves,
      allowUrl,
      pictureOrigins,
      resolveUrl,
      loadBytes,
      loadFileSize,
      pdfWorker,
      openExternal,
      loadText,
      fileSource,
    ],
  );

  // The role layout (MTHDS 9.2.0 `role` hints, docs/method-form.md): the
  // references and settings a method states fold behind a disclosure of their
  // own, after every other input, unless the run waits for one that nothing
  // fills. With no role stated, nothing is in that group and the form is as it
  // was. The optional disclosure below covers the other inputs only.
  const roles = formHasRoles(allFields);
  const roleFolded = allFields.filter((field) => formGroupOf(field, roles) === 'folded');
  const fields = allFields.filter((field) => !roleFolded.includes(field));

  // The same disclosure the object control draws inside a structure, at the
  // top level. With folding off, only a closed optional structure folds: it
  // has no control of its own, and the disclosure is what opens it.
  // An app draws a native date as one short picker, never as a structure,
  // so an optional one stands with the other inputs (InputDate's "Empty").
  const foldsAsStructure = (field: RunField) =>
    isOptionalStructure(field) && !(presentation === 'app' && isNativeDateNode(field));
  const structureOpen = anyOptionalStructureOpen(fields.filter(foldsAsStructure), values);
  const expanded = showOptional || structureOpen;
  const stands = useStandingFields({
    fields,
    values,
    opened: showOptional,
    expanded,
    epoch: resets,
    takesPart: foldOptional ? undefined : foldsAsStructure,
  });
  const standing = fields.filter(stands);
  const grouped = fields.filter((field) => !stands(field));
  const hasStructure = fields.some(foldsAsStructure);

  const toggle = () => {
    setShowOptional(!expanded);
    if (hasStructure) {
      setValues((previous) =>
        expanded
          ? closeOptionalStructures(fields, previous)
          : openOptionalStructures(fields, previous),
      );
    }
  };

  // Why the form's own gate refuses an input, once the person has tried to
  // run: what a structure's members are marked by as well. No pattern runs
  // here, since this renders on every keystroke: what a pattern refused is
  // the verdict `attempt` stored, which stands until its value changes.
  const refusalOf = (field: RunField) =>
    attempted
      ? attemptRefusal(
          field,
          field.name,
          ownProp(values, field.name),
          mustBeFilled(field),
          patternBreaches,
        )
      : undefined;
  const hostErrorOf = (field: RunField) => (errors ? ownProp(errors, field.name) : undefined);
  const errorFor = (field: RunField, judged: ReturnType<typeof refusalOf>): string | undefined => {
    const hostError = hostErrorOf(field);
    if (hostError) return hostError;
    const refusal = judged?.refusal;
    if (refusal === 'required') return s.requiredField;
    if (refusal === 'invalid') {
      // The leaf's own problem, or a list's first refused item by position.
      return judged?.located
        ? locatedProblemMessage(judged.located, s, (leaf) =>
            fieldLabel(leaf.title, leaf.name, presentation),
          )
        : undefined;
    }
    return refusal === 'incomplete' ? s.incompleteField : undefined;
  };

  // The folded group opens by itself when one of its inputs is newly refused
  // after an attempt, or newly carries a host's error (a server's verdict), so
  // a mark is never first drawn out of sight. Opened, it is the person's: it
  // stays open once the value is put right, and its Hide button closes it
  // even while a mark stands. Only a name the last render did not flag opens
  // it: a mark going away, with others still standing, is no new mark to
  // show, and reopened a group the person had closed. Adjusted during render,
  // as React has state follow a change in what it is derived from, so no
  // frame shows it closed.
  const flaggedNames = roleFolded
    .filter((field) => refusalOf(field)?.refusal !== undefined || hostErrorOf(field))
    .map((field) => field.name);
  const flagged = flaggedNames.join('\u0000');
  const seenNames = flaggedSeen === '' ? [] : flaggedSeen.split('\u0000');
  const newlyFlagged = flaggedNames.some((name) => !seenNames.includes(name));
  if (flagged !== flaggedSeen) {
    setFlaggedSeen(flagged);
    if (newlyFlagged) setShowFoldedGroup(true);
  }
  // An input of the group still making a file (photos being read into pages
  // or made into one PDF, docs/camera.md) holds that work in its own state,
  // and unmounting it drops the work and ends its report, so `ready` turned
  // true and a run went out without the file. The group therefore cannot be
  // hidden while one of its inputs is making a file: its Hide button waits.
  const foldedBusy = roleFolded.some((field) =>
    [...preparingIds].some((id) => id === field.name || id.startsWith(`${field.name}.`)),
  );
  const foldedGroupOpen = showFoldedGroup || foldedBusy || newlyFlagged;

  const renderField = (field: RunField) => {
    const judged = refusalOf(field);
    const refusal = judged?.refusal;
    return (
      // Remounted on each reset, so no control keeps what it held for the
      // values the reset replaced (a file still arriving, a failed drop). A
      // structure the gate refuses marks the members it refuses, whatever
      // a host's message says of the structure.
      <GeneratedInputContext
        key={`${field.name}:${resets}`}
        value={generated?.has(field.name) ?? false}
      >
        <RefusedStructureContext value={refusal ? field.name : null}>
          <FieldRenderer
            field={field}
            id={field.name}
            value={ownProp(values, field.name)}
            error={errorFor(field, judged)}
            env={env}
            onChange={(next) => setValues((previous) => ({ ...previous, [field.name]: next }))}
          />
        </RefusedStructureContext>
      </GeneratedInputContext>
    );
  };
  const example = exampleSource && (
    <FillWithExample
      source={exampleSource}
      fields={allFields}
      touched={touched}
      // Filling is a reset to the example's values: the attempt, the
      // failed uploads and any upload in flight go with what was there.
      onFill={(next) => reset(next)}
      disabled={disabled}
    />
  );
  const showsToggle = grouped.length > 0 || structureOpen;
  const optionalToggle = (className?: string) =>
    showsToggle && (
      <OptionalToggle
        count={grouped.length}
        expanded={expanded}
        onToggle={toggle}
        noun="input"
        disabled={hasStructure && disabled}
        className={className}
      />
    );
  const foldedGroupToggle = roleFolded.length > 0 && (
    <button
      type="button"
      data-folded-group=""
      onClick={() => setShowFoldedGroup(!foldedGroupOpen)}
      aria-expanded={foldedGroupOpen}
      disabled={foldedBusy}
      className={cn(
        'flex w-fit items-center gap-1.5 rounded-sm text-[12px] text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground max-sm:min-h-11',
        focusOutlineClass,
        'focus-visible:outline-offset-2',
      )}
    >
      {foldedGroupOpen ? (
        <Minus className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Plus className="h-3 w-3" aria-hidden="true" />
      )}
      {foldedGroupOpen ? s.foldedGroupHide : s.foldedGroupShow(roleFolded.length)}
    </button>
  );

  if (layout === 'grid') {
    // The inputs that stand first, then the optional ones under their
    // disclosure, each group packed on its own grid, then the role-folded
    // group's.
    const grid = (group: readonly RunField[]) => (
      <div className="grid grid-cols-12 items-start gap-4 @max-[767px]/inputs:grid-cols-1">
        {packInputs(group, (field) => isFilled(ownProp(values, field.name))).map((cell) => (
          <div
            key={cell.fields.map((field) => field.name).join('+')}
            data-input-cell={cell.grow ? 'grow' : cell.fields.length > 1 ? 'stack' : ''}
            className={cn(
              'flex min-w-0 flex-col gap-4 @max-[767px]/inputs:col-span-1',
              SPAN[cell.span],
              cell.grow ? 'self-stretch' : 'self-start',
            )}
          >
            {cell.fields.map((field) => (
              <InputCard key={field.name} fill={cell.grow}>
                {renderField(field)}
              </InputCard>
            ))}
          </div>
        ))}
      </div>
    );
    // Each card is the box its input's structure would otherwise draw, so a
    // structure in a card draws none of its own. The grid reads the form's
    // own width, not the window's: under 768 pixels of it, in a host's
    // narrow panel as on a phone, every card takes the whole width.
    return (
      <ChosenFileSizesContext value={chosenSizes}>
        <PatternBreachesContext value={patternBreaches}>
          <InputCardContext value>
            <div className={cn('flex flex-col gap-4 @container/inputs', className)}>
              {example}
              {grid(standing)}
              {/* 22px under the inputs and 14px over the optional ones, as the
                  canvas spaces it, out of the column's 16px gap. */}
              {optionalToggle(presentation === 'app' ? 'mt-1.5 -mb-0.5' : undefined)}
              {expanded && grouped.length > 0 && grid(grouped)}
              {foldedGroupToggle}
              {foldedGroupOpen && roleFolded.length > 0 && grid(roleFolded)}
            </div>
          </InputCardContext>
        </PatternBreachesContext>
      </ChosenFileSizesContext>
    );
  }

  return (
    <ChosenFileSizesContext value={chosenSizes}>
      <PatternBreachesContext value={patternBreaches}>
        <div
          // A stack draws no card for the sheen to cross, so its controls fade alone.
          aria-busy={filling || undefined}
          className={cn(
            'space-y-6',
            framed && SECTION_RULES,
            filling && fillingFadeClass,
            className,
          )}
        >
          {example}
          {(expanded ? fields : standing).map(renderField)}
          {optionalToggle()}
          {/* The group's disclosure and inputs are children of the form itself,
          not of a wrapper, so a framed form's section rules (`SECTION_RULES`,
          which reach direct children) separate them as they do the rest. */}
          {foldedGroupToggle}
          {foldedGroupOpen && roleFolded.map(renderField)}
        </div>
      </PatternBreachesContext>
    </ChosenFileSizesContext>
  );
}

/**
 * The columns a grid cell spans, written out whole so Tailwind finds each
 * class in source.
 */
const SPAN: Record<number, string> = {
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  7: 'col-span-7',
  12: 'col-span-12',
};

/** One cell of the grid: one input, or a stack of small inputs beside a lone big one. */
interface InputCell {
  fields: RunField[];
  span: 4 | 5 | 6 | 7 | 12;
  /** An empty file input beside a neighbour: its card takes the row's height. */
  grow: boolean;
}

/**
 * How much room an input's kind takes: a structure or a list, a file or a long
 * text, or a small input. A list of files is one file input that takes
 * several, so it weighs as a file, as the canvas weighs it.
 */
function weightOf(field: RunField): 7 | 5 | 4 {
  // A native date is drawn as one short picker, a small input like any other.
  if (isNativeDateNode(field)) return 4;
  switch (field.kind) {
    case 'list':
      return isFileField(field.item) ? 5 : 7;
    case 'object':
      return 7;
    case 'document':
    case 'image':
    case 'audio':
    case 'prose':
    case 'unknown':
      return 5;
    default:
      return 4;
  }
}

/**
 * The grid's cells, by kind and never by what was typed: a structure or a
 * list beside a file or a long text (7 and 5 columns), then two of a weight
 * together (6 and 6), then a lone big input beside a stack of up to three
 * small ones, or alone across the row, then the small inputs in rows of up to
 * three. `filled` says whether a file input holds a file, since only an empty
 * one grows to its row.
 */
export function packInputs(
  fields: readonly RunField[],
  filled: (field: RunField) => boolean,
): InputCell[] {
  const heavy = fields.filter((field) => weightOf(field) === 7);
  const medium = fields.filter((field) => weightOf(field) === 5);
  const light = fields.filter((field) => weightOf(field) === 4);
  const cells: InputCell[] = [];
  const grows = (field: RunField, span: number) =>
    isFileField(field) && !filled(field) && span < 12;
  const one = (field: RunField, span: InputCell['span']): InputCell => ({
    fields: [field],
    span,
    grow: grows(field, span),
  });
  while (heavy.length > 0 && medium.length > 0) {
    cells.push(one(heavy.shift()!, 7), one(medium.shift()!, 5));
  }
  while (heavy.length >= 2) cells.push(one(heavy.shift()!, 6), one(heavy.shift()!, 6));
  while (medium.length >= 2) cells.push(one(medium.shift()!, 6), one(medium.shift()!, 6));
  const lone = heavy.shift() ?? medium.shift();
  if (lone) {
    if (light.length > 0) {
      const stack = light.splice(0, 3);
      const span = weightOf(lone) === 7 ? 7 : 6;
      cells.push(one(lone, span), { fields: stack, span: span === 7 ? 5 : 6, grow: false });
    } else {
      cells.push(one(lone, 12));
    }
  }
  while (light.length > 0) {
    const row = light.splice(0, 3);
    const span = (12 / row.length) as InputCell['span'];
    for (const field of row) cells.push(one(field, span));
  }
  return cells;
}

/** Whether an input holds a value: what decides whether an empty file input grows. */
function isFilled(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  return !(Array.isArray(value) && value.length === 0);
}

/**
 * One input's card, as the Pipelex Studio canvas draws it: the card's fill, a
 * hairline ring, 12px corners, and the input's header and control inside. It
 * is a container, so a structure's rows go under their labels once the card is
 * narrow, and the box a structure inside would draw of its own, so it draws
 * none. The plain form's grid draws one per input, and a host's designed
 * layout wraps each input it places in the same card, so both layouts show
 * the same Input field. While the inputs are being filled
 * (`InputsFillingProvider`), the card shows it, and once they are, a host
 * marks each input it filled with `generated`.
 */
export function InputCard({
  fill = false,
  generated = false,
  children,
}: {
  fill?: boolean;
  /** The input holds what the host filled it with: its header says "Generated", as `MethodForm`'s `generated` has it. */
  generated?: boolean;
  children: ReactNode;
}) {
  const card = useFillingCard(useInputsFilling());
  return (
    <InputCardContext value>
      <InputFillContext value={fill}>
        <div
          ref={card.ref}
          data-input-card=""
          aria-busy={card['aria-busy']}
          className={cn(
            'flex min-w-0 flex-col rounded-xl border border-border bg-card px-[18px] pt-4 pb-[18px] text-foreground @container',
            fill && 'flex-1',
            card.className,
          )}
        >
          <GeneratedInputContext value={generated}>{children}</GeneratedInputContext>
        </div>
      </InputFillContext>
    </InputCardContext>
  );
}
