import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { DEFAULT_FIELD_STRINGS as S } from '../../react';
import { CaseForm } from '../case-form';
import { CONTRACTS, INPUT_FORM } from '../_generated/files';
import { PAYLOADS } from '../_generated/results.payloads';

/**
 * The two file-bearing kinds.
 *
 * Every story here isolates ONE comparison and its doc comment names what
 * varies. A canvas with three near-identical dropzones on it and no statement of
 * the difference is not a comparison, it is a coincidence.
 */

const meta = {
  title: 'Inputs/Files',
  component: CaseForm,
  args: { contracts: CONTRACTS, inputForm: INPUT_FORM, domain: 'files' },
} satisfies Meta<typeof CaseForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A single `native.Document` slot, empty. The baseline for everything below. */
export const Document: Story = { args: { pipeCode: 'one_document' } };

/** A single `native.Image` slot, empty. Same control, a different accept hint. */
export const Image: Story = { args: { pipeCode: 'one_image' } };

/**
 * **Native vs refined: `native.Image` against a concept that refines it.**
 *
 * The honest answer is that the CONTROL is identical, and that is the design
 * rather than a gap: a concept refining `native.Image` is still an image, so
 * anything else would mean the refinement had changed what the slot accepts.
 *
 * What actually differs is three things, and only two of them are on screen:
 *
 *  - the concept pill reads `files.Headshot` instead of `native.Image`;
 *  - the description is the concept's own ("A portrait photograph"), not the
 *    native one ("An image");
 *  - the descriptor carries `refines: ["native.Image"]` — the refinement chain,
 *    immediate parent first — and **nothing renders it**. A reader can see that
 *    this slot wants a `files.Headshot`, but not that a `files.Headshot` IS an
 *    image, except by recognising the icon.
 *
 * That last point is the one worth arguing about, and this story exists to put
 * it in front of someone rather than leave it in a type definition.
 */
export const NativeVsRefinedImage: Story = {
  args: { pipeCode: 'native_vs_refined_image' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The pill is the whole visible difference. Two of each: two theme panes.
    await expect(canvas.getAllByText('native.Image')).toHaveLength(2);
    await expect(canvas.getAllByText('files.Headshot')).toHaveLength(2);
  },
};

/** The same comparison on the document side, where the accept hint also matches. */
export const NativeVsRefinedDocument: Story = {
  args: { pipeCode: 'native_vs_refined_document' },
};

/**
 * **Required vs optional**, on two otherwise identical `native.Document` slots.
 * The `?` slot carries the OPTIONAL badge; at the top level it is also the one a
 * host may leave empty without blocking Run.
 */
export const RequiredVsOptional: Story = { args: { pipeCode: 'required_vs_optional' } };

/** Variable-length lists of files, where the dropzone repeats per item. */
export const ManyFiles: Story = { args: { pipeCode: 'many_files' } };

/**
 * One slot holding a stored file. The value is the wire shape a
 * `pipelex-storage://` reference deflates to, not a browser `File`.
 *
 * A STATE story renders a single-slot carrier on purpose: showing a state inside
 * a multi-slot form puts idle dropzones beside the one the story is about, and a
 * reader cannot tell which part of the canvas is the subject.
 */
export const Filled: Story = {
  args: {
    pipeCode: 'one_document',
    initialValues: {
      attachment: {
        url: 'https://example.invalid/quarterly-report.pdf',
        filename: 'quarterly-report.pdf',
      },
    },
  },
};

/** Mid-upload: the control is busy and a host holds Run until it settles. */
export const Uploading: Story = {
  args: { pipeCode: 'one_document', uploadingIds: ['one_document-attachment'] },
};

/**
 * **A slot a host narrowed**, against `Image` above: the same `native.Image`
 * slot, passed through `narrowFileFormats` with PNG and JPEG, the list a
 * method app's server takes. The hint reads `PNG or JPG`, the OS picker offers no
 * WEBP, and a dropped WEBP is refused naming that list, because all three read
 * the field's one `formats` list.
 */
