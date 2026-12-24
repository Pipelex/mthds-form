/**
 * A result's own views and what they are made of (docs/result-view.md, "A
 * view and its source"): a picture shown as the picture with its data one
 * toggle away, a text holding HTML formatted with its source one toggle away,
 * pages with their data one toggle away, an empty list on one line, the label
 * column sized to its labels, and a list of records inside a structure as a
 * table that scrolls.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {
  FileRunField,
  ListRunField,
  NumberRunField,
  ObjectRunField,
  TextRunField,
} from '../../core';
import { formatsForKind } from '../../core/file-formats';
import { DEFAULT_FIELD_STRINGS as s } from '../field-strings';
import { FormattedHtml, holdsHtml } from '../formatted-html';
import { ResultField, resultHeadsItself } from '../result-field';
import { FieldPresentationProvider } from '../field-presentation';
import { ResultEnvProvider } from '../result-env';
import { StuffViewer } from '../stuff-viewer';

afterEach(cleanup);

const text = (name: string): TextRunField => ({
  kind: 'text',
  name,
  conceptRef: 'native.Text',
  required: true,
});
const number = (name: string): NumberRunField => ({
  kind: 'number',
  name,
  conceptRef: 'native.Number',
  required: true,
  integer: false,
});
const image = (name: string): FileRunField => ({
  kind: 'image',
  name,
  conceptRef: 'native.Image',
  required: true,
  formats: formatsForKind('image'),
});
const object = (name: string, fields: ObjectRunField['fields']): ObjectRunField => ({
  kind: 'object',
  name,
  conceptRef: 'demo.Invoice',
  required: true,
  fields,
});
const list = (name: string, item: ListRunField['item']): ListRunField => ({
  kind: 'list',
  name,
  conceptRef: 'demo.Thing',
  required: true,
  item,
});

/** A document reader's part of a page, with the furniture a page carries. */
const PAGE_PART =
  '<p><strong>ARVO PACKAGING</strong><br>Unit 4, Example Park</p><h2>Invoice INV-0939</h2>' +
  '<table><tr><th>Item</th><th>Qty</th></tr><tr><td>AP-410</td><td>300</td></tr></table>' +
  '<!-- PageBreak --><figure><img alt="Company stamp" src="https://tracker.example/x.png">' +
  '<figcaption>Company stamp and signature</figcaption></figure>';

describe('holdsHtml', () => {
  it('reads a text that opens on an element and closes one as HTML', () => {
    expect(holdsHtml(PAGE_PART)).toBe(true);
    expect(holdsHtml('  <!-- PageHeader -->\n<table><tr><td>1</td></tr></table>')).toBe(true);
  });

  it('leaves Markdown, prose that mentions a tag, and a lone tag alone', () => {
    expect(holdsHtml('# Title\n\n<table><tr><td>1</td></tr></table>')).toBe(false);
    expect(holdsHtml('Use <br> to break a line.')).toBe(false);
    expect(holdsHtml('<p>never closed')).toBe(false);
    expect(holdsHtml('<name> is a placeholder</name>')).toBe(false);
  });

  it('leaves a Markdown page that opens on a figure or a table alone', () => {
    const page =
      '<!-- PageHeader="X" -->\n<figure><figcaption>Logo</figcaption></figure>\n\n# Invoice\n\n**Total**: 12 €';
    expect(holdsHtml(page)).toBe(false);
    expect(holdsHtml('<table><tr><td>1</td></tr></table>\n\n- first\n- second')).toBe(false);
    // What an element holds is the HTML's text, never Markdown.
    expect(holdsHtml('<p>Run it:</p><pre># not a heading\n- not a list</pre>')).toBe(true);
    expect(holdsHtml('<p>Signature: ________</p><table><tr><td>a</td></tr></table>')).toBe(true);
    expect(holdsHtml('<p>call __init__ here</p>')).toBe(true);
    expect(holdsHtml('<p>\n- note\n</p>')).toBe(true);
    expect(holdsHtml('<table\n  class="x"\n><tr><td>1</td></tr></table>')).toBe(true);
  });
});

