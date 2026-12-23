import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { fileSourceOf } from '../story-file-picker';
import { givenFile } from './canvas-board';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · A file given as a link board
 *, one story per labelled
 * state, with the board's own data. "or paste a link" opens a field with Add;
 * only https:// and pipelex-storage:// links are taken; a link shows as a file
 * line with a link icon, named after its last segment or its host.
 */
const meta = {
  title: 'App inputs/InputLinks',
  component: BoardState,
  args: {
    pipeCode: 'input_document',
    foldOptional: false,
    allowUrl: true,
    fileSource: fileSourceOf('team'),
  },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens the link field of each pane and types into it. */
async function typeLink(canvasElement: HTMLElement, text: string): Promise<void> {
  const canvas = within(canvasElement);
  for (const open of canvas.getAllByRole('button', { name: 'or paste a link' })) {
    await userEvent.click(open);
  }
  for (const input of canvas.getAllByPlaceholderText('https://… or pipelex-storage://…')) {
    await userEvent.type(input, text);
  }
}

/** "A link, given (https://)". */
export const ALinkGiven: Story = {
  name: 'A link, given',
  args: {
    only: ['the_nda'],
    initialValues: { the_nda: { url: 'https://deals.acme-industrial.example/nda-acme.pdf' } },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('nda-acme.pdf')).toHaveLength(2);
  },
};

/** "'or paste a link' clicked: the field open". */
export const TheFieldOpen: Story = {
  name: 'The field open',
  args: { only: ['the_nda'] },
  play: async ({ canvasElement }) => {
    await typeLink(canvasElement, 'pipelex-storage://legal/inbox/nda-acme.pdf');
  },
};

/** "A link refused (http://, or any other scheme)". */
export const ALinkRefused: Story = {
  name: 'A link refused',
  args: { only: ['the_nda'] },
  play: async ({ canvasElement }) => {
    await typeLink(canvasElement, 'http://deals.acme-industrial.example/nda-acme.pdf');
    const canvas = within(canvasElement);
    for (const add of canvas.getAllByRole('button', { name: 'Add' })) await userEvent.click(add);
    await expect(canvas.getAllByText('Use an https:// or pipelex-storage:// link.')).toHaveLength(
      2,
    );
  },
};

/** "Several: links and uploads mixed". */
export const SeveralMixed: Story = {
  name: 'Several, links and uploads mixed',
  args: {
    only: ['data_room'],
    initialValues: {
      data_room: [
        givenFile('annual-report-2025.pdf', 6.8 * 1024 * 1024),
        { url: 'pipelex-storage://legal/data-room/statutes-2024.pdf' },
        { url: 'https://filings.example.org' },
        givenFile('cap-table.xlsx', 38 * 1024),
      ],
    },
  },
};
