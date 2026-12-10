/**
 * What a `document`, an `image` or an `audio` slot actually accepts.
 *
 * **This is a client-side mirror of a runtime fact.** The wire says a slot's
 * kind is `document`, `image` or `audio` and stops there — which bytes a runtime can
 * read is a property of that runtime, not of the method — so the list has to
 * live on this side, and the only honest place is one module that says where
 * it came from.
 *
 * **A document slot takes what the hosted runtime runs.** That is PDF, the
 * Office formats (Word, Excel and PowerPoint, in their current form and their
 * 97-2003 one), CSV, and the two image formats the extract model reads as a
 * single-page document. Each reaches a step its own way:
 *
 *   - a model (`PipeLLM`) reads an Office file through the PDF copy the hosted
 *     converter makes of it when the step needs one;
 *   - extraction (`PipeExtract`, Azure Document Intelligence by default) reads
 *     the original Word, Excel or PowerPoint file, and PDF, JPG and PNG as
 *     before;
 *   - `PipeStructure` reads a spreadsheet, an Excel workbook (`.xlsx`) or a
 *     CSV file, as rows;
 *   - `PipeDocGen` edits an Excel workbook handed to it as its template.
 *
 * The set the runtime converts is `CONVERTIBLE_FORMAT_KEYS` in `pipelex`
 * (`pipelex/tools/document_conversion/document_converter_protocol.py`). The
 * OpenDocument formats are in it and are deliberately not listed here yet;
 * adding them is three rows below and their zip aliases.
 *
 * **A host whose runtime has no converter narrows this list** with
 * `narrowFileFormats`, the seam built for exactly that: a runtime configured
 * with `[runtime.document_conversion] backend = "none"`, the default of a local
 * install, cannot hand a model an Office file, and its form should not offer
 * one. The kernel's table is the widest a runtime takes; a host takes it down,
 * never up.
 *
 * **The form does not judge the step that consumes the slot.** The descriptor
 * says a slot is a `document` and stops there: it does not say whether a model,
 * an extraction or a table read consumes it. A CSV handed to a `PipeLLM`, or a
 * legacy `.xls` handed to a `PipeStructure`, is therefore let through here and
 * refused by the runtime's pre-run consumer check, before any model is paid
 * for. That is where every other unreadable pairing is refused, so the form
 * does not second-guess it.
 *
 * Superseded on 2026-11-20: the table here used to record a measurement from
 * before the hosted runtime converted Office files, when DOCX and PPTX failed
 * on every path and a document slot took PDF, JPG and PNG alone.
 *
 * **The image slot's list was measured.** PNG, JPEG and WEBP pass through the
 * vision path; BMP and TIFF fail on the provider's image enum; GIF fails too,
 * though it is *in* that enum — it arrives at the provider as a document block
 * rather than an image one, which looks like a routing bug upstream rather than
 * an unsupported format. A document slot's JPG and PNG work in an extract pipe,
 * whose model declares them, and WEBP does not, which is why the two slots'
 * image formats differ.
 *
 * **An audio slot takes what the runtime recognises as audio** (MTHDS standard
 * `10.0.0` added the kind, for `native.Audio`): WAV, MP3, M4A, Ogg, FLAC, AAC,
 * AIFF, CAF, Matroska audio, WMA, 3GP, 3G2 and AMR, the formats the runtime's
 * own audio sniffing names (`AUDIO_EXTENSION_BY_MIME_TYPE` in `pipelex`,
 * `pipelex/tools/misc/audio_file_types.py`). Which of them a given
 * transcription model reads differs by model, and is refused by the runtime
 * before the model is paid for, as a document's consumer is. WebM is
 * deliberately not listed, although a browser's recorder writes it and the
 * runtime's sniffing reads an audio-only WebM as audio: adding it is a decision
 * still to be taken.
 *
 * A stale entry here is worse than no list at all, because it refuses a file
 * the runtime would have taken, or advertises one it cannot. If the runtime
 * grows a format, this table moves with it.
 *
 * **The table is the source; a field's `formats` is what gets read.** The
 * helpers below take a format LIST rather than a kind, because what a given
 * slot accepts can be narrower than its kind: a host whose server takes only
 * some of these types narrows the field tree once (`narrowFileFormats`), and
 * the dropzone's hint, its picker filter and its check all read the narrowed
 * list, so the three cannot disagree with each other or with that server.
 *
 * **A method may state the formats a site takes** (MTHDS standard `11.2.0`):
 * the descriptor's `document`, `image` and `audio` nodes carry the site's
 * `file_formats`, a list of the standard's format tokens (`pdf`, `xlsx`,
 * `png`, `mp3`). Each row below that is one of the standard's formats carries
 * its token, and `formatsForSite` keeps, of the kind's table, the rows whose
 * token the site lists: the formats the method takes AND this side can take,
 * the intersection the standard asks a renderer to offer. A row with no token
 * (the 97-2003 Office formats, the audio formats beyond the standard's four)
 * is one the standard does not name, so a site that states its formats never
 * takes it. The token is typed by the standard's own vocabulary, so a token
 * the standard does not define does not compile, and a test holds each row's
 * MIME types to the standard's table (`file-formats.test.ts`); the table
 * itself is not imported, because `mthds` is a types-only dependency here
 * (`docs/dependency-budget.md`).
 *
 * Pure data and pure functions over it. No React, no ajv, and nothing imported
 * but the standard's types.
 */

