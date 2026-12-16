/**
 * A method with an `audio` input (MTHDS standard `10.0.0`, `native.Audio`):
 * the form renders it, takes a recording as a file, the way it takes a
 * document, and gives the value the run sends. One audio input and one list of
 * them, both stated the way the wire states them. Once given, a recording
 * shows its length and its size, and the player when the browser plays it;
 * one over the upload limit is refused in the recording's own words. An audio
 * result is named as its file.
 *
 * jsdom loads no media, so the browser's answer about an address is stood in
 * for (`browserAnswers`): an `<audio>` element asked to load one reports the
 * length the test gives it, or an error for an address it cannot play.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PipeInputFormDescriptor } from 'mthds/protocol';
// Deep imports, not the `../../core` barrel: a value import of the barrel
// from the control set is what lint refuses in source, and the tests follow it.
import type { PipeIOContract } from '../../core/contracts';
import type { FileRunField, RunField } from '../../core/descriptor';
import { AUDIO_FORMATS } from '../../core/file-formats';
import {
  PLAIN_SINGLE,
  PLAIN_VARIABLE,
  SINGLE_OUTPUT,
  WIRE_PLAIN,
  WIRE_VARIABLE,
} from '../../core/__tests__/contract-fixtures';
import {
  MethodForm,
  useMethodForm,
  type MethodFormUploadContext,
  type UseMethodFormOptions,
} from '../method-form';
import { FieldPresentationProvider } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { ResultEnvProvider, type ResolveAudioCopy } from '../result-env';
import { ResultField } from '../result-field';
import type { LoadFileSize } from '../file-field';
import type { FilePickerRequest, FilePickerSource } from '../file-picker';
import type { SourceFile } from '../../core/sources';

const AUDIO_SCHEMA = {
  title: 'AudioContent',
  type: 'object',
  properties: {
    url: { type: 'string' },
    filename: { anyOf: [{ type: 'string' }, { type: 'null' }], default: null },
    mime_type: { anyOf: [{ type: 'string' }, { type: 'null' }], default: null },
    duration_seconds: { anyOf: [{ type: 'number' }, { type: 'null' }], default: null },
  },
  required: ['url'],
};

const descriptor: PipeInputFormDescriptor = {
  fields: [
    { ...WIRE_PLAIN, kind: 'audio', name: 'recording', concept_ref: 'native.Audio' },
    {
      ...WIRE_VARIABLE,
      kind: 'list',
      name: 'takes',
      concept_ref: 'native.Audio',
      item: { kind: 'audio', required: true, concept_ref: 'native.Audio' },
    },
  ],
};

const contract: PipeIOContract = {
  inputs: {
    recording: { ...PLAIN_SINGLE, concept_ref: 'native.Audio', json_schema: AUDIO_SCHEMA },
    takes: {
      ...PLAIN_VARIABLE,
      concept_ref: 'native.Audio',
      json_schema: { type: 'array', items: AUDIO_SCHEMA },
    },
  },
  output: { ...SINGLE_OUTPUT, concept_ref: 'native.Text' },
};

function Harness({
  maxFileBytes,
  upgradeHref,
  resolveUrl,
  loadFileSize,
  presentation,
  ...options
}: Partial<UseMethodFormOptions> & {
  presentation?: 'app' | 'studio';
  maxFileBytes?: number;
  upgradeHref?: string;
  resolveUrl?: (uri: string) => string | undefined;
  loadFileSize?: LoadFileSize;
}) {
  const form = useMethodForm({ descriptor, contract, ...options });
  return (
    <>
      <MethodForm
        form={form}
        maxFileBytes={maxFileBytes}
        upgradeHref={upgradeHref}
        resolveUrl={resolveUrl}
        loadFileSize={loadFileSize}
        presentation={presentation}
      />
      <output data-testid="state">
        {JSON.stringify({
          kinds: form.fields.map((field) =>
            field.kind === 'list' ? `list of ${field.item.kind}` : field.kind,
          ),
          values: form.values,
          inputs: form.inputs,
          ready: form.ready,
          uploading: form.uploading,
        })}
      </output>
    </>
  );
}

const state = () => JSON.parse(screen.getByTestId('state').textContent ?? '{}');
const m4a = (name: string) => new File(['m4a'], name, { type: 'audio/mp4' });

/** The single input's own picker: the first file input that is neither the list's area nor a camera. */
function recordingInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector(
    'input[type="file"]:not([data-camera-input]):not([multiple])',
  );
  if (!(input instanceof HTMLInputElement)) throw new Error('no file input for the recording');
  return input;
}

