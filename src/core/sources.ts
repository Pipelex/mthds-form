/**
 * The two optional host seams beside the upload: a **file source**, which lets
 * a file field take a file the host already stores, and an **example source**,
 * which lets a whole form take a set of values someone saved for the method.
 *
 * The kernel states the shapes and applies the answers; the host answers. It
 * knows nothing of any platform's routes, records or permissions: a host maps
 * its own list onto these shapes, and a host that gives neither seam gets the
 * form it had before. The file source is a picker the host draws itself
 * (`./react`'s `FilePickerSource`), which hands back `SourceFile`s; the example
 * source is a list the kernel draws (`FillWithExample`). docs/sources.md is the
 * contract.
 *
 * Shapes and pure functions only, so a host's server can import the types it
 * answers with, and the rules that write an answer into a value are tested in
 * node. No React, no fetch. How anything DRAWS is a rendering, so the host's
 * file picker and the line it draws under an example's name are `./react`'s
 * (`FilePickerSource.renderPicker`, `ExamplePickerSource.renderDetail`), never
 * a field of these shapes.
 */

import {
  formatOfFile,
  GENERIC_MIME_TYPE,
  normalizeMimeType,
  type FileFormat,
} from './file-formats';

/** A file the host already stores, as its picker hands it back to be written into a field. */
export interface SourceFile {
  /** The file's identity in the host's store. */
  id: string;
  /**
   * The stored file's address, written into the field as its `url`, exactly as
   * an upload's result is. Several files may share one address.
   */
  url: string;
  /** The file's name, written into the field as its `filename`. */
  name: string;
  /** The file's MIME type, when the host knows it. */
  mediaType?: string;
  /**
   * The file's size in bytes, when the host knows it: what a chosen
   * recording's card shows beside its length. It is never written into the
   * field, whose value carries no size.
   */
  size?: number;
}

/** One example of a method: a name and the inputs a run of it sends. */
export interface FormExample {
  /** The example's identity in the host's list. */
  id: string;
  /** The example's name, shown on its row. */
  name: string;
  /**
   * The inputs as a run takes them: each input `{ concept, content }`, an
   * optional input left out, an empty plural input a bare `[]`. It is the
   * shape `apiInputsFromRunValues` produces, so a host saves an example from
   * `form.inputs` and hands it back as it is.
   */
  inputs: Readonly<Record<string, unknown>>;
}

/** One page of an example source's list. */
export interface ExampleSourceQuery {
  /** Where to continue: absent for the first page, else the previous page's `nextCursor`. */
  cursor?: string;
  /** Aborted when the answer is no longer wanted. */
  signal: AbortSignal;
}

/** One page of an example source's answer. */
export interface ExampleSourcePage {
  /** The page's examples, in the order the list shows them. */
  examples: readonly FormExample[];
  /** Where the next page starts, or nothing when this page is the last. */
  nextCursor?: string | null;
}

/**
 * Where a form can take a whole set of values. When a form has one, it offers
 * "Fill with an example". `open`, `rename` and `delete` are capabilities: each
 * is offered on a row's menu only when given, Open first, so a host gives each
 * only to a person it is for, and `rename` and `delete` only to a person
 * allowed to change examples. A source with any one of them has a row menu.
 *
 * The three are declared as methods, as `./react`'s `renderDetail` is,
 * because TypeScript compares a method's parameter in both directions: a
 * source whose handlers take the host's own example type, the type its `list`
 * answers with, is accepted. Declared as function-typed properties they would
 * refuse it under `strictFunctionTypes`, which is why they must stay methods.
 * The control calls each on its source, so a class's methods keep `this`.
 */
