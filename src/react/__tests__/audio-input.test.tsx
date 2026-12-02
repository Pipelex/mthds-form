/**
 * A method with an `audio` input (MTHDS standard `10.0.0`, `native.Audio`):
 * the form renders it, takes a recording as a file, the way it takes a
 * document, and gives the value the run sends. One audio input and one list of
 * them, both stated the way the wire states them. An audio result is named as
 * its file. There is no player yet, so what is asserted is the file control,
 * the file's line and the value, never a look.
 */
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PipeInputFormDescriptor } from 'mthds/protocol';
// Deep imports, not the `../../core` barrel: a value import of the barrel
// from the control set is what lint refuses in source, and the tests follow it.
import type { PipeIOContract } from '../../core/contracts';
import type { FileRunField } from '../../core/descriptor';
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
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { ResultField } from '../result-field';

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

function Harness(options: Partial<UseMethodFormOptions>) {
  const form = useMethodForm({ descriptor, contract, ...options });
  return (
    <>
      <MethodForm form={form} />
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

describe('an audio result', () => {
  const output: FileRunField = {
    kind: 'audio',
    name: 'speech',
    conceptRef: 'native.Audio',
    required: true,
    formats: AUDIO_FORMATS,
  };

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
          source_text: 'Welcome.',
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
