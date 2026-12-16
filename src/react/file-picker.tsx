'use client';

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { Folder } from 'lucide-react';
import type { SourceFile } from '../core';
// Value imports come from the specific module, never the `../core` barrel - the
// barrel reaches the gate and the gate reaches its validator. See docs/dependency-budget.md.
import type { FileFormat } from '../core/file-formats';
import { chosenFilesAdded } from '../core/sources';
import { useFieldStrings } from './field-strings';
import { rowActionClass } from './field-styles';
import { focusOutlineClass, linkHoverWashClass, linkTextClass } from './role-tokens';
import { cn } from './utils';

/*
 * The file source's seam: the row under a file field that opens the host's
 * picker of the files it already stores, and the slot that picker is drawn in.
 * The kernel draws no list of files: which files exist, how they are filtered
 * and paged, and how the picker looks are the host's, which writes back what
 * the person chose through `onUse`; the field writes it exactly as it writes an
 * upload. See docs/sources.md.
 */

/** What a host's picker is asked to show for one field, and how it answers. */
export interface FilePickerRequest {
  /** The field's label as the form shows it ("Supplier invoices"). */
  label: string;
  /**
   * What the field accepts: the picker must offer only the files of these
   * formats, which `isAcceptedFile(formats, { name, type })` answers for a
   * stored file's name and type.
   */
  formats: readonly FileFormat[];
  /**
   * The formats' canonical MIME types, each once, in the field's order: what a
   * host's list may filter on when it stores every file under its canonical
   * type. A store that keeps the type a browser reported (`audio/x-m4a`,
   * `application/zip` for a `.docx`) filters with `isAcceptedFile` instead,
   * which takes those types beside the format's extension. The other names are
   * left out here because a filter on them alone would offer every zip archive
   * and text file to a document field. See docs/sources.md.
   */
  mediaTypes: readonly string[];
  /** Whether every format the field takes is a picture, so a picker may say "images". */
  images: boolean;
  /** Whether every format the field takes is a recording's, so a picker may say "recordings". */
  recordings: boolean;
  /** A list field's picker: several files may be chosen and added at once. One otherwise. */
  multiple: boolean;
  /**
   * Whether `files` fit what the field can still take, counted in the files they
   * would add (a file the list already holds adds nothing). Always true for a
   * single file field and an unbounded list.
   */
  fits: (files: readonly SourceFile[]) => boolean;
  /** Writes what was chosen, in the order chosen, then closes the picker. */
  onUse: (files: SourceFile[]) => void;
  /** Closes the picker, writing nothing. */
  onClose: () => void;
  /** The field's own upload, for a picker that offers it when nothing fits. Absent when the field cannot upload. */
  onUpload?: () => void;
}

/**
 * A file source as the control set takes it: the host's picker, drawn by
 * `renderPicker` while it is open. The kernel decides when it opens (the
 * field's "Pick from your team's files", Replace, Add more), closes it when the
 * field is disabled or busy, writes what `onUse` hands back, and returns focus
 * to what opened it; everything inside the picker, and where on the page it is
 * drawn, is the host's.
 */
export interface FilePickerSource {
  renderPicker(request: FilePickerRequest): ReactNode;
}

export interface FilePickerEntryProps {
  /** Opens the sheet. */
  onOpen: () => void;
  /** The field's label as the form shows it, which names the row for assistive technology. */
  label: string;
  disabled?: boolean;
  /** The row's button, which the sheet hands focus back to (`FilePicker`'s `returnFocusTo`). */
  ref?: Ref<HTMLButtonElement>;
  /** The button's id, for a field whose label names this row, when it is the field's only way in. */
  id?: string;
  /**
   * Drawn inside an app's drop zone, centred under its words in the accent,
   * as the Studio input draws "Pick from your team's files". A click on it
   * opens the sheet and not the zone's file dialog.
   */
  inZone?: boolean;
}

/**
 * "Choose from your team's files": a full-width row with a folder icon, under
 * the field's own controls.
 */
export function FilePickerEntry({
  onOpen,
  label,
  disabled,
  ref,
  id,
  inZone,
}: FilePickerEntryProps) {
  const s = useFieldStrings();
  if (inZone) {
    return (
      <button
        ref={ref}
        id={id}
        type="button"
        onClick={(event) => {
          // The zone around it opens the file dialog on a click.
          event.stopPropagation();
          onOpen();
        }}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-label={s.chooseFromSourceAria(label)}
        className={cn(
          'inline-flex h-[30px] items-center gap-[7px] self-center rounded-md px-2.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 max-md:min-h-11',
          linkTextClass,
          linkHoverWashClass,
          focusOutlineClass,
        )}
      >
        <Folder className="size-3.5 shrink-0" aria-hidden="true" />
        {s.chooseFromSource}
      </button>
    );
  }
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      onClick={onOpen}
      disabled={disabled}
      aria-haspopup="dialog"
      aria-label={s.chooseFromSourceAria(label)}
      className={cn(rowActionClass, focusOutlineClass)}
    >
      <Folder className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      {s.chooseFromSource}
    </button>
  );
}

