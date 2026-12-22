/**
 * The ways into a file value an `app` list offers, rendered: a list of files
 * takes an address beside its drop area wherever the host offers the link on
 * its item's kind, and a filled file inside a list's row of structures keeps
 * the actions it has outside a list. Both were missing: a plain `Document[]`
 * offered no link until a row existed, and a structure's file in a row drew a
 * bare file line with no Replace, no Remove and no link.
 */
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField, ListRunField, ObjectRunField, TextRunField } from '../../core';
import { formatsForKind } from '../../core/file-formats';
import type { AllowUrl } from '../allow-url';
import { FieldPresentationProvider } from '../field-presentation';
import { FieldRenderer, type FieldEnv } from '../field-renderer';
import { FieldStringsProvider } from '../field-strings';

const cv: FileRunField = {
  kind: 'document',
  name: 'cv',
  required: true,
  formats: formatsForKind('document'),
};
const photo: FileRunField = {
  kind: 'image',
  name: 'photo',
  required: true,
  formats: formatsForKind('image'),
};
const listOf = (item: ListRunField['item'], extra: Partial<ListRunField> = {}): ListRunField => ({
  kind: 'list',
  name: 'files',
  title: 'Files',
  required: true,
  item,
  ...extra,
});
const fullName: TextRunField = { kind: 'text', name: 'full_name', required: true };
const candidate: ObjectRunField = {
  kind: 'object',
  name: 'candidate',
  required: true,
  fields: [fullName, cv],
};

function Host({
  field,
  initial,
  allowUrl,
  upload = true,
  env,
  presentation = 'app',
}: {
  field: ListRunField;
  initial?: unknown[];
  allowUrl?: AllowUrl;
  upload?: boolean;
  env?: FieldEnv;
  presentation?: 'app' | 'studio';
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <FieldRenderer
        field={field}
        id={field.name}
        value={value}
        onChange={setValue}
        env={{
          ...(upload ? { onDropFile: () => {} } : {}),
          ...(allowUrl === undefined ? {} : { allowUrl }),
          ...env,
        }}
      />
      <output data-testid="value">{JSON.stringify(value ?? null)}</output>
    </FieldPresentationProvider>
  );
}
const valueOf = () => JSON.parse(screen.getByTestId('value').textContent!) as unknown;
const listLink = () => screen.getByRole('textbox', { name: 'Link to a file to add to Files' });
const addLink = () => screen.getByRole('button', { name: 'Add link' });