import type { FileFormat as FileFormatToken } from 'mthds/protocol';

/** One of the standard's format tokens (`pdf`, `xlsx`, `png`, `mp3`), MTHDS `11.2.0`. */
export type { FileFormatToken };

/** One accepted format: its MIME type and the extensions that carry it. */
export interface FileFormat {
  /** The canonical type: the one the runtime and a store give this format. */
  mimeType: string;
  /** Leading dot, lowercase — the shape a file input's `accept` wants. */
  extensions: string[];
  /**
   * How the format is named to a user: its family (`Word`, `Excel`), so the
   * current and the 97-2003 format of one application share a name.
   */
  label: string;
  /**
   * The other types a browser reports for this format, depending on the
   * user's machine rather than on the file: a machine with no Office
   * registered reports a `.docx` as `application/zip`, and Windows with Excel
   * installed reports a `.csv` as `application/vnd.ms-excel`. A file reported
   * as one of these is this format only when its extension is one of
   * `extensions` too, so a `.zip` reported as `application/zip` is still no
   * document. `narrowFileFormats` and `acceptMap` read `mimeType` alone.
   */
  alsoReportedAs?: readonly string[];
  /**
   * The standard's token for this format, when the standard names it: what a
   * site's `file_formats` lists. `mimeType` is the first media type the
   * standard gives the token, and `alsoReportedAs` holds its others. Absent on
   * a format the standard does not name, which a site stating its formats
   * therefore never takes.
   */
  token?: FileFormatToken;
}

/** What a browser may report for a zip-based Office file on a machine with no Office. */
const ZIP_TYPES = ['application/zip', 'application/x-zip-compressed'] as const;

/**
 * JPEG, which a `document` slot and an `image` slot both take. `image/jpg` is
 * the other name the standard gives the format; no current browser reports
 * it, but a store or an older system may.
 */
const JPEG_FORMAT: FileFormat = {
  mimeType: 'image/jpeg',
  extensions: ['.jpg', '.jpeg'],
  label: 'JPG',
  alsoReportedAs: ['image/jpg'],
  token: 'jpeg',
};

/** PNG, which a `document` slot and an `image` slot both take. */
const PNG_FORMAT: FileFormat = {
  mimeType: 'image/png',
  extensions: ['.png'],
  label: 'PNG',
  token: 'png',
};

/**
 * What a `document` slot takes: PDF, the Office formats in their current and
 * 97-2003 forms, CSV, and the two image formats the extract model reads as a
 * single-page document.
 */
export const DOCUMENT_FORMATS: readonly FileFormat[] = [
  { mimeType: 'application/pdf', extensions: ['.pdf'], label: 'PDF', token: 'pdf' },
  {
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extensions: ['.docx'],
    label: 'Word',
    alsoReportedAs: ZIP_TYPES,
    token: 'docx',
  },
  { mimeType: 'application/msword', extensions: ['.doc'], label: 'Word' },
  {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
    label: 'Excel',
    alsoReportedAs: ZIP_TYPES,
    token: 'xlsx',
  },
  { mimeType: 'application/vnd.ms-excel', extensions: ['.xls'], label: 'Excel' },
  {
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extensions: ['.pptx'],
    label: 'PowerPoint',
    alsoReportedAs: ZIP_TYPES,
    token: 'pptx',
  },
  { mimeType: 'application/vnd.ms-powerpoint', extensions: ['.ppt'], label: 'PowerPoint' },
  {
    mimeType: 'text/csv',
    extensions: ['.csv'],
    label: 'CSV',
    alsoReportedAs: ['application/vnd.ms-excel', 'text/plain', 'application/csv', 'text/x-csv'],
    token: 'csv',
  },
  JPEG_FORMAT,
  PNG_FORMAT,
];

/**
 * What an `image` slot takes: PNG, JPEG, WEBP — all three measured through the
 * vision path.
 *
 * `.jpg` and `.jpeg` both ride `image/jpeg`. `JPG` is the label because that is
 * the spelling the runtime uses, but a file named `.jpeg` is the same bytes and
 * must not be refused over its spelling.
 */