export const NarrowedImage: Story = {
  args: { pipeCode: 'one_image', narrowTo: ['image/png', 'image/jpeg'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('PNG or JPG')).toHaveLength(2);
    for (const input of canvasElement.querySelectorAll('input[type="file"]')) {
      await expect(input.getAttribute('accept')).not.toContain('webp');
    }
  },
};

/** The one list a host's upload path takes, for the story below. */
const HOST_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

/**
 * **One list, every slot.** A document slot and an image slot, each narrowed
 * with the SAME list of PDF, PNG and JPEG. The list is intersected with each
 * slot's own formats, so the document slot still takes all three and the image
 * slot takes PNG and JPEG - a host never writes a list per slot, and narrowing
 * never widens one. Two single-slot carriers rather than one form, because no
 * carrier pairs a singular document with a singular image.
 */
export const OneListEverySlot: Story = {
  args: { pipeCode: 'one_document', narrowTo: HOST_MIME_TYPES },
  render: (args) => (
    <div style={{ display: 'grid', gap: 18 }}>
      <CaseForm {...args} pipeCode="one_document" />
      <CaseForm {...args} pipeCode="one_image" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('PDF, JPG or PNG')).toHaveLength(2);
    await expect(canvas.getAllByText('PNG or JPG')).toHaveLength(2);
  },
};

/**
 * The reference a stored upload carries: a real one, out of the corpus's own
 * payloads, rather than an invented address. A host writes it back after its
 * upload lands, beside the filename the person picked.
 */
const STORED_IMAGE_URL = (PAYLOADS['results.image_result'] as { url: string }).url;
const storedImage = {
  picture: { url: STORED_IMAGE_URL, filename: 'rhubarb-sign.png' },
};

/**
 * **An attached stored file, in `studio`.** A builder's view: the card prints
 * the `pipelex-storage://` reference under the filename, because a builder may
 * need the address itself.
 */
export const StoredFileStudio: Story = {
  args: { pipeCode: 'one_image', initialValues: storedImage, presentation: 'studio' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(STORED_IMAGE_URL)).toHaveLength(2);
  },
};

/**
 * **The same stored file, in `app`.** The person who just chose the file has
 * no use for its storage address: the picture fills the card, named by its
 * file, and no reference is printed.
 */
export const StoredFileApp: Story = {
  args: { pipeCode: 'one_image', initialValues: storedImage, presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('rhubarb-sign')).toHaveLength(2);
    await expect(canvas.getAllByRole('button', { name: 'Replace' })).toHaveLength(2);
    await expect(canvasElement.textContent).not.toContain('pipelex-storage');
  },
};

/**
 * A stored Word file, the way a value read in from a stored example or an
 * earlier run arrives: a storage reference and a filename, never a `File`. The
 * address is illustrative; what the story is about is the filename.
 */
const storedWordFile = {
  attachment: {
    url: 'pipelex-storage://team/assets/supplier-contract.docx',
    filename: 'supplier-contract.docx',
  },
};

/**
 * **A stored Word file, in `app`**, against `StoredFileApp` above: the same
 * card on a document slot. The subtitle names the file's family, Word, read
 * off its extension among the slot's formats, and prints no reference. Before
 * the slot took Office files, this card had no subtitle at all, because the
 * extension named none of its formats.
 */
export const StoredWordFile: Story = {
  args: { pipeCode: 'one_document', initialValues: storedWordFile, presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('supplier-contract.docx')).toHaveLength(2);
    await expect(canvas.getAllByText('Word')).toHaveLength(2);
    await expect(canvasElement.textContent).not.toContain('pipelex-storage');
  },
};

/**
 * **The link a person may paste instead**, opened. The input asks for a web
 * link and nothing else, and it carries a name of its own: the field's label
 * is bound to the file input, so this one used to be announced by its
 * placeholder alone - which named a storage scheme. The accessibility check
 * that runs after this story is what holds the name in a real browser.
 */
export const PasteALink: Story = {
  args: { pipeCode: 'one_document' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const toggle of canvas.getAllByRole('button', { name: 'Paste a link instead' })) {
      await userEvent.click(toggle);
    }
    const inputs = canvas.getAllByRole('textbox', { name: 'Link to the file for attachment' });
    await expect(inputs).toHaveLength(2);
    for (const input of inputs) await expect(input.getAttribute('placeholder')).toBe('https://…');
  },
};

