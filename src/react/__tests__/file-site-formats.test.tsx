/**
 * The file control over a site whose method states its formats (`file_formats`,
 * MTHDS 11.2.0): the derivation keeps the field's `formats` to them, and the
 * control's three answers - the hint, the OS picker's filter and the check -
 * follow that list. A site a host's narrowing leaves with no format offers no
 * way to hand it a file, and says so rather than throwing.
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { FileRunField } from '../../core';
import { formatsForSite } from '../../core/file-formats';
import { narrowFileFormats } from '../../core/narrow-file-formats';
import { AudioField, DocumentField, ImageField } from '../file-field';
import { EN_FIELD_STRINGS as S } from '../locales/en';

const EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** A document site whose method stated its formats, as `buildRunFields` stamps it. */
const workbook = (formats: FileRunField['formats']): FileRunField => ({
  kind: 'document',
  name: 'workbook',
  conceptRef: 'sales.SalesWorkbook',
  required: true,
  formats,
  statedFormats: formats,
});

const noop = () => {};

/** Drops one file on the control's drop zone. */
const drop = (file: File) => {
  const root = document.querySelector('[role="presentation"]');
  if (!root) throw new Error('no dropzone root');
  fireEvent.drop(root, { dataTransfer: { files: [file], types: ['Files'] } });
};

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
    expect(screen.getByText('Excel or CSV')).toBeInTheDocument();
  });

  it('offers only those formats to the OS picker', () => {
    renderIt();
    const accept = input().accept.split(',');
    expect(accept).toEqual(expect.arrayContaining([EXCEL, '.xlsx', 'text/csv', '.csv']));
    expect(accept).not.toContain('application/pdf');
    expect(accept).not.toContain('.pdf');
    expect(accept).not.toContain('.xls');
  });

  it('refuses a dropped file in a format the site does not state', async () => {
    const onDropFile = vi.fn();
    renderIt(onDropFile);
    drop(new File(['%PDF'], 'q3.pdf', { type: 'application/pdf' }));
    // react-dropzone reads a drop asynchronously: the refusal on screen is
    // what says the drop was handled, before the callback is judged unasked.
    expect(await screen.findByRole('alert')).toHaveTextContent(
      S.unsupportedFileType('Excel or CSV'),
    );
    expect(onDropFile).not.toHaveBeenCalled();
  });

  it.each(['application/vnd.ms-excel', 'text/plain'])(
    'hands the host a .csv reported as %s under the CSV type, as the runtime judges it',
    async (reported) => {
      // The runtime decides a text file by its declared type, so a host that
      // declared the browser's report would have it refused on a csv site.
      const onDropFile = vi.fn();
      renderIt(onDropFile);
      drop(new File(['a,b\n1,2'], 'sales.csv', { type: reported }));
      await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
      const handed = onDropFile.mock.calls[0]?.[0] as File;
      expect(handed.name).toBe('sales.csv');
      expect(handed.type).toBe('text/csv');
      expect(await handed.text()).toBe('a,b\n1,2');
    },
  );

  it('hands the host a file reported under its canonical type as it is', async () => {
    const onDropFile = vi.fn();
    renderIt(onDropFile);
    const csv = new File(['a,b'], 'sales.csv', { type: 'text/csv' });
    drop(csv);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
    expect(onDropFile.mock.calls[0]?.[0]).toBe(csv);
  });
});

describe('an audio site stating its formats', () => {
  it('names its own list in the drop zone, never "other audio files"', () => {
    render(
      <AudioField
        field={{
          kind: 'audio',
          name: 'memo',
          conceptRef: 'native.Audio',
          required: true,
          formats: formatsForSite('audio', ['mp3', 'wav', 'm4a', 'ogg']),
          statedFormats: formatsForSite('audio', ['mp3', 'wav', 'm4a', 'ogg']),
        }}
        value={undefined}
        onDropFile={noop}
        onChange={noop}
        id="memo"
      />,
    );
    expect(screen.getByText('MP3, WAV, M4A or OGG')).toBeInTheDocument();
    expect(screen.queryByText(S.otherAudioFormats(['MP3', 'M4A', 'WAV']))).toBeNull();
  });

  it('keeps the short hint on a site stating nothing', () => {
    render(
      <AudioField
        field={{
          kind: 'audio',
          name: 'memo',
          conceptRef: 'native.Audio',
          required: true,
          formats: formatsForSite('audio', undefined),
        }}
        value={undefined}
        onDropFile={noop}
        onChange={noop}
        id="memo"
      />,
    );
    expect(screen.getByText(S.otherAudioFormats(['MP3', 'M4A', 'WAV']))).toBeInTheDocument();
  });
});

