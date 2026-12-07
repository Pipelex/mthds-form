/**
 * The result view's audio arm: every recording gets the player, and a generated
 * speech, the audio that carries `source_text`, is a spoken result with the
 * label saying its voice is generated and the text it read, folded. The
 * descriptor is the corpus's own (`speech.spoken_summary_result`); the payloads
 * name a browser-playable address, as a host's resolver would answer.
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/speech';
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
    // The length the payload states, beside the file's name.
    expect(screen.getByText(S.recordingLength(94))).toBeInTheDocument();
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
    expect(band.className).toContain('sticky');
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
    expect(screen.getByRole('link', { name: 'travel-policy-summary.mp3' })).toBeInTheDocument();
  });

  it('has Download in the panel header, which saves the audio file', () => {
    render(<StuffViewer field={field} value={speech} name="spoken_summary" />);
    expect(screen.getAllByRole('button', { name: /^Download/ }).length).toBeGreaterThan(0);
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
