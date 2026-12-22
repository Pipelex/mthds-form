import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AppForm, FIFTY_MB, fileOfSize, pickFiles, picture } from '../../app-form';
import { fileSourceOf } from '../../story-file-picker';

/**
 * Image: the same big drop zone, for pictures. One image fills the card,
 * named, with Replace and Remove. Several make a grid with the first one
 * large and each picture named; up to seven show, and past seven six show
 * with a "+N more" cell. Add more images fills the free cells of the last row.
 */
const meta = {
  title: 'Inputs/Kinds/Image',
  component: AppForm,
  args: { pipeCode: 'image_inputs', maxFileBytes: FIFTY_MB, upgradeHref: '#plans' },
} satisfies Meta<typeof AppForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneEmpty: Story = {
  args: { only: ['logo'], fileSource: fileSourceOf('team') },
};

export const OneGiven: Story = {
  args: { only: ['logo'], initialValues: { logo: picture('P1010', 0) } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button', { name: 'Replace' })).toHaveLength(2);
    await expect(canvas.getAllByText('P1010')).toHaveLength(2);
  },
};

/**
 * Several images are one image input that takes several, as the canvas's
 * Input · Image board draws them: the drop zone says "Drop images or browse",
 * browse underlined in the accent, and a list of files offers no Form | Paste
 * JSON switch, which belongs to structures and other lists.
 */
export const SeveralEmpty: Story = {
  args: { only: ['damage_photos'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole('button', { name: 'Paste JSON' })).toHaveLength(0);
    const zones = [...canvasElement.querySelectorAll<HTMLElement>('[data-list-file-drop]')];
    await expect(zones).toHaveLength(2);
    for (const zone of zones) {
      await expect(zone).toHaveTextContent('Drop images or browse');
      const link = zone.querySelector('u');
      await expect(link).toHaveTextContent('browse');
    }
  },
};

/**
 * One image's drop zone: "Drop an image or browse", browse underlined in the
 * accent, and, where the host takes links, "or paste a link" inside the zone
 * under its formats. It opens the field's link input without opening the file
 * dialog, and the link input takes focus.
 */
export const OneEmptyWithLinks: Story = {
  args: { only: ['logo'], allowUrl: true, fileSource: fileSourceOf('team') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const zones = [...canvasElement.querySelectorAll<HTMLElement>('[data-drop-zone]')];
    await expect(zones).toHaveLength(2);
    for (const zone of zones) {
      await expect(zone).toHaveTextContent('Drop an image or browse');
      await expect(zone.querySelector('u')).toHaveTextContent('browse');
      const toggle = within(zone).getByRole('button', { name: 'or paste a link' });
      // Under the formats line, before the team's files.
      const formats = within(zone).getByText(/PNG/);
      await expect(
        formats.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    await expect(canvas.queryAllByRole('button', { name: 'Paste a link instead' })).toHaveLength(0);
  },
};

/** "or paste a link" opens the field's link input, which takes focus. */
export const LinkOpenedFromTheZone: Story = {
  args: { only: ['logo'], allowUrl: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [toggle] = canvas.getAllByRole('button', { name: 'or paste a link' });
    await userEvent.click(toggle!);
    const input = await waitFor(() =>
      canvas.getByRole('textbox', { name: 'Link to the file for Logo' }),
    );
    await expect(input).toHaveFocus();
    await expect(canvas.getAllByRole('button', { name: 'or paste a link' })).toHaveLength(1);
  },
};

/** Several images with links: "or paste a link" inside the list's drop zone. */
export const SeveralEmptyWithLinks: Story = {
  args: { only: ['damage_photos'], allowUrl: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const zone of canvasElement.querySelectorAll<HTMLElement>('[data-list-file-drop]'))
      await expect(
        within(zone).getByRole('button', { name: 'or paste a link' }),
      ).toBeInTheDocument();
    const [toggle] = canvas.getAllByRole('button', { name: 'or paste a link' });
    await userEvent.click(toggle!);
    const input = await waitFor(() =>
      canvas.getByRole('textbox', { name: 'Link to a file to add to Damage photos' }),
    );
    await expect(input).toHaveFocus();
  },
};

/** Ten pictures: six show, then "+4 more", then Add more images. */
export const TenGiven: Story = {
  args: {
    only: ['damage_photos'],
    initialValues: {
      damage_photos: Array.from({ length: 10 }, (_, i) => picture(`P10${10 + i}`, i)),
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('+4 more')).toHaveLength(2);
  },
};

/** Removing a picture from the grid, from the keyboard. */
export const RemoveAPicture: Story = {
  args: {
    only: ['damage_photos'],
    initialValues: { damage_photos: [picture('IMG_2041', 2), picture('IMG_2042', 3)] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [remove] = canvas.getAllByRole('button', { name: 'Remove IMG_2042.png' });
    remove!.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getAllByText('IMG_2042')).toHaveLength(1));
  },
};

export const OverTheLimit: Story = {
  args: { only: ['logo'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>(
      '[data-drop-zone] input[type=file]',
    )!;
    await pickFiles(input, [fileOfSize('site-photo.png', 64, 'image/png')]);
    await waitFor(() =>
      expect(within(canvasElement).getByRole('alert')).toHaveTextContent(
        "site-photo.png is 64.0 MB, over your plan's 50 MB limit.",
      ),
    );
  },
};