export interface ExampleSource {
  /** Lists one page of the method's examples. Rejecting shows the failure with Try again. */
  list: (query: ExampleSourceQuery) => Promise<ExampleSourcePage>;
  /**
   * Opens an example in the host's own surface, to show what it holds and
   * what it produced. Choosing Open closes the list and gives focus back to
   * "Fill with an example", then calls `open` once, so a surface the host
   * opens over the form from there returns focus there as it closes.
   *
   * `fill` is the row's own choice of that example, made when it is called:
   * the example's inputs read back against the form's fields as they are at
   * that moment, "Replace what you entered?" asked first when the form holds
   * the person's own values, and nothing at all while the form is held shut
   * or once the control is gone, `hideWhenEmpty` having taken it away included.
   * It fills through the same path a row's choice does, so a host's "Fill the
   * form" calls it rather than setting the values itself. It may be called
   * any number of times, or never.
   */
  open?(example: FormExample, fill: () => void): void;
  /**
   * Renames an example. Resolving to the example as stored replaces the row;
   * resolving to nothing keeps the row under the new name.
   */
  rename?(example: FormExample, name: string): Promise<FormExample | void>;
  /** Deletes an example. Asked for only after the person confirmed it. */
  delete?(example: FormExample): Promise<void>;
  /**
   * Whether "Fill with an example" is left out while the method has no
   * example. `false` by default, when the empty list says how to make one.
   * A host sets it for a person who cannot save an example, to whom an empty
   * list has nothing to offer; the form then asks for the first page as it
   * mounts, to know whether to offer the control.
   */
  hideWhenEmpty?: boolean;
}

/** What a chosen file writes into its field. */
export interface SourceFileValue {
  url: string;
  filename: string;
  /** The canonical type of the format the file was taken as, when its store recorded another. */
  mime_type?: string;
}

/**
 * What a chosen file writes into its field: the same `{ url, filename }` an
 * upload writes, and, given the field's `formats`, the `mime_type` of the
 * format the file was taken as when its store recorded it under another type
 * that format answers to.
 *
 * `isAcceptedFile` takes a `sales.csv` a store recorded as `text/plain`,
 * because the CSV format answers to that type. The runtime judges a stored
 * file by the type its value declares before the type its store recorded, so
 * the value declares `text/csv`: left undeclared, the runtime would read the
 * recorded `text/plain` as a `txt` and refuse the run on a site taking `csv`.
 * A file recorded under its canonical type, under none or under the generic
 * `application/octet-stream` declares nothing, the runtime reading its type as
 * the form did.
 */
export function sourceFileValue(
  file: SourceFile,
  formats?: readonly FileFormat[],
): SourceFileValue {
  const value: SourceFileValue = { url: file.url, filename: file.name };
  const recorded = normalizeMimeType(file.mediaType ?? '');
  if (!formats || !recorded || recorded === GENERIC_MIME_TYPE) return value;
  const format = formatOfFile(formats, { name: file.name, type: recorded });
  return format && format.mimeType !== recorded ? { ...value, mime_type: format.mimeType } : value;
}

/** The `url` a list item holds, when it is a file value holding one. */
function heldUrl(item: unknown): string | undefined {
  if (!item || typeof item !== 'object') return undefined;
  const url = (item as { url?: unknown }).url;
  return typeof url === 'string' && url !== '' ? url : undefined;
}

/** The addresses a list's items hold, each once. */
function heldUrls(items: readonly unknown[]): Set<string> {
  return new Set(items.map(heldUrl).filter((url): url is string => url !== undefined));
}

/**
 * A list of files with the chosen files written into it, in the order they
 * were chosen: first into the rows that hold no file yet (a row the person
 * added and left empty), then as new rows after the last. A file whose address
 * the list already holds is not written again, and neither is a second choice
 * of one address: two rows of a source may name the same stored file. Each is
 * written by `sourceFileValue` with the list's item `formats`. Returns a new
 * array and leaves `held` as it was.
 */
export function addChosenFiles(
  held: readonly unknown[] | undefined,
  chosen: readonly SourceFile[],
  formats?: readonly FileFormat[],
): unknown[] {
  const items = [...(held ?? [])];
  const urls = heldUrls(items);
  let free = 0;
  for (const file of chosen) {
    if (urls.has(file.url)) continue;
    urls.add(file.url);
    while (free < items.length && heldUrl(items[free]) !== undefined) free += 1;
    if (free < items.length) items[free] = sourceFileValue(file, formats);
    else items.push(sourceFileValue(file, formats));
    free += 1;
  }
  return items;
}

