'use client';

import type { FileRunField, RunField } from '../core';
import { readStoredReference, type LoadText } from '../core/stored-value';
import { StoredValueField } from './stored-value-field';
import { BooleanField } from './boolean-field';
import { DateField } from './date-field';
import {
  AudioField,
  DocumentField,
  ImageField,
  type FileValue,
  type FormResolveUrl,
  type LoadFileSize,
  type UploadedFile,
} from './file-field';
import type { FilePickerSource } from './file-picker';
import { EnumField } from './enum-field';
import { NumberField } from './number-field';
import { ProseField, TextField } from './text-field';
import { ObjectField } from './object-field';
import { useFieldPresentation } from './field-presentation';
import { NativeDateField, nativeDateMember } from './native-date-field';
import { isNativeDateNode } from '../core/native-content';
import { ListField } from './list-field';
import type { LoadBytes, OpenExternal, PdfWorkerConfig } from './result-env';
import type { RowMove } from './row-moves';
import { UnknownField } from './unknown-field';
import { urlAllowedFor, type AllowUrl } from './allow-url';
import type { PictureOrigins } from './picture-origins';

/**
 * Ambient state that any field in the tree may need, threaded unchanged through
 * the recursion so containers don't have to re-plumb it for every child.
 */
export interface FieldEnv {
  disabled?: boolean;
  /**
   * A file field asks its parent to upload; the parent sets the value later.
   *
   * It may return the upload: a promise of what it stored (`UploadedFile`),
   * whose URL is the one the host writes at the id, rejected when the upload
   * writes nothing. The field then knows its upload's own result by that URL,
   * so the dropped file's preview is kept for it whichever render the host
   * writes it in. A host that returns nothing must write the result in the
   * render it takes the id out of `uploadingIds`. `useMethodForm`'s `dropFile`
   * returns its upload. See docs/upload-seam.md, "The local preview belongs to
   * the value it was made for".
   *
   * Its presence is the capability. A host that supplies it gets a dropzone on
   * every file field; a host that does not gets no dropzone and no file picker,
   * because a file taken with nowhere to go used to be dropped without a word.
   * See docs/upload-seam.md, "Which ways into a file value a host offers".
   */
  onDropFile?: (id: string, file: File) => void | PromiseLike<UploadedFile | void>;
  /**
   * Which file fields offer a link input, the way in that needs no upload.
   * `true` when absent; `false` hides the "Paste a link instead" toggle and the
   * input behind it on every file field; a list of file kinds offers it on
   * those kinds only, so `['document']` takes a document's web address while
   * a picture or a recording stays upload-only (`AllowUrl`).
   *
   * It governs that input and nothing else. A file value is a URL whichever way
   * it arrived, so this says nothing about which values are valid: a web link
   * the host writes is still shown on the field's card and can still be
   * cleared. A field whose kind it leaves out, with no `onDropFile` and no
   * file source, has no way in at all, and throws, naming its path, when it
   * renders.
   */
  allowUrl?: AllowUrl;
  /**
   * The web origins, beside the page's own, from which a file field paints a
   * picture straight from its address, in both presentations: a picture
   * field's preview and its list tile, and a document whose address names a
   * picture. Absent, every web address is painted. A list, `[]` for the page's
   * own origin alone, shows a picture at any other origin as a link to open
   * instead: in a studio the card a PDF the field cannot read gets, in an app
   * the file's line, named by its address, with an Open button, and a list
   * tile a link to the address under that name. So a host whose
   * content policy keeps `img-src` to its own origin never has the field load
   * a third party's picture. A stored reference is unaffected: the host's
   * `resolveUrl` answers it with an address the host can load. See
   * docs/upload-seam.md, "Which addresses a field paints as a picture".
   */
  pictureOrigins?: PictureOrigins;
  /**
   * Removes a list's row on the host's side: `listId` is the list's id, the
   * one its rows' ids extend (`cvs` for `cvs.1`), and `index` the row's.
   *
   * Its presence is the capability, and it is the host saying it follows
   * rows. A list hands each removal to it instead of writing the shorter list
   * through `onChange`, so the host removes the row and, in the same update,
   * moves to its new id whatever it keeps by the id of a later row (an entry
   * of `uploadErrors`, an upload in flight) and drops what it kept for the
   * removed one. The list then holds back none of the host's `uploadErrors`,
   * which it does for a host without this callback, since that host is
   * handed only the shorter list and cannot re-key them. A host that also
   * gives `rowMoves` records the removal there, and the list moves its rows'
   * identities from that record alone. `useMethodForm`'s `removeItem` is this
   * callback. See docs/upload-seam.md, "A list does not move a failure onto
   * another row".
   */
  onRemoveItem?: (listId: string, index: number) => void;
  /**
   * Every move the host has made to a list's rows, oldest first, each
   * numbered above the one before it (`RowMove`).
   *
   * A list keys each row's controls by an identity of its own, so that a row
   * keeps them (a caret, a dropped file's preview, a dismissed failure) when
   * an earlier row goes. It moves those identities itself for a removal it
   * writes through `onChange`; for everything else a host does to the rows it
   * would see only a new list, and match rows by position. Given this, a list
   * replays every move made to it since it last rendered, the ones made to an
   * outer list's rows included, which rename it, and moves no identity of its
   * own accord: a host giving it records every move it makes here, a removal
   * handed to `onRemoveItem` included. `useMethodForm`'s `rowMoves` is this
   * log. See docs/upload-seam.md, "What the form keeps by id moves with the
   * rows it moves".
   */
  rowMoves?: readonly RowMove[];
  /**
   * A file field says it is making a file it has not yet handed to
   * `onDropFile`: called at `id` the moment a photo is taken, retaken or a page
   * removed, and the function it returns is called once the made file is handed
   * over (whose own upload then counts as in flight), nothing is left to make,
   * or the field unmounts. Until then the field holds pages its value does not
   * reflect yet, so a host counts the id as an upload in flight and starts no
   * run. `useMethodForm`'s `preparingFile` is this callback, folded into its
   * `uploading` and `ready`.
   *
   * The release, rather than a second call naming the id, is how the report is
   * ended, because the report outlives its id: a row moved or removed while its
   * file is made changes the id, and a host following its rows moves the report
   * with the row (as `useMethodForm` does) or drops it with a removed one. The
   * release then ends exactly the report it was handed for, wherever that is,
   * and never another row's at the id the field once had. Calling it twice is
   * harmless.
   *
   * Optional. A host that does not supply it never sends a stale file either:
   * the field then writes its value empty the moment its pages change, so the
   * worst case is the host's own refusal of a required input until the new
   * file is stored. See docs/camera.md and docs/upload-seam.md.
   */
  onPreparingFile?: (id: string) => () => void;
  /**
   * A control says it holds an entry it cannot write as a value: a date-time
   * typed at a local time the clocks skip that day, which its value leaves
   * empty while the control shows it with its own problem. Called at `id`
   * while it does; the function it returns is called once it no longer does
   * (another entry, a value written from elsewhere) or the control unmounts.
   * Until then the value does not say what the person entered, so a host
   * starts no run: left out, an optional input would be omitted from the run
   * the person sees it holding. `useMethodForm`'s `unwritableInput` is this
   * callback, folded into its `ready` and `attempt`.
   *
   * Optional. A host that does not supply it gets the control's message and
   * an empty value, which its own gate reads as an absence.
   */
  onUnwritableInput?: (id: string) => () => void;
  /** Ids currently mid-upload. */
  uploadingIds?: ReadonlySet<string>;
  /**
   * Why an upload failed, keyed by the same id `onDropFile` was handed, so the
   * message shows on the field that took the file rather than under the whole
   * form, where only its wording could say which input failed.
   *
   * The map is the host's truth about each upload attempt: a host removes an
   * entry when the next file is dropped at that id, and sets it again if that
   * upload fails too. A clear or a typed link on the field hides the message
   * until the host sends a different one or removes it, and a list holds back
   * the entries a row removal left at a renumbered position, unless the host
   * re-keys them itself through `onRemoveItem`. A host should
   * also remove an entry once another file, or none, is written at its id, so
   * that a control mounted there later shows no failure under it:
   * `useMethodForm` does this for every write of its values.
   */
  uploadErrors?: ReadonlyMap<string, string>;
  /**
   * Resolves a stored reference (`pipelex-storage://…`) to a URL a preview can
   * load, for a file the field holds as a reference: one chosen from the
   * host's files, restored on a remount, or a dropped picture whose own bytes
   * could not be shown. The result view's synchronous `ResolveUrl` is
   * accepted as it is, so a host hands the form and the results one function,
   * and so is an asynchronous one (`FormResolveUrl`). See
   * docs/upload-seam.md.
   */
  resolveUrl?: FormResolveUrl;
  /**
   * A stored file's bytes, from which a stored PDF's pages are drawn with
   * `pdfWorker`: the result view's `LoadBytes`, the same function a host hands
   * `ResultEnvProvider`, under the same contract (read only references the
   * host stores itself). A PDF just dropped is drawn from its own bytes and
   * needs none. See docs/upload-seam.md, "What a file's preview paints from".
   */
  loadBytes?: LoadBytes;
  /**
   * The size in bytes of a file the host stores, asked with its reference for
   * a recording the form holds without knowing its size: one brought back from
   * an earlier run or an example, or chosen from the host's files with no
   * `size` on its `SourceFile`. Without it, such a recording's card shows its
   * length alone. See docs/upload-seam.md, "An audio input".
   */
  loadFileSize?: LoadFileSize;
  /**
   * pdf.js's worker, as the result view takes it. Given, a PDF a file field
   * holds is drawn page by page onto canvases: a dropped one from its own
   * bytes, a stored one from `loadBytes`. Without it, or where the pages
   * cannot be drawn, the PDF's preview is a compact card.
   */
  pdfWorker?: PdfWorkerConfig;
  /**
   * How the host opens a link to another page, as the result view takes it:
   * the links inside a drawn PDF and a PDF card's "Open in a new tab" go
   * through it. Unset, they open in a new tab.
   */
  openExternal?: OpenExternal;
  /**
   * Reads a stored text, for an input holding a `Text`, `Markdown`, `Html` or
   * `JSON` value as its reference (`{url, size, mime_type, preview}`) rather
   * than as its text. Given, the field offers "Edit the text", which loads the
   * text into the field's own control; without it, the field still shows the
   * text's start and size, keeps the reference, and offers to replace it. The
   * same function a host hands the result view. See docs/stored-values.md.
   */
  loadText?: LoadText;
  /**
   * Where a file field can take a file the host already stores. Its presence
   * is the capability, as `onDropFile`'s is: every empty file field then
   * offers "Choose from your team's files", and a list of files offers it for
   * several at once. The choice is written as `{ url, filename }`, exactly as
   * an upload's result is. Its `renderPicker` draws the host's own picker
   * while it is open. See docs/sources.md.
   */
  fileSource?: FilePickerSource;
  /**
   * The upload limit in bytes. A file over it is refused in the browser before
   * anything is sent, on a file field and on a list of files' drop area, and
   * the field shows the over-the-limit line under its drop zone
   * (`FileTooLarge`). Absent, the controls check no size. See
   * docs/upload-seam.md, "A file over the upload limit".
   */
  maxFileBytes?: number;
  /** The over-the-limit line's "Upgrade plan" link. Absent, the line has no link. */
  upgradeHref?: string;
}

