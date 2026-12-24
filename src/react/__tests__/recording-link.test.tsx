/**
 * A recording given as a link in `app`, as the Pipelex Studio canvas's Input
 * field draws every file kind (Input · Audio, and Input · A file given as a
 * link): "or paste a link" in the recording's drop zone opens the link row
 * with Add, only an `https://` or `pipelex-storage://` address is taken, a
 * link pasted on the zone is given at once, and a list of recordings takes
 * several links mixed with uploads. A recording given as a link is the link's
 * line in the recording's well: the link mark, named after its last segment
 * or its host, "‹host› · fetched when the run starts" or "Pipelex storage ·
 * read when the run starts" under it, and no player, since nothing of it is
 * fetched before the run.
 */
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField, ListRunField } from '../../core';
import { formatsForKind } from '../../core/file-formats';
import { FieldPresentationProvider } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import { DEFAULT_FIELD_STRINGS as S } from '../field-strings';

const recording: FileRunField = {
  kind: 'audio',
  name: 'the_recording',
  title: 'The recording',
  required: true,
  formats: formatsForKind('audio'),
};
const voiceNotes: ListRunField = {
  kind: 'list',
  name: 'voice_notes',
  title: 'Voice notes',
  required: true,
  item: { ...recording, name: 'item', title: undefined },
};

function Host({ field, initial }: { field: FileRunField | ListRunField; initial?: unknown }) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation="app">
      <FieldRenderer
        field={field}
        id={field.name}
        value={value}
        onChange={setValue}
        env={{ onDropFile: () => {} }}
      />
      <output data-testid="value">{JSON.stringify(value ?? null)}</output>
    </FieldPresentationProvider>
  );
}

const valueOf = () => JSON.parse(screen.getByTestId('value').textContent!) as unknown;
const zone = () => document.querySelector<HTMLElement>('[data-drop-zone]');
const paste = (target: HTMLElement, text: string) =>
  fireEvent.paste(target, { clipboardData: { getData: () => text, files: [] } });

describe('a recording input takes a link in app', () => {
  it('offers "or paste a link" inside its drop zone and gives the address on Add', async () => {
    render(<Host field={recording} />);
    await userEvent.click(within(zone()!).getByRole('button', { name: 'or paste a link' }));
    const input = screen.getByRole('textbox', { name: 'Link to the file for The recording' });
    expect(zone()!.contains(input)).toBe(true);
    await userEvent.type(input, 'https://media.example/calls/weekly-sales.m4a');
    expect(valueOf()).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(valueOf()).toEqual({ url: 'https://media.example/calls/weekly-sales.m4a' });
  });

  it('refuses an http:// address with the link message', async () => {
    render(<Host field={recording} />);
    await userEvent.click(screen.getByRole('button', { name: 'or paste a link' }));
    await userEvent.type(screen.getByRole('textbox'), 'http://media.example/a.m4a{Enter}');
    expect(valueOf()).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent(S.linkRefused);
  });

  it('gives a link pasted on its drop zone at once', () => {
    render(<Host field={recording} />);
    paste(zone()!, 'pipelex-storage://team/calls/visit.m4a');
    expect(valueOf()).toEqual({ url: 'pipelex-storage://team/calls/visit.m4a' });
  });

  it('shows a web link as the link line, fetched when the run starts, with no player', () => {
    render(
      <Host field={recording} initial={{ url: 'https://media.example/calls/weekly-sales.m4a' }} />,
    );
    const card = document.querySelector<HTMLElement>('[data-recording]')!;
    expect(within(card).getByText('weekly-sales.m4a')).toHaveAttribute(
      'title',
      'https://media.example/calls/weekly-sales.m4a',
    );
    expect(within(card).getByText(S.linkFetchedAtRun('media.example'))).toBeTruthy();
    expect(card.querySelector('[data-link-badge]')).not.toBeNull();
    expect(card.querySelector('audio')).toBeNull();
    expect(within(card).getByRole('button', { name: /Replace/ })).toBeTruthy();
    expect(within(card).getByRole('button', { name: /Remove/ })).toBeTruthy();
  });

  it('shows a storage link as read from Pipelex storage when the run starts', () => {
    render(<Host field={recording} initial={{ url: 'pipelex-storage://team/calls/visit.m4a' }} />);
    const card = document.querySelector<HTMLElement>('[data-recording]')!;
    expect(within(card).getByText('visit.m4a')).toBeTruthy();
    expect(within(card).getByText(S.linkReadFromStorage)).toBeTruthy();
    expect(card.querySelector('audio')).toBeNull();
  });

  it('keeps a named recording a recording, whatever its address', () => {
    render(
      <Host
        field={recording}
        initial={{ url: 'https://media.example/a.m4a', filename: 'meeting.m4a' }}
      />,
    );
    const card = document.querySelector<HTMLElement>('[data-recording]')!;
    expect(within(card).getByText('meeting.m4a')).toBeTruthy();
    expect(card.querySelector('[data-link-badge]')).toBeNull();
  });
});

describe('a list of recordings takes several links in app', () => {
  it('offers the link on the empty list and mixes links with the recordings it holds', async () => {
    render(<Host field={voiceNotes} initial={[]} />);
    await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Link to a file to add to Voice notes' }),
      'https://media.example/notes/delmar.m4a{Enter}',
    );
    expect(valueOf()).toEqual([{ url: 'https://media.example/notes/delmar.m4a' }]);
    await userEvent.click(screen.getByRole('button', { name: 'Paste a link' }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Link to a file to add to Voice notes' }),
      'pipelex-storage://team/notes/castel.m4a{Enter}',
    );
    expect(valueOf()).toEqual([
      { url: 'https://media.example/notes/delmar.m4a' },
      { url: 'pipelex-storage://team/notes/castel.m4a' },
    ]);
    const cards = document.querySelectorAll<HTMLElement>('[data-recording]');
    expect(cards).toHaveLength(2);
    expect(within(cards[0]!).getByText('delmar.m4a')).toBeTruthy();
    expect(within(cards[1]!).getByText(S.linkReadFromStorage)).toBeTruthy();
    for (const card of cards) expect(card.querySelector('audio')).toBeNull();
  });
});
