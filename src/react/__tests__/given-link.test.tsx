/**
 * A file given as a link in `app`, as the Pipelex Studio canvas's "Input · A
 * file given as a link" board draws it: "or paste a link" opens an input with
 * Add inside the drop zone, which writes on Add or Enter only and takes only
 * an `https://` or a `pipelex-storage://` address; a link pasted on the zone
 * is given at once; and a link given shows as the file's line, named after
 * its last segment or its host, with a link mark and the whole link in its
 * tooltip. A studio keeps the input that writes as it is typed.
 */
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField } from '../../core';
import { formatsForKind } from '../../core/file-formats';
import { FieldPresentationProvider } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import { linkFacts } from '../file-link';
import { DEFAULT_FIELD_STRINGS as S } from '../field-strings';

const nda: FileRunField = {
  kind: 'document',
  name: 'nda',
  title: 'The NDA',
  required: true,
  formats: formatsForKind('document'),
};

function Host({
  initial,
  presentation = 'app',
}: {
  initial?: unknown;
  presentation?: 'app' | 'studio';
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <FieldRenderer
        field={nda}
        id="nda"
        value={value}
        onChange={setValue}
        env={{ onDropFile: () => {} }}
      />
      <output data-testid="value">{JSON.stringify(value ?? null)}</output>
    </FieldPresentationProvider>
  );
}

const valueOf = () => JSON.parse(screen.getByTestId('value').textContent!) as unknown;
const zone = () => document.querySelector<HTMLElement>('[data-drop-zone]')!;
const linkInput = () =>
  screen.getByRole('textbox', { name: 'Link to the file for The NDA' }) as HTMLInputElement;
const open = () => userEvent.click(screen.getByRole('button', { name: 'or paste a link' }));
const paste = (target: HTMLElement, text: string) =>
  fireEvent.paste(target, { clipboardData: { getData: () => text, files: [] } });

describe('"or paste a link" in an app drop zone', () => {
  it('opens one row inside the zone, focused, that writes only on Add', async () => {
    render(<Host />);
    await open();
    const input = linkInput();
    expect(zone().contains(input)).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(input).toHaveAttribute('placeholder', 'https://… or pipelex-storage://…');
    expect(within(zone()).getByRole('button', { name: 'Add' })).toBeTruthy();
    expect(within(zone()).getByRole('button', { name: 'Cancel the link' })).toBeTruthy();
    // "or paste a link" gives the row its place.
    expect(screen.queryByRole('button', { name: 'or paste a link' })).toBeNull();

    await userEvent.type(input, ' Https://deals.example/legal/nda-acme.pdf');
    expect(valueOf()).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(valueOf()).toEqual({ url: 'https://deals.example/legal/nda-acme.pdf' });
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(zone()).toBeNull();
    expect(screen.getByText('nda-acme.pdf')).toBeTruthy();
  });

  it('writes on Enter as on Add', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'pipelex-storage://legal/inbox/nda.pdf{Enter}');
    expect(valueOf()).toEqual({ url: 'pipelex-storage://legal/inbox/nda.pdf' });
  });

  it('refuses any other address, and keeps the row open with the reason', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'http://deals.example/nda.pdf');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(valueOf()).toBeNull();
    expect(linkInput()).toHaveAttribute('aria-invalid', 'true');
    expect(linkInput()).toHaveAccessibleDescription(S.linkRefused);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Use an https:// or pipelex-storage:// link.',
    );
    expect(linkInput().value).toBe('http://deals.example/nda.pdf');
    // Typing again takes the refusal away.
    await userEvent.type(linkInput(), 'x');
    expect(linkInput()).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText(S.linkRefused)).toBeNull();
  });

  it('refuses an address with no scheme', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'deals.example/nda.pdf{Enter}');
    expect(valueOf()).toBeNull();
    expect(screen.getByText(S.linkRefused)).toBeTruthy();
  });

  it('shuts on Escape and on the cross, writing nothing', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'https://deals.example/a.pdf{Escape}');
    expect(screen.queryByRole('textbox')).toBeNull();
    await open();
    expect(linkInput().value).toBe('');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel the link' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByRole('button', { name: 'or paste a link' })).toBeTruthy();
    expect(valueOf()).toBeNull();
  });

  it('never opens the file dialog from a click inside the row', async () => {
    render(<Host />);
    await open();
    const fileInput = zone().querySelector<HTMLInputElement>('input[type="file"]')!;
    const browse = vi.spyOn(fileInput, 'click');
    await userEvent.click(linkInput());
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(browse).not.toHaveBeenCalled();
  });
});

