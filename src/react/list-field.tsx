'use client';

import { shownAsOptional } from '../core/readiness';
import { isNativeDateNode } from '../core/native-content';
import {
  addChosenFiles,
  placeDroppedFiles,
  roomForChosenFiles,
  roomForDroppedFiles,
} from '../core/sources';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { focusOutlineClass, selectedHoverBorderClass } from './role-tokens';
import { cn, isThenable } from './utils';
import type { ListRunField, RunField, SourceFile } from '../core';
import { conceptCategory, isFileField } from '../core/descriptor';
import { intentOf } from '../core/hints';
import { urlAllowedFor } from './allow-url';
import { ConceptPill } from './concept-pill';
import {
  fieldLabel,
  shownDescription,
  shownItemDescription,
  useFieldPresentation,
} from './field-presentation';
import { FieldRenderer, type FieldEnv } from './field-renderer';
import {
  FieldDescription,
  FieldHeader,
  ItemCount,
  OptionalMark,
  OptionalPill,
} from './field-shell';
import {
  ChosenFileSizesContext,
  InputFillContext,
  ListRowContext,
  useChosenFileSizes,
  useStructureDepth,
} from './field-context';
import { appIconButtonClass } from './field-styles';
import { PasteJsonEditor, PasteJsonSwitch } from './paste-json';
import { ZoneLink } from './zone-link';
import { FileTooLarge, type OversizedFile } from './file-too-large';
import { TakePhotoButton } from './photo-camera';
import { takesPhotos } from '../core/photo-file';
import { linkHoverWashClass, linkTextClass } from './role-tokens';
import { use } from 'react';
import { rowActionClass, smallPrintClass } from './field-styles';
import { useFieldStrings } from './field-strings';
import { FilePicker, FilePickerEntry } from './file-picker';
import { firstFocusable, followingFocusable } from './focus';
import { ListDropAreaContext, type ListDropArea, type PlacedFile } from './list-drop-area';
import { ListFileDrop, useListDropReport } from './list-file-drop';
import { PasteLinkButton } from './list-link';
import { EMPTY_LINK_DRAFT, LinkEntry, type LinkDraft } from './link-entry';
import { givenLink, looksLikeLink } from './file-link';
import { withAcceptedType } from './accepted-file';
import { destinationOf, movedId, type RowMove } from './row-moves';

interface ListFieldProps {
  field: ListRunField;
  value: unknown[] | undefined;
  onChange: (value: unknown[]) => void;
  id: string;
  error?: string;
  env?: FieldEnv;
}

/**
 * A repeatable list of one element type. Each item is an indexed row with its
 * own remove control; "Add" appends a fresh entry. The element renders through
 * the same `FieldRenderer`, so a list of documents gets dropzones and a list of
 * structured concepts gets nested cards - no special-casing per element type.
 *
 * **A row is a thing, not a slot.** Its React key is generated when the row
 * appears and travels with it, so removing an earlier row moves the later ones
 * instead of renumbering them into each other - which is what used to drop a
 * half-typed value or a pending preview onto the neighbouring row. The row's
 * field ID stays POSITIONAL (`cvs.1`), because that ID is a PATH: a host writes
 * an upload back with `setValueAtPath(current, id.split('.'), value)`, over its
 * values as they are when the upload lands, and `setValueAtPath` is a pure
 * function of the value tree. Handing out an opaque
 * token instead would mean the kernel keeping a live token-to-index registry for
 * that function to consult, which is exactly the kind of hidden state the
 * headless core does not have.
 *
 * The positional ID is why removal is BLOCKED while a file is arriving anywhere
 * in this list - see `listIsBusy`. Together those two are the whole fix: a
 * generated key cannot rescue a write-back either, because the keys live in this
 * control's state and not in the value, so a host that replaces `values`
 * wholesale reconciles by length just as positions do. What a stable identity
 * buys over a position is exactly the reorderings the KERNEL performs, and it
 * performs one, plus those a host tells it of: a host that moves rows itself
 * logs each move in `FieldEnv.rowMoves`, as `useMethodForm` does, and the list
 * replays the log on its keys (see `useRowKeys`).
 */
