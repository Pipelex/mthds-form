/**
 * The result view's audio arm: every recording gets the player, and a generated
 * speech, the audio that carries `source_text`, is a spoken result with the
 * label saying its voice is generated and the text it read, folded. The
 * descriptor is the corpus's own (`speech.spoken_summary_result`); the payloads
 * name a browser-playable address, as a host's resolver would answer.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/speech';
import {
  CONTRACTS as COMPOSITE_CONTRACTS,
  OUTPUT_FORM as COMPOSITE_OUTPUT_FORM,
} from '../../__stories__/_generated/composites';
import { resultFieldFor } from '../../__stories__/result-view';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { FR_FIELD_STRINGS as FR } from '../locales/fr';
import { FieldStringsProvider } from '../field-strings';
import { ResultEnvProvider } from '../result-env';
import { ResultField } from '../result-field';
import { StuffViewer } from '../stuff-viewer';

const field = resultFieldFor(CONTRACTS, OUTPUT_FORM, 'speech', 'spoken_summary_result');

const SPOKEN_TEXT =
  'Here is what the new travel policy changes, in short.\n\nFrom the first of January, every trip is booked in one place.\n\nQuestions go to Ana Ruiz.';

const speech = {
  url: 'https://files.example.com/travel-policy-summary.mp3',
  mime_type: 'audio/mpeg',
  filename: 'travel-policy-summary.mp3',
  duration_seconds: 94,
  source_text: SPOKEN_TEXT,
};

const { source_text: _spoken, ...recording } = speech;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('an audio result', () => {
  it('is a generated speech when it carries source_text: player, label, and the text folded', () => {
    const { container } = render(<ResultField field={field} value={speech} />);
    expect(
      screen.getByRole('group', { name: S.playerFor('travel-policy-summary.mp3') }),
    ).toBeInTheDocument();
    expect(screen.getByText(S.voiceGeneratedByAi)).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: S.textReadAloud });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Folded: none of the text is in the page, and there is no Copy yet.
    expect(container.textContent).not.toContain('travel policy changes');
    expect(screen.queryByRole('button', { name: S.copyTextReadAloud })).toBeNull();
    // The canvas's plain line, "name · length", with no link to the file and no
    // copy of its address: the size is left out while nothing has said it.
    const line = container.querySelector<HTMLElement>('[data-spoken-file]')!;
    expect(line.querySelector('p')!.textContent).toBe(
      `travel-policy-summary.mp3 · ${S.recordingLength(94)}`,
    );
    expect(within(line).queryByRole('link')).toBeNull();
    expect(
      within(line)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual([S.downloadFile('travel-policy-summary.mp3')]);
  });

  it('adds the size its own origin answers to a first-byte range, and asks a third party nothing', async () => {
    const fetch = vi.fn(async (_address: string, _init: RequestInit) => ({
      status: 206,
      // A route handler whose framework strips Content-Length still answers the range.
      headers: new Headers({ 'content-range': `bytes 0-0/${1.5 * 1024 * 1024}` }),
      body: null,
    }));
    vi.stubGlobal('fetch', fetch);
    const { container, unmount } = render(
      <ResultEnvProvider resolveUrl={() => '/api/assets/travel-policy-summary.mp3'}>
        <ResultField
          field={field}
          value={{ ...speech, url: 'pipelex-storage://run/travel-policy-summary.mp3' }}
        />
      </ResultEnvProvider>,
    );
    await waitFor(() =>
      expect(container.querySelector('[data-spoken-file] p')!.textContent).toBe(
        `travel-policy-summary.mp3 · ${S.recordingLength(94)} · ${S.fileSize(1.5 * 1024 * 1024)}`,
      ),
    );
    expect(fetch).toHaveBeenCalledWith(
      '/api/assets/travel-policy-summary.mp3',
      // A redirect is not followed, so a resolver that sends the browser on to
      // a third party's storage does not have that storage asked.
      expect.objectContaining({
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        redirect: 'manual',
      }),
    );
    unmount();
    fetch.mockClear();
    render(<ResultField field={field} value={speech} />);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('names the length the player read when the payload states none', () => {
    const { duration_seconds: _length, ...unmeasured } = speech;
    const { container } = render(<ResultField field={field} value={unmeasured} />);
    const line = () => container.querySelector('[data-spoken-file] p')!.textContent;
    expect(line()).toBe('travel-policy-summary.mp3');
    const audio = container.querySelector('audio')!;
    Object.defineProperty(audio, 'duration', { configurable: true, value: 94 });
    fireEvent.loadedMetadata(audio);
    expect(line()).toBe(`travel-policy-summary.mp3 · ${S.recordingLength(94)}`);
  });

  it('opens the text in paragraphs, with Copy, and folds it again', async () => {
    const user = userEvent.setup();
    const { container } = render(<ResultField field={field} value={speech} />);
    const toggle = screen.getByRole('button', { name: S.textReadAloud });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const body = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(body.querySelectorAll('p')).toHaveLength(3);
    expect(within(body).getByText('Questions go to Ana Ruiz.')).toBeInTheDocument();
    const copy = screen.getByRole('button', { name: S.copyTextReadAloud });
    await user.click(copy);
    await expect(navigator.clipboard.readText()).resolves.toBe(SPOKEN_TEXT);
    expect(screen.getByRole('button', { name: S.copiedTextReadAloud })).toBeInTheDocument();
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(container.textContent).not.toContain('Questions go to Ana Ruiz.');
  });

  it('keeps the player and the label together in one band that stays in view', () => {
    const { container } = render(<ResultField field={field} value={speech} />);
    const band = container.querySelector('[data-spoken-band]')!;
    // At the host's offset, as the player alone would be.
    expect(band).toHaveClass('sticky', 'top-[var(--mthds-audio-sticky-top,0px)]');
    // On a host's `--mthds-audio-band-bg`, the card's colour when it sets none.
    expect(band).toHaveClass('bg-[var(--mthds-audio-band-bg,var(--card,hsl(0_0%_100%)))]');
    expect(band).not.toHaveClass('bg-card');
    expect(band.querySelector('[data-audio-player]')).not.toBeNull();
    expect(band.textContent).toContain(S.voiceGeneratedByAi);
  });

  it('draws the player alone for an audio without source_text: no label, no text', () => {
    const { container } = render(<ResultField field={field} value={recording} />);
    expect(
      screen.getByRole('group', { name: S.playerFor('travel-policy-summary.mp3') }),
    ).toBeInTheDocument();
    expect(screen.queryByText(S.voiceGeneratedByAi)).toBeNull();
    expect(screen.queryByRole('button', { name: S.textReadAloud })).toBeNull();
    expect(container.querySelector('[data-spoken-result]')).toBeNull();
  });

  it('reads blank source_text, and the runtime null, as no text: no label', () => {
    for (const sourceText of ['  \n ', null]) {
      const { unmount } = render(
        <ResultField field={field} value={{ ...recording, source_text: sourceText }} />,
      );
      expect(screen.queryByText(S.voiceGeneratedByAi)).toBeNull();
      unmount();
    }
  });

  it('keeps the label on a stored speech nothing resolves, which draws no player', () => {
    render(
      <ResultField
        field={field}
        value={{ ...speech, url: 'pipelex-storage://run/travel-policy-summary.mp3' }}
      />,
    );
    expect(screen.queryByRole('group', { name: /^Player for/ })).toBeNull();
    expect(screen.getByText(S.voiceGeneratedByAi)).toBeInTheDocument();
  });

  it('plays a stored speech at the address the host resolves', () => {
    const { container } = render(
      <ResultEnvProvider
        resolveUrl={(uri) =>
          uri === 'pipelex-storage://run/speech.mp3' ? '/api/assets/speech.mp3' : undefined
        }
      >
        <ResultField
          field={field}
          value={{ ...speech, url: 'pipelex-storage://run/speech.mp3', filename: 'speech.mp3' }}
        />
      </ResultEnvProvider>,
    );
    expect(container.querySelector('audio')?.getAttribute('src')).toBe('/api/assets/speech.mp3');
  });

  it('drops the player once the browser says it cannot play the recording', () => {
    const { container } = render(<ResultField field={field} value={speech} />);
    fireEvent.error(container.querySelector('audio')!);
    expect(container.querySelector('[data-audio-player]')).toBeNull();
    expect(screen.getByText(S.voiceGeneratedByAi)).toBeInTheDocument();
    // Its file's line stays, linked again, with the download that saves it.
    const line = container.querySelector<HTMLElement>('[data-spoken-file]')!;
    expect(line.textContent).toContain('travel-policy-summary.mp3');
    expect(within(line).getByRole('link')).toHaveAttribute(
      'href',
      'https://files.example.com/travel-policy-summary.mp3',
    );
    expect(
      screen.getByRole('button', { name: S.downloadFile('travel-policy-summary.mp3') }),
    ).toBeInTheDocument();
  });

  it("links a composite member's speech again once the browser cannot play it", () => {
    const report = resultFieldFor(
      COMPOSITE_CONTRACTS,
      COMPOSITE_OUTPUT_FORM,
      'composites',
      'launch_report',
    );
    const { container } = render(<StuffViewer field={report} value={{ summary_audio: speech }} />);
    const plain = container.querySelector<HTMLElement>('[data-spoken-file]')!;
    expect(within(plain).queryByRole('link')).toBeNull();
    fireEvent.error(container.querySelector('audio')!);
    // A member has no download button: the link is the one way left to the file.
    const line = container.querySelector<HTMLElement>('[data-spoken-file]')!;
    expect(within(line).getByRole('link')).toHaveAttribute(
      'href',
      'https://files.example.com/travel-policy-summary.mp3',
    );
  });

  it("has Download in the panel header, beside the file line's own", () => {
    render(<StuffViewer field={field} value={speech} name="spoken_summary" />);
    // Exact names: the header's is "Download", the file line's names its file.
    expect(screen.getByRole('button', { name: S.download })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: S.downloadFile('travel-policy-summary.mp3') }),
    ).toBeInTheDocument();
  });

  it('starts folded again when another recording is drawn in its place', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<ResultField field={field} value={speech} />);
    await user.click(screen.getByRole('button', { name: S.textReadAloud }));
    expect(container.textContent).toContain('Questions go to Ana Ruiz.');
    rerender(
      <ResultField
        field={field}
        value={{ ...speech, url: 'https://files.example.com/rerun.mp3', source_text: 'Again.' }}
      />,
    );
    expect(screen.getByRole('button', { name: S.textReadAloud })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(container.textContent).not.toContain('Again.');
  });

  it('is its file line alone in a table cell, with the player and label in the opened row', () => {
    const { container } = render(
      <ResultField
        field={{
          kind: 'list',
          name: 'clips',
          required: true,
          item: {
            kind: 'object',
            name: 'clip',
            conceptRef: 'demo.Clip',
            required: true,
            fields: [
              { kind: 'text', name: 'topic', conceptRef: 'native.Text', required: true },
              { ...field, name: 'speech' },
            ],
          },
        }}
        value={[{ topic: 'Travel', speech }]}
      />,
    );
    const table = container.querySelector('table')!;
    expect(within(table).getByRole('link', { name: 'travel-policy-summary.mp3' })).toBeTruthy();
    expect(table.querySelector('[data-audio-player]')).toBeNull();
    expect(within(table).queryByText(S.voiceGeneratedByAi)).toBeNull();
  });

  it('keeps its band stickable in a list of speeches: no hidden-overflow box around it', () => {
    const { container } = render(
      <ResultField
        field={{ kind: 'list', name: 'speeches', required: true, item: field }}
        value={[speech, { ...speech, url: 'https://files.example.com/second.mp3' }]}
      />,
    );
    const bands = container.querySelectorAll('[data-spoken-band]');
    expect(bands).toHaveLength(2);
    for (
      let node = bands[0]!.parentElement;
      node && node !== container;
      node = node.parentElement
    ) {
      expect(node.className).not.toContain('overflow-hidden');
    }
  });

  it("keeps its band stickable in a composite's list of speeches and in a list of composites", () => {
    const report = resultFieldFor(
      COMPOSITE_CONTRACTS,
      COMPOSITE_OUTPUT_FORM,
      'composites',
      'launch_report',
    );
    const second = { ...speech, url: 'https://files.example.com/second.mp3' };
    const { container } = render(
      <>
        <StuffViewer field={report} value={{ summary_audio: [speech, second] }} />
        <ResultField
          field={{ kind: 'list', name: 'reports', required: true, item: report }}
          value={[{ summary_audio: speech }, { summary_audio: second }]}
        />
      </>,
    );
    const bands = container.querySelectorAll('[data-spoken-band]');
    expect(bands).toHaveLength(4);
    for (const band of bands) {
      for (let node = band.parentElement; node && node !== container; node = node.parentElement) {
        expect(node.className).not.toContain('overflow-hidden');
      }
    }
  });

  it("says a composite member's speech is generated too", () => {
    const report = resultFieldFor(
      COMPOSITE_CONTRACTS,
      COMPOSITE_OUTPUT_FORM,
      'composites',
      'launch_report',
    );
    const { container } = render(<StuffViewer field={report} value={{ summary_audio: speech }} />);
    expect(
      screen.getByRole('group', { name: S.playerFor('travel-policy-summary.mp3') }),
    ).toBeInTheDocument();
    // A member has no download, nor does the whole-result Download reach it:
    // its plain line ends with its URL to copy, the one way left to the file.
    const line = container.querySelector<HTMLElement>('[data-spoken-file]')!;
    expect(within(line).queryByRole('link')).toBeNull();
    expect(within(line).getByRole('button', { name: S.copyUrl })).toBeInTheDocument();
    expect(screen.getByText(S.voiceGeneratedByAi)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: S.textReadAloud })).toBeInTheDocument();
  });

  it('speaks French', () => {
    render(
      <FieldStringsProvider strings={FR}>
        <ResultField field={field} value={speech} />
      </FieldStringsProvider>,
    );
    expect(screen.getByText(FR.voiceGeneratedByAi)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: FR.textReadAloud })).toBeInTheDocument();
  });
});
