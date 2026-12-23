import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AppForm } from '../../app-form';

/**
 * Date: the browser's date picker, themed. A `datetime` field asks for the day
 * only and stores midnight UTC; a `time` field is a line of text, as the
 * kernel draws a time (an open question on the features page).
 */
const meta = {
  title: 'Inputs/Kinds/Date',
  component: AppForm,
  args: { pipeCode: 'date_inputs' },
} satisfies Meta<typeof AppForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  args: {
    initialValues: {
      appointment: { day: '2026-12-03', booked_at: '2026-11-20T00:00:00Z', starts_at: '09:30' },
    },
  },
};

/**
 * `native.Date` as an input: one date picker, as the canvas's Input · Date
 * board draws a date, never its content model's structure (a date, its ISO
 * help, and its time behind "1 optional field"). The picker writes the
 * model's `date` and keeps a `time` the value already holds.
 */
export const NativeDate: Story = {
  args: { pipeCode: 'native_date_inputs' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pickers = canvas.getAllByLabelText('Quote date');
    await expect(pickers).toHaveLength(2);
    for (const picker of pickers) await expect(picker).toHaveAttribute('type', 'date');
    await expect(canvas.queryAllByText(/optional field/)).toHaveLength(0);
    await expect(canvas.queryAllByText(/ISO 8601/)).toHaveLength(0);
    await expect(canvas.queryAllByRole('button', { name: 'Paste JSON' })).toHaveLength(0);
  },
};

export const NativeDateFilled: Story = {
  args: {
    pipeCode: 'native_date_inputs',
    initialValues: { quote_date: { date: '2026-12-03' } },
  },
  play: async ({ canvasElement }) => {
    for (const picker of within(canvasElement).getAllByLabelText('Quote date'))
      await expect(picker).toHaveValue('2026-12-03');
  },
};
