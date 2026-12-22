import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Choice board,
 * one story per labelled state, with the board's own data. Up to four short options are a row of buttons; more, or longer ones, a select reading "Select…".
 */
const meta = {
  title: 'App inputs/InputChoice',
  component: BoardState,
  args: { pipeCode: 'input_choice', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "Three short options: a row". */
export const ThreeShortOptions: Story = {
  name: 'Three short options',
  args: { only: ['your_side'], initialValues: { your_side: 'mutual' } },
};

/** "Long labels: a select". */
export const LongLabels: Story = {
  name: 'Long labels',
  args: { only: ['cover'] },
};

/** "Seven options: a select". */
export const SevenOptions: Story = {
  name: 'Seven options',
  args: { only: ['energy_rating'], initialValues: { energy_rating: 'C' } },
};

/** Nothing chosen yet. */
export const NothingChosenYet: Story = {
  name: 'Nothing chosen yet',
  args: { only: ['written_for'] },
};
