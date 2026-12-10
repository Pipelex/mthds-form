import { formatOfFile, normalizeMimeType, type FileFormat } from '../core/file-formats';

/** The type that says nothing about a file, which the runtime reads as no type. */
const GENERIC_MIME_TYPE = 'application/octet-stream';

/**
 * The file a host is handed: the file as picked or dropped, under the type the
 * form accepted it as.
 *
 * A browser reports some formats under another format's type: Windows with
 * Excel installed reports a `.csv` as `application/vnd.ms-excel`, and others
 * report it as `text/plain`. The form accepts such a file on its extension
 * (`alsoReportedAs`), but the runtime decides a text file, whose bytes identify
 * nothing, by the type its upload declared, and neither type is a CSV to it:
 * a site whose method states `csv` (`file_formats`, MTHDS 11.2.0) would refuse
 * the file the form took. So a file reported under one of its format's other
 * types is handed over as a copy carrying the format's canonical type, with its
 * bytes, name and date unchanged, and a host declares that type as it would
 * any other. A file reported under its canonical type, with no type or as
 * `application/octet-stream` is handed over as it is: the runtime reads its
 * name in the last two cases, as the form does.
 */
export function withAcceptedType(formats: readonly FileFormat[], file: File): File {
  const reported = normalizeMimeType(file.type);
  if (!reported || reported === GENERIC_MIME_TYPE) return file;
  const format = formatOfFile(formats, file);
  if (!format || format.mimeType === reported) return file;
  return new File([file], file.name, { type: format.mimeType, lastModified: file.lastModified });
}
