import { describe, expect, it } from 'vitest';
import {
  FILE_FORMATS,
  FILE_FORMAT_MEDIA_TYPES,
  fileClassTakesFormat,
  fileFormatOfMediaType,
  type FileFormat as FileFormatToken,
} from 'mthds/protocol';
import {
  AUDIO_FORMATS,
  DOCUMENT_FORMATS,
  IMAGE_FORMATS,
  everyFormatForKind,
  formatOfFile,
  formatLabels,
  formatsForKind,
  formatsForSite,
  isAcceptedFile,
  type FileFormat,
} from '../file-formats';

/**
 * The kernel's format table against the standard's token table (MTHDS 11.2.0,
 * "File Formats"). The kernel mirrors what a runtime can decode and cannot
 * import the standard's table at run time (`mthds` is types-only there), so
 * this suite is what keeps the two in step: every token a site of a kind may
 * name has a row there or an explained exclusion below, every row tagged with
 * a token carries the media types the standard gives that token, and every row
 * left untagged is a format the standard does not name. A standard that grows
 * a token, or renames a media type, fails here.
 */

const KINDS = ['document', 'image', 'audio'] as const;
type Kind = (typeof KINDS)[number];

/**
 * The tokens a site of a kind may name that the form deliberately gives no
 * row, each with the reason. A token here leaves a site stating only it with
 * no way to upload, so one belongs here only when the runtime refuses that
 * format as an upload at this kind of site. None does today: the runtime's
 * input gate takes every token's format, a text file by its declared type or
 * its name, an image unless its bytes are another kind of file.
 */
const NO_ROW: Readonly<Record<Kind, Partial<Record<FileFormatToken, string>>>> = {
  document: {},
  image: {},
  audio: {},
};

const ALL_ROWS = KINDS.flatMap((kind) =>
  everyFormatForKind(kind).map((format) => [kind, format.label, format] as const),
);

describe('every token a site may name has a row, or an explained exclusion', () => {
  const cases = KINDS.flatMap((kind) =>
    FILE_FORMATS.filter((token) => fileClassTakesFormat(token, kind)).map(
      (token) => [kind, token] as const,
    ),
  );

  it.each(cases)('a %s site stating %s', (kind, token) => {
    const kept = formatsForSite(kind, [token]);
    if (token in NO_ROW[kind]) {
      expect(kept).toEqual([]);
      return;
    }
    expect(kept).toHaveLength(1);
    expect(kept[0]?.token).toBe(token);
  });

  it('excludes only tokens a site of the kind may name', () => {
    for (const kind of KINDS) {
      for (const token of Object.keys(NO_ROW[kind])) {
        expect(fileClassTakesFormat(token, kind)).toBe(true);
      }
    }
  });
});

describe("each tagged row is the standard's format", () => {
  it.each(ALL_ROWS.filter(([, , format]) => format.token !== undefined))(
    "the %s table's %s row",
    (kind, _label, format) => {
      const token = format.token!;
      const [first, ...others] = FILE_FORMAT_MEDIA_TYPES[token];
      // The canonical type is the one a producer writes, the standard's first.
      expect(format.mimeType).toBe(first);
      // The standard's other names for the format are taken as it.
      for (const other of others) expect(format.alsoReportedAs ?? []).toContain(other);
      // A site of the table's kind may name the token at all.
      expect(fileClassTakesFormat(token, kind)).toBe(true);
    },
  );
});

describe('each untagged row is a format the standard does not name', () => {
  it.each(ALL_ROWS.filter(([, , format]) => format.token === undefined))(
    "the %s table's %s row",
    (_kind, _label, format) => {
      expect(fileFormatOfMediaType(format.mimeType)).toBeUndefined();
    },
  );
});