/** What a link-only field says in place of its dropzone. */
const NO_UPLOAD_LINE = 'Files cannot be uploaded here. Paste a link to the file instead.';

/**
 * The assertions every link-only story makes, in both theme panes: nothing can
 * open a file picker, and each link input carries a name of its own and is
 * described by the line that says why it is the way in.
 */
async function expectLinkOnly(canvasElement: HTMLElement, name: string, count: number) {
  const canvas = within(canvasElement);
  await expect(canvasElement.querySelectorAll('input[type="file"]')).toHaveLength(0);
  await expect(canvas.queryAllByRole('button', { name: 'Paste a link instead' })).toHaveLength(0);
  const inputs = canvas.getAllByRole('textbox', { name });
  await expect(inputs).toHaveLength(count);
  for (const input of inputs) await expect(input).toHaveAccessibleDescription(NO_UPLOAD_LINE);
}

/**
 * **A host with no way to store a file**, against `Document` above: the same
 * slot, rendered with no `onDropFile`. There is no dropzone and no picker,
 * because a control that takes a file with nowhere to send it drops the file
 * without a word, which is what every file field used to do here. The link
 * input is open from the start, the field's label names it, and the line above
 * it says why it is the way in. It does not take focus: a page does not jump
 * into its form on load.
 */
export const LinkOnlyDocument: Story = {
  args: { pipeCode: 'one_document', upload: false },
  play: async ({ canvasElement }) => {
    await expectLinkOnly(canvasElement, 'Link to the file for attachment', 2);
  },
};

/** The same host on an image slot: the line is the same, the hint is the image one. */
export const LinkOnlyImage: Story = {
  args: { pipeCode: 'one_image', upload: false },
  play: async ({ canvasElement }) => {
    await expectLinkOnly(canvasElement, 'Link to the file for picture', 2);
  },
};

/**
 * **A list of files with no upload path.** Every row is link-only, because the
 * list hands each row the form's environment unchanged. The rows' inputs share
 * one generic name, since the list drops each row's label; giving rows names of
 * their own is separate work (docs/upload-seam.md).
 */
export const LinkOnlyManyFiles: Story = {
  args: {
    pipeCode: 'many_files',
    upload: false,
    initialValues: { attachments: [undefined, undefined], gallery: [undefined] },
  },
  play: async ({ canvasElement }) => {
    await expectLinkOnly(canvasElement, 'Link to the file', 6);
  },
};

/** The link-only field inside a method app, where the label is the humanised question. */
export const LinkOnlyApp: Story = {
  args: { pipeCode: 'one_document', upload: false, presentation: 'app' },
  play: async ({ canvasElement }) => {
    await expectLinkOnly(canvasElement, 'Link to the file for Attachment', 2);
  },
};

/**
 * **A host that takes uploads and no links**, with `allowUrl: false`. The
 * dropzone is the only way in, so the "Paste a link instead" toggle is gone. A
 * host that writes a web link into the value still sees it on the card, since
 * hiding a way in is no reason to hide a value.
 */
export const UploadOnly: Story = {
  args: { pipeCode: 'one_document', allowUrl: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The dropzone's input in each pane; the camera's, beside it, is the upload too.
    await expect(
      canvasElement.querySelectorAll('input[type="file"]:not([data-camera-input])'),
    ).toHaveLength(2);
    await expect(canvas.queryAllByRole('button', { name: 'Paste a link instead' })).toHaveLength(0);
    await expect(canvas.queryAllByRole('textbox')).toHaveLength(0);
  },
};

/**
 * **A host that takes links on documents only**, with `allowUrl:
 * ['document']`: the document offers "Paste a link instead" under its
 * dropzone, and the picture beside it keeps its dropzone alone, as a host
 * does whose page cannot load a picture from an address it does not know.
 * Opening the document's link and typing an address fills it.
 */
