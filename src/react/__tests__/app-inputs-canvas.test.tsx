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
import { DOCUMENT_FORMATS } from '../../core/file-formats';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import { ListField } from '../list-field';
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
