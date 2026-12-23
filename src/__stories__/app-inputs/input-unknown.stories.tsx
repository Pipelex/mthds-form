import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Any value board,
 * one story per labelled state, with the board's own data. Material with no set shape: a JSON editor.
 */
const meta = {
  title: 'App inputs/InputUnknown',
  component: BoardState,
  args: { pipeCode: 'input_unknown', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty. */
export const Empty: Story = {
  name: 'Empty',
  args: { only: ['anything_else'] },
};

/** Filled. */
export const Filled: Story = {
  name: 'Filled',
  args: {
    only: ['anything_else'],
    initialValues: {
      anything_else: JSON.stringify(
        { deal: 'Majority stake, 60 %', ev_range_meur: [38, 44], closing: 'Q1 2027' },
        null,
        2,
      ),
    },
  },
};