export const LinksOnDocumentsOnly: Story = {
  args: { pipeCode: 'document_and_image', allowUrl: ['document'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Both dropzones in each pane; one link, the document's, in each.
    await expect(
      canvasElement.querySelectorAll('input[type="file"]:not([data-camera-input])'),
    ).toHaveLength(4);
    const toggles = canvas.getAllByRole('button', { name: 'Paste a link instead' });
    await expect(toggles).toHaveLength(2);
    await userEvent.click(toggles[0]!);
    const link = canvas.getByRole('textbox', { name: 'Link to the file for attachment' });
    await userEvent.type(link, 'https://example.org/brief.pdf');
    await expect(link).toHaveValue('https://example.org/brief.pdf');
    await expect(canvas.queryAllByRole('textbox', { name: /picture/ })).toHaveLength(0);
  },
};

/**
 * **An app list of files takes an address beside its drop area**, where the
 * host offers the link on its item's kind: with `allowUrl: ['document']` the
 * list of documents offers "or paste a link" inside its drop zone, and
 * the gallery beside it, a list of pictures, does not. The address typed
 * there becomes a file of the list with "Add" or Enter, named after its last
 * segment, and "Paste a link" then stands beside "Add more files".
 */
export const ListOfFilesTakesALink: Story = {
  args: { pipeCode: 'many_files', allowUrl: ['document'], presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // One toggle per pane, the documents', inside its empty drop zone.
    const toggles = canvas.getAllByRole('button', { name: 'or paste a link' });
    await expect(toggles).toHaveLength(2);
    await userEvent.click(toggles[0]!);
    const link = canvas.getByRole('textbox', { name: /^Link to a file to add to / });
    await userEvent.type(link, 'https://example.org/brief.pdf{Enter}');
    await expect(canvas.getByTitle('https://example.org/brief.pdf')).toHaveTextContent('brief.pdf');
    await expect(
      canvas.queryAllByRole('textbox', { name: /^Link to a file to add to / }),
    ).toHaveLength(0);
    await expect(canvas.getByRole('button', { name: 'Paste a link' })).toHaveFocus();
  },
};

/** A picture's address on a third party's host, which no story loads. */
const THIRD_PARTY_PICTURE = 'https://pictures.example.invalid/chart.png';

/**
 * **A host that paints pictures from its own origin only**, with
 * `pictureOrigins: []`: a document whose address names a picture, and a
 * picture given by a third party's address, are shown as the link card a PDF
 * the field cannot read gets, with "Open in a new tab", and nothing is loaded
 * from that address. Without `pictureOrigins` both would be painted.
 */
export const ThirdPartyPictureAsLink: Story = {
  args: {
    pipeCode: 'document_and_image',
    pictureOrigins: [],
    initialValues: {
      attachment: { url: THIRD_PARTY_PICTURE },
      picture: { url: THIRD_PARTY_PICTURE },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('img')).toHaveLength(0);
    // Two cards per pane, each with its link.
    await expect(canvasElement.querySelectorAll('[data-link-card]')).toHaveLength(4);
    await expect(canvas.getAllByRole('link', { name: 'Open in a new tab' })).toHaveLength(4);
  },
};

/**
 * The same values in an app, where a document is never previewed: the picture
 * field shows the address as its file's line, with Replace and Remove, in
 * place of a picture it would not load.
 */
export const ThirdPartyPictureAsLinkApp: Story = {
  args: { ...ThirdPartyPictureAsLink.args, presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('img')).toHaveLength(0);
    // Each named after the address's last segment, the address in its tooltip.
    await expect(canvas.getAllByText('chart.png')).toHaveLength(4);
    await expect(canvas.getAllByTitle(THIRD_PARTY_PICTURE)).toHaveLength(4);
  },
};

/**
 * **A filled file in an app list row of structures keeps its actions**: each
 * candidate's CV, filled from an example or a past run, shows Replace and
 * Remove, as the same structure does outside a list, rather than a bare file
 * line whose only way out was removing the whole candidate. A held file
 * offers no link under it in an app, as the canvas's InputLinks draws it.
 */
