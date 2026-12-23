import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Date board,
 * one story per labelled state, with the board's own data. The browser's own date picker, themed, and short; a date with time asks for the day only.
 */
const meta = {
  title: 'App inputs/InputDate',
  component: BoardState,
  args: { pipeCode: 'input_date', foldOptional: false, columns: 3 },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty. */
export const Empty: Story = {
  name: 'Empty',
  args: { only: ['start_date'] },
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByLabelText('Start date'))
      await expect(input).toHaveAttribute('type', 'date');
  },
};

/** Filled. */
export const Filled: Story = {
  name: 'Filled',
  args: { only: ['start_date'], initialValues: { start_date: { date: '2027-02-01' } } },
};

/** "Date with time: the day only". */
export const DateWithTime: Story = {
  name: 'Date with time',
  args: { only: ['closing'], initialValues: { closing: '2026-12-15T00:00:00Z' } },
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByLabelText('Closing'))
      await expect(input).toHaveAttribute('type', 'date');
  },
};
