/**
 * The arms the result view keys by concept for a reader: a page of an
 * extracted document, a judge's verdict, a search's answer with its sources,
 * a composite's members, and the
 * rules that keep an app's result free of a builder's chrome (a long text set
 * as Markdown, no "Output" title, no second count).
 *
 * Each case renders a committed descriptor with the payload a real run
 * returned, through the exported lookups a host uses, and checks both
 * presentations: `app` changes, and `studio` keeps what a builder reads.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import type {
  ObjectRunField,
  OutputForm,
  PipeIOContracts,
  RunField,
  TextRunField,
} from '../../core';
import { getPipeIOContract } from '../../core/contracts';
import { buildResultField } from '../../core/derive';
import { getPipeOutputForm } from '../../core/output-form';
import * as composites from '../../__stories__/_generated/composites';
import { PAYLOADS as COMPOSITE_PAYLOADS } from '../../__stories__/_generated/composites.payloads';
import * as results from '../../__stories__/_generated/results';
import { PAYLOADS as RESULT_PAYLOADS } from '../../__stories__/_generated/results.payloads';
import * as verdicts from '../../__stories__/_generated/verdicts';
import { PAYLOADS as VERDICT_PAYLOADS } from '../../__stories__/_generated/verdicts.payloads';
import * as search from '../../__stories__/_generated/search';
import { CITATIONS, SEARCH_RESULT, listedTwice } from '../../__stories__/outputs/search-payloads';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';
import { DEFAULT_FIELD_STRINGS, FieldStringsProvider } from '../field-strings';
import { DEFAULT_IMG_SRC } from '../html-frame';
import { ResultEnvProvider } from '../result-env';
import { ResultField } from '../result-field';
import { ResultRoot } from '../result-location';
import { StuffViewer } from '../stuff-viewer';

const s = DEFAULT_FIELD_STRINGS;

function fieldOf(
  generated: { CONTRACTS: PipeIOContracts; OUTPUT_FORM: OutputForm },
  domain: string,
  code: string,
): RunField {
  const descriptor = getPipeOutputForm(generated.OUTPUT_FORM, domain, code);
  const contract = getPipeIOContract(generated.CONTRACTS, domain, code);
  if (!descriptor || !contract) throw new Error(`No fixture for ${domain}.${code}`);
  return buildResultField(descriptor, contract.output.json_schema);
}

function inPresentation(presentation: FieldPresentation, node: React.ReactNode) {
  return render(
    <FieldPresentationProvider presentation={presentation}>{node}</FieldPresentationProvider>,
  );
}

/** The panel a host mounts, unnamed, as a method app's result page mounts it. */
function panel(presentation: FieldPresentation, field: RunField, value: unknown, name?: string) {
  return inPresentation(
    presentation,
    <StuffViewer field={field} value={value} {...(name ? { name } : {})} />,
  );
}

const PRESENTATIONS = ['studio', 'app'] as const satisfies FieldPresentation[];