export const FilledFileInAListRow: Story = {
  args: {
    pipeCode: 'candidates',
    presentation: 'app',
    initialValues: {
      candidates: [
        { full_name: 'Ada Lovelace', cv: { url: 'https://example.org/ada-cv.pdf' } },
        {
          full_name: 'Alan Turing',
          cv: { url: 'pipelex-storage://cv/alan', filename: 'alan.pdf' },
        },
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Two rows per pane.
    await expect(canvas.getAllByRole('button', { name: 'Replace' })).toHaveLength(4);
    await expect(canvas.getAllByRole('button', { name: 'Remove' })).toHaveLength(4);
    await expect(canvas.queryAllByRole('button', { name: 'Paste a link instead' })).toHaveLength(0);
  },
};

/**
 * **What a slot actually accepts, and what happens when it does not.**
 *
 * The accepted formats are not a wire fact: the descriptor says the kind is
 * `document` or `image` and stops there, because which bytes a runtime can
 * read is a property of the runtime. `core/file-formats.ts` holds the table,
 * `buildRunFields` stamps it on the field as `formats`, and the label under the
 * dropzone, the picker's filter and the check all read that one list.
 *
 * A **document** takes PDF, Word, Excel and PowerPoint (current and 97-2003),
 * CSV, JPG and PNG — what the hosted runtime runs, the Office files through its
 * converter. An **image** takes PNG, JPG and WEBP. Note the asymmetry: WEBP is
 * fine as an image and refused as a document, because the extract model does
 * not read it.
 *
 * Drop a `.zip` on this to see the refusal. It is not reproducible as a static
 * story - a rejection is a response to an action - so this one is here to be
 * used by hand; the automated coverage is `src/react/__tests__/file-field.test.tsx`.
 */
export const TryAWrongFileType: Story = { args: { pipeCode: 'one_document' } };

/** The hint under every document dropzone: each family once, `.doc` and `.docx` both Word. */
const DOCUMENT_HINT = 'PDF, Word, Excel, PowerPoint, CSV, JPG or PNG';

/**
 * **A document slot takes Office files and CSV**, against `Document` above,
 * which is the same slot left alone. The hint names the families, the OS
 * picker is offered the Office and CSV extensions, and a `.docx` that a
 * machine with no Office reports as a zip archive is taken on its extension
 * and fills the field, where a real `.zip` would be refused.
 */
export const DocumentTakesOfficeFiles: Story = {
  args: { pipeCode: 'one_document' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(DOCUMENT_HINT)).toHaveLength(2);
    const pickers = canvasElement.querySelectorAll('input[type="file"]:not([data-camera-input])');
    await expect(pickers).toHaveLength(2);
    for (const picker of pickers) {
      for (const extension of ['.docx', '.doc', '.xlsx', '.xls', '.pptx', '.ppt', '.csv']) {
        await expect(picker.getAttribute('accept')).toContain(extension);
      }
    }
    for (const zone of canvasElement.querySelectorAll('[role="presentation"]')) {
      dropFiles(zone, [new File(['zip'], 'supplier-contract.docx', { type: 'application/zip' })]);
    }
    await waitFor(() => expect(canvas.getAllByText('supplier-contract.docx')).toHaveLength(2));
    await expect(canvas.queryAllByRole('alert')).toHaveLength(0);
  },
};

/**
 * **A host's upload that failed**, shown on the field that took the file rather
 * than under the whole form, where on a form with two file inputs only the
 * wording could say which one failed. The message is the host's own, from
 * `FieldEnv.uploadErrors`, in the alert slot a refused format uses. Dropping
 * another file hides it, and here fills the field, since the harness's own
 * upload never fails.
 */
export const UploadFailed: Story = {
  args: {
    pipeCode: 'one_document',
    uploadErrors: {
      'one_document-attachment': 'The file could not be stored. Try again in a moment.',
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const alerts = canvas.getAllByRole('alert');
    await expect(alerts).toHaveLength(2);
    for (const alert of alerts) {
      await expect(alert).toHaveTextContent('The file could not be stored. Try again in a moment.');
    }
  },
};

/** The same busy state on an image slot, where the preview area is what waits. */
export const UploadingImage: Story = {
  args: { pipeCode: 'one_image', uploadingIds: ['one_image-picture'] },
};

const png = (name: string) => new File(['png'], name, { type: 'image/png' });
const pdf = (name: string) => new File(['%PDF-1.4'], name, { type: 'application/pdf' });
const zip = (name: string) => new File(['zip'], name, { type: 'application/zip' });

/**
 * Drops `files` on `target` as a browser does, through a real `DataTransfer`.
 * A native event rather than `fireEvent.drop`, which copies the transfer's own
 * properties onto a new one, and a real transfer keeps its files on its
 * prototype, so the copy arrives empty.
 */
function dropFiles(target: Element, files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  target.dispatchEvent(
    new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }),
  );
}