describe('a method with audio inputs', () => {
  it('renders the audio input and the list of them as file inputs, with no camera', () => {
    const { container } = render(<Harness uploadFile={async () => 'stored://x'} />);
    expect(state().kinds).toEqual(['audio', 'list of audio']);
    const picker = recordingInput(container);
    expect(picker).toHaveAttribute('accept', expect.stringContaining('audio/mp4'));
    expect(picker).toHaveAttribute('accept', expect.stringContaining('.m4a'));
    // The single input names the formats a person knows first; the list's
    // area still lists them all.
    expect(screen.getByText(S.dropRecordingOrBrowse)).toBeInTheDocument();
    expect(screen.getByText(S.otherAudioFormats(['MP3', 'M4A', 'WAV']))).toBeInTheDocument();
    expect(screen.getAllByText(/WAV, MP3, M4A, OGG, FLAC, AAC, AIFF/).length).toBeGreaterThan(0);
    expect(container.querySelector('[data-camera-input]')).toBeNull();
    expect(screen.getByLabelText(S.addFilesAria('takes'))).toHaveAttribute('multiple');
  });

  it('takes a recording, gates while it uploads, and gives the value the run sends', async () => {
    const user = userEvent.setup();
    let resolve: (url: string) => void = () => {};
    const uploadFile = vi.fn(() => new Promise<string>((done) => (resolve = done)));
    const { container } = render(<Harness uploadFile={uploadFile} />);

    await user.upload(recordingInput(container), m4a('memo.m4a'));
    expect(uploadFile).toHaveBeenCalledWith(expect.any(File), {
      id: 'recording',
      path: ['recording'],
    });
    expect(state().uploading).toBe(true);
    expect(state().ready).toBe(false);

    await act(async () => resolve('https://files.example.com/memo.m4a'));
    expect(state().uploading).toBe(false);
    expect(state().values.recording).toEqual({
      url: 'https://files.example.com/memo.m4a',
      filename: 'memo.m4a',
    });
    expect(state().inputs.recording).toEqual({
      concept: 'native.Audio',
      content: { url: 'https://files.example.com/memo.m4a', filename: 'memo.m4a' },
    });
    expect(state().ready).toBe(true);
    expect(screen.getByText('memo.m4a')).toBeInTheDocument();
  });

  it('refuses a file that is not a recording, and never hands it to the host', async () => {
    const uploadFile = vi.fn(async () => 'stored://x');
    const { container } = render(<Harness uploadFile={uploadFile} />);
    const zone = recordingInput(container).closest('[role="presentation"]');
    if (!zone) throw new Error('no dropzone around the recording input');
    // `items` left out, as in file-field.test.tsx: react-dropzone prefers
    // `dataTransfer.items` when the key exists.
    fireEvent.drop(zone, {
      dataTransfer: {
        files: [new File(['%PDF'], 'notes.pdf', { type: 'application/pdf' })],
        types: ['Files'],
      },
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('notes.pdf');
    expect(uploadFile).not.toHaveBeenCalled();
    expect(state().values.recording).toBeUndefined();
  });

  it('takes several recordings into the list, one row each, and gives the list the run sends', async () => {
    const user = userEvent.setup();
    const uploadFile = vi.fn(
      async (file: File, _context: MethodFormUploadContext) =>
        `https://files.example.com/${file.name}`,
    );
    render(<Harness uploadFile={uploadFile} />);

    await user.upload(screen.getByLabelText(S.addFilesAria('takes')), [
      m4a('take-1.m4a'),
      new File(['ogg'], 'take-2.ogg', { type: 'audio/ogg' }),
    ]);
    await waitFor(() => expect(state().values.takes).toHaveLength(2));
    await waitFor(() => expect(state().uploading).toBe(false));
    expect(uploadFile.mock.calls.map(([, context]) => context.path)).toEqual([
      ['takes', '0'],
      ['takes', '1'],
    ]);
    expect(state().inputs.takes).toEqual({
      concept: 'native.Audio',
      content: [
        { url: 'https://files.example.com/take-1.m4a', filename: 'take-1.m4a' },
        { url: 'https://files.example.com/take-2.ogg', filename: 'take-2.ogg' },
      ],
    });
  });
});

/**
 * What the browser says of each address an `<audio>` element is asked to
 * load: a length in seconds, `Infinity` for one it plays but cannot measure,
 * `'unplayable'`, or `'silent'` for one that never answers (a slow link). An
 * address the map does not name is unplayable.
 */
function browserAnswers(answers: Record<string, number | 'unplayable' | 'silent'>) {
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    // An element emptied to let it go asks nothing.
    if (!this.hasAttribute('src')) return;
    const answer = answers[this.getAttribute('src') ?? ''] ?? 'unplayable';
    if (answer === 'silent') return;
    setTimeout(() => {
      if (answer === 'unplayable') {
        this.dispatchEvent(new Event('error'));
        return;
      }
      Object.defineProperty(this, 'duration', { value: answer, configurable: true });
      this.dispatchEvent(new Event('loadedmetadata'));
    }, 0);
  });
}