export function ListField({ field, value, onChange, id, error, env }: ListFieldProps) {
  const s = useFieldStrings();
  // Same label chrome switch as `FieldShell` - this control owns its own label
  // because the items-count badge sits beside it. See `field-presentation.tsx`.
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  // A value that is not an array (a host's or a hand-written one) reads as
  // empty rather than taking the form down at its first `.map`.
  const items = Array.isArray(value) ? value : [];
  const [rowKeys, setRowKeys] = useRowKeys(items.length, id, env?.rowMoves);
  const [pickerOpen, setPickerOpen] = useState(false);
  const chosenSizes = useChosenFileSizes();
  // Paste JSON, in an app: the list's value as JSON in place of its rows.
  const [json, setJson] = useState(false);
  // An app's list of files shows its first few and "+N more", which opens the rest.
  const [showAll, setShowAll] = useState(false);
  // An app's list keeps the over-the-limit line of its latest pick, through
  // the swap of its zone for "Add more files" once a file is in.
  const [tooLarge, setTooLarge] = useState<readonly OversizedFile[] | null>(null);
  // The latest batch's refusals and count, kept when the empty zone gives way to "Add more".
  const dropReport = useListDropReport();
  const depth = useStructureDepth();
  const fill = use(InputFillContext);
  const pickerEntryRef = useRef<HTMLButtonElement>(null);
  // The drop area's own file dialog, which the host's picker offers as its upload.
  const uploadRef = useRef<(() => void) | null>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  // The row the sheet's last chosen file was written into, set as the sheet
  // closes on Use and read once as focus goes back.
  const landedRow = useRef<number | null>(null);
  // Upload failures a removal left at the wrong position; see `rowEnv` below.
  const [staleErrors, setStaleErrors] = useState<ReadonlyMap<string, string>>(NO_ERRORS);
  // The uploads this list handed the host that have not answered yet, one entry
  // each: on a list of files, every file its drop area placed and every file
  // dropped on one of its rows. See `rowEnv`.
  const [pending, setPending] = useState<ReadonlyMap<number, PendingUpload>>(NO_UPLOADS);
  const nextUpload = useRef(0);
  // The rows those uploads belong to now. An entry keeps the id it was handed
  // and the newest move the host had logged then, and the moves logged since
  // carry it to its row's id now, as they carry the rows' identities: a host
  // that moves a row during an upload moves the row's write-back with it, so
  // the list follows the upload to the row's new position, and lets go of one
  // whose row the host removed, whose write-back the host has cancelled.
  const rowMoves = env?.rowMoves;
  const arriving = useMemo(() => arrivingRows(pending, rowMoves), [pending, rowMoves]);
  // The rows whose file field is making a file from its camera's photos and
  // has not handed it to the host yet, followed through the host's row moves
  // as the uploads above are. Known only through a host that takes
  // `onPreparingFile`, which `rowEnv` passes each report on to. See `rowEnv`.
  const [preparing, setPreparing] = useState<ReadonlyMap<number, PendingUpload>>(NO_UPLOADS);
  const nextPreparing = useRef(0);
  const preparingRows = useMemo(() => arrivingRows(preparing, rowMoves), [preparing, rowMoves]);

  const setItem = (index: number, itemValue: unknown) => {
    const next = items.slice();
    next[index] = itemValue;
    onChange(next);
  };
  const removeItem = (index: number) => {
    // Drop the identity WITH the row rather than letting the length
    // reconciliation lop one off the end, or every row below this one would
    // take its neighbour's key and remount holding its neighbour's state. A
    // host that logs its moves records this one too, and the identities move
    // when the list replays it, on the one path every other move takes.
    if (!env?.rowMoves) setRowKeys((prev) => prev.filter((_, i) => i !== index));
    // A host that follows rows removes this one itself, moving what it keeps
    // by a later row's id along with the row, so there is nothing to hold back.
    const hostRemoves = env?.onRemoveItem;
    if (hostRemoves) {
      hostRemoves(id, index);
      return;
    }
    setStaleErrors((prev) => withRenumberedErrors(prev, id, index, env?.uploadErrors));
    onChange(items.filter((_, i) => i !== index));
  };
  const addItem = () => onChange([...items, emptyValue(field.item)]);
  // A native date's row is one picker in an app, not a structure's fields.
  const structuredRows = field.item.kind === 'object' && !(isApp && isNativeDateNode(field.item));

  // A file arriving anywhere in this list - a row that IS a dropzone, or one
  // that contains one - pins the row numbering until it lands. Removing a row
  // renumbers every row after it, and an upload the host is still holding
  // resolves against the ID it was handed at drop time: the file would be
  // written into whichever row had moved into that position. Silently, and with
  // the form still looking correctly filled.
  //
  // ADD stays available on purpose. Appending leaves every existing index where
  // it was, so an in-flight write-back is unaffected, and freezing it would make
  // filling a list of files needlessly serial.
  //
  // The host says which files are arriving through `uploadingIds`, and a list
  // of files adds the uploads it handed over itself, until each answers or the
  // host removes its row, so a host that reports no `uploadingIds` still has
  // those rows pinned. A row whose camera is still making its file pins them
  // too: its file is on its way, only not yet handed over.
  const busy = listIsBusy(id, env?.uploadingIds) || arriving.size > 0 || preparingRows.size > 0;

  // An upload failure is keyed by position like everything else here, and it
  // outlives its upload, so the busy rule above cannot cover it: removing a row
  // renumbers every row after it, and the host's message for `cvs.1` would then
  // show on whichever row moved into `cvs.1`, while the row that failed showed
  // nothing. A host handed only the shorter array cannot re-key its map, so
  // the list pays for the staleness where it creates it: each failure at a
  // renumbered position is held back from the rows until the host removes or
  // changes it, or a new file is dropped at that position. A host that takes
  // removals through `onRemoveItem` re-keys its map itself, and nothing is held
  // back from it (see `removeItem`).
  const hostErrors = env?.uploadErrors;
  useEffect(() => {
    setStaleErrors((prev) => {
      if (prev.size === 0) return prev;
      const next = new Map([...prev].filter(([key, message]) => hostErrors?.get(key) === message));
      return next.size === prev.size ? prev : next;
    });
  }, [hostErrors]);
  // A list of files keeps its own record of the uploads it hands the host, and
  // every one of them passes through here: a file dropped on a row as much as
  // one its drop area places, which calls the same `onDropFile`. Until an
  // upload a host returns answers, its row is that upload's write-back target,
  // kept from the area's next batch and from removal whether or not the host
  // reports `uploadingIds`. One entry per upload, because a row still waiting
  // can take a second file dropped on it directly, and the first answer must
  // not free it. A throw is not caught here: the row's dropzone reports it.
  const fileItem = isFileField(field.item) ? field.item : null;
  // A list of web pages, in an app, is a list of addresses: it is drawn as a
  // list of rows with "Add item", each row a web page field that opens its
  // link input first with its upload folded under it, as a single web page
  // field does, rather than as a list of files, which adds through its own
  // drop area and camera and whose rows stay upload-first. Only where a
  // document's link is offered: without it there is no address to type, and
  // the list of files is the way in.
  const webpageList =
    presentation === 'app' &&
    fileItem?.kind === 'document' &&
    intentOf(fileItem) === 'webpage' &&
    urlAllowedFor(env?.allowUrl, 'document');
  const fileList = webpageList ? null : fileItem;
  const tracksUploads = fileItem !== null;
  const rowEnv = useMemo<FieldEnv | undefined>(() => {
    if (!env || (staleErrors.size === 0 && !tracksUploads && !env.onPreparingFile)) return env;
    const drop = env.onDropFile;
    const prepare = env.onPreparingFile;
    const uploadErrors =
      staleErrors.size === 0
        ? env.uploadErrors
        : new Map(
            [...(env.uploadErrors ?? [])].filter(
              ([key, message]) => staleErrors.get(key) !== message,
            ),
          );
    return {
      ...env,
      uploadErrors,
      onDropFile: drop
        ? (dropId, file) => {
            // A new file at a position is a new attempt there, so what the host
            // says about that position from now on is about the file that is there.
            setStaleErrors((prev) => {
              if (!prev.has(dropId)) return prev;
              const next = new Map(prev);
              next.delete(dropId);
              return next;
            });
            const upload = drop(dropId, file);
            if (tracksUploads && isThenable(upload)) {
              const token = nextUpload.current++;
              const seq = env.rowMoves?.[env.rowMoves.length - 1]?.seq ?? 0;
              setPending((prev) => new Map(prev).set(token, { id: dropId, seq }));
              // Both outcomes, so a rejection, which the host reports through
              // `uploadErrors` on the row, is never left unhandled here.
              const answered = () => setPending((prev) => withoutUpload(prev, token));
              void Promise.resolve(upload).then(answered, answered);
            }
            return upload;
          }
        : undefined,
      // A row's camera making its file: recorded under the id it reports, with
      // the move logged then, so it follows the row through the host's moves as
      // an upload does, and let go by its own release, wherever its row is by
      // then. Passed on to the host, whose release it calls in turn.
      onPreparingFile: prepare
        ? (rowId) => {
            const token = nextPreparing.current++;
            const seq = env.rowMoves?.[env.rowMoves.length - 1]?.seq ?? 0;
            setPreparing((prev) => new Map(prev).set(token, { id: rowId, seq }));
            const release = prepare(rowId);
            let released = false;
            return () => {
              if (released) return;
              released = true;
              setPreparing((prev) => withoutUpload(prev, token));
              release();
            };
          }
        : undefined,
    };
  }, [env, staleErrors, tracksUploads]);
  // A `Concept[N]` slot is full at N. The bound is the method's, read off the
  // same `maxItems` ajv enforces, so offering one more row would offer one the
  // gate then refuses. It is deliberately NOT `itemCount`, which is the LOWER
  // bound: a schema stating "at least two" would otherwise be presented as a
  // list of exactly two, with Add dead over a list the method lets you grow.
  const isFull = field.maxItemCount !== undefined && items.length >= field.maxItemCount;

  // A list of files takes several of the host's files at once: into the rows
  // the person added and left empty first, then as new rows after the last
  // (`addChosenFiles`), so its room is its bound less the files it holds. A
  // list of structures holding a file does not: a file is not a structure, so
  // each nested file field offers its own. It is shut while a row's file is
  // arriving, as the remove buttons are, because the row an upload will write
  // back to is still empty and would otherwise be filled under it.
  //
  // A list whose item keeps no format (the formats its method states,
  // `file_formats` in MTHDS 11.2.0, and the host's share none) offers neither the team's
  // files nor its drop area below: each would only refuse what it offered, and
  // each row says why, as a single file field does.
  const itemTakesNoFile = fileItem !== null && fileItem.formats.length === 0;
  const fileSource = itemTakesNoFile ? undefined : env?.fileSource;
  const room = roomForChosenFiles(items, field.maxItemCount);

  // A list of files also takes several files from the person's device at once,
  // dropped or picked on a drop area of its own, exactly when the host can
  // upload one. Each accepted file goes into a free row first, then into a new
  // one (`placeDroppedFiles`), and is handed to the host as if it had been
  // dropped on that row. A row is free when it holds no file, no file is still
  // arriving there (its write-back's target, which must not be filled under
  // it: the host says so through `uploadingIds`, and the list knows it of the
  // uploads it handed over itself, see `rowEnv`) and the rows show no failure there (the
  // only record that one of the person's files did not arrive). The area stays
  // open while files are arriving, as Add does, because appending moves no row
  // and the free-row test never targets one in flight. See docs/upload-seam.md,
  // "A list of files takes several files at once".
  const dropFile = rowEnv?.onDropFile;
  const dropOffered = fileList !== null && dropFile !== undefined && !itemTakesNoFile;
  const isFreeRow = (index: number) => {
    const rowId = `${id}.${index}`;
    return (
      !arriving.has(rowId) &&
      !preparingRows.has(rowId) &&
      !env?.uploadingIds?.has(rowId) &&
      !rowEnv?.uploadErrors?.has(rowId)
    );
  };
  const dropRoom = dropOffered ? roomForDroppedFiles(items, field.maxItemCount, isFreeRow) : 0;
  const dropOpen = dropOffered && !env?.disabled && dropRoom !== 0;
  // The files placed and not yet taken by their row's field, by row id; see
  // `ListDropArea`.
  const placed = useRef(new Map<string, PlacedFile>());
  const [placements, setPlacements] = useState(0);
  const dropArea = useMemo<ListDropArea | null>(() => {
    if (!dropOffered) return null;
    return {
      generation: placements,
      open: dropOpen,
      takePlaced: (rowId) => {
        const file = placed.current.get(rowId);
        placed.current.delete(rowId);
        return file;
      },
    };
  }, [dropOffered, dropOpen, placements]);
  // The drop area, and the row focus goes to when a pick made from the keyboard
  // fills the list: the area shuts as the list fills, and the input that held
  // focus is disabled under it. As after a choice in the sheet, focus goes to
  // the last row filled, or on past the area when that row has nothing to take
  // it yet, as a row whose file is still arriving does not.
  const dropRef = useRef<HTMLDivElement>(null);
  // The row to land on, and the control focus left, whose following control
  // takes it when the row has nothing to take it yet. Setting it also opens
  // the list's every row, since the row that filled it can be one "+N more"
  // hides, and a hidden row takes no focus.
  const landing = useRef<{ row: number; from: HTMLElement | null } | null>(null);
  useEffect(() => {
    const landed = landing.current;
    if (landed === null) return;
    landing.current = null;
    const rows = rowsRef.current?.querySelectorAll(':scope > [data-list-row]');
    const target =
      firstFocusable(rows?.[landed.row]) ?? followingFocusable(landed.from, landed.from);
    target?.focus();
  });
  const placeFiles = (files: readonly File[]): number => {
    if (!dropFile) return 0;
    const placement = placeDroppedFiles(items, files.length, field.maxItemCount, isFreeRow);
    // Written before the first upload is asked for, so a host that records what
    // each upload was dropped over sees the rows it is dropped into.
    if (placement.appended > 0) onChange(placement.items);
    // `dropFile` is the rows' own `onDropFile`, so each upload handed over here
    // is recorded as arriving exactly as one dropped on the row is.
    placement.targets.forEach((index, order) => {
      const dropped = files[order];
      if (!dropped) return;
      // Under the type the list accepted it as, as a field hands over its own.
      const file = fileList ? withAcceptedType(fileList.formats, dropped) : dropped;
      const rowId = `${id}.${index}`;
      placed.current.set(rowId, { file, upload: handOver(dropFile, rowId, file) });
    });
    const count = placement.targets.length;
    if (count > 0) setPlacements((generation) => generation + 1);
    if (count > 0 && count === dropRoom && dropRef.current?.contains(document.activeElement)) {
      const row = placement.targets[count - 1];
      landing.current = row === undefined ? null : { row, from: dropRef.current };
      // The row may sit behind "+N more": the full list shows every row.
      setShowAll(true);
    }
    return count;
  };

  // An app's list of files also takes an address, where the host offers the
  // link on its item's kind: typed under its drop area, it becomes a file of
  // the list, in the first free row or a new one after the last, by the same
  // placement a dropped file gets. With no upload it is the way in, open from
  // the start. A list of web pages is rows of addresses already.
  const linkOffered = fileList !== null && urlAllowedFor(env?.allowUrl, fileList.kind);
  // A list whose item keeps no format and whose host offers no link takes
  // nothing at all: it says so where its rows would start, since a required
  // list would otherwise shut the run without a word.
  const takesNothing = itemTakesNoFile && !linkOffered;
  const linkRoom = linkOffered ? roomForDroppedFiles(items, field.maxItemCount, isFreeRow) : 0;
  // An empty list's big drop zone holds that link's way in, "or paste a
  // link" under its formats, as a single file field's zone does; once the
  // list holds a file, "Paste a link" stands beside "Add more files". Either
  // opens the link input with Add (`LinkEntry`) where it stood, whose address
  // is added on Add or Enter only, and only an `https://` or
  // `pipelex-storage://` one; the input then shuts. What it holds is the
  // list's (`linkDraft`), so it survives the input's move between the zone
  // and the rows. With no upload, the input is the way in, open from the
  // start, and empties after each address for the next.
  const [linkDraft, setLinkDraft] = useState<LinkDraft | null>(null);
  const linkOnly = linkOffered && !dropOffered;
  const linkShut = !!env?.disabled || linkRoom === 0;
  const linkInZone = isApp && linkOffered && dropOffered && items.length === 0 && !json;
  // "Paste a link" beside "Add more files". A grid of pictures offers none
  // once it holds one, as the canvas's InputImage draws it: its "Add more
  // images" is a cell of the grid, and a link pasted on the grid is still
  // taken.
  const linkInAddRow =
    isApp && linkOffered && dropOffered && items.length > 0 && !json && fileList.kind !== 'image';
  const linkUnderGrid =
    isApp && linkOffered && dropOffered && items.length > 0 && !json && fileList.kind === 'image';
  const linkRef = useRef<HTMLDivElement>(null);
  const pasteLinkRef = useRef<HTMLButtonElement>(null);
  // Set by an address the input added and shut on, spent once "Paste a link"
  // is back to take focus.
  const refocusPasteLink = useRef(false);
  useEffect(() => {
    if (!refocusPasteLink.current) return;
    refocusPasteLink.current = false;
    pasteLinkRef.current?.focus();
  });
  // Set by an address a list that takes links alone added: its input stays
  // open, emptied for the next, and takes focus back from the Add button the
  // empty input disables.
  const linkInputRef = useRef<HTMLInputElement>(null);
  const refocusLinkInput = useRef(false);
  useEffect(() => {
    if (!refocusLinkInput.current) return;
    refocusLinkInput.current = false;
    linkInputRef.current?.focus();
  });
  const addLink = (url: string): boolean => {
    const placement = placeDroppedFiles(items, 1, field.maxItemCount, isFreeRow);
    const target = placement.targets[0];
    if (target === undefined) return false;
    const next = placement.items;
    next[target] = { url };
    onChange(next);
    // The address that fills the list shuts the way in that held focus, so
    // focus lands on the row it went into, as a pick that fills it does.
    if (linkRoom === 1) {
      landing.current = { row: target, from: linkRef.current };
      setShowAll(true);
    } else if (!linkOnly) {
      refocusPasteLink.current = true;
    } else {
      refocusLinkInput.current = true;
    }
    return true;
  };
  const giveLink = (url: string) => {
    if (!addLink(url)) return;
    setLinkDraft(linkOnly ? EMPTY_LINK_DRAFT : null);
  };
  // A link pasted on the list's drop zone or its "Add more" row is added at
  // once; an address of another kind opens the input holding it, with the
  // refusal.
  const pasteLink = (event: React.ClipboardEvent) => {
    if (!linkOffered || linkShut || json) return;
    const text = event.clipboardData.getData('text');
    if (!looksLikeLink(text)) return;
    event.preventDefault();
    const url = givenLink(text);
    if (url === null) setLinkDraft({ text: text.trim(), refused: true });
    else giveLink(url);
  };
  const linkEntry = (centered: boolean) => (
    <LinkEntry
      ariaLabel={s.listUrlAria(label)}
      draft={linkDraft ?? EMPTY_LINK_DRAFT}
      onDraft={setLinkDraft}
      onAdd={giveLink}
      onCancel={linkOnly ? undefined : () => setLinkDraft(null)}
      disabled={linkShut}
      // Focus follows the click that opened it; open from the start, it
      // would pull focus into the form on page load.
      autoFocus={!linkOnly}
      centered={centered}
      inputRef={linkInputRef}
    />
  );

  const label = fieldLabel(field.title, field.name, presentation);
  // "of N" is a claim about an EXACT count, so it needs both bounds and needs
  // them equal. Read off `itemCount` alone - the LOWER bound - a model saying
  // "at least two" was announced as a list of exactly two and then read
  // `3 of 2 items` the moment a third row arrived. Every other list is a plain
  // count, which is the honest thing to say about a slot with room to grow.
  const exactCount =
    field.itemCount !== undefined && field.maxItemCount === field.itemCount
      ? field.itemCount
      : undefined;
  // In an app, an empty list's own count says nothing the Add button under it
  // does not: "0 items" is shown only where the list says how many it wants.
  const countShown = !isApp || items.length > 0 || exactCount !== undefined;
  const kinds = ['list', conceptCategory(field.item)] as const;
  const description = shownDescription(field.description, label, kinds, presentation);
  // A row says no description of its own in an app, so what the item's says
  // beyond the list's label and description is said here, once.
  const itemDescription = shownItemDescription(
    field.item.description,
    label,
    field.description,
    kinds,
    presentation,
  );

  const takeChosen = (files: readonly SourceFile[]) => {
    const next = addChosenFiles(items, files, fileItem?.formats);
    landedRow.current = lastWrittenRow(items, next);
    chosenSizes.keep(files);
    onChange(next);
  };

  const pickerSheet = fileSource && fileList && (
    <FilePicker
      source={fileSource}
      label={label}
      formats={fileList.formats}
      multiple
      maxChoices={room}
      held={items}
      onUpload={dropOffered && dropOpen ? () => uploadRef.current?.() : undefined}
      open={pickerOpen}
      onOpenChange={setPickerOpen}
      disabled={env?.disabled || busy}
      returnFocusTo={pickerEntryRef}
      onCloseAutoFocus={(event) => {
        // Focus goes back to the row that opened the sheet, unless the
        // choice filled the list and shut that row: then to the row
        // the last chosen file was written into.
        const landed = landedRow.current;
        landedRow.current = null;
        if (landed === null || !pickerEntryRef.current?.disabled) return;
        const rows = rowsRef.current?.querySelectorAll(':scope > [data-list-row]');
        const target = firstFocusable(rows?.[landed]);
        if (!target) return;
        event.preventDefault();
        target.focus();
      }}
      onUse={takeChosen}
    />
  );

  if (isApp) {
    const count =
      items.length > 0 || exactCount !== undefined
        ? exactCount !== undefined
          ? s.itemsCountOf(items.length, exactCount)
          : s.itemsCount(items.length)
        : undefined;
    const top = depth === 0 && label.trim() !== '';
    const row = (item: unknown, index: number) => (
      <ChosenFileSizesContext value={chosenSizes}>
        <ListRowContext value>
          <FieldRenderer
            // `required: true`: a row is in the array because the person added
            // it, so it is never optional.
            field={{ ...field.item, title: '', name: `${field.name}[${index}]`, required: true }}
            value={item}
            onChange={(v) => setItem(index, v)}
            id={`${id}.${index}`}
            env={rowEnv}
          />
        </ListRowContext>
      </ChosenFileSizesContext>
    );
    const remove = (index: number, name: string, className?: string) => (
      <button
        type="button"
        onClick={() => removeItem(index)}
        disabled={env?.disabled || busy}
        aria-label={name}
        className={cn(appIconButtonClass, focusOutlineClass, className)}
      >
        <X className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
      </button>
    );
    // A file's cross is named after its file, "Remove nda.pdf"; a row whose
    // file has no name yet is its number's.
    const removeName = (item: unknown, index: number) => {
      const name = fileName(item);
      return name ? s.removeNamedFile(name) : s.removeItemAria(index + 1);
    };
    const fileName = (item: unknown): string | undefined =>
      typeof item === 'object' && item !== null && 'filename' in item
        ? String((item as { filename?: unknown }).filename ?? '') || undefined
        : undefined;
    const caption = error && (
      <p className="text-[11px] text-destructive" role="alert">
        {error}
      </p>
    );

    let body: ReactNode;
    if (json) {
      body = (
        <PasteJsonEditor
          field={field}
          value={items}
          disabled={env?.disabled || busy}
          onUse={(next) => {
            onChange(next as unknown[]);
            setJson(false);
          }}
        />
      );
    } else if (fileList) {
      // A list of files: the big drop zone while it is empty, then the files
      // as lines, or the pictures as a grid, with "Add more" under them.
      const pickEntry = fileSource && (
        <FilePickerEntry
          ref={pickerEntryRef}
          label={label}
          disabled={env?.disabled || busy || room === 0}
          onOpen={() => setPickerOpen(true)}
          inZone
        />
      );
      const add = (cellSpan?: number) =>
        !dropOffered ? (
          // No upload: the team's files are the one way to add more.
          fileSource && (
            <button
              ref={pickerEntryRef}
              type="button"
              aria-haspopup="dialog"
              disabled={env?.disabled || busy || room === 0}
              onClick={() => setPickerOpen(true)}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 self-start rounded-md px-2.5 text-[13px] font-medium transition-colors max-md:min-h-11',
                linkTextClass,
                linkHoverWashClass,
                'disabled:cursor-not-allowed disabled:opacity-50',
                focusOutlineClass,
              )}
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" />
              {fileList.kind === 'image' ? s.addMoreImages : s.addMoreFiles}
            </button>
          )
        ) : (
          <ListFileDrop
            label={label}
            formats={fileList.formats}
            shut={!dropOpen}
            onPlace={placeFiles}
            maxFileBytes={env?.maxFileBytes}
            upgradeHref={env?.upgradeHref}
            variant="add"
            onTooLarge={setTooLarge}
            report={dropReport}
            buttonRef={fileSource ? pickerEntryRef : undefined}
            uploadRef={uploadRef}
            images={fileList.kind === 'image'}
            cellSpan={cellSpan}
            onPick={fileSource && room !== 0 ? () => setPickerOpen(true) : undefined}
            aside={
              linkInAddRow &&
              linkDraft === null && (
                <PasteLinkButton
                  buttonRef={pasteLinkRef}
                  disabled={linkShut}
                  onOpen={() => setLinkDraft(EMPTY_LINK_DRAFT)}
                />
              )
            }
            onPaste={pasteLink}
          />
        );
      if (items.length === 0 && takesNothing) {
        body = <p className="text-[12px] text-muted-foreground">{s.noAcceptedFormat}</p>;
      } else if (items.length === 0) {
        body = dropOffered ? (
          <div ref={dropRef} className="flex flex-1 flex-col">
            <ListFileDrop
              label={label}
              formats={fileList.formats}
              shut={!dropOpen}
              onPlace={placeFiles}
              maxFileBytes={env?.maxFileBytes}
              upgradeHref={env?.upgradeHref}
              variant="zone"
              onTooLarge={setTooLarge}
              report={dropReport}
              uploadRef={uploadRef}
              pickerEntry={pickEntry}
              kind={fileList.kind}
              statedFormats={fileList.statedFormats !== undefined}
              bounded={field.maxItemCount !== undefined}
              link={
                linkInZone &&
                (linkDraft !== null ? (
                  linkEntry(true)
                ) : (
                  <ZoneLink disabled={linkShut} onOpen={() => setLinkDraft(EMPTY_LINK_DRAFT)} />
                ))
              }
              onPaste={pasteLink}
              fill={fill}
            />
          </div>
        ) : (
          fileSource && (
            <FilePickerEntry
              ref={pickerEntryRef}
              label={label}
              disabled={env?.disabled || busy || room === 0}
              onOpen={() => setPickerOpen(true)}
            />
          )
        );
      } else if (fileList.kind === 'image') {
        // Up to seven pictures, the first one large; past seven, six and a
        // "+N more" cell. "Add more images" fills the free cells of the last row.
        const shownCount = items.length > 7 && !showAll ? 6 : items.length;
        const more = items.length - shownCount;
        const one = items.length === 1;
        const cells = (one ? 1 : 4 + Math.max(0, shownCount - 1)) + (more > 0 ? 1 : 0);
        const span = one ? 1 : (3 - (cells % 3)) % 3 || 3;
        body = (
          <div
            ref={rowsRef}
            className={cn(
              'grid gap-1.5',
              one ? 'auto-rows-[180px] grid-cols-1' : 'auto-rows-[78px] grid-cols-3',
            )}
          >
            <ListDropAreaContext.Provider value={dropArea}>
              {items.map((item, index) => (
                <div
                  key={rowKeys[index] ?? index}
                  data-list-row
                  hidden={index >= shownCount}
                  className={cn(
                    'group relative overflow-hidden rounded-lg bg-input shadow-[inset_0_0_0_1px_var(--border,hsl(240_5.9%_90%))]',
                    index === 0 && !one && 'col-span-2 row-span-2',
                  )}
                >
                  {row(item, index)}
                  {remove(
                    index,
                    removeName(item, index),
                    'absolute top-1 right-1 size-7 bg-black/55 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-black/70 hover:text-white max-md:size-9 max-md:opacity-100',
                  )}
                </div>
              ))}
            </ListDropAreaContext.Provider>
            {more > 0 && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className={cn(
                  'grid place-items-center rounded-lg bg-input text-[14px] font-semibold text-foreground',
                  focusOutlineClass,
                )}
              >
                {s.moreImages(more)}
              </button>
            )}
            {add(span)}
          </div>
        );
      } else {
        // The first four files as lines, each with its remove cross, then
        // "+ N more · M files in all".
        body = (
          <div className="flex flex-col gap-1.5">
            <div ref={rowsRef} className="flex flex-col gap-1.5">
              <ListDropAreaContext.Provider value={dropArea}>
                {items.map((item, index) => (
                  <div
                    key={rowKeys[index] ?? index}
                    data-list-row
                    hidden={!showAll && index >= 4}
                    className={cn(
                      'flex min-h-12 items-center gap-2.5 rounded-[9px] bg-input py-1.5 pr-1.5 pl-2',
                      fileList.kind === 'audio' && 'relative',
                    )}
                  >
                    <div className="min-w-0 flex-1">{row(item, index)}</div>
                    {/* A recording's cross sits on its name's line, so its
                        player keeps the row's whole width, as the board draws it. */}
                    {remove(
                      index,
                      removeName(item, index),
                      fileList.kind === 'audio' ? 'absolute top-2 right-2' : undefined,
                    )}
                  </div>
                ))}
              </ListDropAreaContext.Provider>
            </div>
            {items.length > 4 && !showAll && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className={cn(
                  'self-start rounded-sm px-0.5 text-left text-[12.5px] leading-[17px] text-muted-foreground hover:text-foreground',
                  focusOutlineClass,
                )}
              >
                {s.moreFiles(items.length - 4, items.length)}
              </button>
            )}
            {add()}
          </div>
        );
      }
    } else {
      // Numbered items on a thin rule, each with its remove cross, and
      // "Add item" under them.
      body = (
        <div className="flex flex-col border-l-[1.5px] border-border pl-3.5">
          <div ref={rowsRef} className="flex flex-col">
            <ListDropAreaContext.Provider value={dropArea}>
              {items.map((item, index) =>
                structuredRows ? (
                  <div key={rowKeys[index] ?? index} data-list-row>
                    <div className="mt-1.5 flex items-center justify-between gap-2 pt-1 pb-0.5">
                      <b className="text-[12px] leading-4 font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                        {index + 1}
                      </b>
                      {remove(index, s.removeItemAria(index + 1))}
                    </div>
                    {row(item, index)}
                  </div>
                ) : (
                  <div
                    key={rowKeys[index] ?? index}
                    data-list-row
                    className="flex items-center gap-2 py-[3px]"
                  >
                    <span
                      aria-hidden="true"
                      className="w-[18px] shrink-0 text-right font-mono text-[12px] leading-4 font-medium text-muted-foreground"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">{row(item, index)}</div>
                    {remove(index, s.removeItemAria(index + 1))}
                  </div>
                ),
              )}
            </ListDropAreaContext.Provider>
          </div>
          <div className="py-1">
            <button
              type="button"
              onClick={addItem}
              disabled={env?.disabled || isFull}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors max-md:min-h-11',
                linkTextClass,
                linkHoverWashClass,
                'disabled:cursor-default disabled:bg-transparent disabled:text-muted-foreground',
                focusOutlineClass,
              )}
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" />
              {s.addItem}
            </button>
          </div>
        </div>
      );
    }

    const header = top ? (
      <FieldHeader
        label={label}
        // A file input that takes several counts nothing beside its label, as
        // the canvas's InputImage, InputDocument and InputAudio draw it: its
        // files are there to be seen. A list of an exact number of files
        // keeps "N of M", the one place that number is said.
        count={fileList !== null && exactCount === undefined ? undefined : count}
        optional={shownAsOptional(field)}
        description={description}
        aside={
          // In an app, a list of files is one file input that takes several,
          // as the canvas draws it: Paste JSON is for structures and other
          // lists, a list of web pages' rows of addresses included.
          !(isApp && fileList !== null) && (
            <PasteJsonSwitch
              label={label}
              json={json}
              onChange={setJson}
              disabled={env?.disabled || busy}
            />
          )
        }
      />
    ) : label.trim() !== '' ? (
      <div className="flex flex-col gap-px pt-2.5 pb-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[13px] leading-[18px] font-semibold text-foreground">{label}</span>
          {count && <ItemCount>{count}</ItemCount>}
          {shownAsOptional(field) && <OptionalPill />}
        </div>
        {description && (
          <p className="m-0 text-[12px] leading-4 text-muted-foreground">{description}</p>
        )}
      </div>
    ) : null;

    return (
      <div className={cn('flex flex-1 flex-col', top ? 'gap-3' : 'gap-0')}>
        {header}
        {itemDescription && <FieldDescription>{itemDescription}</FieldDescription>}
        {body}
        {linkOffered && !json && !linkInZone && (
          <div ref={linkRef} className="empty:hidden">
            {linkOnly || linkDraft !== null
              ? linkEntry(false)
              : !linkInAddRow &&
                !linkUnderGrid && (
                  <PasteLinkButton
                    buttonRef={pasteLinkRef}
                    disabled={linkShut}
                    onOpen={() => setLinkDraft(EMPTY_LINK_DRAFT)}
                  />
                )}
          </div>
        )}
        {/* On a touch screen, a list of files still takes photos: "Take photo"
            adds an empty row, whose own camera makes the file, page by page. */}
        {fileList && dropOffered && takesPhotos(fileList) && !json && (
          <TakePhotoButton label={label} disabled={env?.disabled || isFull} onTake={addItem} />
        )}
        {tooLarge && env?.maxFileBytes !== undefined && (
          <FileTooLarge
            files={tooLarge}
            limit={env.maxFileBytes}
            upgradeHref={env.upgradeHref}
            recording={fileList?.kind === 'audio'}
            onDismiss={() => setTooLarge(null)}
          />
        )}
        {pickerSheet}
        {caption}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span
          className={cn(
            'text-[13px] font-medium leading-none text-foreground',
            isApp ? 'text-[13.5px]' : 'font-mono',
          )}
        >
          {label}
        </span>
        {!isApp && <ConceptPill conceptRef={field.conceptRef} category="list" />}
        {countShown && (
          <span className={smallPrintClass(isApp)}>
            {exactCount !== undefined
              ? s.itemsCountOf(items.length, exactCount)
              : s.itemsCount(items.length)}
          </span>
        )}
        {shownAsOptional(field) && <OptionalMark />}
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      {itemDescription && <FieldDescription>{itemDescription}</FieldDescription>}

      <div ref={rowsRef} className="space-y-2">
        {/* With a drop area, the area stands in for this line: its own words
            say what to do, and three dashed boxes one above another would read
            as three equal choices. In an app the Add button stands in for it
            too: an empty box over a button that says "Add item" is a slot
            waiting to be filled, which is how a studio shows a list and not
            how a product page does. */}
        {items.length === 0 && !dropOffered && !isApp && (
          <p className="rounded-md border border-dashed border-border bg-input/50 px-3 py-4 text-center text-[12px] text-muted-foreground">
            {takesNothing ? s.noAcceptedFormat : s.noItemsYet}
          </p>
        )}
        <ListDropAreaContext.Provider value={dropArea}>
          {items.map((item, index) => (
            <div
              key={rowKeys[index] ?? index}
              data-list-row
              className={cn(
                'rounded-md border border-border bg-card/40 p-3',
                // A row holding a structure puts its number and its remove
                // button on a line of their own, so its fields take the row's
                // whole width: beside the button every input in the row ended
                // a button short of the edge, a third of a phone's row.
                structuredRows
                  ? 'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1'
                  : 'flex items-start gap-2',
              )}
            >
              <span
                className={cn(
                  'shrink-0 text-muted-foreground',
                  isApp ? 'text-[12px] tabular-nums' : 'font-mono text-[11px]',
                  structuredRows ? 'col-start-1 row-start-1' : 'mt-1 w-5 text-center',
                )}
              >
                {index + 1}
              </span>
              <div className={structuredRows ? 'col-span-3 row-start-2 min-w-0' : 'min-w-0 flex-1'}>
                <ChosenFileSizesContext value={chosenSizes}>
                  <FieldRenderer
                    // `required: true`: a row is in the array because the person
                    // added it, so it is never optional - an object row is never an
                    // optional structure that folds or closes.
                    field={{
                      ...field.item,
                      title: '',
                      name: `${field.name}[${index}]`,
                      required: true,
                    }}
                    value={item}
                    onChange={(v) => setItem(index, v)}
                    id={`${id}.${index}`}
                    env={rowEnv}
                  />
                </ChosenFileSizesContext>
              </div>
              <button
                type="button"
                onClick={() => removeItem(index)}
                disabled={env?.disabled || busy}
                aria-label={s.removeItemAria(index + 1)}
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive disabled:opacity-50 max-sm:size-11',
                  structuredRows ? 'col-start-3 row-start-1' : 'mt-0.5 max-sm:mt-0',
                  focusOutlineClass,
                )}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </ListDropAreaContext.Provider>

        {dropOffered && fileItem && (
          <div ref={dropRef}>
            <ListFileDrop
              label={label}
              formats={fileItem.formats}
              shut={!dropOpen}
              onPlace={placeFiles}
              uploadRef={uploadRef}
            />
          </div>
        )}

        {/* A row added to a list that takes nothing could never be filled,
            and a required list would hold the run shut on it. The rows it
            already holds keep their remove buttons. */}
        {!takesNothing && (
          <button
            type="button"
            onClick={addItem}
            disabled={env?.disabled || isFull}
            className={cn(
              isApp
                ? // A secondary action of the same family as the team's files
                  // row under it, and the field above it.
                  rowActionClass
                : [
                    'inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border text-[13px] text-muted-foreground transition-colors max-sm:h-11',
                    // The edge under the pointer is the accent's, as a selected
                    // pill's is; the fill under it stays neutral.
                    'hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50',
                    selectedHoverBorderClass,
                  ],
              focusOutlineClass,
            )}
          >
            <Plus
              className={cn('h-4 w-4', isApp && 'shrink-0 text-muted-foreground')}
              aria-hidden="true"
            />
            {s.addItem}
          </button>
        )}
        {fileSource && fileItem && (
          <>
            <FilePickerEntry
              ref={pickerEntryRef}
              label={label}
              disabled={env?.disabled || busy || room === 0}
              onOpen={() => setPickerOpen(true)}
            />
            <FilePicker
              source={fileSource}
              label={label}
              formats={fileItem.formats}
              multiple
              maxChoices={room}
              held={items}
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              disabled={env?.disabled || busy}
              returnFocusTo={pickerEntryRef}
              onCloseAutoFocus={(event) => {
                // Focus goes back to the row that opened the sheet, unless the
                // choice filled the list and shut that row: then to the row
                // the last chosen file was written into.
                const landed = landedRow.current;
                landedRow.current = null;
                if (landed === null || !pickerEntryRef.current?.disabled) return;
                const rows = rowsRef.current?.querySelectorAll(':scope > [data-list-row]');
                const target = firstFocusable(rows?.[landed]);
                if (!target) return;
                event.preventDefault();
                target.focus();
              }}
              onUse={takeChosen}
            />
          </>
        )}
      </div>
      {error && (
        <p className="text-[11px] text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * The last row `addChosenFiles` wrote into, or `null` when it wrote none. It
 * copies the rows it leaves alone, so a written row is one that changed.
 */
function lastWrittenRow(before: readonly unknown[], after: readonly unknown[]): number | null {
  let index = after.length - 1;
  while (index >= 0 && after[index] === before[index]) index -= 1;
  return index >= 0 ? index : null;
}

/**
 * True when a file is arriving anywhere inside this list.
 *
 * A prefix test rather than an exact one, because the busy row is not always the
 * list's own row: a list of DOCUMENTS uploads at `cvs.1`, a list of structures
 * holding a document uploads at `cvs.1.resume`. The dot is what keeps `cvs.` off
 * a sibling input called `cvs_extra`.
 */
function listIsBusy(id: string, uploadingIds: ReadonlySet<string> | undefined): boolean {
  if (!uploadingIds?.size) return false;
  const prefix = `${id}.`;
  for (const uploading of uploadingIds) if (uploading.startsWith(prefix)) return true;
  return false;
}

const NO_ERRORS: ReadonlyMap<string, string> = new Map();
const NO_IDS: ReadonlySet<string> = new Set();

/** An upload a list handed the host: the id it was handed, and the newest logged move then. */
interface PendingUpload {
  id: string;
  seq: number;
}
const NO_UPLOADS: ReadonlyMap<number, PendingUpload> = new Map();

/** `uploads` without the one under `token`, the same map when it was not there. */
function withoutUpload(
  uploads: ReadonlyMap<number, PendingUpload>,
  token: number,
): ReadonlyMap<number, PendingUpload> {
  if (!uploads.has(token)) return uploads;
  const next = new Map(uploads);
  next.delete(token);
  return next;
}

/**
 * The ids of the rows the pending uploads belong to now: the id each was
 * handed, carried through every move logged after it by `movedId`, which works
 * on the whole path, so a move of an outer list's rows renames it too. An
 * upload whose row a move removed belongs to no row.
 */
function arrivingRows(
  uploads: ReadonlyMap<number, PendingUpload>,
  moves: readonly RowMove[] | undefined,
): ReadonlySet<string> {
  if (uploads.size === 0) return NO_IDS;
  const rows = new Set<string>();
  for (const upload of uploads.values()) {
    const at = rowNow(upload, moves);
    if (at !== undefined) rows.add(at);
  }
  return rows;
}

/** The id a pending entry's row has now, or `undefined` once a move removed it. */
function rowNow(entry: PendingUpload, moves: readonly RowMove[] | undefined): string | undefined {
  let at: string | undefined = entry.id;
  for (const move of moves ?? []) {
    if (at === undefined) break;
    if (move.seq > entry.seq) at = movedId(at, move.listId, destinationOf(move.order));
  }
  return at;
}

/**
 * Hands a file the drop area placed to the host's `onDropFile`, and reads a
 * throw as an upload that failed, as `useMethodForm` reads one from its
 * `uploadFile`: the rest of the batch is still handed over, and the row is not
 * left waiting on a file that never left. The error is still reported, as a
 * throw for a file dropped on a row is by the dropzone that called the host,
 * so a host's bug does not vanish into a batch that otherwise went through.
 */
function handOver(drop: NonNullable<FieldEnv['onDropFile']>, rowId: string, file: File): unknown {
  try {
    return drop(rowId, file);
  } catch (error) {
    reportHostError(error);
    // Marked handled now, as the error has just been reported: the row reads
    // the rejection once it takes its file, which is a render later.
    const failed = Promise.reject(error);
    failed.catch(() => {});
    return failed;
  }
}

/**
 * Reports a host's error to the page's error handlers, where a browser reports
 * an uncaught one and a host's error tracking listens, or to the console on a
 * platform without `reportError`, which is where react-dropzone reports one.
 */
function reportHostError(error: unknown): void {
  if (typeof globalThis.reportError === 'function') globalThis.reportError(error);
  // eslint-disable-next-line no-console -- the platform has no `reportError`.
  else console.error(error);
}

/**
 * The failures a removal at `removed` leaves at the wrong position: every entry
 * the host holds for this list's rows at that index or after it, since each of
 * those positions now names a different row, or none. Nested ids count by their
 * row (`cvs.2.resume` is row 2), and the dot keeps a sibling input called
 * `cvs_extra` out, as in `listIsBusy`.
 */
function withRenumberedErrors(
  stale: ReadonlyMap<string, string>,
  listId: string,
  removed: number,
  hostErrors: ReadonlyMap<string, string> | undefined,
): ReadonlyMap<string, string> {
  if (!hostErrors?.size) return stale;
  const prefix = `${listId}.`;
  const next = new Map(stale);
  for (const [key, message] of hostErrors) {
    if (!key.startsWith(prefix)) continue;
    const row = key.slice(prefix.length).split('.')[0] ?? '';
    if (/^\d+$/.test(row) && Number(row) >= removed) next.set(key, message);
  }
  return next.size === stale.size && [...next].every(([k, m]) => stale.get(k) === m) ? stale : next;
}

interface RowKeyState {
  keys: number[];
  next: number;
  /** The `seq` of the last of the host's row moves this list has replayed. */
  seq: number;
  /** The list's id as it stood after that move: an outer list's move renames it. */
  id: string;
}

/**
 * One identity per row, minted when the row appears and kept until it goes.
 *
 * The keys are React keys and nothing else - they are never rendered, never put
 * in an ID, and never leave this control - so the counter lives in component
 * state rather than in a module, and a server render and its hydration can
 * disagree about the numbers without disagreeing about the markup.
 *
 * A row moves its identity in one of two ways. A host that logs its row moves
 * (`FieldEnv.rowMoves`, as `useMethodForm` does) is replayed: every move made
 * to this list since it last rendered permutes the keys as it permuted the
 * rows, and a move of an outer list's rows renames this list on the way, so a
 * move made under its new id is still recognised. Without a log, `removeItem`
 * drops the right key itself.
 *
 * Both adjustments run during render, which is the supported way to adjust
 * state when props change: React re-renders immediately without committing the
 * first pass. The length reconciliation after them is the fallback for a value
 * that changed from OUTSIDE the control with nothing said about it (a host
 * seeding or replacing `values`), where there is nothing to match rows by and
 * length is the only honest answer.
 */
function useRowKeys(
  length: number,
  id: string,
  moves: readonly RowMove[] | undefined,
): [number[], (update: (prev: number[]) => number[]) => void] {
  const latest = moves?.[moves.length - 1]?.seq ?? 0;
  const [state, setState] = useState<RowKeyState>(() => ({
    keys: Array.from({ length }, (_, i) => i),
    next: length,
    seq: latest,
    id,
  }));

  if (state.seq !== latest || state.id !== id || state.keys.length !== length) {
    setState((prev) => withLength(replayed(prev, moves, latest, id), length));
  }

  const update = (fn: (prev: number[]) => number[]) =>
    setState((prev) => ({ ...prev, keys: fn(prev.keys) }));

  return [state.keys, update];
}

/**
 * The row keys once every move in `moves` newer than the last one replayed is
 * replayed: a move of this list's rows permutes them, a key for a row that was
 * not known yet being minted, and a move of an outer list's rows only renames
 * the list. The state then records `latest` and the list's id as it is now.
 */
function replayed(
  state: RowKeyState,
  moves: readonly RowMove[] | undefined,
  latest: number,
  id: string,
): RowKeyState {
  let { keys, next } = state;
  let tracked: string | undefined = state.id;
  for (const move of moves ?? []) {
    if (move.seq <= state.seq || tracked === undefined) continue;
    if (move.listId === tracked) {
      const before = keys;
      keys = [];
      for (const source of move.order) {
        const key = before[source];
        if (key === undefined) keys.push(next++);
        else keys.push(key);
      }
    } else {
      tracked = movedId(tracked, move.listId, destinationOf(move.order));
    }
  }
  return { keys, next, seq: latest, id };
}

/** The row keys cut or extended to `length`, extended ones minted fresh. */
function withLength(state: RowKeyState, length: number): RowKeyState {
  if (state.keys.length === length) return state;
  if (length < state.keys.length) return { ...state, keys: state.keys.slice(0, length) };
  const added = length - state.keys.length;
  return {
    ...state,
    keys: [...state.keys, ...Array.from({ length: added }, (_, i) => state.next + i)],
    next: state.next + added,
  };
}

/** A sensible empty starting value for a freshly added list item. */
function emptyValue(field: RunField): unknown {
  switch (field.kind) {
    case 'boolean':
      return false;
    case 'object':
      return {};
    case 'list':
      return [];
    case 'document':
    case 'image':
    case 'audio':
      return undefined;
    default:
      return undefined;
  }
}
