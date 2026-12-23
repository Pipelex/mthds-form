import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AppForm } from '../../app-form';

/**
 * Choice, inside a structure: in an app a choice in a structure's row is a
 * select, whatever its options, as the canvas's InputNested and InputOptional
 * draw it. On its own card, up to four short options are a row of buttons
 * that a second press clears: see `App inputs/InputChoice`. An option written
 * as a code reads as words.
 */
const meta = {
  title: 'Inputs/Kinds/Choice',
  component: AppForm,
  args: { pipeCode: 'choice_inputs' },
} satisfies Meta<typeof AppForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A short set with a default, pre-chosen, beside a long set: each a select in its structure's row. */
export const AsOpened: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole('radio')).toHaveLength(0);
    await expect(canvas.getAllByRole('combobox').length).toBeGreaterThan(0);
    await expect(canvas.getAllByText('English').length).toBeGreaterThan(0);
    // `first_time_buyers` reads as words.
    await expect(canvas.getAllByText('Select…').length).toBeGreaterThan(0);
  },
};

export const Chosen: Story = {
  args: {
    initialValues: {
      report_language: { language: 'german' },
      audience: { written_for: 'first_time_buyers' },
    },
  },
};

export const Invalid: Story = { args: { attempted: true } };
