/**
 * The app inputs the Pipelex Studio canvas draws differently from the
 * structure they project as: a `native.Date` as one date picker, and a list of
 * files as one file input with no Paste JSON switch. What a cleared picker
 * writes, the mark a member the picker does not draw still carries, and which
 * lists keep the switch.
 */
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { DateRunField, FileRunField, ListRunField, ObjectRunField } from '../../core';
import { AUDIO_FORMATS, DOCUMENT_FORMATS } from '../../core/file-formats';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import { ListField } from '../list-field';
import { ObjectField } from '../object-field';
import { RefusedStructureContext } from '../object-field';

const dateMember: DateRunField = { kind: 'date', name: 'date', required: true, datetime: false };

const quoteDate = (required: boolean): ObjectRunField => ({
  kind: 'object',
  name: 'quote_date',
  conceptRef: 'native.Date',
  required,
  fields: [dateMember, { kind: 'text', name: 'time', required: false, format: 'time' }],
});

function DateHarness({
  field,
  initial,
  refused = false,
}: {
  field: ObjectRunField;
  initial: unknown;
  refused?: boolean;
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation="app">
      <RefusedStructureContext value={refused ? 'quote_date' : null}>
        <FieldRenderer field={field} value={value} onChange={setValue} id="quote_date" />
      </RefusedStructureContext>
      <output data-testid="value">{JSON.stringify(value) ?? 'undefined'}</output>
    </FieldPresentationProvider>
  );
}

const held = () => screen.getByTestId('value').textContent;

describe('a native.Date input in an app', () => {
  it('is one date picker, writing the model’s date', () => {
    render(<DateHarness field={quoteDate(true)} initial={undefined} />);
    const picker = screen.getByLabelText('Quote date');
    expect(picker).toHaveAttribute('type', 'date');
    fireEvent.change(picker, { target: { value: '2026-12-03' } });
    expect(held()).toBe('{"date":"2026-12-03"}');
  });

  it('keeps the structure open when the day is cleared, so an optional one does not fold away', () => {
    render(<DateHarness field={quoteDate(false)} initial={{ date: '2026-01-01' }} />);
    fireEvent.change(screen.getByLabelText('Quote date'), { target: { value: '' } });
    expect(held()).toBe('{}');
  });

  it('keeps a held time while a day is picked, and drops it with the day, so a cleared optional one is not refused', () => {
    render(
      <DateHarness field={quoteDate(false)} initial={{ date: '2026-01-01', time: '10:00' }} />,
    );
    const picker = screen.getByLabelText('Quote date');
    fireEvent.change(picker, { target: { value: '2026-02-02' } });
    expect(held()).toBe('{"date":"2026-02-02","time":"10:00"}');
    fireEvent.change(picker, { target: { value: '' } });
    expect(held()).toBe('{}');
  });

  it('starts empty over a value that is not a record, and writes a clean one', () => {
    render(<DateHarness field={quoteDate(false)} initial="2026-12-03" />);
    const picker = screen.getByLabelText('Quote date');
    expect(picker).toHaveValue('');
    fireEvent.change(picker, { target: { value: '2026-12-05' } });
    expect(held()).toBe('{"date":"2026-12-05"}');
  });

  it('carries the mark of a held time its format refuses, once a run is attempted', () => {
    render(
      <DateHarness
        field={quoteDate(true)}
        initial={{ date: '2026-01-01', time: '25:99' }}
        refused
      />,
    );
    expect(screen.getByLabelText('Quote date')).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps its structure in studio', () => {
    render(
      <FieldPresentationProvider presentation="studio">
        <FieldRenderer field={quoteDate(true)} value={undefined} onChange={() => {}} id="qd" />
      </FieldPresentationProvider>,
    );
    expect(screen.queryByRole('textbox', { name: /quote date/i })).toBeNull();
    expect(document.querySelector('input[type="date"]')).not.toBeNull();
    expect(screen.getByText(/optional field/i)).toBeInTheDocument();
  });
});

const document_: FileRunField = {
  kind: 'document',
  name: 'file',
  conceptRef: 'native.Document',
  required: true,
  formats: DOCUMENT_FORMATS,
};

const listOf = (item: ListRunField['item']): ListRunField => ({
  kind: 'list',
  name: 'files',
  conceptRef: item.conceptRef,
  required: true,
  item,
});

const inPresentation = (presentation: FieldPresentation, field: ListRunField) =>
  render(
    <FieldPresentationProvider presentation={presentation}>
      <ListField field={field} value={[]} onChange={() => {}} id="files" />
    </FieldPresentationProvider>,
  );

describe('the Paste JSON switch on a list', () => {
  it('stays on an app list of web pages, which is rows of addresses', () => {
    inPresentation('app', listOf({ ...document_, hints: { intent: 'webpage' } }));
    expect(screen.getByRole('button', { name: 'Paste JSON' })).toBeInTheDocument();
  });
});

/** One field in a presentation, holding what it writes. */
function Single({
  field,
  initial,
  presentation = 'app',
}: {
  field: Parameters<typeof FieldRenderer>[0]['field'];
  initial?: unknown;
  presentation?: FieldPresentation;
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <FieldRenderer field={field} value={value} onChange={setValue} id={field.name} />
      <output data-testid="value">{JSON.stringify(value) ?? 'undefined'}</output>
    </FieldPresentationProvider>
  );
}

