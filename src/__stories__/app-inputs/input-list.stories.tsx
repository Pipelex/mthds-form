import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · List board,
 * one story per labelled state, with the board's own data. Numbered items, each removable, and "Add item" under them; a fixed count reads "2 of 3 items".
 */
const meta = {
  title: 'App inputs/InputList',
  component: BoardState,
  args: { pipeCode: 'input_list', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Text[]: any count, empty. */
export const TextAnyCountEmpty: Story = {
  name: 'Text[]: any count, empty',
  args: { only: ['keywords'] },
};

/** Text[]: filled. */
export const TextFilled: Story = {
  name: 'Text[]: filled',
  args: {
    only: ['keywords'],
    initialValues: { keywords: ['Late filings', 'Change of owner', 'Sanctions'] },
  },
};

/** A fixed count. */
export const AFixedCount: Story = {
  name: 'A fixed count',
  args: {
    only: ['bids'],
    initialValues: {
      bids: [
        { supplier: 'Kestrel Metals SA', price: 18400 },
        { supplier: 'Aurora Packaging Ltd', price: 17250 },
      ],
    },
  },
};

/** A list of structures. */
export const AListOfStructures: Story = {
  name: 'A list of structures',
  args: {
    only: ['clauses_to_find'],
    initialValues: {
      clauses_to_find: [
        {
          clause_type: 'Termination',
          must_have: true,
          what_to_look_for: 'Notice period and grounds',
        },
        { clause_type: 'Liability cap', must_have: true },
      ],
    },
  },
};