describe('FormattedHtml', () => {
  it('draws headings, paragraphs, tables and figures, never a tag', () => {
    const { container } = render(<FormattedHtml html={PAGE_PART} />);
    expect(screen.getByRole('heading', { name: 'Invoice INV-0939' })).toBeTruthy();
    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Item' })).toBeTruthy();
    // A number is aligned right.
    expect(within(table).getByRole('cell', { name: '300' }).className).toContain('text-end');
    expect(container.textContent).toContain(s.htmlFigure('Company stamp and signature'));
    expect(container.textContent).not.toMatch(/<\/?[a-z]|PageBreak/);
  });

  it('runs nothing, loads nothing and copies no attribute', () => {
    const hostile =
      '<p onclick="alert(1)" style="color:red">Hello <a href="javascript:alert(1)">there</a></p>' +
      '<script>window.__ran = true</script><style>p{display:none}</style>' +
      '<img src="https://tracker.example/pixel.png" onerror="alert(1)"><iframe src="https://x.example"></iframe>';
    const { container } = render(<FormattedHtml html={hostile} />);
    expect(container.textContent).toBe('Hello there');
    expect(container.querySelector('script, style, img, iframe, a')).toBeNull();
    for (const element of Array.from(container.querySelectorAll('*'))) {
      for (const attribute of Array.from(element.attributes)) {
        expect(attribute.name).not.toMatch(/^on|^style$|^href$|^src$/);
      }
    }
    expect((window as unknown as { __ran?: boolean }).__ran).toBeUndefined();
  });
});

describe('a text holding HTML', () => {
  it('is formatted, with its source one toggle away', async () => {
    const { container } = render(<ResultField field={text('page_text')} value={PAGE_PART} />);
    expect(screen.getByRole('table')).toBeTruthy();
    const toggle = screen.getByRole('button', { name: s.showSource, pressed: false });
    await userEvent.click(toggle);
    expect(screen.queryByRole('table')).toBeNull();
    expect(container.querySelector('pre')!.textContent).toBe(PAGE_PART);
    // The same toggle, its name unchanged, now pressed.
    await userEvent.click(screen.getByRole('button', { name: s.showSource, pressed: true }));
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('in a list, shows each text under its number, with one toggle for all', async () => {
    render(<ResultField field={list('page_texts', text('item'))} value={[PAGE_PART, PAGE_PART]} />);
    expect(screen.getByRole('article', { name: s.textNumber(1) })).toBeTruthy();
    expect(screen.getByRole('article', { name: s.textNumber(2) })).toBeTruthy();
    expect(screen.getAllByRole('table')).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: s.showSource })).toHaveLength(1);
  });

  it('in a list, draws an item that holds no HTML as the text it is', () => {
    render(
      <ResultField field={list('page_texts', text('item'))} value={[PAGE_PART, '1. not a list']} />,
    );
    const second = screen.getByRole('article', { name: s.textNumber(2) });
    expect(within(second).queryByRole('list')).toBeNull();
    expect(second.textContent).toContain('1. not a list');
  });

  it('inside a structure, is formatted with no toggle of its own', () => {
    render(
      <ResultField
        field={object('invoice', [text('number'), text('body')])}
        value={{ number: 'INV-1', body: PAGE_PART }}
      />,
    );
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.queryByRole('button', { name: s.showSource })).toBeNull();
  });

  it('inside a structure, a list of them is formatted under its numbers, never chips of tags', () => {
    const { container } = render(
      <ResultField
        field={object('invoice', [text('number'), list('parts', text('item'))])}
        value={{ number: 'INV-1', parts: [PAGE_PART] }}
      />,
    );
    expect(screen.getByRole('article', { name: s.textNumber(1) })).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(container.textContent).not.toContain('<p>');
  });
});

describe('a picture result', () => {
  const picture = {
    url: 'https://files.example/page-1.png',
    caption: 'Invoice INV-0939, page 1',
    mime_type: 'image/png',
    width: 1240,
    height: 1754,
  };

  it('shows the picture with its facts, and its data one toggle away', async () => {
    const { container } = render(<ResultField field={image('page_image')} value={picture} />);
    expect(container.querySelector('img')).toBeTruthy();
    expect(container.querySelector('[data-image-facts]')!.textContent).toBe('PNG · 1240 × 1754 px');
    await userEvent.click(screen.getByRole('button', { name: s.showJson }));
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('group', { name: s.viewJson }).textContent).toContain('"width": 1240');
    await userEvent.click(screen.getByRole('button', { name: s.showPicture }));
    expect(container.querySelector('img')).toBeTruthy();
  });

  it('falls back to its data, saying so, when the picture cannot be loaded', () => {
    const { container } = render(<ResultField field={image('page_image')} value={picture} />);
    fireEvent.error(container.querySelector('img')!);
    expect(screen.getByRole('status').textContent).toBe(s.imageNotShown);
    expect(screen.getByRole('group', { name: s.viewJson })).toBeTruthy();
    expect(screen.queryByRole('button', { name: s.showJson })).toBeNull();
  });

  it('tries a new address again after the last one failed', () => {
    const { container, rerender } = render(
      <ResultField field={image('page_image')} value={picture} />,
    );
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    rerender(
      <ResultField
        field={image('page_image')}
        value={{ ...picture, url: 'https://files.example/page-1.png?signed=2' }}
      />,
    );
    expect(container.querySelector('img')).toBeTruthy();
    expect(screen.getByRole('button', { name: s.showJson })).toBeTruthy();
  });

  it('tries again when the host re-signs the same picture', () => {
    const stored = { ...picture, url: 'pipelex-storage://page-1.png' };
    const { container, rerender } = render(
      <ResultEnvProvider resolveUrl={() => '/files/page-1.png?signed=1'}>
        <ResultField field={image('page_image')} value={stored} />
      </ResultEnvProvider>,
    );
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    rerender(
      <ResultEnvProvider resolveUrl={() => '/files/page-1.png?signed=2'}>
        <ResultField field={image('page_image')} value={stored} />
      </ResultEnvProvider>,
    );
    expect(container.querySelector('img')).toBeTruthy();
  });
});

