/**
 * Narrowing what a form's file slots accept to what a host will take.
 *
 * `buildRunFields` gives every `document`, `image` and `audio` field the whole of its
 * kind's table (`./file-formats`): everything the runtime can decode. A host's
 * own upload path can be narrower - a method that only ever reads photographs,
 * a server that stores only some types - and a dropzone that advertises more
 * than the server takes refuses the file only after the upload has been asked
 * for. So a host narrows the tree once, with the list of canonical MIME types
 * its server takes, and the control reads the narrowed list for its hint, its
 * picker filter and its check. The server checks an upload with that same
 * check, `isAcceptedFile(field.formats, { name, type })` over the narrowed
 * field, never by comparing the reported type with the list: the check also
 * takes a file reported under one of a format's `alsoReportedAs` types when
 * its extension is the format's, and reads `application/octet-stream` as no
 * type, so a plain type comparison would refuse files the form accepted.
 *
 * It reads `RunField`, the kernel's own output, and never a JSON Schema: which
 * bytes a runtime can decode is not a wire fact, so there is nothing in the
 * schema to read, and the two schema walks the kernel allows stay the only two.
 *
 * It lives in the core rather than on `FieldEnv` so that a host's server, which
 * renders no control, can hold the very list its form was narrowed with.
 *
 * Pure: no React, no ajv, and the input tree is never mutated.
 */

import type { RunField } from './descriptor';
import { acceptLabel, everyFormatForKind, normalizeMimeType } from './file-formats';

/**
 * The field tree with every `document`, `image` and `audio` field narrowed to the
 * formats whose MIME type is in `mimeTypes`, walking nested structures and
 * list items.
 *
 * One list serves every slot: it is intersected with each slot's own formats,
 * so a list of PDF, PNG and JPEG leaves a document slot with all three and an
 * image slot with PNG and JPEG. Narrowing never widens a slot - a MIME type the
 * slot's kind cannot take is simply not in the intersection - and each slot
 * keeps its own table's order, whatever order the list is in. The list is
 * read against each format's canonical `mimeType` alone, without parameters
 * and case-insensitively: an `alsoReportedAs` type names no format a host can
 * allow, so `application/zip` keeps no Word file. Those types belong to
 * `isAcceptedFile`, which takes a file reported as one with the format's
 * extension, and reads `application/octet-stream` as no type.
 *
 * **Throws when the list leaves a slot accepting nothing it could ever take**,
 * naming the field. For a slot whose method stated no formats, that is a list
 * keeping none of the kind's default table; for one whose method stated them
 * (`statedFormats`), a list keeping no format the kind can take at all
 * (`everyFormatForKind`). Either way the fault is the host's list, not a
 * mismatch with one method, and a form that renders such a slot has already
 * failed the person holding the file.
 *
 * **A slot whose method states its formats may be left with none, and that is
 * not thrown.** Since MTHDS 11.2.0 a site may state the formats it takes
 * (`file_formats`), and `buildRunFields` has already kept the slot to those. A
 * host list and a method's list that share no format (a host that takes PDF
 * alone, a method that takes only `xlsx`) are each right about themselves, and
 * no host can know every method it will render; the slot comes back with an
 * empty list, which the file control renders as an input no file this form can
 * take fits.
 *
 * The input tree is never mutated: a file slot, a structure or a list comes
 * back as a copy, and every other field as the same object it was.
 */
export function narrowFileFormats(
  fields: readonly RunField[],
  mimeTypes: readonly string[],
): RunField[] {
  const allowed = new Set(mimeTypes.map(normalizeMimeType));
  const named = mimeTypes.length > 0 ? mimeTypes.join(', ') : 'no MIME type';

  const narrow = (field: RunField, path: string): RunField => {
    switch (field.kind) {
      case 'document':
      case 'image':
      case 'audio': {
        const formats = field.formats.filter((format) => allowed.has(format.mimeType));
        // A slot whose method stated no formats holds the kind's default table,
        // and a list that leaves it nothing fills it for no such method. A slot
        // whose method stated them is judged against every format the kind can
        // take: a list keeping some of those is right about the host, and only
        // shares nothing with this one method.
        const offered = field.statedFormats ? everyFormatForKind(field.kind) : field.formats;
        if (!offered.some((format) => allowed.has(format.mimeType))) {
          const takes = field.statedFormats ? 'Its kind takes' : 'It takes';
          throw new Error(
            `narrowFileFormats: the ${field.kind} field "${path}" would accept no format. ` +
              `${takes} ${acceptLabel(offered) || 'nothing'}, and the list names ${named}.`,
          );
        }
        return { ...field, formats };
      }
      case 'object':
        return {
          ...field,
          fields: field.fields.map((child) => narrow(child, `${path}.${child.name}`)),
        };
      case 'list':
        // The item carries the list's own name, so the path marks the step into
        // an item rather than repeating the name: `gallery[]`, `cvs[].resume`.
        return { ...field, item: narrow(field.item, `${path}[]`) };
      default:
        return field;
    }
  };

  return fields.map((field) => narrow(field, field.name));
}