export interface FilePickerProps {
  /** The host's picker. */
  source: FilePickerSource;
  /** The field's label as the form shows it, which the picker names the field by. */
  label: string;
  /** What the field accepts: the host offers only files of these formats. */
  formats: readonly FileFormat[];
  /** A list field's picker: several files may be chosen. One otherwise. */
  multiple?: boolean;
  /**
   * The most files a choice may add, a list's remaining room; unbounded when
   * absent. Counted as `chosenFilesAdded` counts them, against `held`.
   */
  maxChoices?: number;
  /**
   * The list's items. A chosen file whose address they hold adds nothing to
   * the list, so it takes none of `maxChoices`.
   */
  held?: readonly unknown[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What was chosen, in the order it was chosen. The picker closes after. */
  onUse: (files: SourceFile[]) => void;
  /** The field's own upload, which the host may offer when nothing fits. */
  onUpload?: () => void;
  /**
   * What focus goes back to when the picker closes: the row that opened it, as
   * a rule. Without it, focus goes back to whatever held it as the picker
   * opened.
   */
  returnFocusTo?: RefObject<HTMLElement | null>;
  /**
   * Runs as the picker closes, before focus goes back: `preventDefault()` on
   * the event and focus something else, as a field does with the file it now
   * holds.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /**
   * Holds the picker shut, as the field is while it is disabled or a file is
   * arriving: an open picker closes, writing nothing, and `onOpenChange` is
   * told so.
   */
  disabled?: boolean;
}

/**
 * The slot a field's picker is drawn in: while it is open, what the source's
 * `renderPicker` returns for this field. Only `onUse` writes; closing it any
 * other way leaves the field as it was. As it closes, focus goes back to
 * `returnFocusTo`, else to what held focus as it opened, unless
 * `onCloseAutoFocus` prevented that.
 */
export function FilePicker({
  source,
  label,
  formats,
  multiple = false,
  maxChoices,
  held,
  open,
  onOpenChange,
  onUse,
  onUpload,
  returnFocusTo,
  onCloseAutoFocus,
  disabled = false,
}: FilePickerProps) {
  // Shut from the render that holds it so, before the owner hears of it, so
  // nothing in the picker can write in between.
  const shown = open && !disabled;
  useEffect(() => {
    if (open && disabled) onOpenChange(false);
  }, [open, disabled, onOpenChange]);

  // What held focus as the picker opened, for a host that names no opener.
  // Read in a layout effect, before the picker's own effects move focus in.
  const heldFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!shown) return;
    const active = document.activeElement;
    heldFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
  }, [shown]);

  // Focus goes back once the picker has gone, as a dialog's does.
  const wasShown = useRef(false);
  const closeAutoFocus = useRef(onCloseAutoFocus);
  closeAutoFocus.current = onCloseAutoFocus;
  useEffect(() => {
    if (shown) {
      wasShown.current = true;
      return;
    }
    if (!wasShown.current) return;
    wasShown.current = false;
    const event = new Event('closeautofocus', { cancelable: true });
    closeAutoFocus.current?.(event);
    if (event.defaultPrevented) return;
    const target = returnFocusTo?.current ?? heldFocus.current;
    if (target?.isConnected) target.focus();
  }, [shown, returnFocusTo]);

  const mediaTypes = useMemo(
    () => [...new Set(formats.map((format) => format.mimeType))],
    [formats],
  );
  if (!shown) return null;
  const allOf = (family: string) =>
    formats.length > 0 && formats.every((format) => format.mimeType.startsWith(family));
  const fits = (files: readonly SourceFile[]) =>
    maxChoices === undefined || chosenFilesAdded(held, files) <= maxChoices;
  const fitting = (files: readonly SourceFile[]): SourceFile[] => {
    const kept: SourceFile[] = [];
    for (const file of files) if (fits([...kept, file])) kept.push(file);
    return kept;
  };
  return source.renderPicker({
    label,
    formats,
    mediaTypes,
    images: allOf('image/'),
    recordings: allOf('audio/'),
    multiple,
    fits,
    onUse: (files) => {
      // `fits` is the host's to honour, and the kernel holds the bound all the
      // same: a choice past the list's room is cut to the files that fit, in
      // the order chosen, so a picker that ignores `fits` cannot overfill it.
      onUse(fits(files) ? files : fitting(files));
      onOpenChange(false);
    },
    onClose: () => onOpenChange(false),
    onUpload: onUpload
      ? () => {
          onOpenChange(false);
          onUpload();
        }
      : undefined,
  });
}
