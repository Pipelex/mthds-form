import { describe, expect, it } from 'vitest';
import {
  acceptLabel,
  buildRunFields,
  formatsForKind,
  isAcceptedFile,
  narrowFileFormats,
  type FileRunField,
  type ListRunField,
  type ObjectRunField,
  type PipeInputContract,
  type RunField,
} from '..';
import {
  descriptorOf,
  PLAIN_SINGLE,
  PLAIN_VARIABLE,
  WIRE_PLAIN,
  WIRE_VARIABLE,
} from './contract-fixtures';

/**
 * A host narrows what a form's file slots accept to what its own upload path
 * takes, with one list, once. What this has to hold: the list is intersected
 * with each slot's own formats, the walk reaches every slot however deep, a
 * slot left with nothing is a loud configuration error, and the tree the host
 * passed in is left as it was.
 */

const PDF = 'application/pdf';
const PNG = 'image/png';
const JPEG = 'image/jpeg';
const WEBP = 'image/webp';

const CONCEPT_OF_KIND = {
  document: 'native.Document',
  image: 'native.Image',
  audio: 'native.Audio',
} as const;

const file = (name: string, kind: FileRunField['kind']): FileRunField => ({
  kind,
  name,
  conceptRef: CONCEPT_OF_KIND[kind],
  required: true,
  formats: formatsForKind(kind),
});

const labels = (field: RunField | undefined): string[] => {
  if (field?.kind !== 'document' && field?.kind !== 'image' && field?.kind !== 'audio') {
    throw new Error(`expected a file field, got ${field?.kind}`);
  }
  return field.formats.map((format) => format.label);
};

describe('one list, intersected with each slot', () => {
  it('leaves a document slot all three of PDF, PNG and JPEG, and an image slot PNG and JPEG', () => {
    const [contract, photo] = narrowFileFormats(
      [file('contract', 'document'), file('photo', 'image')],
      [PDF, PNG, JPEG],
    );
    expect(labels(contract)).toEqual(['PDF', 'JPG', 'PNG']);
    expect(labels(photo)).toEqual(['PNG', 'JPG']);
  });

  it('narrows an audio slot with the same list, and leaves it what it takes', () => {
    const [contract, memo] = narrowFileFormats(
      [file('contract', 'document'), file('memo', 'audio')],
      [PDF, 'audio/mpeg', 'audio/mp4'],
    );
    expect(labels(contract)).toEqual(['PDF']);
    expect(labels(memo)).toEqual(['MP3', 'M4A']);
    expect(() => narrowFileFormats([file('memo', 'audio')], [PDF])).toThrow(
      'the audio field "memo" would accept no format',
    );
  });

  it('never widens a slot: a MIME type its kind cannot take is not added', () => {
    // WEBP is an image format and not a document one, so naming it leaves the
    // document slot exactly where the rest of the list puts it.
    const [contract] = narrowFileFormats([file('contract', 'document')], [PDF, WEBP]);
    expect(labels(contract)).toEqual(['PDF']);
  });

  it('narrows a document slot to an Office type, and the hint follows', () => {
    const [contract] = narrowFileFormats(
      [file('contract', 'document')],
      ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', PDF],
    );
    expect(labels(contract)).toEqual(['PDF', 'Word']);
    if (contract?.kind !== 'document') throw new Error('expected a document field');
    expect(acceptLabel(contract.formats)).toBe('PDF, Word');
    expect(isAcceptedFile(contract.formats, { name: 'brief.docx', type: '' })).toBe(true);
    // The legacy Word format shares the family, and was not in the list.
    expect(isAcceptedFile(contract.formats, { name: 'brief.doc', type: '' })).toBe(false);
  });

  it('narrows on the canonical type alone: an alias names no format', () => {
    // `application/zip` is how some browsers report a `.docx`, not a format a
    // host can allow; listed alone it leaves a document slot nothing.
    expect(() => narrowFileFormats([file('contract', 'document')], ['application/zip'])).toThrow(
      /would accept no format/,
    );
  });

  it("keeps the slot's own order, whatever order the list is in", () => {
    const [photo] = narrowFileFormats([file('photo', 'image')], [WEBP, JPEG, PNG]);
    expect(labels(photo)).toEqual(['PNG', 'JPG', 'WEBP']);
  });

  it('reads a MIME type the way the check does: without parameters, in any case', () => {
    const [contract] = narrowFileFormats(
      [file('contract', 'document')],
      ['APPLICATION/PDF; version=1.7', ' image/png '],
    );
    expect(labels(contract)).toEqual(['PDF', 'PNG']);
  });

  it('is idempotent, so narrowing an already narrowed tree changes nothing', () => {
    const once = narrowFileFormats([file('photo', 'image')], [PNG, JPEG]);
    expect(labels(narrowFileFormats(once, [PNG, JPEG])[0])).toEqual(['PNG', 'JPG']);
  });

  it('leaves every field that is not a file slot as it was', () => {
    const note: RunField = { kind: 'text', name: 'note', required: false };
    const [narrowed] = narrowFileFormats([note], [PDF]);
    expect(narrowed).toBe(note);
  });
});

