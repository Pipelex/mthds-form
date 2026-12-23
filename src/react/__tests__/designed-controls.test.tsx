/**
 * The controls a method's meaning draws (MTHDS `9.2.0`), asserted by
 * rendering: the entry a number gets from its intent, unit and bounds, a
 * text's format-aware input, its length counter and its examples, described
 * option cards, the file intents, and the form's role layout and invalid
 * marks. Unit inputs are hand-built `RunField`s chosen to hit one branch
 * each; the form-level cases use the generated `meaning` fixtures.
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import type {
  EnumRunField,
  FileRunField,
  NumberRunField,
  ProseRunField,
  RunField,
  TextRunField,
} from '../../core/descriptor';
import { getPipeIOContract } from '../../core/contracts';
import { getPipeInputForm } from '../../core/derive';
import { formatsForKind } from '../../core/file-formats';
import { FieldRenderer } from '../field-renderer';
import type { AllowUrl } from '../allow-url';
import { FieldPresentationProvider } from '../field-presentation';
import { MethodForm, useMethodForm } from '../method-form';
import { numberEntry } from '../number-field';
import { dateTimeValue, timeValue } from '../text-field';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/meaning';

function Controlled({
  field,
  initial,
  allowUrl,
  presentation = 'app',
  uploading = false,
  uploadErrorAt,
  upload = true,
  error,
}: {
  field: RunField;
  initial?: unknown;
  allowUrl?: AllowUrl;
  presentation?: 'app' | 'studio';
  /** The host reports the field's id as uploading, as it does through a Replace. */
  uploading?: boolean;
  /** A row whose upload the host reports failed, which then offers its ways in again. */
  uploadErrorAt?: string;
  /** Whether the host uploads: `false` supplies no `onDropFile`, as a link-only host does. */
  upload?: boolean;
  error?: string;
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <FieldRenderer
        field={field}
        id={field.name}
        value={value}
        onChange={setValue}
        error={error}
        env={{
          ...(upload ? { onDropFile: () => {} } : {}),
          ...(allowUrl === undefined ? {} : { allowUrl }),
          ...(uploading ? { uploadingIds: new Set([field.name]) } : {}),
          ...(uploadErrorAt ? { uploadErrors: new Map([[uploadErrorAt, 'Upload failed']]) } : {}),
        }}
      />
      <output data-testid="value">{JSON.stringify(value ?? null)}</output>
    </FieldPresentationProvider>
  );
}
const valueOf = () => JSON.parse(screen.getByTestId('value').textContent!) as unknown;

const number = (facts: Partial<NumberRunField> = {}): NumberRunField => ({
  kind: 'number',
  name: 'amount',
  required: true,
  integer: false,
  ...facts,
});
const text = (facts: Partial<TextRunField> = {}): TextRunField => ({
  kind: 'text',
  name: 'contact',
  required: true,
  ...facts,
});

describe('a number’s entry', () => {
  it('is a scale for a rating with whole bounds at most ten apart', () => {
    expect(numberEntry(number({ min: 1, max: 5, hints: { intent: 'rating' } }))).toBe('scale');
    expect(numberEntry(number({ min: 0, max: 20, hints: { intent: 'rating' } }))).toBe('slider');
  });
  it('is a stepper for a quantity, a currency or an unbounded number', () => {
    expect(numberEntry(number({ min: 0, max: 9, hints: { intent: 'quantity' } }))).toBe('stepper');
    expect(numberEntry(number({ min: 0, max: 9, unit: 'EUR' }))).toBe('stepper');
    expect(numberEntry(number({ min: 0 }))).toBe('stepper');
  });
  it('is a slider for any other number with both bounds', () => {
    expect(numberEntry(number({ min: 0, max: 100, unit: 'percent' }))).toBe('slider');
  });
});