/** The control each file kind is drawn with; all three take the same props. */
const FILE_CONTROLS: Record<FileRunField['kind'], typeof DocumentField> = {
  document: DocumentField,
  image: ImageField,
  audio: AudioField,
};

export interface FieldRendererProps {
  field: RunField;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Unique, stable id used for label linkage and upload tracking. */
  id: string;
  error?: string;
  env?: FieldEnv;
}

/**
 * The single dispatch point: a normalized `RunField` → the matching control.
 * Object and list fields recurse back through here, so the whole form is one
 * data-driven tree with no per-type branching anywhere else.
 */
export function FieldRenderer({ field, value, onChange, id, error, env }: FieldRendererProps) {
  const disabled = env?.disabled;
  const isApp = useFieldPresentation() === 'app';
  // Handed to a file control only when the host supplied one, so the control can
  // tell a host that uploads from one that does not. Wrapping it unconditionally
  // is what gave every file field an armed dropzone over a callback that did
  // nothing.
  const drop = env?.onDropFile;
  const preparing = env?.onPreparingFile;

  // An input holding a text kept in storage, whatever its kind: the concept
  // says its value may be stored, and the value is the stored form. No control
  // below can hold a reference, and emptying it into one would lose it.
  const reference = readStoredReference(field, value);
  if (reference) {
    return (
      <StoredValueField
        field={field}
        value={value}
        reference={reference}
        onChange={onChange}
        id={id}
        error={error}
        disabled={disabled}
        loadText={env?.loadText}
      />
    );
  }

  switch (field.kind) {
    case 'text':
      return (
        <TextField
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
          onUnwritableInput={env?.onUnwritableInput}
        />
      );
    case 'prose':
      // A text the method gives a format (an email, a web address, a time) is
      // one line by nature, whatever its kind: the engine assigns `prose` to
      // every `native.Text` slot, so the format, not the kind, picks the
      // single-line, format-aware input here.
      if (field.format !== undefined)
        return (
          <TextField
            field={{ ...field, kind: 'text' }}
            value={value as string | undefined}
            onChange={onChange}
            id={id}
            error={error}
            disabled={disabled}
            onUnwritableInput={env?.onUnwritableInput}
          />
        );
      return (
        <ProseField
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
    case 'date':
      return (
        <DateField
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
    case 'number':
      return (
        <NumberField
          field={field}
          value={value as number | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
    case 'boolean':
      return (
        <BooleanField
          field={field}
          value={value as boolean | undefined}
          onChange={onChange}
          id={id}
          disabled={disabled}
        />
      );
    case 'enum':
      return (
        <EnumField
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
    case 'document':
    case 'image':
    case 'audio': {
      // The three file kinds take the same props; the kind picks the control.
      const FileControl = FILE_CONTROLS[field.kind];
      return (
        <FileControl
          field={field}
          value={value as FileValue | undefined}
          onChange={onChange}
          onDropFile={drop ? (file) => drop(id, file) : undefined}
          onPreparingFile={preparing ? () => preparing(id) : undefined}
          allowUrl={urlAllowedFor(env?.allowUrl, field.kind)}
          pictureOrigins={env?.pictureOrigins}
          uploading={env?.uploadingIds?.has(id)}
          uploadError={env?.uploadErrors?.get(id)}
          resolveUrl={env?.resolveUrl}
          loadBytes={env?.loadBytes}
          loadFileSize={env?.loadFileSize}
          pdfWorker={env?.pdfWorker}
          openExternal={env?.openExternal}
          fileSource={env?.fileSource}
          maxFileBytes={env?.maxFileBytes}
          upgradeHref={env?.upgradeHref}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
    }
    case 'object': {
      // A `native.Date` input, in an app, is one date picker: the concept the
      // descriptor states says the structure is a date.
      const member = isApp && isNativeDateNode(field) ? nativeDateMember(field) : undefined;
      if (member)
        return (
          <NativeDateField
            field={field}
            member={member}
            value={value as Record<string, unknown> | undefined}
            onChange={onChange}
            id={id}
            error={error}
            disabled={disabled}
          />
        );
      return (
        <ObjectField
          field={field}
          value={value as Record<string, unknown> | undefined}
          onChange={onChange}
          id={id}
          error={error}
          env={env}
        />
      );
    }
    case 'list':
      return (
        <ListField
          field={field}
          value={value as unknown[] | undefined}
          onChange={onChange}
          id={id}
          error={error}
          env={env}
        />
      );
    default:
      return (
        <UnknownField
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          id={id}
          error={error}
          disabled={disabled}
        />
      );
  }
}
