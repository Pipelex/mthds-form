import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Required and optional board,
 * one story per labelled state, with the board's own data. "Optional" beside an input that may be left empty; a default pre-fills with no badge.
 */
const meta = {
  title: 'App inputs/InputOptional',
  component: BoardState,
  args: { pipeCode: 'input_optional', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Required. */
export const Required: Story = {
  name: 'Required',
  args: { only: ['supplier'] },
};

/** Optional, empty. */
export const OptionalEmpty: Story = {
  name: 'Optional, empty',
  args: { only: ['registration_number'] },
};

/** "Optional with a default: pre-filled, no badge". */
export const OptionalWithADefault: Story = {
  name: 'Optional with a default',
  args: { only: ['language'], initialValues: { language: 'english' } },
};

/** "Inside a structure: defaulted, folded and opened". */
export const InsideAStructure: Story = {
  name: 'Inside a structure',
  args: { only: ['terms'] },
};