export const IMAGE_FORMATS: readonly FileFormat[] = [
  PNG_FORMAT,
  JPEG_FORMAT,
  { mimeType: 'image/webp', extensions: ['.webp'], label: 'WEBP', token: 'webp' },
];

/**
 * What an `audio` slot takes: WAV, MP3, M4A, Ogg, FLAC, AAC, AIFF, CAF,
 * Matroska audio, WMA, 3GP, 3G2 and AMR.
 *
 * The canonical types are the runtime's, which for the common formats are the
 * ones a current browser reports. A browser or a system reports most of these
 * formats under more than one name - Firefox reports an Ogg file as
 * `video/ogg`, and a 3GP, Matroska or WMA recording often goes by its video
 * container's name - so each carries its other names, which accept a file only
 * beside the format's own extension, as for the Office formats: a `.mkv` film
 * reported as `video/x-matroska` stays refused.
 */
export const AUDIO_FORMATS: readonly FileFormat[] = [
  {
    mimeType: 'audio/wav',
    extensions: ['.wav'],
    label: 'WAV',
    alsoReportedAs: ['audio/x-wav', 'audio/wave', 'audio/vnd.wave'],
    token: 'wav',
  },
  {
    mimeType: 'audio/mpeg',
    extensions: ['.mp3'],
    label: 'MP3',
    alsoReportedAs: ['audio/mp3'],
    token: 'mp3',
  },
  {
    mimeType: 'audio/mp4',
    extensions: ['.m4a'],
    label: 'M4A',
    alsoReportedAs: ['audio/x-m4a', 'audio/m4a', 'video/mp4'],
    token: 'm4a',
  },
  {
    mimeType: 'audio/ogg',
    extensions: ['.ogg', '.oga', '.opus'],
    label: 'OGG',
    alsoReportedAs: ['audio/opus', 'application/ogg', 'video/ogg'],
    token: 'ogg',
  },
  {
    mimeType: 'audio/flac',
    extensions: ['.flac'],
    label: 'FLAC',
    alsoReportedAs: ['audio/x-flac'],
  },
  {
    mimeType: 'audio/aac',
    extensions: ['.aac'],
    label: 'AAC',
    alsoReportedAs: ['audio/x-aac', 'audio/vnd.dlna.adts'],
  },
  {
    mimeType: 'audio/aiff',
    extensions: ['.aif', '.aiff'],
    label: 'AIFF',
    alsoReportedAs: ['audio/x-aiff'],
  },
  { mimeType: 'audio/x-caf', extensions: ['.caf'], label: 'CAF' },
  {
    mimeType: 'audio/x-matroska',
    extensions: ['.mka'],
    label: 'MKA',
    alsoReportedAs: ['video/x-matroska'],
  },
  {
    mimeType: 'audio/x-ms-wma',
    extensions: ['.wma'],
    label: 'WMA',
    alsoReportedAs: ['video/x-ms-asf', 'video/x-ms-wma'],
  },
  {
    mimeType: 'audio/3gpp',
    extensions: ['.3gp', '.3gpp'],
    label: '3GP',
    alsoReportedAs: ['video/3gpp'],
  },
  {
    mimeType: 'audio/3gpp2',
    extensions: ['.3g2', '.3gpp2'],
    label: '3G2',
    alsoReportedAs: ['video/3gpp2'],
  },
  { mimeType: 'audio/amr', extensions: ['.amr'], label: 'AMR' },
];

/**
 * The source table: every format a slot of this kind can take, before a host
 * narrows it. `buildRunFields` stamps this onto each `document`, `image` and
 * `audio` field as its `formats`, and everything downstream reads the field's
 * list rather than coming back here - which is what lets a host narrow one list
 * and have the hint, the picker and the check all follow it.
 */
export function formatsForKind(kind: 'document' | 'image' | 'audio'): readonly FileFormat[] {
  switch (kind) {
    case 'image':
      return IMAGE_FORMATS;
    case 'audio':
      return AUDIO_FORMATS;
    case 'document':
      return DOCUMENT_FORMATS;
  }
}

/**
 * What a site takes: its kind's table, kept to the formats the site states.
 *
 * `fileFormats` is the descriptor node's `file_formats`, the standard's tokens
 * for the formats the method takes at that site. With none, the site takes a
 * file in any format, and the kind's whole table is what this side can take,
 * as before the standard stated formats. With a list, the result is the rows
 * of the kind's table whose token is on it, in the list's order: the formats
 * the method takes that this side can also take. A token this side cannot take
 * (`svg`, `md`) keeps no row, and a list made only of such tokens leaves the
 * site with no format at all - an empty list, which the file control renders
 * as an input no file this form can take fits, never as one that takes
 * anything.
 */