/** One directive's source list, out of a policy's text. */
function directive(policy: string, name: string): string {
  const found = policy
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name} `));
  return found === undefined ? '' : found.slice(name.length + 1).trim();
}

/**
 * Whether a source list admits a URL, for the expressions the frame's policies
 * use: `'self'`, a scheme such as `data:` or `https:`, and a host. Enough to
 * read those policies, not a policy engine. The frame is same-origin with the
 * host's page, which `self` stands for, and a relative URL resolves against it.
 */
function sourceListAllows(sources: string, url: string, self = 'https://host.example'): boolean {
  const target = new URL(url, `${self}/result`);
  return sources
    .split(/\s+/)
    .filter((source) => source !== '')
    .some((source) => {
      if (source === "'self'") return target.origin === self;
      if (source.startsWith("'")) return false;
      if (/^[a-z][a-z0-9+.-]*:$/i.test(source)) return target.protocol === source.toLowerCase();
      return target.host === source;
    });
}

// ─── native.Page ─────────────────────────────────────────────────────────────

describe('a native.Page[] result', () => {
  const pages = fieldOf(results, 'results', 'page_result');
  const payload = RESULT_PAYLOADS['results.page_result'] as { items: Record<string, unknown>[] };
  const pageViewName = (
    (payload.items[0]?.page_view as { url: string }).url.split('/').pop() ?? ''
  ).trim();

  for (const presentation of PRESENTATIONS) {
    it(`draws each page as a document, its table as a table, in ${presentation}`, () => {
      const { container } = panel(presentation, pages, payload);
      // One captioned page per page.
      expect(screen.getAllByRole('article', { name: s.pageNumber(1) })).toHaveLength(
        payload.items.length,
      );
      // The text is typeset: its Markdown heading is a heading.
      expect(screen.getByRole('heading', { name: 'The Solar System: An Overview' })).toBeTruthy();
      // The extractor's table is a table, named by its caption, with its header row.
      const scroller = screen.getByRole('group', { name: /^Table 1:/ });
      const table = within(scroller).getByRole('table');
      expect(within(table).getByRole('columnheader', { name: 'Planet' })).toBeTruthy();
      expect(within(table).getByRole('cell', { name: 'Mercury' })).toBeTruthy();
      // No tag, no comment, and no record of the page's members.
      expect(container.textContent).not.toMatch(/<\/?t[rdh]\b|<table|<!--|PageNumber/);
      expect(container.textContent).not.toContain('raw_html');
      // The page's own headings: its text and images, beside its picture.
      expect(container.textContent).toContain(s.textAndImages);
      expect(container.textContent).not.toContain('text_and_images');
    });
  }

  it("shows the page view to a builder, under the method's own name for it", () => {
    const { container } = panel('studio', pages, payload);
    expect(container.textContent).toContain('page_view');
    expect(container.textContent).toContain(pageViewName);
  });

  it("shows the page view beside an app's page that has text, under its caption", () => {
    const { container } = panel('app', pages, payload);
    expect(container.textContent).toContain(s.pageView);
    // A stored picture no resolver answers is its file's reference.
    expect(container.textContent).toContain(pageViewName);
  });

  it('shows the page view in an app when the extractor found nothing else', () => {
    const blank = [{ ...payload.items[0], text_and_images: { text: { text: '' }, images: [] } }];
    const { container } = panel('app', pages, blank);
    expect(container.textContent).toContain(pageViewName);
  });

  it('falls back to the page view in an app when the text is only comments', () => {
    const commentsOnly = [
      {
        ...payload.items[0],
        text_and_images: { text: { text: '<!-- PageNumber="1" -->\n' }, images: [] },
      },
    ];
    const { container } = panel('app', pages, commentsOnly);
    expect(container.textContent).toContain(pageViewName);
    // Without a page view, it is a page with nothing in it, said as such.
    const { container: bare } = panel('app', pages, [
      { text_and_images: { text: { text: '<!-- PageNumber="1" -->' }, images: [] } },
    ]);
    expect(within(bare).getByText(s.resultAbsentDescription)).toBeTruthy();
  });

  for (const presentation of PRESENTATIONS) {
    it(`frames a page's raw HTML when it has no text, and never injects it, in ${presentation}`, () => {
      const rawOnly = [
        { text_and_images: { text: null, images: [], raw_html: '<h1>Fetched page</h1>' } },
      ];
      const { container } = panel(presentation, pages, rawOnly);
      const frame = container.querySelector('iframe');
      expect(frame?.getAttribute('sandbox')).not.toContain('allow-scripts');
      expect(frame?.getAttribute('srcdoc')).toContain('<h1>Fetched page</h1>');
      expect(container.querySelector('h1')).toBeNull();
      expect(container.textContent).not.toContain(s.resultAbsentDescription);
    });
  }

  it("frames a page's raw HTML under a policy that loads nothing from the network", () => {
    // A fetched page's own pictures: a relative one, which would be fetched
    // from the host's origin with its cookies, and a third party's.
    const relative = '/account/avatar.png';
    const remote = 'https://tracker.example/pixel.gif';
    const rawOnly = [
      {
        text_and_images: {
          text: null,
          images: [],
          raw_html: `<p>Fetched</p><img src="${relative}"><noscript><img src="${remote}"></noscript>`,
        },
      },
    ];
    const { container } = panel('app', pages, rawOnly);
    const frame = new DOMParser().parseFromString(
      container.querySelector('iframe')!.getAttribute('srcdoc')!,
      'text/html',
    );
    const policy =
      frame.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ??
      '';
    const images = directive(policy, 'img-src');
    const fonts = directive(policy, 'font-src');
    expect(images).toBe('data:');
    expect(fonts).toBe('data:');
    for (const url of [relative, remote]) {
      expect(sourceListAllows(images, url)).toBe(false);
      expect(sourceListAllows(fonts, url)).toBe(false);
    }
    expect(sourceListAllows(images, 'data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    // The reading is not vacuous: a method's own page, under the default,
    // loads both.
    for (const url of [relative, remote]) expect(sourceListAllows(DEFAULT_IMG_SRC, url)).toBe(true);
    expect(frame.querySelector('meta[name="referrer"]')?.getAttribute('content')).toBe(
      'no-referrer',
    );
  });

  it('leaves the raw HTML out of a page that has text', () => {
    const withText = [
      {
        text_and_images: { text: { text: 'The text' }, images: [], raw_html: '<h1>Fetched</h1>' },
      },
    ];
    const { container } = panel('app', pages, withText);
    expect(screen.getByText('The text')).toBeTruthy();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('names an uncaptioned extracted table with the strings', () => {
    const page = [
      {
        text_and_images: { text: { text: '<table><tr><td>a</td></tr></table>' }, images: [] },
      },
    ];
    render(
      <FieldStringsProvider locale="fr">
        <StuffViewer field={pages} value={page} />
      </FieldStringsProvider>,
    );
    expect(screen.getByRole('group', { name: 'Tableau' })).toBeTruthy();
  });
});

// ─── Verdicts ────────────────────────────────────────────────────────────────

describe('a verdict', () => {
  const yesNo = fieldOf(verdicts, 'verdicts', 'yes_no_verdict');
  const rating = fieldOf(verdicts, 'verdicts', 'rating_verdict');
  const choice = fieldOf(verdicts, 'verdicts', 'choice_verdict');
  const payloadOf = (code: string) =>
    VERDICT_PAYLOADS[`verdicts.${code}`] as Record<string, unknown>;

  it('is one large answer and its measure in an app', () => {
    const value = payloadOf('yes_no_verdict');
    const { container } = panel('app', yesNo, value);
    expect(screen.getByText(value.yes_no ? s.yes : s.no).className).toContain('text-[22px]');
    expect(screen.getByText(s.yesProbability(value.probability as number))).toBeTruthy();
    // Not a record of its measures, and not titled "Output".
    expect(container.textContent).not.toMatch(/Yes no|Probability:|Output/);
  });

  it("stays large under the panel's own title, when the host names it", () => {
    const value = payloadOf('yes_no_verdict');
    panel('app', yesNo, value, 'eligibility');
    expect(screen.getByText('Eligibility')).toBeTruthy();
    expect(screen.getByText(value.yes_no ? s.yes : s.no).className).toContain('text-[22px]');
  });

  it('reads a rating by the name of its level, and a choice in words', () => {
    const rated = payloadOf('rating_verdict');
    panel('app', rating, rated);
    expect(screen.getByText(rated.label as string)).toBeTruthy();
    expect(screen.getByText(s.verdictConfidence(rated.confidence as number))).toBeTruthy();

    const chosen = payloadOf('choice_verdict');
    const { container } = panel('app', choice, chosen);
    expect(within(container).getByText('Billing')).toBeTruthy();
    expect(
      within(container).getByText(s.verdictConfidence(chosen.confidence as number)),
    ).toBeTruthy();
  });

  it('counts an unnamed level from one', () => {
    panel('app', rating, { level: 1 });
    expect(screen.getByText(s.ratingLevel(2))).toBeTruthy();
    expect(screen.queryByText(/Confidence/)).toBeNull();
  });

  it('stays the record a builder checks a judge against in studio', () => {
    const value = payloadOf('yes_no_verdict');
    const { container } = panel('studio', yesNo, value);
    expect(container.textContent).toContain('yes_no');
    expect(container.textContent).toContain('probability');
    expect(screen.queryByText(s.yesProbability(value.probability as number))).toBeNull();
  });

  it('falls back to the record when the value is not the model its concept states', () => {
    const { container } = panel('app', choice, { confidence: 0.4 });
    expect(container.textContent).toContain('Confidence');
    expect(container.textContent).toContain('0.4');
  });

  it('reads the older single-member YesNo, a boolean, the same way', () => {
    const field = fieldOf(results, 'results', 'yes_no_result');
    const value = RESULT_PAYLOADS['results.yes_no_result'] as { yes_no: boolean };
    panel('app', field, value);
    expect(screen.getByText(value.yes_no ? s.yes : s.no).className).toContain('text-[22px]');
  });

  it('is named by its answer in a table cell, and drawn per line in a list, in an app', () => {
    const verdict = yesNo as ObjectRunField;
    const review: ObjectRunField = {
      kind: 'object',
      name: 'item',
      conceptRef: 'demo.Review',
      required: true,
      fields: [
        { kind: 'text', name: 'clause', conceptRef: 'native.Text', required: true },
        { ...verdict, name: 'compliant' },
      ],
    };
    const reviews: RunField = { ...review, kind: 'list', name: 'output', item: review };
    inPresentation(
      'app',
      <ResultField
        field={reviews}
        value={[{ clause: 'Termination', compliant: { yes_no: false, probability: 0.1 } }]}
      />,
    );
    expect(screen.getByRole('cell', { name: s.no })).toBeTruthy();

    const verdictList: RunField = { ...verdict, kind: 'list', item: verdict };
    const { container } = inPresentation(
      'app',
      <ResultField field={verdictList} value={[{ yes_no: true }, { yes_no: false }]} />,
    );
    expect(within(container).getByText(s.yes).className).toContain('text-[15px]');
    expect(within(container).getByText(s.no)).toBeTruthy();
    expect(container.querySelector('table')).toBeNull();
  });

  it('is drawn at a value size when mounted on its own, as a generative layout mounts a subtree', () => {
    // At depth 0 and without its label, as the result hatch mounts a part of a
    // result: the size is for the whole result a panel shows, not for depth 0.
    const value = payloadOf('yes_no_verdict');
    inPresentation(
      'app',
      <ResultRoot baseName="output" path={['output', 'compliant']}>
        <ResultField field={yesNo} value={value} hideLabel />
      </ResultRoot>,
    );
    expect(screen.getByText(value.yes_no ? s.yes : s.no).className).toContain('text-[15px]');
  });

  it('speaks French where the host does', () => {
    const value = payloadOf('yes_no_verdict');
    render(
      <FieldPresentationProvider presentation="app">
        <FieldStringsProvider locale="fr">
          <StuffViewer field={yesNo} value={value} />
        </FieldStringsProvider>
      </FieldPresentationProvider>,
    );
    expect(screen.getByText(value.yes_no ? 'Oui' : 'Non')).toBeTruthy();
    expect(screen.getByText(/^Probabilité du oui/)).toBeTruthy();
  });
});

describe('a search result', () => {
  const field = fieldOf(search, 'search', 'search_result');

  // A clipboard, so a copy control that is drawn is found: without one it
  // draws nothing, and "no copy of a source's address" would hold vacuously.
  beforeEach(() => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is the answer typeset and its sources as links in an app, never as files', () => {
    // A real search's answer: a list with emphasis, citations in runs.
    const { container } = panel('app', field, SEARCH_RESULT);
    // The Markdown is typeset, not printed.
    expect(container.querySelector('li strong')).not.toBeNull();
    expect(container.textContent).not.toMatch(/\*\*/);
    // Each citation links to the source it counts to, from one as listed: in
    // `[2][3][9]`, the ninth.
    const { sources } = SEARCH_RESULT;
    expect(screen.getAllByRole('link', { name: '[2]' })[0]?.getAttribute('href')).toBe(
      sources[1]?.url,
    );
    expect(screen.getByRole('link', { name: '[9]' }).getAttribute('href')).toBe(sources[8]?.url);
    // The sources, each a link to its page with its site's name, the page
    // listed twice once.
    const { copy } = listedTwice();
    const list = screen.getByRole('list', { name: s.searchSources });
    const links = within(list).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      sources.filter((_, index) => index + 1 !== copy).map((source) => source.url),
    );
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
    const first = new URL(sources[0]?.url ?? '').hostname;
    expect(first.startsWith('www.')).toBe(true);
    expect(within(list).getAllByText(first.slice('www.'.length)).length).toBeGreaterThan(0);
    // No file chrome: no download of a source, no copy of its address.
    expect(screen.queryByRole('button', { name: /^Download ./ })).toBeNull();
    expect(screen.queryByRole('button', { name: s.copyUrl })).toBeNull();
    // Not a record of its members, and not titled "Output".
    expect(container.textContent).not.toMatch(/Answer|Output/);
  });

  it('lists a source once, marked with every citation that names it', () => {
    // The real run lists one page twice, with `www.` and without.
    const { kept, copy } = listedTwice();
    panel('app', field, SEARCH_RESULT);
    const list = screen.getByRole('list', { name: s.searchSources });
    expect(within(list).getAllByRole('listitem')).toHaveLength(SEARCH_RESULT.sources.length - 1);
    expect(within(list).getByText(`[${kept}][${copy}]`)).toBeTruthy();
    const first = SEARCH_RESULT.sources[kept - 1]?.url;
    const citations = screen.getAllByRole('link', { name: `[${kept}]` });
    expect(citations.length).toBeGreaterThan(0);
    for (const citation of citations) expect(citation.getAttribute('href')).toBe(first);
  });

  it('shows an address that is not a web one as text, and links neither it nor its citation', () => {
    panel('app', field, {
      answer: 'See [1].',
      sources: [{ url: 'javascript:alert(1)', title: 'Not a page' }],
    });
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.getByText('Not a page')).toBeTruthy();
  });

  it('offers the answer to copy, as written', () => {
    panel('app', field, SEARCH_RESULT);
    expect(screen.getByRole('button', { name: s.copyText })).toBeTruthy();
  });

  it('draws an empty answer as an absence and still lists the sources', () => {
    const { container } = panel('app', field, { ...SEARCH_RESULT, answer: '' });
    expect(container.textContent).toContain(s.resultAbsentDescription);
    expect(screen.getByRole('list', { name: s.searchSources })).toBeTruthy();
  });

  it('stays the record a builder checks a search against in studio', () => {
    const { container } = panel('studio', field, SEARCH_RESULT);
    expect(container.textContent).toContain('answer');
    expect(container.textContent).toContain('sources');
    expect(screen.queryByRole('list', { name: s.searchSources })).toBeNull();
    expect(screen.queryByRole('link', { name: '[2]' })).toBeNull();
  });

  it('falls back to the record when the value is not the model its concept states', () => {
    const { container } = panel('app', field, { answer: 'An answer', sources: 'none' });
    expect(screen.queryByRole('list', { name: s.searchSources })).toBeNull();
    expect(container.textContent).toContain('An answer');
  });

  it('speaks French where the host does', () => {
    render(
      <FieldPresentationProvider presentation="app">
        <FieldStringsProvider locale="fr">
          <StuffViewer field={field} value={SEARCH_RESULT} />
        </FieldStringsProvider>
      </FieldPresentationProvider>,
    );
    // The heading reads `Sources` in both locales, so it cannot show the
    // locale applies; the answer's copy control is worded differently in each.
    expect(screen.getByRole('list', { name: 'Sources' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copier le texte' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: s.copyText })).toBeNull();
  });

  describe('a list of them', () => {
    // A plural node's concept is its element's, so the list states
    // `native.SearchResult` and its item is the search.
    const searches: RunField = {
      kind: 'list',
      name: 'output',
      conceptRef: 'native.SearchResult',
      required: true,
      item: field,
    };
    const second = { answer: 'A second search, citing [2].', sources: SEARCH_RESULT.sources };
    const value = [SEARCH_RESULT, second];

    it('draws each search by its arm in an app, never as a row of a table', () => {
      const { container } = panel('app', searches, value);
      expect(container.querySelector('table')).toBeNull();
      // Each search lists its own sources, deduplicated.
      const lists = screen.getAllByRole('list', { name: s.searchSources });
      expect(lists).toHaveLength(value.length);
      for (const list of lists) {
        expect(within(list).getAllByRole('listitem')).toHaveLength(
          SEARCH_RESULT.sources.length - 1,
        );
      }
      // And each answer's citations link to its sources: every `[2]` the real
      // answer writes, and the second answer's one.
      const cited = screen.getAllByRole('link', { name: '[2]' });
      expect(cited).toHaveLength(CITATIONS.filter((citation) => citation === 2).length + 1);
      for (const link of cited) {
        expect(link.getAttribute('href')).toBe(SEARCH_RESULT.sources[1]?.url);
      }
    });

    it('stays a table for a builder in studio', () => {
      const { container } = panel('studio', searches, value);
      expect(container.querySelector('table')).not.toBeNull();
      expect(screen.queryByRole('list', { name: s.searchSources })).toBeNull();
      expect(screen.queryByRole('link', { name: '[2]' })).toBeNull();
    });
  });
});

// ─── Long text ───────────────────────────────────────────────────────────────

describe('a long text value', () => {
  const text = (name: string): TextRunField => ({
    kind: 'text',
    name,
    conceptRef: 'native.Text',
    required: true,
  });
  const memo: ObjectRunField = {
    kind: 'object',
    name: 'output',
    conceptRef: 'demo.Memo',
    required: true,
    fields: [text('subject'), text('body')],
  };
  const long = 'First line with **bold** words.\n\n- one\n- two';
  const value = { subject: 'Quarterly review', body: long };

  it('is typeset as Markdown at full width in an app, and a short one stays plain', () => {
    const { container } = inPresentation('app', <ResultField field={memo} value={value} />);
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelectorAll('li')).toHaveLength(2);
    // The long value took the full-width branch, the short one stayed beside its label.
    expect(screen.getByText('Body').closest('.col-span-2')).toBeTruthy();
    expect(screen.getByText('Quarterly review').closest('.col-span-2')).toBeNull();
  });

  it('is the source a builder wrote in studio', () => {
    const { container } = inPresentation('studio', <ResultField field={memo} value={value} />);
    expect(container.querySelector('strong')).toBeNull();
    expect(container.textContent).toContain('**bold**');
  });

  it('counts as long past one cell line, without a line break', () => {
    const sentence = `${'A sentence of plain words, '.repeat(4)}*ending*.`;
    const { container } = inPresentation(
      'app',
      <ResultField field={text('output')} value={sentence} hideLabel />,
    );
    expect(container.querySelector('em')?.textContent).toBe('ending');
    const { container: short } = inPresentation(
      'app',
      <ResultField field={text('output')} value="A *short* one" hideLabel />,
    );
    expect(short.querySelector('em')).toBeNull();
  });
});

// ─── A text that heads itself ────────────────────────────────────────────────

describe('a typeset text that opens with a heading of its own', () => {
  const text = (name: string, kind: 'text' | 'prose' = 'text'): RunField => ({
    kind,
    name,
    conceptRef: kind === 'prose' ? 'demo.Memo' : 'native.Text',
    required: true,
  });
  const record = (child: RunField): ObjectRunField => ({
    kind: 'object',
    name: 'output',
    conceptRef: 'demo.Review',
    required: true,
    fields: [text('supplier'), child],
  });
  const headed = '## Invoice review\n\nHold for review: the supplier is new.';
  const unheaded = 'Hold for review: the supplier is new.\n\n## Why\n\nIt is new.';

  // A clipboard, so the copy control is drawn: without one it draws nothing.
  beforeEach(() => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** The element a field's label is drawn in, by its words. */
  const labelOf = (words: string) => screen.getByText(words, { selector: 'span' });

  it('still says the description its hidden label would have shown', () => {
    inPresentation(
      'app',
      <ResultField
        field={record({ ...text('memo'), description: 'Why the invoice is held' })}
        value={{ supplier: 'Acme', memo: headed }}
      />,
    );
    expect(labelOf('Memo: Why the invoice is held').className).toContain('sr-only');
  });

  for (const kind of ['text', 'prose'] as const) {
    it(`is named by its heading in an app, its ${kind} label said but not drawn`, () => {
      inPresentation(
        'app',
        <ResultField
          field={record(text('memo', kind))}
          value={{ supplier: 'Acme', memo: headed }}
        />,
      );
      expect(screen.getByRole('heading', { name: 'Invoice review' })).toBeTruthy();
      expect(labelOf('Memo').className).toContain('sr-only');
      // The other fields keep their labels, and the text keeps its copy control.
      expect(labelOf('Supplier').className).not.toContain('sr-only');
      expect(screen.getAllByRole('button', { name: s.copyText }).length).toBeGreaterThan(0);
    });
  }

  it('keeps its label over a text whose heading comes later', () => {
    inPresentation(
      'app',
      <ResultField field={record(text('memo'))} value={{ supplier: 'Acme', memo: unheaded }} />,
    );
    expect(labelOf('Memo').className).not.toContain('sr-only');
  });

  it('keeps its label in studio, where it is the identifier', () => {
    inPresentation(
      'studio',
      <ResultField
        field={record(text('memo', 'prose'))}
        value={{ supplier: 'Acme', memo: headed }}
      />,
    );
    expect(labelOf('memo').className).not.toContain('sr-only');
  });

  it('floats the copy control beside the text when no label is drawn', () => {
    const { container } = inPresentation(
      'app',
      <ResultField field={text('output', 'prose')} value={headed} hideLabel />,
    );
    const copy = screen.getByRole('button', { name: s.copyText });
    expect(copy.parentElement?.className).toContain('float-right');
    // Before the text, so its first lines run beside the control.
    const heading = screen.getByRole('heading', { name: 'Invoice review' });
    expect(copy.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.firstElementChild?.className).toContain('flow-root');
  });
});

// ─── The panel's title and count ─────────────────────────────────────────────

describe("an app's result panel", () => {
  const risks = fieldOf(composites, 'composites', 'risks_part');
  const items = (COMPOSITE_PAYLOADS['composites.launch_report'] as { main_risks: unknown[] })
    .main_risks;

  it('draws no "Output" title and no count of its own', () => {
    const { container } = panel('app', risks, items);
    expect(container.textContent).not.toContain('Output');
    expect(container.textContent).not.toContain(s.itemsCount(items.length));
  });

  it("draws the host's name when it gives one, and the count under it", () => {
    // The panel heads the result itself, with a title that says no count, so
    // the list keeps its own.
    const { container } = panel('app', risks, items, 'main_risks');
    expect(screen.getByText('Main risks')).toBeTruthy();
    expect(container.textContent).toContain(s.itemsCount(items.length));
  });

  it('keeps both for a builder', () => {
    const { container } = panel('studio', risks, items);
    expect(screen.getByText('output')).toBeTruthy();
    expect(container.textContent).toContain(s.itemsCount(items.length));
  });

  it('keeps the count of a list mounted on its own, as a generative layout mounts a subtree', () => {
    // At depth 0 and without its label, as the result hatch mounts a nested
    // list: no host heading says how many there are, so the list does.
    const { container } = inPresentation(
      'app',
      <ResultRoot baseName="report" path={['report', 'main_risks']}>
        <ResultField field={risks} value={items} hideLabel />
      </ResultRoot>,
    );
    expect(container.textContent).toContain(s.itemsCount(items.length));
  });
});

// ─── native.Composite ────────────────────────────────────────────────────────

describe('a native.Composite result', () => {
  const report = fieldOf(composites, 'composites', 'launch_report');
  const value = COMPOSITE_PAYLOADS['composites.launch_report'] as {
    main_risks: { risk: string; likelihood: string }[];
    cover_picture: { url: string };
  };
  const served = '/figure_1.jpg';
  const resolveUrl = (url: string) => (url === value.cover_picture.url ? served : undefined);

  it('names its members in words, draws the picture and tabulates the records, in an app', () => {
    const { container } = inPresentation(
      'app',
      <ResultEnvProvider resolveUrl={resolveUrl}>
        <StuffViewer field={report} value={value} />
      </ResultEnvProvider>,
    );
    for (const name of ['Executive summary', 'Main risks', 'Cover picture']) {
      expect(screen.getByText(name)).toBeTruthy();
    }
    expect(container.querySelector(`img[src="${served}"]`)).toBeTruthy();
    // A member's picture has no Download of its own, where the same picture as
    // a result has one.
    const member = screen.getByText('Cover picture').parentElement!;
    expect(within(member).queryAllByRole('button', { name: /download/i })).toHaveLength(0);
    const { container: alone } = inPresentation(
      'app',
      <ResultEnvProvider resolveUrl={resolveUrl}>
        <StuffViewer
          field={fieldOf(composites, 'composites', 'cover_part')}
          value={value.cover_picture}
        />
      </ResultEnvProvider>,
    );
    // The file's own control, named after the file, beside the panel's Download.
    expect(within(alone).getAllByRole('button', { name: /^Download \S/ }).length).toBeGreaterThan(
      0,
    );
    const scroller = screen.getByRole('group', { name: 'Main risks' });
    const table = within(scroller).getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Risk' })).toBeTruthy();
    expect(within(table).getByRole('columnheader', { name: 'Likelihood' })).toBeTruthy();
    expect(within(table).getAllByRole('row')).toHaveLength(value.main_risks.length + 1);
    expect(within(table).getByText(value.main_risks[0]!.risk)).toBeTruthy();
    expect(container.textContent).not.toContain('{');
  });

  it('names its members and columns as the method wrote them in studio', () => {
    inPresentation('studio', <StuffViewer field={report} value={value} />);
    for (const name of ['executive_summary', 'main_risks', 'cover_picture']) {
      expect(screen.getByText(name)).toBeTruthy();
    }
    const table = within(screen.getByRole('group', { name: 'main_risks' })).getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'likelihood' })).toBeTruthy();
  });

  it.each([
    ['studio', 'line_items'],
    ['app', 'Line items'],
  ] as const)(
    'names a table nested in a cell as its column is headed, in %s',
    (presentation, name) => {
      // A list of structures inside a list of structures: the inner table's
      // group reads as the header above it, as written for a builder and in
      // words for an app's reader, never in words for both.
      inPresentation(
        presentation,
        <StuffViewer
          field={report}
          value={{ orders: [{ customer: 'Acme', line_items: [{ sku: 'A-1', quantity: 2 }] }] }}
        />,
      );
      const outer = within(
        screen.getByRole('group', { name: presentation === 'app' ? 'Orders' : 'orders' }),
      );
      expect(outer.getByRole('columnheader', { name })).toBeTruthy();
      expect(outer.getByRole('group', { name })).toBeTruthy();
    },
  );

  it('typesets a member that is a bare Markdown string, rather than reading it as a date', () => {
    const { container } = inPresentation(
      'app',
      <StuffViewer
        field={report}
        value={{ ...value, executive_summary: '## Launch\n\nThe launch is **on track**.' }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Launch' })).toBeTruthy();
    expect(container.querySelector('strong')?.textContent).toBe('on track');
    expect(container.textContent).not.toContain('## Launch');
  });

  it("says a member's name without drawing it over a text that opens with its own heading", () => {
    // The run's summary opens with "Launch Executive Summary", which names it:
    // "Executive summary" set over it read as the same title twice.
    inPresentation('app', <StuffViewer field={report} value={value} />);
    expect(screen.getByRole('heading', { name: 'Launch Executive Summary' })).toBeTruthy();
    expect(screen.getByText('Executive summary').className).toContain('sr-only');
    // A member that is not a text keeps its name drawn.
    expect(screen.getByText('Main risks').className).not.toContain('sr-only');
    // A text with no heading of its own keeps it too.
    cleanup();
    inPresentation(
      'app',
      <StuffViewer field={report} value={{ ...value, executive_summary: 'On **track**.' }} />,
    );
    expect(screen.getByText('Executive summary').className).not.toContain('sr-only');
  });

  it("draws every member's name for a builder", () => {
    inPresentation('studio', <StuffViewer field={report} value={value} />);
    expect(screen.getByText('executive_summary').className).not.toContain('sr-only');
  });

  it('names the picture rather than painting it when nothing resolves its reference', () => {
    const { container } = inPresentation('app', <StuffViewer field={report} value={value} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain(value.cover_picture.url.split('/').pop());
  });

  it('reads each real member as the content model it is', () => {
    const { container } = inPresentation(
      'app',
      <ResultEnvProvider resolveUrl={resolveUrl}>
        <StuffViewer field={report} value={value} />
      </ResultEnvProvider>,
    );
    // The summary's text is typeset, the picture painted, the risks tabulated.
    expect(screen.getByRole('heading', { name: 'Launch Executive Summary' })).toBeTruthy();
    expect(container.querySelector(`img[src="${served}"]`)).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Main risks' })).toBeTruthy();
  });

  /** The table a member that is a list of records is drawn as, by its rows' cell texts. */
  function memberTable(member: unknown[]): string[][] {
    inPresentation('app', <StuffViewer field={report} value={{ ...value, ledger: member }} />);
    const table = within(screen.getByRole('group', { name: 'Ledger' })).getByRole('table');
    return within(table)
      .getAllByRole('row')
      .map((row) => Array.from(row.querySelectorAll('th, td'), (cell) => cell.textContent ?? ''));
  }

  // Each record carries one member a content model declares beside members of
  // its own, so no model claims it, and every member is kept.
  it('keeps every member of a record that carries a date beside its own', () => {
    expect(memberTable([{ date: '2026-01-02', amount: 12.5, payee: 'Acme' }])).toEqual([
      ['Date', 'Amount', 'Payee'],
      ['2026-01-02', '12.5', 'Acme'],
    ]);
  });

  it('keeps every member of a record that carries a url beside its own', () => {
    expect(memberTable([{ name: 'Widget', url: 'https://example.com/w', price: 9 }])).toEqual([
      ['Name', 'Url', 'Price'],
      ['Widget', 'https://example.com/w', '9'],
    ]);
  });

  it('keeps every member of a record that carries a text beside its own', () => {
    expect(memberTable([{ text: 'Finding one', score: 0.9 }])).toEqual([
      ['Text', 'Score'],
      ['Finding one', '0.9'],
    ]);
  });

  it("reads a date in the serializer's typed envelope as a date, bare or hydrated", () => {
    const markers = { __class__: 'date', __module__: 'datetime' };
    const { container } = inPresentation(
      'app',
      <StuffViewer
        field={report}
        value={{
          signed_on: { date: '2026-01-02', ...markers },
          starts_at: { date: { date: '2026-03-04', ...markers }, time: '10:30:00' },
        }}
      />,
    );
    expect(screen.getByText('2026-01-02')).toBeTruthy();
    expect(screen.getByText('2026-03-04 10:30:00')).toBeTruthy();
    expect(container.textContent).not.toContain('__class__');
  });
});