describe('a date with time in an app (InputDate, "Date with time")', () => {
  const closing = { kind: 'text', name: 'closing', required: true, format: 'date-time' } as const;

  it('asks for the day alone and stores it at midnight UTC', () => {
    render(<Single field={closing} />);
    const picker = screen.getByLabelText('Closing');
    expect(picker).toHaveAttribute('type', 'date');
    fireEvent.change(picker, { target: { value: '2027-01-04' } });
    expect(held()).toBe('"2027-01-04T00:00:00Z"');
  });

  it('keeps a time the value already holds, with its offset, when another day is picked', () => {
    render(<Single field={closing} initial="2026-07-06T14:30:00+02:00" />);
    const picker = screen.getByLabelText('Closing');
    expect(picker).toHaveValue('2026-07-06');
    fireEvent.change(picker, { target: { value: '2026-07-07' } });
    expect(held()).toBe('"2026-07-07T14:30:00+02:00"');
  });

  it('keeps the date-time picker in a studio', () => {
    render(<Single field={closing} presentation="studio" />);
    expect(screen.getByLabelText(/closing/i)).toHaveAttribute('type', 'datetime-local');
  });
});

describe('a time in an app (InputText, "Time")', () => {
  it('is the short themed picker, in the app’s well', () => {
    render(
      <Single field={{ kind: 'text', name: 'cut_off_time', required: true, format: 'time' }} />,
    );
    const picker = screen.getByLabelText('Cut off time');
    expect(picker).toHaveAttribute('type', 'time');
    expect(picker.className).toContain('max-w-[240px]');
  });
});

describe('a choice in a structure’s row in an app (InputNested, InputOptional)', () => {
  const terms: ObjectRunField = {
    kind: 'object',
    name: 'terms',
    required: true,
    fields: [
      {
        kind: 'enum',
        name: 'payment_terms',
        required: true,
        options: ['30_days', '45_days'],
      },
    ],
  };

  it('is a select, however few and short its options', () => {
    render(<Single field={terms} initial={{}} />);
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('stays a row of buttons on its own card', () => {
    render(<Single field={terms.fields[0]!} />);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });
});

describe('a list of files in an app (InputDocument, "Several, given")', () => {
  it('counts nothing beside its label', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <ListField
          field={listOf(document_)}
          value={[{ url: 'https://files.example.invalid/a.pdf', filename: 'a.pdf' }]}
          onChange={() => {}}
          id="files"
        />
      </FieldPresentationProvider>,
    );
    expect(screen.queryByText('1 item')).toBeNull();
  });

  it('keeps "N of M" for a list of an exact number of files, and offers no "as many as you like"', () => {
    const { container } = render(
      <FieldPresentationProvider presentation="app">
        <ListField
          field={{ ...listOf(document_), itemCount: 3, maxItemCount: 3 }}
          value={[]}
          onChange={() => {}}
          id="files"
          env={{ onDropFile: () => {} }}
        />
      </FieldPresentationProvider>,
    );
    expect(container.textContent).toMatch(/0 of 3/);
    expect(container.textContent).not.toMatch(/as many as you like/i);
  });
});

describe('a list of recordings in an app (InputAudio, "Several")', () => {
  const recording: FileRunField = {
    kind: 'audio',
    name: 'voice_note',
    conceptRef: 'native.Audio',
    required: true,
    formats: AUDIO_FORMATS,
  };

  it('names the formats as a single recording does', () => {
    const { container } = render(
      <FieldPresentationProvider presentation="app">
        <ListField
          field={listOf(recording)}
          value={[]}
          onChange={() => {}}
          id="notes"
          env={{ onDropFile: () => {} }}
        />
      </FieldPresentationProvider>,
    );
    expect(container.textContent).toContain('MP3, M4A, WAV and other audio files');
    expect(container.textContent).not.toContain('FLAC');
  });
});

describe('a list of bare choices in an app', () => {
  it('keeps each row a row of buttons: only a structure’s row draws a select', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <ListField
          field={{
            kind: 'list',
            name: 'levels',
            required: true,
            item: {
              kind: 'enum',
              name: 'level',
              required: true,
              options: ['low', 'medium', 'high'],
            },
          }}
          value={['low']}
          onChange={() => {}}
          id="levels"
        />
      </FieldPresentationProvider>,
    );
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.queryByRole('combobox')).toBeNull();
  });
});

describe('a list of bare choices inside a structure in an app', () => {
  it('keeps each row a row of buttons, as the same list at the top does', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <ObjectField
          field={{
            kind: 'object',
            name: 'survey',
            required: true,
            fields: [
              {
                kind: 'list',
                name: 'levels',
                required: true,
                item: {
                  kind: 'enum',
                  name: 'level',
                  required: true,
                  options: ['low', 'medium', 'high'],
                },
              },
            ],
          }}
          value={{ levels: ['low'] }}
          onChange={() => {}}
          id="survey"
        />
      </FieldPresentationProvider>,
    );
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.queryByRole('combobox')).toBeNull();
  });
});