export function formatsForSite(
  kind: 'document' | 'image' | 'audio',
  fileFormats: readonly string[] | undefined,
): readonly FileFormat[] {
  const table = formatsForKind(kind);
  if (fileFormats === undefined) return table;
  const kept: FileFormat[] = [];
  for (const token of fileFormats) {
    const format = table.find((row) => row.token === token);
    if (format && !kept.includes(format)) kept.push(format);
  }
  return kept;
}

/**
 * A MIME type as the table spells it: no parameters, no surrounding space,
 * lowercase. `APPLICATION/PDF; version=1.7` is `application/pdf`.
 */
export function normalizeMimeType(type: string): string {
  return type.split(';', 1)[0]?.trim().toLowerCase() ?? '';
}

/**
 * The type that says nothing about a file. A browser or a store gives it to
 * bytes it could not identify, so it is read as no type at all and the
 * extension decides, which is how the runtime reads it too.
 */
const GENERIC_MIME_TYPE = 'application/octet-stream';

/**
 * The formats' names, each once, in the list's order: the current and the
 * 97-2003 format of one application share a label, and a person is told the
 * family once. What the hint, the refusal and the file picker's line name.
 */
export function formatLabels(formats: readonly FileFormat[]): string[] {
  return [...new Set(formats.map((format) => format.label))];
}

/** `"PDF, Word, Excel, PowerPoint, CSV, JPG, PNG"` - the hint shown under a dropzone. */
export function acceptLabel(formats: readonly FileFormat[]): string {
  return formatLabels(formats).join(', ');
}

/**
 * The format a filename's extension names, among these formats, or `undefined`
 * when it names none of them. Case-insensitive, because `PHOTO.PNG` is a PNG.
 */
export function formatOfFilename(
  formats: readonly FileFormat[],
  filename: string,
): FileFormat | undefined {
  const name = filename.toLowerCase();
  return formats.find((format) => format.extensions.some((ext) => name.endsWith(ext)));
}

/**
 * The format a file is, among these formats, or `undefined` when it is none of
 * them: what `isAcceptedFile` answers, and which format it was taken as.
 *
 * - **No type**, or `application/octet-stream`: the extension decides, because
 *   a browser's `File.type` is empty often enough to matter (an OS with no
 *   handler registered for a format reports `''`), and refusing that file
 *   would be refusing a valid one over a fact about the user's machine.
 * - **A type the extension's format answers to**, its canonical type or one of
 *   its `alsoReportedAs`: that format. This is how a `.csv` that Windows
 *   reports as `application/vnd.ms-excel` is read as the CSV it is rather than
 *   as the legacy Excel format that type is canonical for.
 * - **Otherwise, the format whose canonical type it is**, whatever the
 *   extension. A wrong-but-present type is still a refusal — a `notes.pdf`
 *   reported as `text/plain` is refused — and an alias alone never accepts a
 *   file: a `.zip` reported as `application/zip` is no document.
 */
export function formatOfFile(
  formats: readonly FileFormat[],
  file: { name: string; type: string },
): FileFormat | undefined {
  const mimeType = normalizeMimeType(file.type);
  const named = formatOfFilename(formats, file.name);
  if (!mimeType || mimeType === GENERIC_MIME_TYPE) return named;
  if (named && (named.mimeType === mimeType || named.alsoReportedAs?.includes(mimeType))) {
    return named;
  }
  return formats.find((format) => format.mimeType === mimeType);
}

/**
 * Whether a picked file is one of these formats: `formatOfFile` found one.
 *
 * It takes the field's own list, never the kind's, so a slot a host narrowed
 * refuses exactly what its hint no longer names.
 */
export function isAcceptedFile(
  formats: readonly FileFormat[],
  file: { name: string; type: string },
): boolean {
  return formatOfFile(formats, file) !== undefined;
}

/**
 * The accept map a file input wants: MIME type to extensions.
 *
 * Shaped for `react-dropzone`'s `accept`, which is the same shape the DOM's
 * `accept` attribute is built from. Listing extensions BESIDE the MIME type is
 * what makes the empty-`File.type` case above work in the OS picker too.
 *
 * **It carries the canonical types alone, never `alsoReportedAs`, and that is
 * enough.** react-dropzone flattens the map into one list of types and
 * extensions and takes a dropped or picked file when its type is in the list
 * OR its name ends with one of the extensions (`attr-accept`). So a `.docx`
 * reported as `application/zip` already passes on its extension and reaches
 * `isAcceptedFile`, which decides. Listing the aliases would add nothing for
 * those files and would widen the OS picker to every `.zip` and `.txt` on the
 * machine, files the check then refuses.
 */
export function acceptMap(formats: readonly FileFormat[]): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const format of formats) map[format.mimeType] = [...format.extensions];
  return map;
}