describe('formatsForSite', () => {
  const labels = (formats: readonly FileFormat[]) => formatLabels(formats);

  it('keeps the default table when the site states no formats, as before 11.2.0', () => {
    for (const kind of KINDS) expect(formatsForSite(kind, undefined)).toBe(formatsForKind(kind));
  });

  it('offers the formats a site takes only when stated nowhere else', () => {
    expect(acceptsByName(DOCUMENT_FORMATS, 'notes.md')).toBe(false);
    expect(acceptsByName(DOCUMENT_FORMATS, 'notes.txt')).toBe(false);
    expect(acceptsByName(DOCUMENT_FORMATS, 'logo.webp')).toBe(false);
    expect(acceptsByName(IMAGE_FORMATS, 'logo.svg')).toBe(false);
    expect(acceptsByName(IMAGE_FORMATS, 'loop.gif')).toBe(false);
  });

  it("keeps the rows the site lists, in the site's order", () => {
    expect(labels(formatsForSite('document', ['xlsx', 'csv']))).toEqual(['Excel', 'CSV']);
    expect(labels(formatsForSite('document', ['png', 'pdf']))).toEqual(['PNG', 'PDF']);
    expect(labels(formatsForSite('image', ['webp', 'png']))).toEqual(['WEBP', 'PNG']);
    expect(labels(formatsForSite('audio', ['mp3', 'wav']))).toEqual(['MP3', 'WAV']);
  });

  it('takes a stated format the default table leaves out', () => {
    expect(labels(formatsForSite('document', ['md', 'html', 'txt']))).toEqual([
      'Markdown',
      'HTML',
      'TXT',
    ]);
    expect(labels(formatsForSite('document', ['webp', 'svg']))).toEqual(['WEBP', 'SVG']);
    expect(labels(formatsForSite('image', ['svg', 'gif', 'png']))).toEqual(['SVG', 'GIF', 'PNG']);
    const notes = formatsForSite('document', ['md']);
    expect(isAcceptedFile(notes, { name: 'notes.md', type: 'text/markdown' })).toBe(true);
    expect(isAcceptedFile(notes, { name: 'notes.markdown', type: '' })).toBe(true);
  });

  it('takes a .md a browser reports as plain text as Markdown, and no other file so reported', () => {
    // The form hands it over as `text/markdown` (`withAcceptedType`), the
    // type the runtime then judges it by.
    const notes = formatsForSite('document', ['md']);
    expect(formatOfFile(notes, { name: 'notes.md', type: 'text/plain' })?.token).toBe('md');
    expect(isAcceptedFile(notes, { name: 'notes.txt', type: 'text/plain' })).toBe(false);
    expect(isAcceptedFile(notes, { name: 'notes.pdf', type: 'text/plain' })).toBe(false);
  });

  it('takes the 97-2003 Office formats on no site that states its formats', () => {
    // The standard names `docx` and no `doc`: a site stating `docx` refuses
    // the legacy file a site stating nothing still takes.
    const word = formatsForSite('document', ['docx']);
    expect(isAcceptedFile(word, { name: 'nda.docx', type: '' })).toBe(true);
    expect(isAcceptedFile(word, { name: 'nda.doc', type: 'application/msword' })).toBe(false);
    expect(isAcceptedFile(DOCUMENT_FORMATS, { name: 'nda.doc', type: '' })).toBe(true);
  });

  it("keeps no row for a token of another kind's class, or one the standard does not define", () => {
    expect(formatsForSite('image', ['pdf'])).toEqual([]);
    expect(formatsForSite('audio', ['flac'])).toEqual([]);
  });

  it('names a format once when a token repeats', () => {
    expect(labels(formatsForSite('document', ['pdf', 'pdf']))).toEqual(['PDF']);
  });

  it('shares its rows with the tables, so a narrowed list reads the same formats', () => {
    expect(formatsForSite('image', ['jpeg'])[0]).toBe(
      IMAGE_FORMATS.find((format) => format.token === 'jpeg'),
    );
    expect(formatsForSite('document', ['svg'])[0]).toBe(formatsForSite('image', ['svg'])[0]);
    expect(formatsForSite('audio', ['ogg'])[0]).toBe(
      AUDIO_FORMATS.find((format) => format.token === 'ogg'),
    );
  });
});

describe("the standard's other name for JPEG", () => {
  it('takes a .jpg reported as image/jpg, in a document and an image slot', () => {
    const file = { name: 'scan.jpg', type: 'image/jpg' };
    expect(isAcceptedFile(DOCUMENT_FORMATS, file)).toBe(true);
    expect(isAcceptedFile(IMAGE_FORMATS, file)).toBe(true);
  });
});

function acceptsByName(formats: readonly FileFormat[], name: string): boolean {
  return isAcceptedFile(formats, { name, type: '' });
}
