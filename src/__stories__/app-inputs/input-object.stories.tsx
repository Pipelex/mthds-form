import type { Meta, StoryObj } from '@storybook/react-vite';
import { within, userEvent } from 'storybook/test';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Structure board,
 * one story per labelled state, with the board's own data. A structure's fields one under the other; empty optional fields wait behind "N optional fields"; Form or Paste JSON.
 */
const meta = {
  title: 'App inputs/InputObject',
  component: BoardState,
  args: { pipeCode: 'input_object', foldOptional: false, columns: 3 },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Easy: a few fields. */
export const EasyAFewFields: Story = {
  name: 'Easy: a few fields',
  args: {
    only: ['contact'],
    initialValues: {
      contact: { name: 'Hélène Marchand', email: 'h.marchand@acme-industrial.com' },
    },
  },
};

/** Empty, an optional field folded. */
export const EmptyAnOptionalFieldFolded: Story = {
  name: 'Empty, an optional field folded',
  args: { only: ['contact'] },
};

/** Paste JSON. */
export const PasteJson: Story = {
  name: 'Paste JSON',
  args: {
    only: ['contact'],
    initialValues: {
      contact: { name: 'Hélène Marchand', email: 'h.marchand@acme-industrial.com' },
    },
  },
  play: async ({ canvasElement }) => {
    const [json] = within(canvasElement).getAllByRole('button', { name: 'Paste JSON' });
    await userEvent.click(json!);
  },
};
