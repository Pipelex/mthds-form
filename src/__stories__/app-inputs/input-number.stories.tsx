import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Number board,
 * one story per labelled state, with the board's own data. A number with − and + steppers; a range shows under it when the method states one.
 */
const meta = {
  title: 'App inputs/InputNumber',
  component: BoardState,
  args: { pipeCode: 'input_number', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No range. */
export const NoRange: Story = {
  name: 'No range',
  args: { only: ['tolerance'], initialValues: { tolerance: 2 } },
};

/** Integer with a range. */
export const IntegerWithARange: Story = {
  name: 'Integer with a range',
  args: { only: ['score'], initialValues: { score: 4 } },
};

/** Lower bound only. */
export const LowerBoundOnly: Story = {
  name: 'Lower bound only',
  args: { only: ['validity'] },
};

/** "intent = rating: drawn the same, the form reads no hint". */
export const IntentRating: Story = {
  name: 'Intent rating',
  args: { only: ['rating'] },
};
