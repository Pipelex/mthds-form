import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Yes or no board,
 * one story per labelled state, with the board's own data. One row: the label and the description on the left, the switch on the right.
 */
const meta = {
  title: 'App inputs/InputYesNo',
  component: BoardState,
  args: { pipeCode: 'input_yes_no', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Off. */
export const Off: Story = {
  name: 'Off',
  args: { only: ['deep_search'], initialValues: { deep_search: false } },
  play: async ({ canvasElement }) => {
    for (const s of within(canvasElement).getAllByRole('switch')) await expect(s).not.toBeChecked();
  },
};

/** On. */
export const On: Story = {
  name: 'On',
  args: { only: ['deep_search'], initialValues: { deep_search: true } },
  play: async ({ canvasElement }) => {
    for (const s of within(canvasElement).getAllByRole('switch')) await expect(s).toBeChecked();
  },
};

/** Optional, no description. */
export const OptionalNoDescription: Story = {
  name: 'Optional, no description',
  args: { only: ['urgent'] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('Optional')).toHaveLength(2);
  },
};
