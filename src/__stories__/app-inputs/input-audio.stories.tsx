import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { fileOfSize, pickFiles } from '../app-form';
import { wavRecording } from '../recording-samples';
import { fileSourceOf } from '../story-file-picker';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Audio board,
 * one story per labelled state, with the board's own data. A drop zone reading "Drop a recording or browse", with "or paste a link"; a given recording is a line with its length and a player, and a recording given as a link is the link's line.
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

/**
 * The canvas gives a recording the link every file input takes (its Input
 * field, "A link, as well as a drop or browse", Thomas, 2026-12-08), drawn as
 * the Input · A file given as a link board draws a document's: the link's line
 * in the recording's well, with no player before the run.
 */
async function openAndType(canvasElement: HTMLElement, opener: string, text: string) {
  const canvas = within(canvasElement);
  for (const open of canvas.getAllByRole('button', { name: opener })) {
    await userEvent.click(open);
  }
  for (const input of canvas.getAllByPlaceholderText('https://… or pipelex-storage://…')) {
    await userEvent.type(input, text);
  }
}

/** One, a link given (https://). */
export const OneGivenAsALink: Story = {
  name: 'One, given as a link',
  args: {
    only: ['the_recording'],
    initialValues: {
      the_recording: { url: 'https://media.acme-industrial.example/calls/weekly-sales.m4a' },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('weekly-sales.m4a')).toHaveLength(2);
    await expect(
      canvas.getAllByText('media.acme-industrial.example · fetched when the run starts'),
    ).toHaveLength(2);
    await expect(canvasElement.querySelector('[data-recording] audio')).toBeNull();
  },
};

/** One, "or paste a link" clicked: the field open, inside the drop zone. */
export const OneTheLinkOpen: Story = {
  name: 'One, the link open',
  args: { only: ['the_recording'] },
  play: async ({ canvasElement }) => {
    await openAndType(canvasElement, 'or paste a link', 'pipelex-storage://team/calls/visit.m4a');
  },
};

/** One, a link refused (http://, or any other scheme). */
export const OneALinkRefused: Story = {
  name: 'One, a link refused',
  args: { only: ['the_recording'] },
  play: async ({ canvasElement }) => {
    await openAndType(
      canvasElement,
      'or paste a link',
      'http://media.acme-industrial.example/calls/weekly-sales.m4a',
    );
    const canvas = within(canvasElement);
    for (const add of canvas.getAllByRole('button', { name: 'Add' })) await userEvent.click(add);
    await expect(canvas.getAllByText('Use an https:// or pipelex-storage:// link.')).toHaveLength(
      2,
    );
  },
};

/** Several, a recording and a link mixed: "Paste a link" beside "Add more files". */
export const SeveralLinksAndRecordingsMixed: Story = {
  name: 'Several, links and recordings mixed',
  args: { pipeCode: 'input_audio_many', only: ['voice_notes'] },
  play: async ({ canvasElement }) => {
    for (const input of canvasElement.querySelectorAll<HTMLInputElement>('input[type=file]')) {
      await pickFiles(input, [wavRecording('voice-note-delmar.wav', 94)]);
    }
    await openAndType(canvasElement, 'Paste a link', 'pipelex-storage://team/notes/site-visit.m4a');
    const canvas = within(canvasElement);
    for (const input of canvas.getAllByPlaceholderText('https://… or pipelex-storage://…')) {
      await userEvent.type(input, '{Enter}');
    }
    await waitFor(() =>
      expect(canvas.getAllByText('Pipelex storage · read when the run starts')).toHaveLength(2),
    );
  },
};
