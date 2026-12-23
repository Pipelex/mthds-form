import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within, waitFor } from 'storybook/test';
import { fileOfSize, pickFiles } from '../app-form';
import { fileSourceOf } from '../story-file-picker';
import { givenFile } from './canvas-board';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Document board,
 * one story per labelled state, with the board's own data. A drop zone reading "Drop a file or browse"; given files are lines with their name and size.
 */
const meta = {
  title: 'App inputs/InputDocument',
  component: BoardState,
  args: {
    pipeCode: 'input_document',
    foldOptional: false,
    fileSource: fileSourceOf('team'),
    allowUrl: true,
    maxFileBytes: 50 * 1024 * 1024,
    upgradeHref: '#plans',
  },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One, empty. */
export const OneEmpty: Story = {
  name: 'One, empty',
  args: { only: ['the_nda'] },
};

/** One, given. */
export const OneGiven: Story = {
  name: 'One, given',
  args: { only: ['the_nda'], initialValues: { the_nda: givenFile('nda-acme.pdf', 412 * 1024) } },
};

/** Several, empty. */
export const SeveralEmpty: Story = {
  name: 'Several, empty',
  args: { only: ['data_room'] },
};

/** Several, given. */
export const SeveralGiven: Story = {
  name: 'Several, given',
  args: {
    only: ['data_room'],
    initialValues: {
      data_room: [
        givenFile('annual-report-2025.pdf', 6.8 * 1024 * 1024),
        givenFile('statutes-2024.pdf', 1.1 * 1024 * 1024),
        givenFile('cap-table.xlsx', 38 * 1024),
        givenFile('litigation-memo.docx', 120 * 1024),
        // The board's fifth file, folded under "+ 1 more · 5 files in all".
        givenFile('board-minutes-2025.pdf', 2.4 * 1024 * 1024),
      ],
    },
  },
};

/** A file over the limit. */
export const AFileOverTheLimit: Story = {
  name: 'A file over the limit',
  args: { only: ['the_nda'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>(
      '[data-drop-zone] input[type=file]',
    )!;
    await pickFiles(input, [fileOfSize('Supplier contracts 2026.pdf', 73.4)]);
    await waitFor(() =>
      expect(within(canvasElement).getAllByRole('alert').length).toBeGreaterThan(0),
    );
  },
};
