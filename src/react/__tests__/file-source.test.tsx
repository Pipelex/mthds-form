/**
 * The file source seam, through the whole form: the row a file field offers
 * when the host gives a source and only then, the host's picker drawn in the
 * slot while it is open, asked for what the field accepts, a choice written
 * exactly as an upload writes it, closing changing nothing, a list's choices
 * added without duplicates and within its room, focus going back, and a form
 * held shut closing the picker.
 */
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// Deep imports, not the `../../core` barrel: a value import of the barrel
// drags the gate and its validator into a suite that tests the control set.
import { getPipeIOContract } from '../../core/contracts';
import { getPipeInputForm } from '../../core/derive';
import { narrowFileFormats } from '../../core/narrow-file-formats';
import type { RunField } from '../../core/descriptor';
import type { SourceFile } from '../../core/sources';
import type { FilePickerRequest, FilePickerSource } from '../file-picker';
import { MethodForm, useMethodForm, type UseMethodFormOptions } from '../method-form';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/files';

function artifacts(code: string) {
  const contract = getPipeIOContract(CONTRACTS, 'files', code);
  const descriptor = getPipeInputForm(INPUT_FORM, 'files', code);
  if (!contract || !descriptor) throw new Error(`No fixture for files.${code}`);
  return { contract, descriptor };
}

const ONE_DOCUMENT = artifacts('one_document');
const ONE_IMAGE = artifacts('one_image');
const MANY_FILES = artifacts('many_files');

type HarnessProps = Partial<UseMethodFormOptions> &
  Pick<UseMethodFormOptions, 'descriptor' | 'contract'> & {
    allowUrl?: boolean;
    disabled?: boolean;
  };

function Harness({ allowUrl, disabled, ...options }: HarnessProps) {
  const form = useMethodForm(options);
  return (
    <>
      <MethodForm form={form} presentation="app" allowUrl={allowUrl} disabled={disabled} />
      <output data-testid="state">{JSON.stringify({ values: form.values })}</output>
    </>
  );
}

const values = () => JSON.parse(screen.getByTestId('state').textContent ?? '{}').values;

const INVOICE: SourceFile = {
  id: 'fl_1',
  url: 'pipelex-storage://org/assets/1.pdf',
  name: 'INV-2291.pdf',
  mediaType: 'application/pdf',
};
const OLDER: SourceFile = {
  id: 'fl_2',
  url: 'pipelex-storage://org/assets/2.pdf',
  name: 'INV-2288.pdf',
  mediaType: 'application/pdf',
};
// A CSV its store recorded under a type the CSV format also answers to.
const SALES: SourceFile = {
  id: 'fl_4',
  url: 'pipelex-storage://org/assets/4.csv',
  name: 'sales.csv',
  mediaType: 'text/plain',
};
const DRAFT: SourceFile = {
  id: 'fl_3',
  url: 'pipelex-storage://org/assets/3.pdf',
  name: 'contract-acme-draft.pdf',
  mediaType: 'application/pdf',
};

/**
 * A host's picker, as plain as a test needs: a dialog naming the field, one
 * button per file that chooses it (a list's picker toggles it and adds on
 * Add, which is held shut while the choice does not fit), and Close. It
 * records every request the kernel made.
 */
function hostPicker(files: readonly SourceFile[]): FilePickerSource & {
  requests: FilePickerRequest[];
} {
  const requests: FilePickerRequest[] = [];
  return {
    requests,
    renderPicker(request) {
      requests.push(request);
      return <HostPicker request={request} files={files} />;
    },
  };
}

function HostPicker({
  request,
  files,
}: {
  request: FilePickerRequest;
  files: readonly SourceFile[];
}) {
  const chosen: SourceFile[] = [];
  return (
    <div role="dialog" aria-label={`Pick for ${request.label}`}>
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          onClick={(event) => {
            if (!request.multiple) {
              request.onUse([file]);
              return;
            }
            chosen.push(file);
            event.currentTarget.setAttribute('aria-pressed', 'true');
            const add =
              event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-add]');
            if (add) add.disabled = !request.fits(chosen);
          }}
        >
          {file.name}
        </button>
      ))}
      {request.multiple && (
        <button type="button" data-add onClick={() => request.onUse([...chosen])}>
          Add
        </button>
      )}
      <button type="button" onClick={request.onClose}>
        Close
      </button>
    </div>
  );
}