describe('the number control', () => {
  it('draws a currency’s symbol before the amount, and a percent sign after', () => {
    const { container, unmount } = render(<Controlled field={number({ unit: 'EUR' })} />);
    expect(container.querySelector('[data-unit-affix="before"]')?.textContent).toBe('€');
    unmount();
    const percent = render(<Controlled field={number({ unit: 'percent', min: 0, max: 100 })} />);
    expect(percent.container.querySelector('[data-unit-affix="after"]')?.textContent).toBe('%');
    // An app draws every number with its steppers, as the canvas's InputNumber does.
    expect(percent.container.querySelector('[data-number-slider]')).toBeNull();
    percent.unmount();
    const studio = render(
      <Controlled field={number({ unit: 'percent', min: 0, max: 100 })} presentation="studio" />,
    );
    expect(studio.container.querySelector('[data-number-slider]')).not.toBeNull();
  });

  it('draws a rating in an app as any bounded number: steppers and its range', async () => {
    render(<Controlled field={number({ min: 1, max: 5, hints: { intent: 'rating' } })} />);
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.getByText('1 – 5')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /increase|more/i }));
    expect(valueOf()).toBe(1);
  });

  it('draws a rating in a studio as one step per value, and a step picks it', async () => {
    render(
      <Controlled
        field={number({ min: 1, max: 5, hints: { intent: 'rating' } })}
        presentation="studio"
      />,
    );
    const group = screen.getByRole('radiogroup', { name: /amount/i });
    expect(within(group).getAllByRole('radio')).toHaveLength(5);
    await userEvent.click(screen.getByRole('radio', { name: '4 out of 5' }));
    expect(valueOf()).toBe(4);
  });

  it('fills the value from an example chip, written in its unit', async () => {
    render(<Controlled field={number({ unit: 'EUR', examples: [1200] })} />);
    await userEvent.click(screen.getByRole('button', { name: /€1,200$/ }));
    expect(valueOf()).toBe(1200);
  });
});

describe('the text control', () => {
  it('gives an email the browser’s email input', () => {
    const { container } = render(<Controlled field={text({ format: 'email' })} />);
    const input = container.querySelector('input')!;
    expect(input.type).toBe('email');
    expect(input.getAttribute('autocomplete')).toBe('email');
  });

  it('sets an identifier in monospace, without spelling help', () => {
    const { container } = render(<Controlled field={text({ hints: { intent: 'identifier' } })} />);
    const input = container.querySelector('input')!;
    expect(input.hasAttribute('data-mono')).toBe(true);
    expect(input.getAttribute('spellcheck')).toBe('false');
  });

  it('counts the characters against the cap, in code points', async () => {
    render(<Controlled field={text({ maxLength: 10 })} />);
    await userEvent.type(screen.getByRole('textbox'), '😀ab');
    expect(screen.getByText('3 / 10')).toBeTruthy();
  });

  it('fills the value from an example chip', async () => {
    render(<Controlled field={text({ examples: ['ada@example.org'] })} />);
    await userEvent.click(screen.getByRole('button', { name: /ada@example\.org/ }));
    expect(valueOf()).toBe('ada@example.org');
  });

  it('gives a formatted prose input one line', () => {
    const prose: ProseRunField = { kind: 'prose', name: 'site', required: true, format: 'uri' };
    const { container } = render(<Controlled field={prose} />);
    expect(container.querySelector('textarea')).toBeNull();
    expect(container.querySelector('input')!.type).toBe('url');
  });

  it('makes a question a composer box', () => {
    const prose: ProseRunField = {
      kind: 'prose',
      name: 'ask',
      required: true,
      hints: { intent: 'question' },
    };
    const { container } = render(<Controlled field={prose} />);
    expect(container.querySelector('textarea[data-intent="question"]')).not.toBeNull();
  });

  it('writes a time with its seconds and a date-time with its offset', () => {
    expect(timeValue('14:30')).toBe('14:30:00');
    expect(timeValue('14:30:05')).toBe('14:30:05');
    expect(dateTimeValue('2026-11-28T14:30')).toMatch(/^2026-11-28T14:30:00[+-]\d\d:\d\d$/);
    expect(dateTimeValue('garbage')).toBeUndefined();
  });
});

describe('described options', () => {
  const format: EnumRunField = {
    kind: 'enum',
    name: 'format',
    required: true,
    options: ['pdf', 'md'],
    optionDetails: [
      { value: 'pdf', label: 'PDF file', description: 'A fixed page.' },
      { value: 'md', description: 'Plain text.', tone: 'caution' },
    ],
  };

  it('draws each option as a card with its words, and a card picks it', async () => {
    const { container } = render(<Controlled field={format} />);
    expect(container.querySelector('[data-option-cards]')).not.toBeNull();
    expect(screen.getByText('A fixed page.')).toBeTruthy();
    await userEvent.click(screen.getByRole('radio', { name: /PDF file/ }));
    expect(valueOf()).toBe('pdf');
  });
});