/** An AMR narrowband voice memo of `seconds`, its 20 ms frames of 12.2 kbit/s each 32 bytes. */
function amrMemo(name: string, seconds: number): File {
  const frames = Math.round(seconds / 0.02);
  const bytes = new Uint8Array(6 + frames * 32);
  bytes.set([...'#!AMR\n'].map((char) => char.charCodeAt(0)));
  for (let frame = 0; frame < frames; frame += 1) bytes[6 + frame * 32] = 7 << 3;
  return new File([bytes], name, { type: 'audio/amr' });
}

const stored = (file: File) => `https://files.example.com/${file.name}`;

describe('the audio input once a recording is given', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows its length and size, with the player, when the browser plays it', async () => {
    const user = userEvent.setup();
    const memo = m4a('memo.m4a');
    browserAnswers({ [stored(memo)]: 94 });
    const { container } = render(
      <Harness presentation="app" uploadFile={async (file) => stored(file)} />,
    );
    await user.upload(recordingInput(container), memo);

    const player = await screen.findByRole('group', { name: S.playerFor('memo.m4a') });
    expect(
      screen.getByText(`${S.recordingLength(94)} · ${S.fileSize(memo.size)}`),
    ).toBeInTheDocument();
    expect(player.querySelector('audio')).toHaveAttribute('src', stored(memo));
    expect(screen.getByRole('slider', { name: S.playerPosition })).toHaveAttribute('max', '94');
    expect(screen.getByRole('button', { name: S.replaceFile })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: S.removeFile })).toBeInTheDocument();
  });

  it('shows its size alone, and no player, when the browser cannot work out its length', async () => {
    const user = userEvent.setup();
    const memo = new File(['not a header'], 'stream.mp3', { type: 'audio/mpeg' });
    browserAnswers({ [stored(memo)]: Number.POSITIVE_INFINITY });
    const { container } = render(<Harness uploadFile={async (file) => stored(file)} />);
    await user.upload(recordingInput(container), memo);

    await waitFor(() => expect(container.querySelector('[data-recording-reading]')).toBeNull());
    expect(container.querySelector('[data-recording-meta]')).toHaveTextContent(
      new RegExp(`^${S.fileSize(memo.size)}$`),
    );
    expect(screen.queryByRole('group', { name: S.playerFor('stream.mp3') })).toBeNull();
  });

  it('shows the length an AMR voice memo states, and no player, when the browser cannot play it', async () => {
    const user = userEvent.setup();
    const memo = amrMemo('voice-note.amr', 94);
    browserAnswers({});
    const { container } = render(<Harness uploadFile={async (file) => stored(file)} />);
    await user.upload(recordingInput(container), memo);

    expect(
      await screen.findByText(`${S.recordingLength(94)} · ${S.fileSize(memo.size)}`),
    ).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: S.playerFor('voice-note.amr') })).toBeNull();
    expect(screen.getByText('voice-note.amr')).toBeInTheDocument();
  });

  it('asks no host for another source of one the browser cannot play: no player before the run', async () => {
    const user = userEvent.setup();
    const memo = amrMemo('voice-note.amr', 94);
    browserAnswers({});
    const resolveAudioCopy = vi.fn<ResolveAudioCopy>(() => async () => ({
      state: 'ready',
      url: '/copies/voice-note.mp3',
    }));
    const { container } = render(
      <ResultEnvProvider resolveAudioCopy={resolveAudioCopy}>
        <Harness uploadFile={async (file) => stored(file)} />
      </ResultEnvProvider>,
    );
    await user.upload(recordingInput(container), memo);
    expect(
      await screen.findByText(`${S.recordingLength(94)} · ${S.fileSize(memo.size)}`),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-audio-player]')).toBeNull();
    expect(resolveAudioCopy).not.toHaveBeenCalled();
  });

  it('plays a stored recording at the address the host resolves, its length alone known', async () => {
    browserAnswers({ 'https://signed.example.com/minutes.m4a': 2832 });
    const { container } = render(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={(uri) =>
          uri === 'pipelex-storage://team/minutes.m4a'
            ? 'https://signed.example.com/minutes.m4a'
            : undefined
        }
        initialValues={(seed) => ({
          ...seed,
          recording: { url: 'pipelex-storage://team/minutes.m4a', filename: 'minutes.m4a' },
        })}
      />,
    );
    const player = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    expect(player.querySelector('audio')).toHaveAttribute(
      'src',
      'https://signed.example.com/minutes.m4a',
    );
    expect(container.querySelector('[data-recording-meta]')).toHaveTextContent(
      new RegExp(`^${S.recordingLength(2832)}$`),
    );
  });

  it('keeps the address its player plays when the host hands it a new resolver', async () => {
    browserAnswers({
      'https://signed.example.com/minutes.m4a?sig=1': 2832,
      'https://signed.example.com/minutes.m4a?sig=2': 2832,
    });
    const seeded = (seed: Record<string, unknown>) => ({
      ...seed,
      recording: { url: 'pipelex-storage://team/minutes.m4a', filename: 'minutes.m4a' },
    });
    // A resolver that presigns per call, handed in inline: a new identity and
    // a new signature on every render of the host.
    const signer = (sig: number) => () => `https://signed.example.com/minutes.m4a?sig=${sig}`;
    const { rerender } = render(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={signer(1)}
        initialValues={seeded}
      />,
    );
    const player = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    rerender(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={signer(2)}
        initialValues={seeded}
      />,
    );
    await act(async () => {});
    expect(screen.getByRole('group', { name: S.playerFor('minutes.m4a') })).toBe(player);
    expect(player.querySelector('audio')).toHaveAttribute(
      'src',
      'https://signed.example.com/minutes.m4a?sig=1',
    );
  });

  it('asks for a fresh address once when its player fails, then shows the length alone', async () => {
    browserAnswers({
      'https://signed.example.com/minutes.m4a?sig=1': 2832,
      'https://signed.example.com/minutes.m4a?sig=2': 2832,
    });
    let sig = 0;
    const resolveUrl = vi.fn(() => `https://signed.example.com/minutes.m4a?sig=${++sig}`);
    const { container } = render(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={resolveUrl}
        initialValues={(seed) => ({
          ...seed,
          recording: { url: 'pipelex-storage://team/minutes.m4a', filename: 'minutes.m4a' },
        })}
      />,
    );
    const first = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    const calls = resolveUrl.mock.calls.length;
    // The signed URL expired while the form stood open.
    fireEvent.error(first.querySelector('audio')!);
    const second = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    await waitFor(() =>
      expect(second.querySelector('audio')).toHaveAttribute(
        'src',
        'https://signed.example.com/minutes.m4a?sig=2',
      ),
    );
    expect(resolveUrl.mock.calls.length).toBe(calls + 1);

    // It fails again: no second refresh, and the line keeps the length.
    fireEvent.error(second.querySelector('audio')!);
    await waitFor(() =>
      expect(screen.queryByRole('group', { name: S.playerFor('minutes.m4a') })).toBeNull(),
    );
    expect(container.querySelector('[data-recording-meta]')).toHaveTextContent(
      new RegExp(`^${S.recordingLength(2832)}$`),
    );
    expect(resolveUrl.mock.calls.length).toBe(calls + 1);
  });

  it('keeps the length it knew when the fresh address it asks for does not come', async () => {
    browserAnswers({ 'https://signed.example.com/minutes.m4a?sig=1': 2832 });
    // The first answer is an address; the session lapsed by the time the
    // player failed, and the resolver has none to give.
    const resolveUrl = vi
      .fn<(uri: string) => string | undefined>()
      .mockReturnValueOnce('https://signed.example.com/minutes.m4a?sig=1')
      .mockReturnValue(undefined);
    const { container } = render(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={resolveUrl}
        initialValues={(seed) => ({
          ...seed,
          recording: { url: 'pipelex-storage://team/minutes.m4a', filename: 'minutes.m4a' },
        })}
      />,
    );
    const player = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    fireEvent.error(player.querySelector('audio')!);

    await waitFor(() => expect(resolveUrl).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(container.querySelector('[data-recording-reading]')).toBeNull());
    expect(screen.queryByRole('group', { name: S.playerFor('minutes.m4a') })).toBeNull();
    expect(container.querySelector('[data-recording-meta]')).toHaveTextContent(
      new RegExp(`^${S.recordingLength(2832)}$`),
    );
  });

  it('asks for a fresh address once when the first one fails before any player is drawn', async () => {
    // The address the host had cached went stale: the browser's first
    // question about it fails, and the fresh one plays.
    browserAnswers({
      'https://signed.example.com/minutes.m4a?sig=1': 'unplayable',
      'https://signed.example.com/minutes.m4a?sig=2': 2832,
    });
    let sig = 0;
    const resolveUrl = vi.fn(() => `https://signed.example.com/minutes.m4a?sig=${++sig}`);
    render(
      <Harness
        uploadFile={async () => 'stored://x'}
        resolveUrl={resolveUrl}
        initialValues={(seed) => ({
          ...seed,
          recording: { url: 'pipelex-storage://team/minutes.m4a', filename: 'minutes.m4a' },
        })}
      />,
    );
    const player = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
    expect(player.querySelector('audio')).toHaveAttribute(
      'src',
      'https://signed.example.com/minutes.m4a?sig=2',
    );
    expect(resolveUrl).toHaveBeenCalledTimes(2);
  });

  it('draws the player when the browser is slow to answer, and lets it read the length', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      browserAnswers({ 'https://slow.example.com/minutes.m4a': 'silent' });
      const { container } = render(
        <Harness
          uploadFile={async () => 'stored://x'}
          initialValues={(seed) => ({
            ...seed,
            recording: { url: 'https://slow.example.com/minutes.m4a', filename: 'minutes.m4a' },
          })}
        />,
      );
      await act(async () => {
        await vi.advanceTimersByTimeAsync(21_000);
      });
      const player = await screen.findByRole('group', { name: S.playerFor('minutes.m4a') });
      const audio = player.querySelector('audio')!;
      Object.defineProperty(audio, 'duration', { value: 2832, configurable: true });
      fireEvent.loadedMetadata(audio);
      await waitFor(() =>
        expect(container.querySelector('[data-recording-meta]')).toHaveTextContent(
          new RegExp(`^${S.recordingLength(2832)}$`),
        ),
      );
      expect(screen.getByRole('group', { name: S.playerFor('minutes.m4a') })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks nothing of a link while it is being typed', async () => {
    const user = userEvent.setup();
    // Every address the browser is asked to load, as it is asked.
    const asked: string[] = [];
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      const src = this.getAttribute('src');
      if (src === null) return;
      asked.push(src);
      setTimeout(() => {
        Object.defineProperty(this, 'duration', { value: 94, configurable: true });
        this.dispatchEvent(new Event('loadedmetadata'));
      }, 0);
    });
    const { container } = render(<Harness uploadFile={async () => 'stored://x'} />);
    await user.click(screen.getAllByRole('button', { name: S.pasteUrlInstead })[0]!);
    await user.type(
      screen.getByRole('textbox', { name: /recording/i }),
      'https://files.example.com/memo.m4a',
    );
    await waitFor(() => expect(container.querySelector('[data-audio-player]')).not.toBeNull());
    expect(asked).toEqual(['https://files.example.com/memo.m4a']);
  });

  it('draws each recording of a list with its length and its own player, in an app', async () => {
    browserAnswers({
      'https://files.example.com/visit-1.m4a': 94,
      'https://files.example.com/visit-2.m4a': 1264,
    });
    render(
      <Harness
        presentation="app"
        uploadFile={async () => 'stored://x'}
        initialValues={(seed) => ({
          ...seed,
          takes: [
            { url: 'https://files.example.com/visit-1.m4a', filename: 'visit-1.m4a' },
            { url: 'https://files.example.com/visit-2.m4a', filename: 'visit-2.m4a' },
          ],
        })}
      />,
    );
    expect(
      await screen.findByRole('group', { name: S.playerFor('visit-1.m4a') }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('group', { name: S.playerFor('visit-2.m4a') }),
    ).toBeInTheDocument();
    expect(screen.getByText(S.recordingLength(1264))).toBeInTheDocument();
  });

  it('refuses a recording over the limit in its own words, with Upgrade plan, and stays empty', async () => {
    const user = userEvent.setup();
    const uploadFile = vi.fn(async (file: File) => stored(file));
    const limit = 1024 * 1024;
    const { container } = render(
      <Harness uploadFile={uploadFile} maxFileBytes={limit} upgradeHref="/settings/plans" />,
    );
    await user.upload(
      recordingInput(container),
      new File([new Uint8Array(2 * limit)], 'board-meeting.m4a', { type: 'audio/mp4' }),
    );

    const line = await screen.findByText(S.recordingTooLarge(S.uploadLimit(limit)));
    const alert = line.closest('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert).not.toHaveTextContent('board-meeting.m4a');
    expect(screen.getByRole('link', { name: S.upgradePlan })).toHaveAttribute(
      'href',
      '/settings/plans',
    );
    expect(uploadFile).not.toHaveBeenCalled();
    expect(state().values.recording).toBeUndefined();
    expect(container.querySelector('[data-recording]')).toBeNull();
    expect(recordingInput(container)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: S.dismiss }));
    expect(screen.queryByText(S.recordingTooLarge(S.uploadLimit(limit)))).toBeNull();
  });
});