describe('the walk reaches every slot', () => {
  const application: ObjectRunField = {
    kind: 'object',
    name: 'application',
    required: true,
    fields: [
      file('resume', 'document'),
      {
        kind: 'object',
        name: 'identity',
        required: true,
        fields: [file('headshot', 'image')],
      },
    ],
  };
  const gallery: ListRunField = {
    kind: 'list',
    name: 'gallery',
    required: true,
    item: file('gallery', 'image'),
  };
  const cvs: ListRunField = {
    kind: 'list',
    name: 'cvs',
    required: true,
    item: {
      kind: 'object',
      name: 'cvs',
      required: true,
      fields: [file('resume', 'document')],
    },
  };

  it('inside records, at any depth', () => {
    const [narrowed] = narrowFileFormats([application], [PDF, PNG]) as [ObjectRunField];
    const [resume, identity] = narrowed.fields as [FileRunField, ObjectRunField];
    expect(labels(resume)).toEqual(['PDF', 'PNG']);
    expect(labels(identity.fields[0])).toEqual(['PNG']);
  });

  it('inside list items, including a record inside a list', () => {
    const [narrowedGallery, narrowedCvs] = narrowFileFormats([gallery, cvs], [PDF, JPEG]) as [
      ListRunField,
      ListRunField,
    ];
    expect(labels(narrowedGallery.item)).toEqual(['JPG']);
    expect(labels((narrowedCvs.item as ObjectRunField).fields[0])).toEqual(['PDF', 'JPG']);
  });

  it('over a tree the kernel derived from a wire descriptor', () => {
    // The host's real call site: `buildRunFields`, then this, with nothing
    // hand-built in between.
    const inputs: Record<string, PipeInputContract> = {
      contract: {
        ...PLAIN_SINGLE,
        concept_ref: 'native.Document',
        json_schema: { type: 'object' },
      },
      photos: {
        ...PLAIN_VARIABLE,
        concept_ref: 'native.Image',
        json_schema: { type: 'array', items: { type: 'object' } },
      },
    };
    const descriptor = descriptorOf(
      { ...WIRE_PLAIN, kind: 'document', name: 'contract', concept_ref: 'native.Document' },
      {
        ...WIRE_VARIABLE,
        kind: 'list',
        name: 'photos',
        concept_ref: 'native.Image',
        item: { kind: 'image', required: true, concept_ref: 'native.Image' },
      },
    );
    const [contract, photos] = narrowFileFormats(buildRunFields(descriptor, inputs), [
      PDF,
      PNG,
      JPEG,
    ]) as [FileRunField, ListRunField];
    expect(labels(contract)).toEqual(['PDF', 'JPG', 'PNG']);
    expect(labels(photos.item)).toEqual(['PNG', 'JPG']);
  });
});

