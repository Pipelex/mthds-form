import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { DEFAULT_FIELD_STRINGS as S } from '../../../react';
import { AppForm, FIFTY_MB, fileOfSize, pickFiles } from '../../app-form';
import { amrRecording, unreadableRecording, wavRecording } from '../../recording-samples';
import { atWidth, expectTouchTarget, pinnedTo } from '../../touch-target';

/**
 * Audio, the canvas's `InputAudio`: a big dashed drop zone asking for a
 * recording, "MP3, M4A, WAV and other audio files" under it. Once a recording
 * is given it shows its name, its length and its size, with Replace and
 * Remove, and the shared player under them, in one well. A recording whose
 * length the browser cannot work out shows its size alone and no player; one
 * the browser cannot play but whose file states a length, an AMR voice memo,
 * shows its length and size and no player. A recording over the upload limit
 * is refused before it is sent, in its own words, with Upgrade plan, and the
 * drop zone stays empty.
 *
 * The recordings are made in the browser (`recording-samples.ts`) and dropped
 * in each theme's pane, as a person would pick them. Every state has a phone
 * twin at 375 pixels, where the player lays out on two rows.
 */
const meta = {
  title: 'Inputs/Kinds/Audio',
  component: AppForm,
  args: {
    pipeCode: 'audio_inputs',
    only: ['recording'],
    maxFileBytes: FIFTY_MB,
    upgradeHref: '#plans',
  },
} satisfies Meta<typeof AppForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drops `make()`'s file in the drop zone of each theme's pane. */
async function giveEach(canvasElement: HTMLElement, make: () => File): Promise<void> {
  const inputs = [
    ...canvasElement.querySelectorAll<HTMLInputElement>('[data-drop-zone] input[type=file]'),
  ];
  await expect(inputs).toHaveLength(2);
  for (const input of inputs) await pickFiles(input, [make()]);
}

const voiceNote = () => wavRecording('voice-note-delmar.wav', 94);
const memo = () => amrRecording('site-visit-castel.amr', 94);
const unreadable = () => unreadableRecording('weekly-sales-meeting.mp3', 640);

async function emptyZone(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await expect(canvas.getAllByText(S.dropRecordingOrBrowse)).toHaveLength(2);
  await expect(canvas.getAllByText(S.otherAudioFormats(['MP3', 'M4A', 'WAV']))).toHaveLength(2);
}

async function givenWithPlayer(canvasElement: HTMLElement) {
  await giveEach(canvasElement, voiceNote);
  const canvas = within(canvasElement);
  await waitFor(
    () =>
      expect(
        canvas.getAllByRole('group', { name: S.playerFor('voice-note-delmar.wav') }),
      ).toHaveLength(2),
    { timeout: 5000 },
  );
  await expect(
    canvas.getAllByText(`${S.recordingLength(94)} · ${S.fileSize(voiceNote().size)}`),
  ).toHaveLength(2);
  await expect(canvas.getAllByRole('button', { name: S.replaceFile })).toHaveLength(2);
  await expect(canvas.getAllByRole('button', { name: S.removeFile })).toHaveLength(2);
}

async function givenSizeAlone(canvasElement: HTMLElement) {
  await giveEach(canvasElement, unreadable);
  await waitFor(
    () => {
      const metas = canvasElement.querySelectorAll(
        '[data-recording]:not([data-recording-reading]) [data-recording-meta]',
      );
      expect(metas).toHaveLength(2);
      for (const meta of metas) expect(meta.textContent).toBe(S.fileSize(unreadable().size));
    },
    { timeout: 5000 },
  );
  await expect(canvasElement.querySelector('[data-audio-player]')).toBeNull();
}

async function givenUnplayable(canvasElement: HTMLElement) {
  await giveEach(canvasElement, memo);
  const canvas = within(canvasElement);
  await waitFor(
    () =>
      expect(
        canvas.getAllByText(`${S.recordingLength(94)} · ${S.fileSize(memo().size)}`),
      ).toHaveLength(2),
    { timeout: 5000 },
  );
  await expect(canvasElement.querySelector('[data-audio-player]')).toBeNull();
}