const MINUTES = 'pipelex-storage://team/minutes.m4a';
const VISIT = 'pipelex-storage://team/visit.m4a';
const signed = (uri: string) => uri.replace('pipelex-storage://team', 'https://signed.example.com');

/** The line under a recording's name, one per recording held. */
const metas = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-recording-meta]')].map((meta) => meta.textContent);

/** A host's picker that hands back `files` whole as soon as it is pressed. */
function pickerOf(files: SourceFile[]): FilePickerSource & { requests: FilePickerRequest[] } {
  const requests: FilePickerRequest[] = [];
  return {
    requests,
    renderPicker(request) {
      requests.push(request);
      return (
        <button type="button" onClick={() => request.onUse(files)}>
          Use them
        </button>
      );
    },
  };
}

describe('the size of a recording the field did not take itself', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is what the picker said of the file it chose, and stays out of the value', async () => {
    const user = userEvent.setup();
    browserAnswers({ [signed(MINUTES)]: 2832 });
    const loadFileSize = vi.fn(() => 1);
    const source = pickerOf([{ id: 'fl_1', url: MINUTES, name: 'minutes.m4a', size: 8_123_456 }]);
    const { container } = render(
      <Harness
        presentation="app"
        uploadFile={async () => 'stored://x'}
        fileSource={source}
        resolveUrl={signed}
        loadFileSize={loadFileSize}
      />,
    );
    await user.click(screen.getByRole('button', { name: S.chooseFromSourceAria('Recording') }));
    expect(source.requests.at(-1)).toMatchObject({ recordings: true, images: false });
    await user.click(screen.getByRole('button', { name: 'Use them' }));
    await waitFor(() =>
      expect(metas(container)).toEqual([`${S.recordingLength(2832)} · ${S.fileSize(8_123_456)}`]),
    );
    expect(state().values.recording).toEqual({ url: MINUTES, filename: 'minutes.m4a' });
    expect(loadFileSize).not.toHaveBeenCalled();
  });

  it.each(['app', 'studio'] as const)(
    'is what the picker said of each file it added to a list, in %s',
    async (presentation) => {
      const user = userEvent.setup();
      browserAnswers({ [signed(MINUTES)]: 2832, [signed(VISIT)]: 94 });
      const source = pickerOf([
        { id: 'fl_1', url: MINUTES, name: 'minutes.m4a', size: 8_123_456 },
        { id: 'fl_2', url: VISIT, name: 'visit.m4a', size: 734_000 },
      ]);
      const { container } = render(
        <Harness presentation={presentation} fileSource={source} resolveUrl={signed} />,
      );
      await user.click(screen.getByRole('button', { name: /team's files.*takes/i }));
      await user.click(screen.getByRole('button', { name: 'Use them' }));
      await waitFor(() =>
        expect(metas(container)).toEqual([
          `${S.recordingLength(2832)} · ${S.fileSize(8_123_456)}`,
          `${S.recordingLength(94)} · ${S.fileSize(734_000)}`,
        ]),
      );
    },
  );

  it('is still known once its folded group has been hidden and shown again', async () => {
    const user = userEvent.setup();
    const source = pickerOf([{ id: 'fl_1', url: MINUTES, name: 'minutes.m4a', size: 8_123_456 }]);
    const { container } = render(
      <Harness
        presentation="app"
        fileSource={source}
        prepareFields={(fields) =>
          fields.map((field) =>
            field.name === 'recording'
              ? { ...field, required: false, gating: false, hints: { role: 'reference' } }
              : field,
          )
        }
      />,
    );
    await user.click(screen.getByRole('button', { name: S.foldedGroupShow(1) }));
    await user.click(screen.getByRole('button', { name: S.chooseFromSourceAria('Recording') }));
    await user.click(screen.getByRole('button', { name: 'Use them' }));
    expect(metas(container)).toEqual([S.fileSize(8_123_456)]);
    await user.click(screen.getByRole('button', { name: S.foldedGroupHide }));
    expect(metas(container)).toEqual([]);
    await user.click(screen.getByRole('button', { name: S.foldedGroupShow(1) }));
    expect(metas(container)).toEqual([S.fileSize(8_123_456)]);
  });

  const audio: RunField = {
    kind: 'audio',
    name: 'recording',
    title: 'Recording',
    conceptRef: 'native.Audio',
    required: true,
    formats: AUDIO_FORMATS,
  };
  const visit: RunField = {
    kind: 'object',
    name: 'visit',
    title: 'Visit',
    conceptRef: 'site.Visit',
    required: true,
    fields: [audio],
  };
  const visits: RunField = {
    kind: 'list',
    name: 'visits',
    title: 'Visits',
    conceptRef: 'site.Visit',
    required: true,
    item: visit,
  };
  const NESTED: [string, RunField, unknown][] = [
    ['a structure', visit, {}],
    ['a list of structures', visits, [{}]],
  ];
  it.each(NESTED)(
    'is still known once %s has been shown as JSON and back',
    async (_, field, initial) => {
      const user = userEvent.setup();
      function Form() {
        const [value, setValue] = useState(initial);
        return (
          <FieldPresentationProvider presentation="app">
            <FieldRenderer
              field={field}
              value={value}
              onChange={setValue}
              id="nested"
              env={{
                fileSource: pickerOf([
                  { id: 'fl_1', url: MINUTES, name: 'minutes.m4a', size: 8_123_456 },
                ]),
              }}
            />
          </FieldPresentationProvider>
        );
      }
      const { container } = render(<Form />);
      await user.click(screen.getByRole('button', { name: S.chooseFromSourceAria('Recording') }));
      await user.click(screen.getByRole('button', { name: 'Use them' }));
      expect(metas(container)).toEqual([S.fileSize(8_123_456)]);
      // The outermost switch, which unmounts every control under it.
      await user.click(screen.getAllByRole('button', { name: S.pasteJsonMode })[0]!);
      expect(metas(container)).toEqual([]);
      await user.click(screen.getAllByRole('button', { name: S.formMode })[0]!);
      expect(metas(container)).toEqual([S.fileSize(8_123_456)]);
    },
  );

  it('is asked of the host once for a recording that comes back from an earlier run', async () => {
    browserAnswers({ [signed(MINUTES)]: 2832 });
    const asked: string[] = [];
    const initialValues = (seed: Record<string, unknown>) => ({
      ...seed,
      recording: { url: MINUTES, filename: 'minutes.m4a' },
    });
    // The loader is inline, as a host writes it: a new function on every render.
    const form = () => (
      <Harness
        initialValues={initialValues}
        resolveUrl={signed}
        loadFileSize={async (uri) => {
          asked.push(uri);
          return 8_123_456;
        }}
      />
    );
    const { container, rerender } = render(form());
    await waitFor(() =>
      expect(metas(container)).toEqual([`${S.recordingLength(2832)} · ${S.fileSize(8_123_456)}`]),
    );
    rerender(form());
    await act(async () => undefined);
    expect(asked).toEqual([MINUTES]);
  });

  it('stands alone, with no player, when the length cannot be worked out', async () => {
    browserAnswers({ [signed(MINUTES)]: Number.POSITIVE_INFINITY });
    const { container } = render(
      <Harness
        initialValues={(seed) => ({ ...seed, recording: { url: MINUTES } })}
        resolveUrl={signed}
        loadFileSize={() => 8_123_456}
      />,
    );
    // The reading starts once the address has settled, then ends.
    await waitFor(() => expect(container.querySelector('[data-recording-reading]')).not.toBeNull());
    await waitFor(() => expect(container.querySelector('[data-recording-reading]')).toBeNull());
    expect(metas(container)).toEqual([S.fileSize(8_123_456)]);
    expect(container.querySelector('[data-audio-player]')).toBeNull();
  });

  const NO_SIZE: [string, LoadFileSize][] = [
    ['rejects', () => Promise.reject(new Error('gone'))],
    [
      'throws',
      () => {
        throw new Error('gone');
      },
    ],
    ['cannot tell', () => null],
    ['answers no size', () => Number.NaN],
  ];
  it.each(NO_SIZE)('is left out when the host %s', async (_, loadFileSize) => {
    browserAnswers({ [signed(MINUTES)]: 2832 });
    const { container } = render(
      <Harness
        initialValues={(seed) => ({ ...seed, recording: { url: MINUTES } })}
        resolveUrl={signed}
        loadFileSize={loadFileSize}
      />,
    );
    await waitFor(() => expect(metas(container)).toEqual([S.recordingLength(2832)]));
  });

  it('is never one file’s under another’s name', async () => {
    browserAnswers({ [signed(MINUTES)]: 2832, [signed(VISIT)]: 94 });
    let hold: (url: string) => void = () => undefined;
    function Swapping() {
      const form = useMethodForm({
        descriptor,
        contract,
        initialValues: (seed) => ({ ...seed, recording: { url: MINUTES } }),
      });
      hold = (url) => form.setValues((current) => ({ ...current, recording: { url } }));
      return (
        <MethodForm
          form={form}
          resolveUrl={signed}
          loadFileSize={(uri) => (uri === MINUTES ? 8_123_456 : new Promise(() => undefined))}
        />
      );
    }
    const { container } = render(<Swapping />);
    await waitFor(() =>
      expect(metas(container)).toEqual([`${S.recordingLength(2832)} · ${S.fileSize(8_123_456)}`]),
    );
    act(() => hold(VISIT));
    await waitFor(() => expect(metas(container)).toEqual([S.recordingLength(94)]));
  });

  it('is the dropped file’s own, and the host is not asked', async () => {
    const user = userEvent.setup();
    const memo = m4a('memo.m4a');
    browserAnswers({ [signed(MINUTES)]: 94 });
    const loadFileSize = vi.fn(() => 1);
    const { container } = render(
      <Harness uploadFile={async () => MINUTES} resolveUrl={signed} loadFileSize={loadFileSize} />,
    );
    await user.upload(recordingInput(container), memo);
    await waitFor(() =>
      expect(metas(container)).toEqual([`${S.recordingLength(94)} · ${S.fileSize(memo.size)}`]),
    );
    expect(loadFileSize).not.toHaveBeenCalled();
  });
});

describe('an audio result', () => {
  const output: FileRunField = {
    kind: 'audio',
    name: 'speech',
    conceptRef: 'native.Audio',
    required: true,
    formats: AUDIO_FORMATS,
  };

  // A recording, not a generated speech: a spoken result's line is plain text
  // (spoken-result.test.tsx).
  it('is named as its file, with its title, and links to it', () => {
    render(
      <ResultField
        field={output}
        value={{
          url: 'https://files.example.com/speech.ogg',
          filename: 'speech.ogg',
          mime_type: 'audio/ogg',
          title: 'Welcome message',
          duration_seconds: 4.2,
        }}
      />,
    );
    expect(screen.getByText('Welcome message')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'speech.ogg' })).toHaveAttribute(
      'href',
      'https://files.example.com/speech.ogg',
    );
    expect(screen.queryByText('[object Object]')).toBeNull();
  });

  it('is an absence when it carries no url', () => {
    render(<ResultField field={output} value={{ filename: 'speech.ogg' }} />);
    expect(screen.getByText(S.resultAbsent)).toBeInTheDocument();
  });

  it('lists recordings as one line each', () => {
    render(
      <ResultField
        field={{ kind: 'list', name: 'takes', required: true, item: output }}
        value={[
          { url: 'https://files.example.com/1.m4a', filename: '1.m4a' },
          { url: 'https://files.example.com/2.m4a', filename: '2.m4a' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: '1.m4a' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '2.m4a' })).toBeInTheDocument();
  });
});
