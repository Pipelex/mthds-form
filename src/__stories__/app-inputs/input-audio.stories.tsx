import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within, waitFor } from 'storybook/test';
import { fileOfSize, pickFiles } from '../app-form';
import { wavRecording } from '../recording-samples';
import { fileSourceOf } from '../story-file-picker';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Audio board,
 * one story per labelled state, with the board's own data. A drop zone reading "Drop a recording or browse"; a given recording is a line with its length and a player.
 */
const meta = {
  title: 'App inputs/InputAudio',
  component: BoardState,
  args: {
    pipeCode: 'input_audio',
    foldOptional: false,
    allowUrl: true,
    maxFileBytes: 50 * 1024 * 1024,
    upgradeHref: '#plans',
    fileSource: fileSourceOf('team'),
  },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One, empty. */
export const OneEmpty: Story = {
  name: 'One, empty',
  args: { only: ['the_recording'] },
};

/** One, given. */
export const OneGiven: Story = {
  name: 'One, given',
  args: { only: ['the_recording'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>(
      '[data-drop-zone] input[type=file]',
    )!;
    await pickFiles(input, [wavRecording('meeting.wav', 94)]);
  },
};

/** A recording over the limit. */
export const ARecordingOverTheLimit: Story = {
  name: 'A recording over the limit',
  args: { only: ['the_recording'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>(
      '[data-drop-zone] input[type=file]',
    )!;
    await pickFiles(input, [fileOfSize('meeting.wav', 73.4, 'audio/wav')]);
    await waitFor(() =>
      expect(within(canvasElement).getAllByRole('alert').length).toBeGreaterThan(0),
    );
  },
};

/** Several, empty. */
export const SeveralEmpty: Story = {
  name: 'Several, empty',
  args: { pipeCode: 'input_audio_many', only: ['voice_notes'] },
};

/** Several, given. */
export const SeveralGiven: Story = {
  name: 'Several, given',
  args: { pipeCode: 'input_audio_many', only: ['voice_notes'] },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type=file]')!;
    await pickFiles(input, [
      wavRecording('voice-note-delmar.wav', 94),
      wavRecording('site-visit-castel.wav', 1264),
    ]);
  },
};