describe('a site that states a format the default table leaves out', () => {
  it('names it in the hint and offers it to the OS picker', () => {
    render(
      <DocumentField
        field={workbook(formatsForSite('document', ['md', 'txt']))}
        value={undefined}
        onDropFile={noop}
        onChange={noop}
        id="workbook"
      />,
    );
    expect(screen.getByText('Markdown or TXT')).toBeInTheDocument();
    const accept = (screen.getByLabelText('workbook') as HTMLInputElement).accept.split(',');
    expect(accept).toEqual(expect.arrayContaining(['text/markdown', '.md', 'text/plain', '.txt']));
  });

  // Most browsers report a `.md` as `text/plain`. The form takes it on its
  // extension and hands it over as Markdown, the type the runtime judges it by:
  // declared as `text/plain`, it would be a `txt`, refused on a site taking `md`.
  it.each([
    ['md', ['md']],
    ['md and txt', ['md', 'txt']],
  ])(
    'hands over a .md reported as plain text as Markdown, on a site stating %s',
    async (_, tokens) => {
      const onDropFile = vi.fn();
      render(
        <DocumentField
          field={workbook(formatsForSite('document', tokens))}
          value={undefined}
          onDropFile={onDropFile}
          onChange={noop}
          id="workbook"
        />,
      );
      drop(new File(['# Notes'], 'notes.md', { type: 'text/plain' }));
      await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
      const handed = onDropFile.mock.calls[0]?.[0] as File;
      expect(handed.type).toBe('text/markdown');
      expect(handed.name).toBe('notes.md');
    },
  );

  it('hands over a .txt as plain text where the site takes both', async () => {
    const onDropFile = vi.fn();
    render(
      <DocumentField
        field={workbook(formatsForSite('document', ['md', 'txt']))}
        value={undefined}
        onDropFile={onDropFile}
        onChange={noop}
        id="workbook"
      />,
    );
    const txt = new File(['notes'], 'notes.txt', { type: 'text/plain' });
    drop(txt);
    await waitFor(() => expect(onDropFile).toHaveBeenCalledTimes(1));
    expect(onDropFile.mock.calls[0]?.[0]).toBe(txt);
  });
});

describe('a site a host narrowing leaves with no format', () => {
  // The method takes only spreadsheets, and the host's upload path only PDF.
  const [field] = narrowFileFormats(
    [workbook(formatsForSite('document', ['xlsx', 'csv']))],
    ['application/pdf'],
  ) as [FileRunField];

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

  it("names the method's formats as what the link must point to", () => {
    // Narrowing kept the method's own rows, which the runtime judges a
    // fetched file against.
    expect(field.formats).toEqual([]);
    render(
      <DocumentField
        field={field}
        value={undefined}
        onDropFile={noop}
        onChange={noop}
        id="workbook"
      />,
    );
    expect(screen.getByText('Excel or CSV')).toBeInTheDocument();
  });

  it('says no file fits, rather than throwing, when no link may be pasted', () => {
    render(
      <ImageField
        field={{
          kind: 'image',
          name: 'logo',
          conceptRef: 'brand.Logo',
          required: true,
          formats: (
            narrowFileFormats(
              [
                {
                  kind: 'image',
                  name: 'logo',
                  conceptRef: 'brand.Logo',
                  required: true,
                  formats: formatsForSite('image', ['svg']),
                  statedFormats: formatsForSite('image', ['svg']),
                },
              ],
              ['image/png'],
            )[0] as FileRunField
          ).formats,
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
