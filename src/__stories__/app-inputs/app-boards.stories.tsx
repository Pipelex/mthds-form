import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { PdfWorkerConfig } from '../../react';
import { wavRecording } from '../recording-samples';
import { fileSourceOf } from '../story-file-picker';
import { VIEWPORTS } from '../touch-target';
import { BoardState } from './canvas-board';

/**
 * The Studio canvas's app boards, where the form kernel draws a whole app's
 * inputs rather than one Input board's card: AppSupplier's grid and its
 * optional inputs, AppShellSpotlight's contract, AppSpeech's held document and
 * AppRecordingGiven's held recording. Each story asserts, in both themes, the
 * line it holds to the canvas, and the lines kept from the Input boards where
 * an app board draws them otherwise. The data is invented.
 */
const meta = {
  title: 'App inputs/App boards',
  component: BoardState,
  args: { pipeCode: 'app_supplier', width: 1040 },
  // A desktop's width, the two themes one under the other, so the form has
  // the width an app gives it and its grid stands in columns.
  parameters: { viewport: { options: VIEWPORTS }, themePairStacked: true },
  globals: { viewport: { value: 'desktop', isRotated: false } },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The two theme panes' forms, light then dark. */
function panes(root: HTMLElement): HTMLElement[] {
  const found = [...root.querySelectorAll<HTMLElement>('.pipelex-look')];
  expect(found).toHaveLength(2);
  return found;
}

/** The card holding the input labelled `label`. */
function cardOf(pane: HTMLElement, label: string): HTMLElement {
  const card = within(pane).getByText(label).closest<HTMLElement>('[data-input-card]');
  expect(card).not.toBeNull();
  return card!;
}

/** A computed `rgb()` or `rgba()` colour, as its three channels. */
function channels(color: string): [number, number, number] {
  const parts = color.match(/[\d.]+/g)?.map(Number) ?? [];
  expect(parts.length).toBeGreaterThanOrEqual(3);
  return [parts[0]!, parts[1]!, parts[2]!];
}

/** WCAG's contrast ratio between two opaque colours. */
function contrast(a: string, b: string): number {
  const luminance = (color: string) => {
    const [r, g, bl] = channels(color).map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

/** pdf.js's worker and its data files, as this Storybook serves them. */
const PDF_WORKER: PdfWorkerConfig = {
  workerSrc: '/pdfjs/build/pdf.worker.min.mjs',
  cMapUrl: '/pdfjs/cmaps/',
  standardFontDataUrl: '/pdfjs/standard_fonts/',
};

/** A host's `loadBytes`: what this Storybook serves at the address. */
async function loadBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * AppSupplier: a list of files beside a stack of small inputs takes half the
 * row, as the canvas weighs it, a file and not a structure; the optional
 * inputs' toggle is in 14px words, 22px under the grid and 14px over the
 * optional ones once open. The switch keeps the contract's off track: the
 * canvas draws it in its line colour, which does not reach 3:1 on the card.
 */
export const Supplier: Story = {
  name: 'Supplier due diligence',
  args: { allowUrl: true, fileSource: fileSourceOf('team') },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      const room = cardOf(pane, 'Data room').getBoundingClientRect();
      const company = cardOf(pane, 'Company').getBoundingClientRect();
      expect(Math.abs(room.width - company.width)).toBeLessThan(1);
      expect(company.left).toBeGreaterThan(room.right);

      const off = pane.querySelector<HTMLElement>('[role="switch"][data-state="unchecked"]')!;
      const card = cardOf(pane, 'Deep check');
      const track = getComputedStyle(off).backgroundColor;
      expect(contrast(track, getComputedStyle(card).backgroundColor)).toBeGreaterThanOrEqual(3);

      const toggle = pane.querySelector<HTMLElement>('[data-optional-inputs]')!;
      expect(toggle).toHaveTextContent('2 optional inputs');
      expect(getComputedStyle(toggle).fontSize).toBe('14px');
      const grid = toggle.previousElementSibling!.getBoundingClientRect();
      expect(toggle.getBoundingClientRect().top - grid.bottom).toBeCloseTo(22, 0);
      await userEvent.click(toggle);
      await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'true'));
      const optional = toggle.nextElementSibling!.getBoundingClientRect();
      expect(optional.top - toggle.getBoundingClientRect().bottom).toBeCloseTo(14, 0);
      await userEvent.click(toggle);
    }
  },
};