async function overTheLimit(canvasElement: HTMLElement) {
  await giveEach(canvasElement, () => fileOfSize('board-meeting.m4a', 73.4, 'audio/mp4'));
  const canvas = within(canvasElement);
  await waitFor(() => expect(canvas.getAllByRole('alert')).toHaveLength(2));
  for (const alert of canvas.getAllByRole('alert')) {
    await expect(alert).toHaveTextContent(S.recordingTooLarge(S.uploadLimit(FIFTY_MB)));
    await expect(alert).not.toHaveTextContent('board-meeting.m4a');
  }
  await expect(canvas.getAllByRole('link', { name: S.upgradePlan })[0]).toHaveAttribute(
    'href',
    '#plans',
  );
  // The zone stays empty, its edge red.
  await expect(canvasElement.querySelectorAll('[data-drop-zone][data-over-limit]')).toHaveLength(2);
  await expect(canvasElement.querySelector('[data-recording]')).toBeNull();
}

export const OneEmpty: Story = { play: async ({ canvasElement }) => emptyZone(canvasElement) };

/** A recording given: its name, "1 min 34 s · 734 KB", Replace and Remove, and the player. */
export const OneGiven: Story = {
  play: async ({ canvasElement }) => givenWithPlayer(canvasElement),
};

/** A recording whose length the browser cannot work out: its size alone, and no player. */
export const GivenSizeAlone: Story = {
  play: async ({ canvasElement }) => givenSizeAlone(canvasElement),
};

/** An AMR voice memo the browser cannot play: the length its frames state, its size, no player. */
export const GivenBrowserCannotPlay: Story = {
  play: async ({ canvasElement }) => givenUnplayable(canvasElement),
};

/** A recording over the limit, refused in its own words; the cross dismisses the line. */
export const OverTheLimit: Story = {
  play: async ({ canvasElement }) => {
    await overTheLimit(canvasElement);
    const [dismiss] = within(canvasElement).getAllByRole('button', { name: S.dismiss });
    await userEvent.click(dismiss!);
    await expect(within(canvasElement).getAllByRole('alert')).toHaveLength(1);
  },
};

/** Remove empties the input, and the drop zone comes back. */
export const RemoveTheRecording: Story = {
  play: async ({ canvasElement }) => {
    await givenWithPlayer(canvasElement);
    const [remove] = within(canvasElement).getAllByRole('button', { name: S.removeFile });
    await userEvent.click(remove!);
    await waitFor(() => expect(canvasElement.querySelectorAll('[data-drop-zone]')).toHaveLength(1));
  },
};

export const OneEmptyPhone: Story = {
  name: 'One, empty, phone',
  ...pinnedTo('phone'),
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await emptyZone(canvasElement);
  },
};

/**
 * On a phone the player lays out on two rows: the button and the bar, then the
 * clock and the speeds; every one of its controls, the bar included, is a
 * finger's 44 by 44 pixels.
 */
export const OneGivenPhone: Story = {
  name: 'One, given, phone',
  ...pinnedTo('phone'),
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await givenWithPlayer(canvasElement);
    for (const row of canvasElement.querySelectorAll<HTMLElement>('[data-player-row]')) {
      const play = row.querySelector('button')!.getBoundingClientRect();
      const speeds = row.querySelector('[role="group"]')!.getBoundingClientRect();
      await expect(speeds.top).toBeGreaterThan(play.top);
      for (const control of row.querySelectorAll('button, input[type="range"]')) {
        await expectTouchTarget(control);
      }
    }
  },
};

export const GivenSizeAlonePhone: Story = {
  name: 'Given with its size alone, phone',
  ...pinnedTo('phone'),
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await givenSizeAlone(canvasElement);
  },
};

export const GivenBrowserCannotPlayPhone: Story = {
  name: 'Given in a format the browser cannot play, phone',
  ...pinnedTo('phone'),
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await givenUnplayable(canvasElement);
  },
};

export const OverTheLimitPhone: Story = {
  name: 'Over the limit, phone',
  ...pinnedTo('phone'),
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await overTheLimit(canvasElement);
  },
};