/** Where `placeDroppedFiles` puts a batch of files, and what it leaves out. */
export interface DroppedFilesPlacement {
  /**
   * The list once the rows the batch needs are appended: `held` as it was,
   * then one empty row (`undefined`) per file that did not go into a free row.
   * A new array whenever rows are appended, and a copy of `held` otherwise.
   */
  items: unknown[];
  /** How many rows were appended, so a caller writes the list only when it grew. */
  appended: number;
  /** The row each placed file goes to, in the order the files were given. */
  targets: number[];
  /** How many files, from the end of the batch, found no room. */
  leftOut: number;
}

/**
 * Where a batch of `count` files dropped on a list of files goes: first into
 * the rows that are free, in index order, then into new rows after the last,
 * as far as `maxItemCount` allows. The files keep the order they were given,
 * and those beyond the room are left out from the end of the batch.
 *
 * A row is free when it holds no file (its value carries no `url`) and
 * `isFree` says so too. The caller's predicate is where it adds what only it
 * knows of a row: that a file is still arriving there, whose write-back the row
 * must be kept for, or that the host reports a failure there, the only record
 * that one of the person's files did not arrive. Without one, every row holding
 * no file is free.
 *
 * It mirrors `addChosenFiles`, so the two ways several files enter a list fill
 * it alike, and it knows nothing of `File`: the caller judges each file and
 * hands over how many it accepted.
 */
export function placeDroppedFiles(
  held: readonly unknown[] | undefined,
  count: number,
  maxItemCount: number | undefined,
  isFree: (index: number) => boolean = () => true,
): DroppedFilesPlacement {
  const items = [...(held ?? [])];
  const targets: number[] = [];
  for (let index = 0; index < items.length && targets.length < count; index += 1) {
    if (heldUrl(items[index]) === undefined && isFree(index)) targets.push(index);
  }
  let appended = 0;
  while (targets.length < count && (maxItemCount === undefined || items.length < maxItemCount)) {
    targets.push(items.length);
    items.push(undefined);
    appended += 1;
  }
  return { items, appended, targets, leftOut: count - targets.length };
}

/**
 * How many files `placeDroppedFiles` can place in `held`: its free rows, by the
 * same test, and the rows its bound still allows after the last. `undefined`
 * when the list has no bound, since appending then never runs out.
 */
export function roomForDroppedFiles(
  held: readonly unknown[] | undefined,
  maxItemCount: number | undefined,
  isFree: (index: number) => boolean = () => true,
): number | undefined {
  if (maxItemCount === undefined) return undefined;
  const items = held ?? [];
  let free = 0;
  for (let index = 0; index < items.length; index += 1) {
    if (heldUrl(items[index]) === undefined && isFree(index)) free += 1;
  }
  return free + Math.max(0, maxItemCount - items.length);
}

/**
 * How many files `addChosenFiles` writes for `chosen` into `held`: the choices
 * whose address the list does not hold yet, each address once. This is what a
 * choice spends of `roomForChosenFiles`, so a held file chosen again, or a
 * second row naming a chosen file, takes no room.
 */
export function chosenFilesAdded(
  held: readonly unknown[] | undefined,
  chosen: readonly SourceFile[],
): number {
  const urls = heldUrls(held ?? []);
  const before = urls.size;
  for (const file of chosen) urls.add(file.url);
  return urls.size - before;
}

/**
 * How many files a list may still take from a source: its bound less the files
 * it holds, since `addChosenFiles` writes into its empty rows before adding
 * any. `undefined` when the list has no bound.
 */
export function roomForChosenFiles(
  held: readonly unknown[] | undefined,
  maxItemCount: number | undefined,
): number | undefined {
  if (maxItemCount === undefined) return undefined;
  const files = (held ?? []).filter((item) => heldUrl(item) !== undefined).length;
  return Math.max(0, maxItemCount - files);
}
