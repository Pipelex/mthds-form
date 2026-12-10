import { describe, expect, it } from 'vitest';
import {
  FILE_FORMAT_MEDIA_TYPES,
  fileClassTakesFormat,
  fileFormatOfMediaType,
} from 'mthds/protocol';
import {
  AUDIO_FORMATS,
  DOCUMENT_FORMATS,
  IMAGE_FORMATS,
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
 * this suite is what keeps the two in step: every row tagged with a token
 * carries the media types the standard gives that token, and every row left
 * untagged is a format the standard does not name. A standard that grows a
 * token the kernel already takes, or renames a media type, fails here.
 */

const KINDS = ['document', 'image', 'audio'] as const;

const ALL_ROWS = KINDS.flatMap((kind) =>
  formatsForKind(kind).map((format) => [kind, format.label, format] as const),
);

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
      // A site of the table's kind takes the token at all.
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

  it('keeps the whole table when the site states no formats, as before 11.2.0', () => {
    for (const kind of KINDS) expect(formatsForSite(kind, undefined)).toBe(formatsForKind(kind));
  });

  it("keeps the kind's rows the site lists, in the site's order", () => {
    expect(labels(formatsForSite('document', ['xlsx', 'csv']))).toEqual(['Excel', 'CSV']);
    expect(labels(formatsForSite('document', ['png', 'pdf']))).toEqual(['PNG', 'PDF']);
    expect(labels(formatsForSite('image', ['webp', 'png']))).toEqual(['WEBP', 'PNG']);
    expect(labels(formatsForSite('audio', ['mp3', 'wav']))).toEqual(['MP3', 'WAV']);
  });

  it('takes the 97-2003 Office formats on no site that states its formats', () => {
    // The standard names `docx` and no `doc`: a site stating `docx` refuses
    // the legacy file a site stating nothing still takes.
    const word = formatsForSite('document', ['docx']);
    expect(isAcceptedFile(word, { name: 'nda.docx', type: '' })).toBe(true);
    expect(isAcceptedFile(word, { name: 'nda.doc', type: 'application/msword' })).toBe(false);
    expect(isAcceptedFile(DOCUMENT_FORMATS, { name: 'nda.doc', type: '' })).toBe(true);
  });

  it('keeps no row for a token this side cannot take, and may keep none at all', () => {
    expect(labels(formatsForSite('image', ['svg', 'png']))).toEqual(['PNG']);
    expect(formatsForSite('image', ['svg', 'gif'])).toEqual([]);
    expect(formatsForSite('document', ['md', 'html'])).toEqual([]);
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
