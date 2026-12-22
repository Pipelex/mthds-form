import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Text board,
 * one story per labelled state, with the board's own data. One line of text:
 * its label is the input's name in words, the description shows only when it
 * says more than the label, the placeholder is "Type a value…".
 */
const meta = {
  title: 'App inputs/InputText',
  component: BoardState,
  args: { pipeCode: 'input_text', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "Required": the label and its description over a full-width well. */
export const Required: Story = {
  args: { only: ['supplier'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByPlaceholderText('Type a value…')).toHaveLength(2);
    await expect(canvas.queryAllByText('Optional')).toHaveLength(0);
  },
};

/** "Optional, no placeholder: the kernel's": "Optional" beside the label. */
export const OptionalNoPlaceholder: Story = {
  name: 'Optional, no placeholder',
  args: { only: ['registration_number'] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText('Optional')).toHaveLength(2);
  },
};

/** "Description hidden: it only repeats the label". */
export const DescriptionHidden: Story = {
  name: 'Description hidden',
  args: { only: ['city'] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByText('The city.')).toHaveLength(0);
  },
};

/** "Filled". */
export const Filled: Story = {
  args: { only: ['supplier'], initialValues: { supplier: 'Nordwind Logistik GmbH' } },
};

/** "Time (native Time, format time): still a text input". */
export const Time: Story = {
  name: 'Time',
  args: { only: ['cut_off_time'] },
};

/** "intent = label: a short one-line text". */
export const IntentLabel: Story = {
  name: 'Intent label',
  args: {
    only: ['headline'],
    initialValues: { headline: 'Bright three-room flat near the Saône' },
  },
};