describe('a link pasted on an app drop zone', () => {
  it('is given at once', () => {
    render(<Host />);
    paste(zone(), '  https://deals.example/nda.pdf ');
    expect(valueOf()).toEqual({ url: 'https://deals.example/nda.pdf' });
  });

  it('opens the row with an address it refuses, and the reason', () => {
    render(<Host />);
    paste(zone(), 'http://deals.example/nda.pdf');
    expect(valueOf()).toBeNull();
    expect(linkInput().value).toBe('http://deals.example/nda.pdf');
    expect(linkInput()).toHaveAttribute('aria-invalid', 'true');
  });

  it('leaves text that is not an address alone', () => {
    render(<Host />);
    paste(zone(), 'the nda');
    expect(valueOf()).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('is the input’s own while the row is open', async () => {
    render(<Host />);
    await open();
    paste(linkInput(), 'https://deals.example/nda.pdf');
    expect(valueOf()).toBeNull();
  });
});

describe('a file given as a link, on its line', () => {
  it('is named after the link’s last segment, the whole link in its tooltip', () => {
    const url = 'https://deals.acme-industrial.example/files/nda%20acme.pdf?sig=1';
    const { container } = render(<Host initial={{ url }} />);
    const name = screen.getByText('nda acme.pdf');
    expect(name).toHaveAttribute('title', url);
    expect(
      screen.getByText('deals.acme-industrial.example · fetched when the run starts'),
    ).toBeTruthy();
    // The link mark stands in the badge's square, in place of an extension.
    expect(container.querySelector('[data-link-badge] svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Replace' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
  });

  it('is named after its host when the link has no path', () => {
    render(<Host initial={{ url: 'https://filings.example.org/' }} />);
    expect(screen.getByText('filings.example.org')).toHaveAttribute(
      'title',
      'https://filings.example.org/',
    );
  });

  it('says a storage link is read from storage', () => {
    render(<Host initial={{ url: 'pipelex-storage://legal/statutes-2024.pdf' }} />);
    expect(screen.getByText('statutes-2024.pdf')).toBeTruthy();
    expect(screen.getByText('Pipelex storage · read when the run starts')).toBeTruthy();
  });

  it('leaves a named file’s line as it was', () => {
    const { container } = render(
      <Host initial={{ url: 'https://deals.example/x', filename: 'nda.pdf' }} />,
    );
    expect(screen.getByText('nda.pdf')).toBeTruthy();
    expect(container.querySelector('[data-link-badge]')).toBeNull();
  });

  it('empties the field on Remove, the zone back', async () => {
    render(<Host initial={{ url: 'https://deals.example/nda.pdf' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(valueOf()).toBeNull();
    expect(zone()).not.toBeNull();
  });
});

describe('a studio', () => {
  it('keeps the link input that writes as it is typed, any address included', async () => {
    render(<Host presentation="studio" />);
    await userEvent.click(screen.getByRole('button', { name: 'Paste a link instead' }));
    await userEvent.type(screen.getByRole('textbox'), 'http://deals.example/nda.pdf');
    expect(valueOf()).toEqual({ url: 'http://deals.example/nda.pdf' });
    expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();
  });
});

describe('the facts of a given link', () => {
  it('never shows a user and password written into the address', () => {
    const facts = linkFacts('https://user:s3cret@files.example.com:8443/a.pdf');
    expect(facts?.host).toBe('files.example.com:8443');
    expect(facts?.name).toBe('a.pdf');
    expect(linkFacts('https://user:s3cret@files.example.com')?.name).toBe('files.example.com');
  });
});

describe('a link draft left open when a file arrives', () => {
  it('is dropped with the file, so it never comes back once the file goes', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'foo');
    const fileInput = zone().querySelector<HTMLInputElement>('input[type=file]')!;
    await userEvent.upload(fileInput, new File(['%PDF'], 'nda.pdf', { type: 'application/pdf' }));
    expect(screen.queryByDisplayValue('foo')).toBeNull();
  });
});

describe('a link draft open when a drop is refused', () => {
  it('stays, since no file arrived', async () => {
    render(<Host />);
    await open();
    await userEvent.type(linkInput(), 'https://deals');
    fireEvent.drop(zone(), {
      dataTransfer: {
        files: [
          new File(['a'], 'a.pdf', { type: 'application/pdf' }),
          new File(['b'], 'b.pdf', { type: 'application/pdf' }),
        ],
        types: ['Files'],
      },
    });
    expect(await screen.findByDisplayValue('https://deals')).toBeTruthy();
  });
});

describe('a link draft open when a file over the limit is dropped', () => {
  it('stays, since the file was refused', async () => {
    render(
      <FieldPresentationProvider presentation="app">
        <FieldRenderer
          field={nda}
          id="nda"
          value={undefined}
          onChange={() => {}}
          env={{ onDropFile: () => {}, maxFileBytes: 2 }}
        />
      </FieldPresentationProvider>,
    );
    await open();
    await userEvent.type(linkInput(), 'https://deals');
    const fileInput = zone().querySelector<HTMLInputElement>('input[type=file]')!;
    await userEvent.upload(
      fileInput,
      new File(['%PDF-big'], 'nda.pdf', { type: 'application/pdf' }),
    );
    expect(screen.getByDisplayValue('https://deals')).toBeTruthy();
  });
});
