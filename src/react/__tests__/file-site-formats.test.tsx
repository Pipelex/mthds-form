/**
 * The file control over a site whose method states its formats (`file_formats`,
 * MTHDS 11.2.0): the derivation keeps the field's `formats` to them, and the
 * control's three answers - the hint, the OS picker's filter and the check -
 * follow that list. A site left with no format this form can take offers no
 * way to hand it a file, and says so rather than throwing.
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { FileRunField } from '../../core';
import { formatsForSite } from '../../core/file-formats';
import { DocumentField, ImageField } from '../file-field';
import { EN_FIELD_STRINGS as S } from '../locales/en';

const EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const workbook = (formats: FileRunField['formats']): FileRunField => ({
  kind: 'document',
  name: 'workbook',
  conceptRef: 'sales.SalesWorkbook',
  required: true,
  formats,
});

const noop = () => {};

describe('a site stating its formats', () => {
  const field = workbook(formatsForSite('document', ['xlsx', 'csv']));
  const renderIt = (onDropFile: (file: File) => void = noop) =>
    render(
      <DocumentField
        field={field}
        value={undefined}
        onDropFile={onDropFile}
        onChange={noop}
        id="workbook"
      />,
    );
  const input = () => screen.getByLabelText('workbook') as HTMLInputElement;

  it('names only those formats in the hint', () => {
    renderIt();
    expect(screen.getByText('Excel, CSV')).toBeInTheDocument();
  });

  it('offers only those formats to the OS picker', () => {
    renderIt();
    const accept = input().accept.split(',');
    expect(accept).toEqual(expect.arrayContaining([EXCEL, '.xlsx', 'text/csv', '.csv']));
    expect(accept).not.toContain('application/pdf');
    expect(accept).not.toContain('.pdf');
    expect(accept).not.toContain('.xls');
  });

  it('refuses a dropped file in a format the site does not state', () => {
    const onDropFile = vi.fn();
    renderIt(onDropFile);
    const root = document.querySelector('[role="presentation"]');
    if (!root) throw new Error('no dropzone root');
    const pdf = new File(['%PDF'], 'q3.pdf', { type: 'application/pdf' });
    fireEvent.drop(root, { dataTransfer: { files: [pdf], types: ['Files'] } });
    expect(onDropFile).not.toHaveBeenCalled();
  });
});

describe('a site left with no format this form can take', () => {
  const field = workbook(formatsForSite('document', ['md']));

  it('offers no drop zone, and a link where the host allows one', () => {
    render(
      <DocumentField
        field={field}
        value={undefined}
        onDropFile={noop}
        onChange={noop}
        id="workbook"
      />,
    );
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByText(S.uploadUnavailable)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: S.fileUrlAria('workbook') })).toBeInTheDocument();
  });

  it('says no file fits, rather than throwing, when no link may be pasted', () => {
    render(
      <ImageField
        field={{
          kind: 'image',
          name: 'logo',
          conceptRef: 'brand.Logo',
          required: true,
          formats: formatsForSite('image', ['svg']),
        }}
        value={undefined}
        onDropFile={noop}
        fileSource={{ renderPicker: () => null }}
        allowUrl={false}
        onChange={noop}
        id="logo"
      />,
    );
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByText(S.noAcceptedFormat)).toBeInTheDocument();
    expect(screen.queryByText(S.chooseFromSource)).toBeNull();
  });

  it('still throws when the host offered no way in at all', () => {
    vi.spyOn(console, 'error').mockImplementation(noop);
    expect(() =>
      render(
        <DocumentField
          field={field}
          value={undefined}
          allowUrl={false}
          onChange={noop}
          id="workbook"
        />,
      ),
    ).toThrow(/has no way in/);
    vi.restoreAllMocks();
  });
});
