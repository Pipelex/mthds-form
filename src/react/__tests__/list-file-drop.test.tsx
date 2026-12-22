/**
 * A list of files takes several files at once, dropped or picked on a drop
 * area of its own, and gives each accepted file a row: into the rows the
 * person left empty first, then as new rows, each handed to the host as if it
 * had been dropped on that row. See docs/upload-seam.md, "A list of files
 * takes several files at once".
 */
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField, ListRunField, ObjectRunField } from '../../core';
import { AUDIO_FORMATS, DOCUMENT_FORMATS, IMAGE_FORMATS } from '../../core/file-formats';
import type { FieldEnv } from '../field-renderer';
import { FieldPresentationProvider } from '../field-presentation';
import { ListField } from '../list-field';
import { EN_FIELD_STRINGS as S } from '../locales/en';

const imageItem: FileRunField = {
  kind: 'image',
  name: 'receipt',
  conceptRef: 'native.Image',
  required: true,
  formats: IMAGE_FORMATS,
};
const docItem: FileRunField = {
  kind: 'document',
  name: 'cv',
  conceptRef: 'native.Document',
  required: true,
  formats: DOCUMENT_FORMATS,
};

const listOf = (item: ListRunField['item'], extra: Partial<ListRunField> = {}): ListRunField => ({
  kind: 'list',
  name: 'receipts',
  title: 'Receipts',
  conceptRef: `${item.conceptRef}[]`,
  required: true,
  item,
  ...extra,
});

const png = (name: string) => new File(['png'], name, { type: 'image/png' });
const zip = (name: string) => new File(['zip'], name, { type: 'application/zip' });
const HELD = { url: 'https://example.com/held.png', filename: 'held.png' };

/** The control is controlled; the host holds the array and records each change. */
function Harness({
  field,
  initial = [],
  env,
  onChangeSpy,
}: {
  field: ListRunField;
  initial?: unknown[];
  env?: FieldEnv;
  onChangeSpy?: (value: unknown[]) => void;
}) {
  const [value, setValue] = useState<unknown[]>(initial);
  return (
    <>
      <ListField
        field={field}
        value={value}
        onChange={(next) => {
          onChangeSpy?.(next);
          setValue(next);
        }}
        id="receipts"
        env={env}
      />
      <pre data-testid="value">{JSON.stringify(value)}</pre>
    </>
  );
}

const zone = () => document.querySelector('[data-list-file-drop]');
const zoneInput = () => screen.getByLabelText(S.addFilesAria('Receipts')) as HTMLInputElement;
const heldValue = () => JSON.parse(screen.getByTestId('value').textContent ?? '[]') as unknown[];

// `items` is deliberately absent, as in file-field.test.tsx: react-dropzone
// reads a drop through `file-selector`, which prefers `dataTransfer.items`
// when the key exists, so an empty array would be a drop of zero files.
function dropOnZone(files: File[]) {
  const root = zone();
  if (!root) throw new Error('no drop area');
  fireEvent.drop(root, { dataTransfer: { files, types: ['Files'] } });
}

/** Drops files on the dropzone of the row at `index`, as a person drops one on a row. */
function dropOnRow(index: number, files: File[]) {
  const rows = document.querySelectorAll('[data-list-row]');
  const row = rows[index]?.querySelector('[role="presentation"]');
  if (!row) throw new Error(`no dropzone on row ${index}`);
  fireEvent.drop(row, { dataTransfer: { files, types: ['Files'] } });
}