const fieldEntry = (label: string) =>
  screen.getByRole('button', { name: S.chooseFromSourceAria(label) });

describe('no source, no row', () => {
  it('offers no "Choose from your team\'s files" when the host gives no file source', () => {
    render(<Harness {...ONE_DOCUMENT} />);
    expect(screen.queryByText(S.chooseFromSource)).not.toBeInTheDocument();
  });

  it('offers it under the field, named for the field, and draws nothing until it is pressed', () => {
    const source = hostPicker([INVOICE]);
    render(<Harness {...ONE_DOCUMENT} fileSource={source} />);
    expect(fieldEntry('Attachment')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(source.requests).toHaveLength(0);
  });
});

describe('the host’s picker over a single file field', () => {
  it('is asked for the field’s label, formats and media types, one file', async () => {
    const user = userEvent.setup();
    const source = hostPicker([INVOICE]);
    const onlyPdf = (fields: RunField[]) => narrowFileFormats(fields, ['application/pdf']);
    render(<Harness {...ONE_DOCUMENT} fileSource={source} prepareFields={onlyPdf} />);
    await user.click(fieldEntry('Attachment'));
    await screen.findByRole('dialog', { name: 'Pick for Attachment' });
    const request = source.requests.at(-1);
    expect(request?.label).toBe('Attachment');
    expect(request?.mediaTypes).toEqual(['application/pdf']);
    expect(request?.formats.map((format) => format.mimeType)).toEqual(['application/pdf']);
    expect(request?.multiple).toBe(false);
    expect(request?.images).toBe(false);
    expect(request?.recordings).toBe(false);
    expect(request?.fits([INVOICE, OLDER])).toBe(true);
  });

  it('says a field that takes only pictures takes images', async () => {
    const user = userEvent.setup();
    const source = hostPicker([]);
    render(<Harness {...ONE_IMAGE} fileSource={source} />);
    await user.click(screen.getByRole('button', { name: /team's files/ }));
    await screen.findByRole('dialog');
    expect(source.requests.at(-1)).toMatchObject({ images: true, recordings: false });
  });

  it('writes the chosen file as {url, filename}, exactly as an upload writes it, and closes', async () => {
    const user = userEvent.setup();
    render(<Harness {...ONE_DOCUMENT} fileSource={hostPicker([INVOICE])} />);
    await user.click(fieldEntry('Attachment'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'INV-2291.pdf' }));
    expect(values().attachment).toEqual({ url: INVOICE.url, filename: 'INV-2291.pdf' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('declares the canonical type of a file its store recorded under another', async () => {
    // The runtime judges the file by this declaration before the recorded
    // `text/plain`, which it would read as a `txt`.
    const user = userEvent.setup();
    render(<Harness {...ONE_DOCUMENT} fileSource={hostPicker([SALES])} />);
    await user.click(fieldEntry('Attachment'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'sales.csv' }));
    expect(values().attachment).toEqual({
      url: SALES.url,
      filename: 'sales.csv',
      mime_type: 'text/csv',
    });
  });

  it('leaves the field as it was when closed, and gives focus back to the row', async () => {
    const user = userEvent.setup();
    render(<Harness {...ONE_DOCUMENT} fileSource={hostPicker([INVOICE])} />);
    const entry = fieldEntry('Attachment');
    await user.click(entry);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(values().attachment).toBeUndefined();
    await waitFor(() => expect(entry).toHaveFocus());
  });

  it('offers the field’s own upload when it can upload, and none when it cannot', async () => {
    const user = userEvent.setup();
    const source = hostPicker([]);
    const { unmount } = render(
      <Harness
        {...ONE_DOCUMENT}
        uploadFile={async () => 'pipelex-storage://org/assets/mine.pdf'}
        fileSource={source}
      />,
    );
    await user.click(fieldEntry('Attachment'));
    await screen.findByRole('dialog');
    expect(source.requests.at(-1)?.onUpload).toBeTypeOf('function');
    unmount();
    const noUpload = hostPicker([]);
    render(<Harness {...ONE_DOCUMENT} fileSource={noUpload} />);
    await user.click(fieldEntry('Attachment'));
    await screen.findByRole('dialog');
    expect(noUpload.requests.at(-1)?.onUpload).toBeUndefined();
  });
});

describe('a field whose only way in is the team’s files', () => {
  it('renders, offers the team’s files, and claims no link can be pasted', async () => {
    const user = userEvent.setup();
    render(<Harness {...ONE_DOCUMENT} allowUrl={false} fileSource={hostPicker([INVOICE])} />);
    expect(screen.queryByText(S.uploadUnavailable)).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    await user.click(fieldEntry('Attachment'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'INV-2291.pdf' }));
    expect(values().attachment).toEqual({ url: INVOICE.url, filename: 'INV-2291.pdf' });
  });
});

describe('the host’s picker over a list of files', () => {
  it('is asked for several, and adds them after what the list holds, never the same twice', async () => {
    const user = userEvent.setup();
    const held = { url: INVOICE.url, filename: 'INV-2291.pdf' };
    const source = hostPicker([INVOICE, OLDER]);
    render(<Harness {...MANY_FILES} initialValues={{ attachments: [held] }} fileSource={source} />);
    await user.click(screen.getAllByRole('button', { name: S.addMoreFiles })[0]!);
    const dialog = await screen.findByRole('dialog');
    expect(source.requests.at(-1)?.multiple).toBe(true);
    await user.click(within(dialog).getByRole('button', { name: 'INV-2291.pdf' }));
    await user.click(within(dialog).getByRole('button', { name: 'INV-2288.pdf' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add' }));
    expect(values().attachments).toEqual([held, { url: OLDER.url, filename: 'INV-2288.pdf' }]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('declares the canonical type of each file its store recorded under another', async () => {
    const user = userEvent.setup();
    render(<Harness {...MANY_FILES} fileSource={hostPicker([SALES])} />);
    await user.click(fieldEntry('Attachments'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'sales.csv' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add' }));
    expect(values().attachments).toEqual([
      { url: SALES.url, filename: 'sales.csv', mime_type: 'text/csv' },
    ]);
  });

  it('closes on nothing: a list keeps what it held, and focus goes back to its row', async () => {
    const user = userEvent.setup();
    render(<Harness {...MANY_FILES} fileSource={hostPicker([INVOICE])} />);
    const entry = fieldEntry('Attachments');
    await user.click(entry);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(entry).toHaveFocus());
    expect(values().attachments ?? []).toEqual([]);
  });
});

/** The list of attachments, bounded to two. */
const boundedToTwo = (fields: RunField[]) =>
  fields.map((field) => (field.name === 'attachments' ? { ...field, maxItemCount: 2 } : field));

describe('a bounded list’s room, counted in files it does not hold yet', () => {
  it('fits a choice to the room, taking none for a file the list holds', async () => {
    const user = userEvent.setup();
    const held = { url: INVOICE.url, filename: 'INV-2291.pdf' };
    const source = hostPicker([INVOICE, OLDER, DRAFT]);
    render(
      <Harness
        {...MANY_FILES}
        prepareFields={boundedToTwo}
        initialValues={{ attachments: [held] }}
        fileSource={source}
      />,
    );
    await user.click(screen.getAllByRole('button', { name: S.addMoreFiles })[0]!);
    await screen.findByRole('dialog');
    const { fits } = source.requests.at(-1)!;
    // One room left: the held invoice adds nothing, one new file fits, two do not.
    expect(fits([INVOICE, OLDER])).toBe(true);
    expect(fits([OLDER, DRAFT])).toBe(false);
  });

  it('fills its empty rows first', async () => {
    const user = userEvent.setup();
    render(
      <Harness
        {...MANY_FILES}
        prepareFields={boundedToTwo}
        initialValues={{ attachments: [undefined, undefined] }}
        fileSource={hostPicker([INVOICE, OLDER])}
      />,
    );
    await user.click(screen.getAllByRole('button', { name: S.addMoreFiles })[0]!);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'INV-2291.pdf' }));
    await user.click(within(dialog).getByRole('button', { name: 'INV-2288.pdf' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add' }));
    expect(values().attachments).toEqual([
      { url: INVOICE.url, filename: 'INV-2291.pdf' },
      { url: OLDER.url, filename: 'INV-2288.pdf' },
    ]);
  });
});

describe('a form held shut while the picker is open', () => {
  it('closes the picker and writes nothing', async () => {
    const user = userEvent.setup();
    const source = hostPicker([INVOICE]);
    const { rerender } = render(<Harness {...ONE_DOCUMENT} fileSource={source} />);
    await user.click(fieldEntry('Attachment'));
    await screen.findByRole('dialog');
    rerender(<Harness {...ONE_DOCUMENT} fileSource={source} disabled />);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(values().attachment).toBeUndefined();
  });
});