/** Every list's drop area on the canvas, both theme panes, in document order. */
function dropAreas(canvasElement: HTMLElement): HTMLElement[] {
  return [...canvasElement.querySelectorAll<HTMLElement>('[data-list-file-drop]')];
}

/** The drop area's own file input, which takes the tab stop and the area's name. */
function areaInput(area: HTMLElement): HTMLInputElement {
  const input = area.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) throw new Error('A drop area with no file input.');
  return input;
}

/**
 * **Several files dropped on a list at once**, against `ManyFiles` above: the
 * same two lists, with two pictures and a ZIP dropped together on the
 * gallery's drop area. Each picture gets a row of its own, the ZIP is named in
 * the area's alert with the formats the slot takes, and nothing reaches the
 * host for it.
 */
export const DropSeveralFiles: Story = {
  args: { pipeCode: 'many_files' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Per theme pane: the documents' area, then the gallery's.
    const areas = dropAreas(canvasElement);
    await expect(areas).toHaveLength(4);
    for (const gallery of [areas[1], areas[3]]) {
      if (!gallery) throw new Error('A gallery with no drop area.');
      dropFiles(gallery, [png('north-wing.png'), png('loading-bay.png'), zip('more-photos.zip')]);
    }
    await waitFor(() => expect(canvas.getAllByText('north-wing.png')).toHaveLength(2));
    await expect(canvas.getAllByText('loading-bay.png')).toHaveLength(2);
    const alerts = canvas.getAllByRole('alert');
    await expect(alerts).toHaveLength(2);
    for (const alert of alerts) await expect(alert).toHaveTextContent('more-photos.zip');
    for (const status of canvas.getAllByText(S.filesAdded(2))) {
      await expect(status.closest('[role="status"]')).not.toBeNull();
    }
  },
};

/**
 * **A bounded list takes what it has room for**: a list of exactly three
 * images, with four dropped at once. Three fill a row each, the fourth is
 * named as left out with the number that fitted, and the area is shut once
 * the list is full.
 */
export const DropMoreThanFits: Story = {
  args: { pipeCode: 'three_images' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const areas = dropAreas(canvasElement);
    await expect(areas).toHaveLength(2);
    for (const area of areas) {
      dropFiles(area, [png('one.png'), png('two.png'), png('three.png'), png('four.png')]);
    }
    await waitFor(() => expect(canvas.getAllByText('three.png')).toHaveLength(2));
    await expect(canvas.queryByText('four.png', { selector: ':not([role="alert"] *)' })).toBeNull();
    const alerts = canvas.getAllByRole('alert');
    await expect(alerts).toHaveLength(2);
    for (const alert of alerts) await expect(alert).toHaveTextContent('four.png');
    for (const area of areas) await expect(areaInput(area)).toBeDisabled();
  },
};

/**
 * **Several files dropped on a field that takes one**, against
 * `TryAWrongFileType` above: the batch is refused whole, no file is taken, and
 * the field says it takes one file rather than naming either as unsupported.
 */
export const DropSeveralOnOne: Story = {
  args: { pipeCode: 'one_document' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const zones = canvasElement.querySelectorAll('[role="presentation"]');
    await expect(zones).toHaveLength(2);
    for (const zone of zones) dropFiles(zone, [pdf('first.pdf'), pdf('second.pdf')]);
    await waitFor(() => expect(canvas.getAllByRole('alert')).toHaveLength(2));
    for (const alert of canvas.getAllByRole('alert')) {
      await expect(alert).toHaveTextContent(S.oneFileOnly);
    }
    await expect(canvas.queryByText('first.pdf')).toBeNull();
  },
};