describe('a batch dropped on a list of files', () => {
  it('appends one row per file in one write, and hands each to the host at its row, in order', async () => {
    const onDropFile = vi.fn();
    const onChangeSpy = vi.fn();
    render(<Harness field={listOf(imageItem)} env={{ onDropFile }} onChangeSpy={onChangeSpy} />);
    const files = [png('a.png'), png('b.png'), png('c.png')];
    dropOnZone(files);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(3));
    expect(onChangeSpy).toHaveBeenCalledTimes(1);
    expect(onChangeSpy).toHaveBeenCalledWith([undefined, undefined, undefined]);
    expect(onDropFile.mock.calls.map(([id, file]) => [id, (file as File).name])).toEqual([
      ['receipts.0', 'a.png'],
      ['receipts.1', 'b.png'],
      ['receipts.2', 'c.png'],
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('3 files added');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('takes a pick from the OS dialog the same way', async () => {
    const user = userEvent.setup();
    const onDropFile = vi.fn();
    render(<Harness field={listOf(imageItem)} env={{ onDropFile }} />);
    expect(zoneInput()).toHaveAttribute('multiple');
    await user.upload(zoneInput(), [png('a.png'), png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    expect(heldValue()).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('2 files added');
  });

  it('names every format a list of recordings takes when it refuses a file, though its zone says them short', async () => {
    const recording: FileRunField = {
      kind: 'audio',
      name: 'note',
      conceptRef: 'native.Audio',
      required: true,
      formats: AUDIO_FORMATS,
    };
    render(<Harness field={listOf(recording)} env={{ onDropFile: vi.fn() }} />);
    dropOnZone([zip('archive.zip')]);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('FLAC');
    expect(alert).not.toHaveTextContent('other audio files');
  });

  it('places the accepted files of a mixed drop and names the refused ones, calling no host for them', async () => {
    const onDropFile = vi.fn();
    render(<Harness field={listOf(imageItem)} env={{ onDropFile }} />);
    dropOnZone([png('a.png'), zip('archive.zip'), png('b.png')]);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('archive.zip');
    expect(alert).toHaveTextContent('Accepted formats: PNG, JPG or WEBP.');
    expect(onDropFile.mock.calls.map(([id, file]) => [id, (file as File).name])).toEqual([
      ['receipts.0', 'a.png'],
      ['receipts.1', 'b.png'],
    ]);
    expect(heldValue()).toHaveLength(2);
  });

  it('refuses a file whose extension lies about its type, as a single field does', async () => {
    const onDropFile = vi.fn();
    render(<Harness field={listOf(docItem)} env={{ onDropFile }} />);
    dropOnZone([new File(['text'], 'notes.pdf', { type: 'text/plain' })]);
    expect(await screen.findByRole('alert')).toHaveTextContent('notes.pdf');
    expect(onDropFile).not.toHaveBeenCalled();
    expect(heldValue()).toEqual([]);
  });

  it('names the first three refused files and counts the rest', async () => {
    render(<Harness field={listOf(imageItem)} env={{ onDropFile: vi.fn() }} />);
    dropOnZone(['1.zip', '2.zip', '3.zip', '4.zip', '5.zip'].map(zip));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('1.zip, 2.zip, 3.zip and 2 more');
    expect(alert).not.toHaveTextContent('4.zip');
  });

  it('takes as many as a bounded list has room for, and names the files left out', async () => {
    const onDropFile = vi.fn();
    render(
      <Harness
        field={listOf(imageItem, { maxItemCount: 3 })}
        initial={[HELD]}
        env={{ onDropFile }}
      />,
    );
    dropOnZone([png('a.png'), png('b.png'), png('c.png'), png('d.png')]);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'The list had room for 2 more files, so these files were not added: c.png and d.png.',
    );
    expect(onDropFile.mock.calls.map(([id]) => id)).toEqual(['receipts.1', 'receipts.2']);
    expect(heldValue()).toHaveLength(3);
  });

  it('clears its message on the next drop', async () => {
    render(<Harness field={listOf(imageItem)} env={{ onDropFile: vi.fn() }} />);
    dropOnZone([zip('archive.zip')]);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    dropOnZone([png('a.png')]);
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });

  it('fills the free rows first, skipping a row in flight and a row whose upload failed', async () => {
    const onDropFile = vi.fn();
    const onChangeSpy = vi.fn();
    render(
      <Harness
        field={listOf(imageItem)}
        initial={[undefined, undefined, HELD, undefined]}
        env={{
          onDropFile,
          uploadingIds: new Set(['receipts.0']),
          uploadErrors: new Map([['receipts.1', 'Upload failed']]),
        }}
        onChangeSpy={onChangeSpy}
      />,
    );
    dropOnZone([png('a.png'), png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    expect(onDropFile.mock.calls.map(([id]) => id)).toEqual(['receipts.3', 'receipts.4']);
    expect(onChangeSpy).toHaveBeenCalledWith([undefined, undefined, HELD, undefined, undefined]);
  });

  it('writes nothing when every file goes into a row the person left empty', async () => {
    const onDropFile = vi.fn();
    const onChangeSpy = vi.fn();
    render(
      <Harness
        field={listOf(imageItem)}
        initial={[undefined, undefined]}
        env={{ onDropFile }}
        onChangeSpy={onChangeSpy}
      />,
    );
    dropOnZone([png('a.png'), png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    expect(onChangeSpy).not.toHaveBeenCalled();
  });

  it('stays open while a row is uploading', () => {
    render(
      <Harness
        field={listOf(imageItem)}
        initial={[undefined]}
        env={{ onDropFile: vi.fn(), uploadingIds: new Set(['receipts.0']) }}
      />,
    );
    expect(zoneInput()).not.toBeDisabled();
  });

  describe('when the host rejects an upload', () => {
    const unhandled = vi.fn();
    beforeEach(() => process.on('unhandledRejection', unhandled));
    afterEach(() => {
      process.off('unhandledRejection', unhandled);
      unhandled.mockReset();
    });

    it('leaves no unhandled rejection behind', async () => {
      // A plain function, not `vi.fn`: a mock attaches its own handlers to
      // the promise it returns, to record how it settled, which would handle
      // the rejection and hide the very thing this test is about.
      let calls = 0;
      const onDropFile = () => {
        calls += 1;
        return Promise.reject(new Error('storage is down'));
      };
      render(<Harness field={listOf(imageItem)} env={{ onDropFile }} />);
      dropOnZone([png('a.png'), png('b.png')]);
      await waitFor(() => expect(calls).toBe(2));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(unhandled).not.toHaveBeenCalled();
    });
  });
});

describe('a file the drop area hands over', () => {
  it('goes to the host under the type the list accepted it as', async () => {
    // A `.csv` that Windows with Excel reports as an Excel file is a CSV to the
    // list, and the runtime judges a text file by the type it is declared as.
    const onDropFile = vi.fn();
    render(<Harness field={listOf(docItem)} env={{ onDropFile }} />);
    dropOnZone([new File(['a,b'], 'sales.csv', { type: 'application/vnd.ms-excel' })]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
    const handed = onDropFile.mock.calls[0]?.[1] as File;
    expect(handed.name).toBe('sales.csv');
    expect(handed.type).toBe('text/csv');
  });
});

describe('where the drop area is offered', () => {
  it('stands in place of the empty list line', () => {
    render(<Harness field={listOf(imageItem)} env={{ onDropFile: vi.fn() }} />);
    expect(zone()).not.toBeNull();
    expect(screen.queryByText(S.noItemsYet)).toBeNull();
    expect(screen.getByText(S.dropFilesOrBrowse)).toBeInTheDocument();
    expect(screen.getByText('PNG, JPG or WEBP')).toBeInTheDocument();
  });

  it('sits under the rows and above Add', () => {
    render(<Harness field={listOf(imageItem)} initial={[HELD]} env={{ onDropFile: vi.fn() }} />);
    const row = document.querySelector('[data-list-row]');
    const add = screen.getByRole('button', { name: S.addItem });
    const area = zone();
    if (!row || !area) throw new Error('missing row or drop area');
    expect(row.compareDocumentPosition(area) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(area.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('is not offered without an upload path', () => {
    render(<Harness field={listOf(imageItem)} />);
    expect(zone()).toBeNull();
    expect(screen.getByText(S.noItemsYet)).toBeInTheDocument();
  });

  it('is not offered on a list of structures holding a file', () => {
    const holder: ObjectRunField = {
      kind: 'object',
      name: 'claim',
      conceptRef: 'demo.Claim',
      required: true,
      fields: [docItem],
    };
    render(<Harness field={listOf(holder)} env={{ onDropFile: vi.fn() }} />);
    expect(zone()).toBeNull();
  });

  it("is not offered, nor the team's files, on a list whose item keeps no format", () => {
    // The method states only formats this form cannot take (`file_formats`,
    // MTHDS 11.2.0): each would refuse whatever it offered.
    const fileSource = { renderPicker: () => null };
    const { rerender } = render(
      <Harness field={listOf(imageItem)} env={{ onDropFile: vi.fn(), fileSource }} />,
    );
    expect(zone()).not.toBeNull();
    expect(screen.queryAllByText(S.chooseFromSource).length).toBeGreaterThan(0);
    rerender(
      <Harness
        field={listOf({ ...imageItem, formats: [] })}
        env={{ onDropFile: vi.fn(), fileSource }}
      />,
    );
    expect(zone()).toBeNull();
    expect(screen.queryByText(S.dropFilesOrBrowse)).toBeNull();
    expect(screen.queryAllByText(S.chooseFromSource)).toHaveLength(0);
  });

  it.each(['studio', 'app'] as const)(
    'says no file fits, in %s, an empty list that takes neither a file nor a link',
    (presentation) => {
      // A host's narrowing shared no format with the method's: the drop area
      // and the team's files are withdrawn, and the host offers no link, so a
      // required list would otherwise shut the run without a word.
      render(
        <FieldPresentationProvider presentation={presentation}>
          <Harness
            field={listOf({ ...imageItem, formats: [] })}
            env={{ onDropFile: vi.fn(), fileSource: { renderPicker: () => null }, allowUrl: false }}
          />
        </FieldPresentationProvider>,
      );
      expect(screen.getByText(S.noAcceptedFormat)).toBeInTheDocument();
      expect(screen.queryByText(S.noItemsYet)).toBeNull();
    },
  );

  it.each([
    { presentation: 'studio', held: [] },
    { presentation: 'studio', held: [{ url: 'https://example.com/a.png' }] },
    { presentation: 'app', held: [{ url: 'https://example.com/a.png' }] },
  ] as const)(
    'offers no "Add item", in $presentation holding $held.length, where a row could take nothing',
    ({ presentation, held }) => {
      // A row added there could never be filled, and a required list would
      // hold the run shut on it. A row it already holds can still be removed.
      render(
        <FieldPresentationProvider presentation={presentation}>
          <Harness
            field={listOf({ ...imageItem, formats: [] })}
            initial={[...held]}
            env={{ onDropFile: vi.fn(), allowUrl: false }}
          />
        </FieldPresentationProvider>,
      );
      expect(screen.queryByRole('button', { name: S.addItem })).toBeNull();
      if (held.length > 0) {
        expect(screen.getByRole('button', { name: S.removeItemAria(1) })).toBeEnabled();
      }
    },
  );

  it('offers "Add item" where a row takes a link', () => {
    render(
      <FieldPresentationProvider presentation="studio">
        <Harness field={listOf({ ...imageItem, formats: [] })} env={{ onDropFile: vi.fn() }} />
      </FieldPresentationProvider>,
    );
    expect(screen.getByRole('button', { name: S.addItem })).toBeInTheDocument();
  });

  it('keeps the link as the way in, without the line, where the host offers one', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <Harness field={listOf({ ...imageItem, formats: [] })} env={{ onDropFile: vi.fn() }} />
      </FieldPresentationProvider>,
    );
    expect(screen.queryByText(S.noAcceptedFormat)).toBeNull();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('is not offered on a list of lists of files', () => {
    render(<Harness field={listOf(listOf(imageItem))} env={{ onDropFile: vi.fn() }} />);
    expect(zone()).toBeNull();
  });

  it.each([
    {
      when: 'is shut while the form is disabled',
      bound: undefined,
      initial: [],
      disabled: true,
      shut: true,
    },
    {
      when: 'is shut when a bounded list has no room left',
      bound: 2,
      initial: [HELD, HELD],
      disabled: false,
      shut: true,
    },
    {
      when: 'stays open on a full bounded list that still has a free row',
      bound: 2,
      initial: [HELD, undefined],
      disabled: false,
      shut: false,
    },
  ])('$when', ({ bound, initial, disabled, shut }) => {
    render(
      <Harness
        field={listOf(imageItem, bound === undefined ? {} : { maxItemCount: bound })}
        initial={initial}
        env={{ onDropFile: vi.fn(), disabled }}
      />,
    );
    if (shut) expect(zoneInput()).toBeDisabled();
    else expect(zoneInput()).not.toBeDisabled();
  });

  it('gives its file input a name of its own, and the input takes the tab stop', () => {
    render(<Harness field={listOf(imageItem)} env={{ onDropFile: vi.fn() }} />);
    expect(zoneInput().tabIndex).toBe(0);
    expect(zone()).toHaveAttribute('role', 'presentation');
    expect(zone()).not.toHaveAttribute('tabindex');
  });
});

/** Where the host's upload stores a file: a reference no browser renders. */
const STORED = 'pipelex-storage://org/assets/a.png';

/**
 * A host that uploads each file and writes its result into the row it was
 * dropped on, as `useMethodForm` does, with the upload settled by the test.
 */
function UploadingHost({ field, upload }: { field: ListRunField; upload: Promise<unknown> }) {
  const [value, setValue] = useState<unknown[]>([]);
  const onDropFile = (rowId: string, file: File) => {
    const index = Number(rowId.split('.').pop());
    return upload.then(() => {
      setValue((rows) =>
        rows.map((row, at) => (at === index ? { url: STORED, filename: file.name } : row)),
      );
      return { url: STORED, filename: file.name };
    });
  };
  return (
    <ListField field={field} value={value} onChange={setValue} id="receipts" env={{ onDropFile }} />
  );
}

function settledUpload() {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('a row the drop area fills takes the file as its own', () => {
  it('paints the dropped file in its preview, as a file dropped on the row does', async () => {
    const upload = settledUpload();
    const { container } = render(
      <UploadingHost field={listOf(imageItem)} upload={upload.promise} />,
    );
    dropOnZone([png('a.png')]);
    await act(async () => upload.resolve());
    expect(await screen.findByText('a.png')).toBeInTheDocument();
    // The preview is open from the start: the dropped file is painted unasked.
    expect(screen.getByRole('button', { name: /^preview$/i })).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('[data-local-preview] img[src^="data:image/png"]'),
      ).not.toBeNull(),
    );
  });

  it('drops a refusal the row showed once the file placed in it lands', async () => {
    const upload = settledUpload();
    render(<UploadingHost field={listOf(imageItem)} upload={upload.promise} />);
    dropOnZone([png('a.png')]);
    await act(async () => upload.resolve());
    await screen.findByText('a.png');
    // Emptied, then refused on its own dropzone, then filled from the area.
    await userEvent.setup().click(screen.getByRole('button', { name: S.removeFileAria }));
    const row = document.querySelector('[data-list-row] [role="presentation"]');
    if (!row) throw new Error('no row dropzone');
    fireEvent.drop(row, { dataTransfer: { files: [zip('archive.zip')], types: ['Files'] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('archive.zip');
    dropOnZone([png('b.png')]);
    expect(await screen.findByText('b.png')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

/**
 * A host that writes each file's result into its row as it is handed the file,
 * and returns nothing: the value lands in the same render as the drop.
 */
function WritingHost({ field, initial }: { field: ListRunField; initial: unknown[] }) {
  const [value, setValue] = useState<unknown[]>(initial);
  const onDropFile = (rowId: string, file: File) => {
    const index = Number(rowId.split('.').pop());
    setValue((rows) =>
      rows.map((row, at) => (at === index ? { url: STORED, filename: file.name } : row)),
    );
  };
  return (
    <ListField field={field} value={value} onChange={setValue} id="receipts" env={{ onDropFile }} />
  );
}

describe('a row the area fills, under a host that writes as it is handed the file', () => {
  it('keeps the local preview, in a row the person left empty and in a new one', async () => {
    const { container } = render(<WritingHost field={listOf(imageItem)} initial={[undefined]} />);
    dropOnZone([png('a.png'), png('b.png')]);
    expect(await screen.findByText('a.png')).toBeInTheDocument();
    expect(screen.getByText('b.png')).toBeInTheDocument();
    // Each row's preview is open from the start.
    expect(screen.getAllByRole('button', { name: /^preview$/i })).toHaveLength(2);
    // The row takes the area's file in an effect, a render after the value lands.
    await waitFor(() =>
      expect(container.querySelectorAll('[data-local-preview] img[src^="data:"]')).toHaveLength(2),
    );
  });
});

describe('the uploads the area handed over, before they answer', () => {
  type DropFile = NonNullable<FieldEnv['onDropFile']>;

  it('keeps their rows from the next batch when the host reports no uploadingIds', async () => {
    const onDropFile = vi.fn<DropFile>(() => new Promise<void>(() => {}));
    render(<Harness field={listOf(imageItem)} env={{ onDropFile }} />);
    dropOnZone([png('a.png'), png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    dropOnZone([png('c.png'), png('d.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(4));
    expect(onDropFile.mock.calls.map(([id]) => id)).toEqual([
      'receipts.0',
      'receipts.1',
      'receipts.2',
      'receipts.3',
    ]);
  });

  it('keeps the rows from being removed until the uploads answer', async () => {
    const upload = settledUpload();
    render(<Harness field={listOf(imageItem)} env={{ onDropFile: () => upload.promise }} />);
    dropOnZone([png('a.png')]);
    const remove = await screen.findByRole('button', { name: S.removeItemAria(1) });
    expect(remove).toBeDisabled();
    await act(async () => upload.resolve());
    expect(remove).toBeEnabled();
  });

  it('hands the rest of the batch over when the host throws on one file, and reports the error', async () => {
    const error = new Error('over quota');
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    try {
      const onDropFile = vi.fn<DropFile>((rowId) => {
        if (rowId === 'receipts.1') throw error;
      });
      render(<Harness field={listOf(imageItem)} env={{ onDropFile }} />);
      dropOnZone([png('a.png'), png('b.png'), png('c.png')]);
      await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(3));
      expect(onDropFile.mock.calls.map(([id]) => id)).toEqual([
        'receipts.0',
        'receipts.1',
        'receipts.2',
      ]);
      expect(reportError).toHaveBeenCalledExactlyOnceWith(error);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('the uploads dropped on a row of a list of files, before they answer', () => {
  type DropFile = NonNullable<FieldEnv['onDropFile']>;
  const handed = (onDropFile: ReturnType<typeof vi.fn<DropFile>>) =>
    onDropFile.mock.calls.map(([id, file]) => `${id}:${file.name}`);

  it('keeps the row from the area and from removal when the host reports no uploadingIds', async () => {
    const onDropFile = vi.fn<DropFile>(() => new Promise<void>(() => {}));
    render(
      <Harness field={listOf(imageItem)} initial={[undefined, undefined]} env={{ onDropFile }} />,
    );
    dropOnRow(1, [png('a.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('button', { name: S.removeItemAria(2) })).toBeDisabled();
    dropOnZone([png('b.png'), png('c.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(3));
    expect(handed(onDropFile)).toEqual([
      'receipts.1:a.png',
      'receipts.0:b.png',
      'receipts.2:c.png',
    ]);
  });

  it('keeps the row waiting until every upload dropped on it has answered', async () => {
    const first = settledUpload();
    const uploads = [first.promise, new Promise<void>(() => {})];
    const onDropFile = vi.fn<DropFile>(() => uploads.shift());
    render(<Harness field={listOf(imageItem)} initial={[undefined]} env={{ onDropFile }} />);
    dropOnRow(0, [png('a.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
    dropOnRow(0, [png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    await act(async () => first.resolve());
    dropOnZone([png('c.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(3));
    expect(handed(onDropFile)).toEqual([
      'receipts.0:a.png',
      'receipts.0:b.png',
      'receipts.1:c.png',
    ]);
  });
});

describe('a bounded list the area fills', () => {
  it('takes focus to the last row filled when a pick from the keyboard fills it', async () => {
    const user = userEvent.setup();
    // Uploads that have not answered, so the rows they go to are taken.
    const onDropFile = () => new Promise<void>(() => {});
    render(<Harness field={listOf(imageItem, { maxItemCount: 2 })} env={{ onDropFile }} />);
    const input = zoneInput();
    input.focus();
    await user.upload(input, [png('a.png'), png('b.png')]);
    await waitFor(() => expect(input).toBeDisabled());
    const rows = document.querySelectorAll('[data-list-row]');
    expect(rows).toHaveLength(2);
    expect(rows[1]?.contains(document.activeElement)).toBe(true);
  });

  it('does not point a batch dropped on a row to the area once the area is shut', async () => {
    render(
      <Harness
        field={listOf(imageItem, { maxItemCount: 2 })}
        initial={[HELD, undefined]}
        env={{ onDropFile: vi.fn(), uploadErrors: new Map([['receipts.1', 'Upload failed']]) }}
      />,
    );
    expect(zoneInput()).toBeDisabled();
    const rowZone = document
      .querySelectorAll('[data-list-row]')[1]
      ?.querySelector('[role="presentation"]');
    if (!rowZone) throw new Error('no row dropzone');
    fireEvent.drop(rowZone, {
      dataTransfer: { files: [png('a.png'), png('b.png')], types: ['Files'] },
    });
    expect(await screen.findByText(S.oneFileOnly)).toBeInTheDocument();
    expect(screen.queryByText(S.oneFileOnlyInList)).toBeNull();
  });
});

describe("an app's empty list, whose zone gives way to Add more once a file is in", () => {
  it('still names the refused files and counts the added ones after the swap', async () => {
    const onDropFile = vi.fn();
    render(
      <FieldPresentationProvider presentation="app">
        <Harness field={listOf(imageItem)} env={{ onDropFile }} />
      </FieldPresentationProvider>,
    );
    dropOnZone([png('a.png'), zip('archive.zip'), png('b.png')]);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('alert')).toHaveTextContent('archive.zip');
    expect(screen.getByRole('status')).toHaveTextContent('2 files added');
  });
});