/**
 * AppShellSpotlight and AppShellConsole: "A document" under "Contract" stays,
 * since the drop zone says "file" and its formats, never "document".
 */
export const Clauses: Story = {
  name: 'Contract clause extractor',
  args: { pipeCode: 'app_clauses', width: 666, allowUrl: true },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      expect(within(cardOf(pane, 'Contract')).getByText('A document')).toBeVisible();
    }
  },
};

/** AppSpeech: a held PDF says its pages before its size, "N pages · 1.3 MB". */
export const HeldDocument: Story = {
  name: 'A held document',
  args: {
    pipeCode: 'app_speech',
    width: 1040,
    loadBytes,
    pdfWorker: PDF_WORKER,
    initialValues: {
      the_document: {
        url: '/solar_system.pdf',
        filename: 'travel-policy-2027.pdf',
        size: Math.round(1.3 * 1024 * 1024),
      },
    },
  },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      const card = cardOf(pane, 'The document');
      await waitFor(() => expect(within(card).getByText(/^\d+ pages? · 1\.3 MB$/)).toBeVisible(), {
        timeout: 15_000,
      });
    }
  },
};

/** A recording made in the browser, held at an address as a stored one is. */
const RECORDING_URL =
  typeof URL.createObjectURL === 'function'
    ? URL.createObjectURL(wavRecording('weekly-sales-meeting.wav', 60))
    : '';

/** AppRecordingGiven and AppVoiceNote: a held recording says its own size, as the value carries it. */
export const HeldRecording: Story = {
  name: 'A held recording',
  args: {
    pipeCode: 'input_audio',
    width: 666,
    initialValues: {
      the_recording: {
        url: RECORDING_URL,
        filename: 'weekly-sales-meeting.m4a',
        size: Math.round(22.6 * 1024 * 1024),
      },
    },
  },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      const card = cardOf(pane, 'The recording');
      await waitFor(() => expect(within(card).getByText(/22\.6 MB/)).toBeVisible(), {
        timeout: 10_000,
      });
    }
  },
};

/**
 * Every app board's empty drop zone: its edge outlined only while its file
 * input has the keyboard's focus, as the canvas outlines it on
 * `:focus-visible`, never while "or paste a link" inside it has it; and "or
 * paste a link" 8px under the formats line and 6px over the team's files, as
 * the Input · Document board sets it.
 */
export const DropZone: Story = {
  name: 'An empty drop zone',
  args: {
    pipeCode: 'input_document',
    only: ['the_nda'],
    width: 666,
    allowUrl: true,
    fileSource: fileSourceOf('team'),
  },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      const zone = pane.querySelector<HTMLElement>('[data-drop-zone]')!;
      const link = zone.querySelector<HTMLElement>('[data-zone-link]')!;
      const formats = within(zone).getByText('PDF, Word or Excel');
      expect(link.getBoundingClientRect().top - formats.getBoundingClientRect().bottom).toBeCloseTo(
        8,
        0,
      );
      const team = within(zone).getByRole('button', { name: /team's files/ });
      expect(team.getBoundingClientRect().top - link.getBoundingClientRect().bottom).toBeCloseTo(
        6,
        0,
      );

      const input = zone.querySelector<HTMLInputElement>('input[type=file]')!;
      for (let step = 0; step < 40 && document.activeElement !== input; step += 1) {
        await userEvent.tab();
      }
      expect(document.activeElement).toBe(input);
      await waitFor(() => expect(getComputedStyle(zone).outlineStyle).toBe('solid'));
      await userEvent.tab();
      expect(document.activeElement).toBe(link);
      await waitFor(() => expect(getComputedStyle(zone).outlineStyle).toBe('none'));
      expect(getComputedStyle(link).outlineStyle).toBe('solid');
    }
  },
};

/**
 * Kept from the Input · Text board, which an app board's sketch draws
 * otherwise: a line of text is at most 560px wide and says "Type a value…"
 * while it is empty.
 */
export const TextLine: Story = {
  name: 'A line of text',
  args: { pipeCode: 'input_text', only: ['supplier'], width: 1040 },
  play: async ({ canvasElement }) => {
    for (const pane of panes(canvasElement)) {
      const input = within(cardOf(pane, 'Supplier')).getByRole('textbox');
      expect(input).toHaveAttribute('placeholder', 'Type a value…');
      expect(getComputedStyle(input).maxWidth).toBe('560px');
    }
  },
};