describe("a site's stated formats (MTHDS 11.2.0)", () => {
  // The derivation keeps a file slot to the formats its node states, and a
  // host's narrowing then works on that list.
  const contractInputs: Record<string, PipeInputContract> = {
    workbook: { ...PLAIN_SINGLE, concept_ref: 'native.Document', json_schema: { type: 'object' } },
    photos: {
      ...PLAIN_VARIABLE,
      concept_ref: 'native.Image',
      json_schema: { type: 'array', items: { type: 'object' } },
    },
  };
  const derive = (
    workbookFormats: ('xlsx' | 'csv' | 'pdf' | 'md')[] | undefined,
    photoFormats: ('png' | 'svg')[] | undefined,
  ) =>
    buildRunFields(
      descriptorOf(
        {
          ...WIRE_PLAIN,
          kind: 'document',
          name: 'workbook',
          concept_ref: 'native.Document',
          ...(workbookFormats ? { file_formats: workbookFormats as ['xlsx'] } : {}),
        },
        {
          ...WIRE_VARIABLE,
          kind: 'list',
          name: 'photos',
          concept_ref: 'native.Image',
          item: {
            kind: 'image',
            required: true,
            concept_ref: 'native.Image',
            ...(photoFormats ? { file_formats: photoFormats as ['png'] } : {}),
          },
        },
      ),
      contractInputs,
    ) as [FileRunField, ListRunField];

  it("stamps the kind's whole table on a node that states none", () => {
    const [workbook, photos] = derive(undefined, undefined);
    expect(workbook.formats).toBe(formatsForKind('document'));
    expect((photos.item as FileRunField).formats).toBe(formatsForKind('image'));
    expect(workbook.statedFormats).toBeUndefined();
  });

  it('keeps a node to the formats it states, on a list item too', () => {
    const [workbook, photos] = derive(['xlsx', 'csv'], ['png']);
    expect(labels(workbook)).toEqual(['Excel', 'CSV']);
    expect(labels(photos.item)).toEqual(['PNG']);
  });

  it('takes a stated format the default table leaves out', () => {
    const [workbook, photos] = derive(['md'], ['svg']);
    expect(labels(workbook)).toEqual(['Markdown']);
    expect(labels(photos.item)).toEqual(['SVG']);
  });

  it('lets a host narrow a stated format the default table leaves out', () => {
    const [workbook] = narrowFileFormats(derive(['md', 'pdf'], undefined), [
      'text/markdown',
      PNG,
    ]) as [FileRunField];
    expect(labels(workbook)).toEqual(['Markdown']);
  });

  it("leaves a slot with no format, without throwing, when the host's list and the method's share none", () => {
    // A host that takes PDF alone and a method that takes only spreadsheets
    // are each right about themselves; the slot renders as one no file fits.
    const [workbook, photos] = narrowFileFormats(derive(['xlsx', 'csv'], undefined), [
      PDF,
      PNG,
    ]) as [FileRunField, ListRunField];
    expect(workbook.formats).toEqual([]);
    expect(labels(photos.item)).toEqual(['PNG']);
    // The method's own rows stay, for the link the slot still takes.
    expect(workbook.statedFormats?.map((format) => format.label)).toEqual(['Excel', 'CSV']);
  });

  it("still throws when the host's list leaves the slot's kind nothing, whatever the method states", () => {
    expect(() => narrowFileFormats(derive(undefined, ['png']), [PDF])).toThrow(
      /image field "photos\[\]" would accept no format.*PNG, JPG, WEBP/,
    );
  });
});

describe('a slot left accepting nothing', () => {
  it('throws, naming the field and what it would have taken', () => {
    expect(() => narrowFileFormats([file('photo', 'image')], [PDF])).toThrow(
      /image field "photo" would accept no format.*PNG, JPG, WEBP.*application\/pdf/,
    );
  });

  it('names a nested slot by its path', () => {
    const cvs: ListRunField = {
      kind: 'list',
      name: 'cvs',
      required: true,
      item: {
        kind: 'object',
        name: 'cvs',
        required: true,
        fields: [file('portrait', 'image')],
      },
    };
    expect(() => narrowFileFormats([cvs], [PDF])).toThrow(/"cvs\[\]\.portrait"/);
  });

  it('throws for an empty list as soon as the tree holds a file slot', () => {
    expect(() => narrowFileFormats([file('contract', 'document')], [])).toThrow(
      /document field "contract".*no MIME type/,
    );
  });

  it('throws when a slot stating nothing keeps nothing, even through a format only a stated site takes', () => {
    // GIF is a row a method may state, not one of the default image table's:
    // a host whose list names only it can fill no slot that states nothing.
    expect(() => narrowFileFormats([file('photo', 'image')], ['image/gif'])).toThrow(
      /image field "photo" would accept no format.*PNG, JPG, WEBP.*image\/gif/,
    );
  });

  it('does not throw for an empty list over a tree with no file slot', () => {
    const note: RunField = { kind: 'text', name: 'note', required: false };
    expect(narrowFileFormats([note], [])).toEqual([note]);
  });
});

describe('the input tree is left untouched', () => {
  it('returns new file fields and leaves the originals, and the table, as they were', () => {
    const photo = file('photo', 'image');
    const record: ObjectRunField = {
      kind: 'object',
      name: 'record',
      required: true,
      fields: [file('scan', 'document')],
    };
    const tree: RunField[] = [photo, record];
    const before = structuredClone(tree);

    const narrowed = narrowFileFormats(tree, [PNG]);

    expect(tree).toEqual(before);
    expect(narrowed[0]).not.toBe(photo);
    expect(narrowed[1]).not.toBe(record);
    expect(labels(photo)).toEqual(['PNG', 'JPG', 'WEBP']);
    expect(formatsForKind('image').map((format) => format.label)).toEqual(['PNG', 'JPG', 'WEBP']);
    expect(formatsForKind('document').map((format) => format.label)).toEqual([
      'PDF',
      'Word',
      'Word',
      'Excel',
      'Excel',
      'PowerPoint',
      'PowerPoint',
      'CSV',
      'JPG',
      'PNG',
    ]);
  });
});