describe('the file intents', () => {
  const file = (kind: 'image' | 'document', intent: string): FileRunField => ({
    kind,
    name: 'picture',
    required: true,
    formats: formatsForKind(kind),
    hints: { intent },
  });
  const picture = (intent: string) => file('image', intent);

  it('offers a paste for a screenshot', () => {
    render(<Controlled field={picture('screenshot')} />);
    expect(screen.getByRole('button', { name: 'Paste a screenshot' })).toBeTruthy();
  });

  it('offers the camera before the drop zone for a photo', () => {
    const { container } = render(<Controlled field={picture('photo')} />);
    const camera = container.querySelector('[data-take-photo]');
    expect(camera).not.toBeNull();
    const zone = container.querySelector('input[type="file"]')!;
    expect(camera!.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('names the camera for scanning pages on a scan', () => {
    render(<Controlled field={file('document', 'scan')} />);
    expect(screen.getByText('Scan pages')).toBeTruthy();
  });

  describe('a web page', () => {
    const page = (): FileRunField => ({ ...file('document', 'webpage'), name: 'page' });

    it.each(['app', 'studio'] as const)(
      'opens the link input first, with the upload folded behind it (%s)',
      async (presentation) => {
        const { container } = render(<Controlled field={page()} presentation={presentation} />);
        // The form's label for the field: its title in an app, its name in a studio.
        const link = screen.getByRole('textbox', { name: /^Address of the web page for page$/i });
        expect(link.id).not.toBe('');
        expect(container.querySelector(`label[for="${link.id}"]`)).not.toBeNull();
        expect(container.querySelector('input[type="file"]')).toBeNull();
        expect(screen.queryByRole('button', { name: /paste a link/i })).toBeNull();

        await userEvent.click(screen.getByRole('button', { name: 'Upload a file instead' }));
        const zone = container.querySelector('input[type="file"]')!;
        expect(zone).not.toBeNull();
        expect(document.activeElement).toBe(zone);
        expect(link.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'Upload a file instead' })).toBeNull();
      },
    );

    it.each(['app', 'studio'] as const)(
      'keeps the cursor and the label on the link once the opened upload gives way (%s)',
      async (presentation) => {
        const { container } = render(
          <Controlled field={page()} presentation={presentation} error="Required" />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Upload a file instead' }));
        const link = screen.getByRole('textbox', { name: /^Address of the web page for page$/i });
        await userEvent.type(link, 'h');
        // The card stands where the drop zone stood: the label names the link.
        expect(container.querySelector('input[type="file"][id]')).toBeNull();
        expect(container.querySelector(`label[for="${link.id}"]`)).not.toBeNull();
        expect(link.getAttribute('aria-invalid')).toBe('true');
        // The drop zone comes back when the address is cleared, and the cursor stays.
        await userEvent.clear(link);
        expect(container.querySelector('input[type="file"]')).not.toBeNull();
        expect(document.activeElement).toBe(link);
      },
    );

    it.each(['app', 'studio'] as const)(
      'shows a file on its way while the upload is folded (%s)',
      (presentation) => {
        render(
          <Controlled
            field={page()}
            presentation={presentation}
            uploading
            initial={{ url: 'https://files.example.invalid/pricing.pdf', filename: 'pricing.pdf' }}
          />,
        );
        expect(screen.getByText('Uploading…')).toBeTruthy();
      },
    );

    it('keeps the link input while an address is typed into an app list row', async () => {
      const list = {
        kind: 'list',
        name: 'sources',
        required: true,
        item: { kind: 'object', name: 'source', required: true, fields: [page()] },
      } as unknown as RunField;
      render(<Controlled field={list} initial={[{}]} />);
      await userEvent.type(
        screen.getByRole('textbox', { name: /Address of the web page/ }),
        'https://example.org/pricing',
      );
      expect(valueOf()).toEqual([{ page: { url: 'https://example.org/pricing' } }]);
      expect(screen.getByRole('textbox', { name: /Address of the web page/ })).toBeTruthy();
    });

    const structuredList = (): RunField =>
      ({
        kind: 'list',
        name: 'sources',
        required: true,
        item: { kind: 'object', name: 'source', required: true, fields: [page()] },
      }) as unknown as RunField;

    it('shows a saved address in its link input in an app list row, to read and edit', () => {
      render(
        <Controlled
          field={structuredList()}
          initial={[{ page: { url: 'https://example.org/pricing' } }]}
        />,
      );
      expect(screen.getByRole('textbox', { name: /Address of the web page/ })).toHaveProperty(
        'value',
        'https://example.org/pricing',
      );
    });

    const pageList = (): RunField =>
      ({ kind: 'list', name: 'pages', required: true, item: page() }) as unknown as RunField;

    it('takes an address per row in an app list of web pages, link first', async () => {
      const { container } = render(<Controlled field={pageList()} initial={[]} />);
      // A list of addresses, not a list of files: no drop area of its own.
      expect(container.querySelector('input[type="file"]')).toBeNull();
      await userEvent.click(screen.getByRole('button', { name: 'Add item' }));
      const link = screen.getByRole('textbox', { name: /Address of the web page/ });
      expect(screen.getByRole('button', { name: 'Upload a file instead' })).toBeTruthy();
      await userEvent.type(link, 'https://example.org/pricing');
      expect(valueOf()).toEqual([{ url: 'https://example.org/pricing' }]);
      // The row keeps its input under the cursor, and the address stays in it.
      expect(screen.getByRole('textbox', { name: /Address of the web page/ })).toBe(link);
      await userEvent.click(screen.getByRole('button', { name: 'Add item' }));
      expect(screen.getAllByRole('textbox', { name: /Address of the web page/ })).toHaveLength(2);
    });

    it('opens a row’s upload under its link in an app list of web pages, named', async () => {
      render(<Controlled field={pageList()} initial={[null]} />);
      await userEvent.click(screen.getByRole('button', { name: 'Upload a file instead' }));
      const zone = screen.getByLabelText('Choose a file or drop it here');
      expect(zone.getAttribute('type')).toBe('file');
      expect(document.activeElement).toBe(zone);
    });

    it('keeps a named file’s line in an app list of web pages, whatever its URL', () => {
      render(
        <Controlled
          field={pageList()}
          initial={[{ url: 'https://files.example.invalid/report.pdf', filename: 'report.pdf' }]}
        />,
      );
      expect(screen.getByText('report.pdf')).toBeTruthy();
      expect(screen.queryByRole('textbox', { name: /Address of the web page/ })).toBeNull();
    });

    it('keeps a saved address editable in a link-only app list of web pages', async () => {
      render(
        <Controlled
          field={pageList()}
          initial={[{ url: 'https://example.org/pricing' }]}
          upload={false}
        />,
      );
      const link = screen.getByRole('textbox', { name: /Address of the web page/ });
      expect(link).toHaveProperty('value', 'https://example.org/pricing');
      await userEvent.type(link, '/plans');
      expect(valueOf()).toEqual([{ url: 'https://example.org/pricing/plans' }]);
    });

    it('stays a list of files where a document’s link is not offered', () => {
      const { container } = render(
        <Controlled field={pageList()} initial={[{}]} allowUrl={['image']} />,
      );
      expect(screen.queryByRole('button', { name: 'Upload a file instead' })).toBeNull();
      expect(screen.queryByRole('textbox', { name: /Address of the web page/ })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Add item' })).toBeNull();
      expect(container.querySelectorAll('input[type="file"]').length).toBeGreaterThan(1);
    });

    it('gives a recording row’s link on Add, and draws its card', async () => {
      const list = {
        kind: 'list',
        name: 'recordings',
        required: true,
        item: {
          kind: 'object',
          name: 'take',
          required: true,
          fields: [
            { kind: 'audio', name: 'clip', required: true, formats: formatsForKind('audio') },
          ],
        },
      } as unknown as RunField;
      const { container } = render(<Controlled field={list} initial={[{}]} />);
      await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
      await userEvent.type(screen.getByRole('textbox'), 'https://example.org/take.mp3');
      // Nothing is written while the address is typed.
      expect(valueOf()).toEqual([{}]);
      await userEvent.click(screen.getByRole('button', { name: 'Add' }));
      expect(valueOf()).toEqual([{ clip: { url: 'https://example.org/take.mp3' } }]);
      expect(container.querySelector('[data-recording]')).not.toBeNull();
    });

    it('gives a list of recordings’ row its link on Add, in the row', async () => {
      const list = {
        kind: 'list',
        name: 'recordings',
        required: true,
        item: { kind: 'audio', name: 'clip', required: true, formats: formatsForKind('audio') },
      } as unknown as RunField;
      const { container } = render(
        <Controlled field={list} initial={[{}]} uploadErrorAt="recordings.0" />,
      );
      // The row's own toggle; the list's, under its drop area, adds a new row.
      const row = container.querySelector<HTMLElement>('[data-list-row]')!;
      await userEvent.click(within(row).getByRole('button', { name: /paste a link/i }));
      await userEvent.type(within(row).getByRole('textbox'), 'https://example.org/take.mp3');
      expect(valueOf()).toEqual([{}]);
      await userEvent.click(within(row).getByRole('button', { name: 'Add' }));
      expect(valueOf()).toEqual([{ url: 'https://example.org/take.mp3' }]);
    });

    it('takes a typed https address as the value’s url', async () => {
      render(<Controlled field={page()} />);
      await userEvent.type(
        screen.getByRole('textbox', { name: 'Address of the web page for Page' }),
        'https://example.org/pricing',
      );
      expect(valueOf()).toEqual({ url: 'https://example.org/pricing' });
    });

    it('keeps the link folded without the word', () => {
      const { container } = render(<Controlled field={file('document', 'scan')} />);
      expect(screen.queryByRole('textbox')).toBeNull();
      expect(screen.getByRole('button', { name: /paste a link/i })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Upload a file instead' })).toBeNull();
      expect(container.querySelector('input[type="file"]')).not.toBeNull();
    });

    it('changes nothing where links are off', () => {
      const { container } = render(<Controlled field={page()} allowUrl={false} />);
      expect(screen.queryByRole('textbox')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Upload a file instead' })).toBeNull();
      expect(container.querySelector('input[type="file"]')).not.toBeNull();
    });

    it('changes nothing on an image, which the word does not apply to', () => {
      const { container } = render(<Controlled field={picture('webpage')} />);
      expect(screen.queryByRole('textbox')).toBeNull();
      expect(screen.getByRole('button', { name: /paste a link/i })).toBeTruthy();
      expect(container.querySelector('input[type="file"]')).not.toBeNull();
    });
  });
});

describe('the link input', () => {
  const doc: FileRunField = {
    kind: 'document',
    name: 'brief',
    required: true,
    formats: formatsForKind('document'),
  };
  const photo: FileRunField = {
    kind: 'image',
    name: 'photo',
    required: true,
    formats: formatsForKind('image'),
  };

  it('writes a typed address trimmed, with its scheme in lower case (studio)', async () => {
    render(<Controlled field={doc} presentation="studio" />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    const link = screen.getByRole('textbox');
    await userEvent.type(link, '  Https://example.org/Brief.pdf ');
    expect(valueOf()).toEqual({ url: 'https://example.org/Brief.pdf' });
    // The input keeps the text as typed, so the caret stays where it was put.
    expect((link as HTMLInputElement).value).toBe('  Https://example.org/Brief.pdf ');
  });

  it('gives a typed address on Add, trimmed, with its scheme in lower case (app)', async () => {
    render(<Controlled field={doc} presentation="app" />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    const link = screen.getByRole('textbox');
    await userEvent.type(link, '  Https://example.org/Brief.pdf ');
    expect(valueOf()).toBeNull();
    // The input keeps the text as typed, so the caret stays where it was put.
    expect((link as HTMLInputElement).value).toBe('  Https://example.org/Brief.pdf ');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(valueOf()).toEqual({ url: 'https://example.org/Brief.pdf' });
  });

  it('writes a pasted address trimmed', async () => {
    render(<Controlled field={doc} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '\thttps://example.org/brief.pdf\n' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(valueOf()).toEqual({ url: 'https://example.org/brief.pdf' });
  });

  it('writes nothing for spaces alone', async () => {
    render(<Controlled field={doc} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(screen.getByRole('textbox'), '   ');
    expect(valueOf()).toBeNull();
  });

  it('is an address a phone neither capitalizes nor corrects', async () => {
    render(<Controlled field={doc} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    const link = screen.getByRole('textbox');
    expect(link.getAttribute('inputmode')).toBe('url');
    expect(link.getAttribute('autocapitalize')).toBe('none');
    expect(link.getAttribute('autocorrect')).toBe('off');
    expect(link.getAttribute('spellcheck')).toBe('false');
  });

  it('paints a typed picture address once the typing pauses, never on each keystroke', async () => {
    // A studio's link input writes as it is typed; an app's writes on Add.
    const { container } = render(<Controlled field={photo} presentation="studio" />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://example.org/p' },
    });
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://example.org/photo.png' },
    });
    expect(container.querySelector('img')).toBeNull();
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'https://example.org/photo.png',
      ),
    );
    expect(container.querySelector('img[src="https://example.org/p"]')).toBeNull();
  });

  it('shows a picture on its way, not a broken one, while the typing pauses', async () => {
    // A studio's link input writes as it is typed; an app's writes on Add.
    const { container } = render(<Controlled field={photo} presentation="studio" />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://example.org/photo.png' },
    });
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.animate-spin')).not.toBeNull();
    await waitFor(() => expect(container.querySelector('img')).not.toBeNull());
  });

  it('waits again for an address typed back to one that had been painted', async () => {
    // A studio's link input writes as it is typed; an app's writes on Add.
    const { container } = render(<Controlled field={photo} presentation="studio" />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    const link = screen.getByRole('textbox');
    fireEvent.change(link, { target: { value: 'https://example.org/a.png' } });
    await waitFor(() => expect(container.querySelector('img')).not.toBeNull());
    fireEvent.change(link, { target: { value: 'https://example.org/b.png' } });
    fireEvent.change(link, { target: { value: 'https://example.org/a.png' } });
    expect(container.querySelector('img')).toBeNull();
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe('https://example.org/a.png'),
    );
  });

  it('paints a picture address the host wrote at once', () => {
    const { container } = render(
      <Controlled field={photo} initial={{ url: 'https://example.org/photo.png' }} />,
    );
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      'https://example.org/photo.png',
    );
  });
});

function FormHarness({ code }: { code: string }) {
  const contract = getPipeIOContract(CONTRACTS, 'meaning', code)!;
  const descriptor = getPipeInputForm(INPUT_FORM, 'meaning', code)!;
  const form = useMethodForm({ descriptor, contract, uploadFile: async () => 'blob:x' });
  return (
    <>
      <MethodForm form={form} presentation="app" />
      <button type="button" onClick={() => form.attempt()}>
        Run
      </button>
      <output data-testid="state">
        {JSON.stringify({ names: form.fields.map((f) => f.name), ready: form.ready })}
      </output>
    </>
  );
}
const state = () =>
  JSON.parse(screen.getByTestId('state').textContent!) as { names: string[]; ready: boolean };

describe('the form’s role layout', () => {
  it('puts the subject first, whatever the declared order', () => {
    render(<FormHarness code="roles" />);
    expect(state().names).toEqual(['source', 'invoice']);
  });

  it('folds an optional reference behind its own disclosure', async () => {
    render(<FormHarness code="roles_folded" />);
    const toggle = screen.getByRole('button', { name: 'Show 1 reference or setting' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Inspiration')).toBeNull();
    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Hide references and settings' })).toBeTruthy();
    expect(screen.getAllByText('Inspiration').length).toBeGreaterThan(0);
  });
});

describe('an invalid value', () => {
  it('holds the run and is named after an attempt', async () => {
    const { container } = render(<FormHarness code="formats" />);
    await userEvent.type(container.querySelector('input[type="email"]')!, 'not-an-email');
    await userEvent.type(container.querySelector('input[type="url"]')!, 'https://example.org');
    expect(state().ready).toBe(false);
    expect(screen.queryByText('Must be an email address.')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('Must be an email address.')).toBeTruthy();
  });
});