describe('an app list of files takes an address beside its drop area', () => {
  it('offers the link on an empty list of documents, and adds the address as a row', async () => {
    render(<Host field={listOf(cv)} initial={[]} allowUrl={['document']} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    expect(document.activeElement).toBe(listLink());
    // Nothing is written while the address is typed.
    await userEvent.type(listLink(), '  Https://example.org/brief.pdf ');
    expect(valueOf()).toEqual([]);
    await userEvent.click(addLink());
    expect(valueOf()).toEqual([{ url: 'https://example.org/brief.pdf' }]);
    // The input empties and stays, for the next address.
    expect(listLink()).toHaveProperty('value', '');
  });

  it('adds on Enter, after the rows already held', async () => {
    render(
      <Host
        field={listOf(cv)}
        initial={[{ url: 'pipelex-storage://a', filename: 'a.pdf' }]}
        allowUrl={['document']}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(listLink(), 'https://example.org/b.pdf{Enter}');
    expect(valueOf()).toEqual([
      { url: 'pipelex-storage://a', filename: 'a.pdf' },
      { url: 'https://example.org/b.pdf' },
    ]);
    expect(screen.getByText('https://example.org/b.pdf')).toBeTruthy();
  });

  it('keeps the open input and what it holds when the last file is removed', async () => {
    render(
      <Host
        field={listOf(cv)}
        initial={[{ url: 'pipelex-storage://a', filename: 'a.pdf' }]}
        allowUrl={['document']}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Paste a link instead' }));
    await userEvent.type(listLink(), 'https://example.org/half');
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(valueOf()).toEqual([]);
    expect(listLink()).toHaveProperty('value', 'https://example.org/half');
  });

  it('fills a free row before it adds one', async () => {
    render(<Host field={listOf(cv)} initial={[undefined]} allowUrl={['document']} />);
    const toggles = screen.getAllByRole('button', { name: /paste a link/i });
    // The empty row's own toggle, and the list's.
    expect(toggles).toHaveLength(2);
    await userEvent.click(toggles[1]!);
    await userEvent.type(listLink(), 'https://example.org/b.pdf{Enter}');
    expect(valueOf()).toEqual([{ url: 'https://example.org/b.pdf' }]);
  });

  it('adds nothing for spaces alone', async () => {
    render(<Host field={listOf(cv)} initial={[]} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(listLink(), '   {Enter}');
    expect(addLink()).toBeDisabled();
    expect(valueOf()).toEqual([]);
  });

  it('gives focus back to the input after the button adds, for the next address', async () => {
    render(<Host field={listOf(cv)} initial={[]} allowUrl={['document']} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(listLink(), 'https://example.org/a.pdf');
    await userEvent.click(addLink());
    expect(document.activeElement).toBe(listLink());
    await userEvent.keyboard('https://example.org/b.pdf{Enter}');
    expect(valueOf()).toEqual([
      { url: 'https://example.org/a.pdf' },
      { url: 'https://example.org/b.pdf' },
    ]);
    expect(document.activeElement).toBe(listLink());
  });

  it('lands focus on the row an address fills the list with', async () => {
    render(<Host field={listOf(cv, { maxItemCount: 1 })} initial={[]} allowUrl={['document']} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(listLink(), 'https://example.org/a.pdf{Enter}');
    expect(valueOf()).toEqual([{ url: 'https://example.org/a.pdf' }]);
    expect(listLink()).toBeDisabled();
    const row = document.querySelector('[data-list-row]')!;
    expect(row.contains(document.activeElement)).toBe(true);
  });

  it('opens a collapsed list to land focus on the row the last address fills it with', async () => {
    const held = [1, 2, 3, 4].map((n) => ({ url: `https://example.org/${n}.pdf` }));
    render(<Host field={listOf(cv, { maxItemCount: 5 })} initial={held} allowUrl={['document']} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(listLink(), 'https://example.org/5.pdf{Enter}');
    const rows = document.querySelectorAll('[data-list-row]');
    expect(rows).toHaveLength(5);
    expect(rows[4]!.hasAttribute('hidden')).toBe(false);
    expect(rows[4]!.contains(document.activeElement)).toBe(true);
  });

  it('leaves the Enter that confirms an input method’s composition to it', () => {
    render(<Host field={listOf(cv)} initial={[]} allowUrl={['document']} upload={false} />);
    fireEvent.change(listLink(), { target: { value: 'https://example.org/a.pdf' } });
    fireEvent.keyDown(listLink(), { key: 'Enter', isComposing: true });
    expect(valueOf()).toEqual([]);
    fireEvent.keyDown(listLink(), { key: 'Enter' });
    expect(valueOf()).toEqual([{ url: 'https://example.org/a.pdf' }]);
  });

  it('is shut once a bounded list is full', async () => {
    render(
      <Host
        field={listOf(cv, { maxItemCount: 1 })}
        initial={[{ url: 'https://example.org/a.pdf' }]}
      />,
    );
    expect(screen.getByRole('button', { name: /paste a link/i })).toBeDisabled();
  });

  it('offers it on a list of pictures where the host offers the link on images', () => {
    render(<Host field={listOf(photo)} initial={[]} allowUrl={['image']} />);
    expect(screen.getByRole('button', { name: /paste a link/i })).toBeTruthy();
  });

  it('does not offer it where the host keeps the item’s kind upload-only', () => {
    const { unmount } = render(<Host field={listOf(cv)} initial={[]} allowUrl={['image']} />);
    expect(screen.queryByRole('button', { name: /paste a link/i })).toBeNull();
    unmount();
    render(<Host field={listOf(photo)} initial={[]} allowUrl={['document']} />);
    expect(screen.queryByRole('button', { name: /paste a link/i })).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('opens the input from the start when the host cannot upload', async () => {
    const { container } = render(<Host field={listOf(cv)} initial={[]} upload={false} />);
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(screen.queryByRole('button', { name: /paste a link/i })).toBeNull();
    // Not focused on mount: it would pull focus into the form on page load.
    expect(document.activeElement).not.toBe(listLink());
    await userEvent.type(listLink(), 'https://example.org/a.pdf{Enter}');
    expect(valueOf()).toEqual([{ url: 'https://example.org/a.pdf' }]);
  });

  it('leaves a studio’s list as it was, its rows taking the link', () => {
    render(<Host field={listOf(cv)} initial={[]} presentation="studio" />);
    expect(screen.queryByRole('button', { name: /paste a link/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Add item' })).toBeTruthy();
  });

  it('speaks French', async () => {
    render(
      <FieldStringsProvider locale="fr">
        <Host field={listOf(cv)} initial={[]} />
      </FieldStringsProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'ou collez un lien' }));
    expect(
      screen.getByRole('textbox', { name: 'Lien vers un fichier à ajouter à Files' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ajouter le lien' })).toBeTruthy();
  });
});

describe('a filled file in an app list row of structures keeps its actions', () => {
  const candidates = listOf(candidate, { name: 'candidates', title: 'Candidates' });

  it('offers Replace, Remove and the link, as outside a list', async () => {
    const { container } = render(
      <Host
        field={candidates}
        initial={[{ full_name: 'Ada', cv: { url: 'https://example.com/cv.html' } }]}
        allowUrl={['document']}
      />,
    );
    const row = within(container.querySelector<HTMLElement>('[data-list-row]')!);
    expect(row.getByRole('button', { name: 'Replace' })).toBeTruthy();
    expect(row.getByRole('button', { name: /paste a link/i })).toBeTruthy();
    await userEvent.click(row.getByRole('button', { name: 'Remove' }));
    // Remove empties the file, and the row and its other fields stay.
    expect(valueOf()).toEqual([{ full_name: 'Ada' }]);
    expect(row.getByRole('button', { name: 'Remove item 1' })).toBeTruthy();
  });

  it('keeps Replace and Remove where the host keeps documents upload-only', () => {
    const { container } = render(
      <Host
        field={candidates}
        initial={[{ full_name: 'Ada', cv: { url: 'pipelex-storage://cv', filename: 'cv.pdf' } }]}
        allowUrl={false}
      />,
    );
    const row = within(container.querySelector<HTMLElement>('[data-list-row]')!);
    expect(row.getByRole('button', { name: 'Replace' })).toBeTruthy();
    expect(row.getByRole('button', { name: 'Remove' })).toBeTruthy();
    expect(row.queryByRole('button', { name: /paste a link/i })).toBeNull();
  });

  it('keeps a list of files’ own row a line of the list, its cross the list’s', () => {
    const { container } = render(
      <Host field={listOf(cv)} initial={[{ url: 'pipelex-storage://a', filename: 'a.pdf' }]} />,
    );
    const row = within(container.querySelector<HTMLElement>('[data-list-row]')!);
    expect(row.queryByRole('button', { name: 'Replace' })).toBeNull();
    expect(row.getByRole('button', { name: 'Remove a.pdf' })).toBeTruthy();
  });
});