describe('a structure', () => {
  const invoice = object('invoice', [
    text('number'),
    list('lines', object('line', [text('description'), number('amount')])),
    list('credit_notes', text('note')),
  ]);
  const value = {
    number: 'INV-0939',
    lines: [{ description: 'Double-wall carton 60 × 40 × 40', amount: 570 }],
    credit_notes: [],
  };

  it('sizes its label column to its labels, from 72px up to 200px', () => {
    const { container } = render(<ResultField field={invoice} value={value} />);
    const grid = container.querySelector('.grid')!;
    expect(grid.className).toContain('grid-cols-[fit-content(200px)_minmax(0,1fr)]');
    expect(screen.getByText('number').closest('.min-w-18')).toBeTruthy();
  });

  it('draws an empty list on its label line, and its records as a table that scrolls', () => {
    const { container } = render(
      <ResultEnvProvider tableLayout="stack">
        <StuffViewer field={invoice} value={value} />
      </ResultEnvProvider>,
    );
    expect(container.querySelector('[data-empty-list]')!.textContent).toContain(s.itemsCount(0));
    // The host asked for tables that fit their box; inside a structure, it scrolls.
    const lines = screen.getByRole('group', { name: 'Lines' });
    expect(lines.className).not.toContain('@container');
    expect(lines.getAttribute('tabindex')).toBe('0');
    // And says which side hides more.
    expect(lines.parentElement!.querySelector('[data-scroll-shadow="end"]')).toBeTruthy();
  });
});

const page = (name: string): ObjectRunField => ({
  kind: 'object',
  name,
  conceptRef: 'native.Page',
  required: true,
  fields: [],
});

describe('pages', () => {
  it('an empty list of them offers no toggle, since there is nothing to show as JSON', () => {
    render(<ResultField field={list('pages', page('item'))} value={[]} />);
    expect(screen.queryByRole('button', { name: s.showJson })).toBeNull();
    expect(document.querySelector('[data-empty-list]')).toBeTruthy();
  });

  it('a page with nothing in it reads as one dash', () => {
    const { container } = render(
      <ResultField field={page('page')} value={{ text_and_images: { images: [] } }} hideLabel />,
    );
    expect(screen.getAllByText(s.resultAbsent)).toHaveLength(1);
    expect(screen.queryByText(s.textAndImages)).toBeNull();
    expect(screen.queryByText(s.pageImages)).toBeNull();
    expect(container.querySelector('[data-empty-list]')).toBeNull();
  });
});

describe('a text holding HTML that opens on its own heading', () => {
  const summary = '<h2>Executive summary</h2><p>Revenue grew.</p>';

  it('in app, says its label rather than drawing it over the heading', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <ResultField field={text('executive_summary')} value={summary} />
      </FieldPresentationProvider>,
    );
    // Drawn once, by the heading; the label is said to a screen reader only.
    const drawn = screen.getAllByText('Executive summary').filter((el) => !el.closest('.sr-only'));
    expect(drawn.map((el) => el.tagName)).toEqual(['H2']);
    expect(screen.getByRole('heading', { name: 'Executive summary' })).toBeTruthy();
    expect(resultHeadsItself(text('executive_summary'), summary, 'app')).toBe(true);
  });

  it('in studio, keeps its label, which is the identifier there', () => {
    render(<ResultField field={text('executive_summary')} value={summary} />);
    expect(screen.getByText('executive_summary')).toBeTruthy();
    expect(resultHeadsItself(text('executive_summary'), summary, 'studio')).toBe(false);
  });
});
