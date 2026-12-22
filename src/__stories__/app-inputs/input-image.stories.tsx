import type { Meta, StoryObj } from '@storybook/react-vite';
import { picture } from '../app-form';
import { fileSourceOf } from '../story-file-picker';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Image board,
 * one story per labelled state, with the board's own data. A drop zone reading "Drop an image or browse"; a given picture fills the card, several make a grid.
 */
const meta = {
  title: 'App inputs/InputImage',
  component: BoardState,
  args: {
    pipeCode: 'input_image',
    foldOptional: false,
    allowUrl: true,
    fileSource: fileSourceOf('team'),
  },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One, empty. */
export const OneEmpty: Story = {
  name: 'One, empty',
  args: { only: ['logo'] },
};

/** One, given. */
export const OneGiven: Story = {
  name: 'One, given',
  args: { only: ['cover_photo'], initialValues: { cover_photo: picture('P1010', 0) } },
};

/** Several, empty. */
export const SeveralEmpty: Story = {
  name: 'Several, empty',
  args: { only: ['damage_photos'] },
};

/** Several, given. */
export const SeveralGiven: Story = {
  name: 'Several, given',
  args: {
    only: ['damage_photos'],
    initialValues: {
      damage_photos: [picture('IMG_2041', 2), picture('IMG_2042', 3), picture('IMG_2045', 4)],
    },
  },
};

/** Ten, given. */
export const TenGiven: Story = {
  name: 'Ten, given',
  args: {
    only: ['photos'],
    initialValues: {
      photos: Array.from({ length: 10 }, (_, n) => picture(`P10${10 + n}`, n)),
    },
  },
};
