import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Long text board,
 * one story per labelled state, with the board's own data. Several lines that grow with what is typed; the placeholder is "Write here…".
 */
const meta = {
  title: 'App inputs/InputProse',
  component: BoardState,
  args: { pipeCode: 'input_prose', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Native Text, required. */
export const NativeTextRequired: Story = {
  name: 'Native Text, required',
  args: { only: ['playbook'] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByPlaceholderText('Write here…')).toHaveLength(2);
  },
};

/** Markdown, optional. */
export const MarkdownOptional: Story = {
  name: 'Markdown, optional',
  args: { only: ['question'] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('Optional')).toHaveLength(2);
  },
};

/** Filled. */
export const Filled: Story = {
  name: 'Filled',
  args: {
    only: ['job_description'],
    initialValues: {
      job_description:
        'Senior data engineer for our Lyon platform team.\nYou will own the ingestion pipelines and the warehouse models, and mentor two juniors.',
    },
  },
};
