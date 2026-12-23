import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CONTRACTS as LISTS, OUTPUT_FORM as LISTS_FORM } from '../_generated/lists';
import {
  CONTRACTS as READABILITY,
  OUTPUT_FORM as READABILITY_FORM,
} from '../_generated/readability';
import { PAYLOADS as READABILITY_RUNS } from '../_generated/readability.payloads';
import { CONTRACTS as RESULTS, OUTPUT_FORM as RESULTS_FORM } from '../_generated/results';
import { PAYLOADS as RESULT_RUNS } from '../_generated/results.payloads';
import { DEFAULT_FIELD_STRINGS as S, type ResolveUrl } from '../../react';
import { ResultView } from '../result-view';

/**
 * A result's own views, and what each is made of, as the canvas's run boards
 * draw them (docs/result-view.md, "A view and its source"):
 *
 * - **a picture** shows the picture, sized to the column and at most about
 *   520px tall, with its caption and a muted line of its format and size, and
 *   the `{}` toggle over it ("Show JSON"), which turns into the picture's icon
 *   ("Show picture") to come back;
 * - **a text holding HTML** (a document reader's part of a page) is formatted,
 *   its tables drawn as tables, with the `</>` toggle ("Show source"), pressed
 *   in while the source shows, its tooltip "Show formatted"; in `app`, one that opens on
 *   its own heading draws no label over it;
 * - **a list of them** shows each under "Text 1", "Text 2"…, one toggle for all;
 * - **pages** show each page's picture of itself on the right and its text and
 *   images on the left, with `{}`, then the pages' icon ("Show pages"); an
 *   empty list of pages offers no toggle, and an empty page reads as one dash;
 * - **a structure** sizes its label column to its labels, reads an empty list as
 *   a dash and a muted "0 items" on its label's line, and draws its list of
 *   records as a table that scrolls sideways, never breaking a word, with a
 *   shadow on the side that scrolls.
 *
 * **Where the payloads come from.** Every descriptor is the corpus's own,
 * generated like every other, and every payload is a real run's, with three
 * departures each forced by something no run can give. The picture and the
 * page's picture are `pipelex-storage://` references no browser can fetch, so
 * the resolver below maps them to a picture Storybook serves, as
 * `Outputs/Pictures` does. No run of the corpus returns a text holding HTML,
 * so the text stories hand the `Text` descriptor of `results.plain_text_result`
 * the markup a real run of `results.html_result` wrote, whole and split at its
 * table. And the empty list is a real structure's list of records emptied,
 * since no run of the corpus returned one inside a structure.
 */

const LONE = RESULT_RUNS['results.image_result'] as { url: string };
const PAGES = RESULT_RUNS['results.page_result'] as { items: { page_view: { url: string } }[] };
const MARKUP = (RESULT_RUNS['results.html_result'] as { inner_html: string }).inner_html;
const TABLE_AT = MARKUP.indexOf('<table>');
const MARKUP_PARTS = [MARKUP.slice(0, TABLE_AT).trim(), MARKUP.slice(TABLE_AT).trim()];

/** The host's resolver: the run's stored pictures, to a picture Storybook serves. */
const resolveUrl: ResolveUrl = (url) =>
  url === LONE.url || url === PAGES.items[0]?.page_view.url ? '/figure_1.jpg' : undefined;

const meta = {
  title: 'Outputs/Own views',
  component: ResultView,
  args: {
    contracts: RESULTS,
    outputForm: RESULTS_FORM,
    domain: 'results',
    pipeCode: 'image_result',
    value: LONE,
    width: 720,
    presentation: 'app',
    resolveUrl,
  },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every story renders twice - the `ThemePair` decorator shows both themes. */
const BOTH_THEMES = 2;

/** Press every toggle that reads `label`, one per theme. */
async function pressAll(canvasElement: HTMLElement, label: string) {
  for (const toggle of within(canvasElement).getAllByRole('button', { name: label })) {
    await userEvent.click(toggle);
  }
}

/** A picture result: the picture, its facts, and "Show JSON" over it. */
export const Picture: Story = {
  name: 'A picture → the picture',
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('img[src="/figure_1.jpg"]')).toHaveLength(
      BOTH_THEMES,
    );
    await expect(within(canvasElement).getAllByRole('button', { name: S.showJson })).toHaveLength(
      BOTH_THEMES,
    );
    const picture = canvasElement.querySelector('img[src="/figure_1.jpg"]') as HTMLImageElement;
    await waitFor(() => expect(picture.complete).toBe(true));
    await expect(picture.getBoundingClientRect().height).toBeLessThanOrEqual(520.5);
  },
};

/** The same picture with "Show JSON" pressed: its data, and "Show picture" to come back. */
export const PictureJson: Story = {
  name: 'A picture → its JSON',
  play: async ({ canvasElement }) => {
    await pressAll(canvasElement, S.showJson);
    await expect(canvasElement.querySelectorAll('img')).toHaveLength(0);
    await expect(within(canvasElement).getAllByRole('group', { name: S.viewJson })).toHaveLength(
      BOTH_THEMES,
    );
    await expect(
      within(canvasElement).getAllByRole('button', { name: S.showPicture }),
    ).toHaveLength(BOTH_THEMES);
  },
};

/** A text holding HTML: formatted, its table a table, no tag shown. */
export const HtmlText: Story = {
  name: 'A text holding HTML → formatted',
  args: { pipeCode: 'plain_text_result', value: { text: MARKUP } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('table')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.textContent).not.toMatch(/<\/?(?:table|td|h2|strong)/);
  },
};

/**
 * The same text in a panel its host names: the text opens on its own heading,
 * so in `app` the heading is its title and the host's name is not drawn over it.
 */
export const HtmlTextHeadsItself: Story = {
  name: 'A text holding HTML → its own heading',
  args: { pipeCode: 'plain_text_result', value: { text: MARKUP }, name: 'Invoice summary' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('heading', { name: /^Invoice INV/ })).toHaveLength(
      BOTH_THEMES,
    );
    const drawn = canvas
      .queryAllByText('Invoice summary')
      .filter((element) => !element.closest('.sr-only'));
    await expect(drawn).toHaveLength(0);
  },
};

/** The same text with "Show source" pressed: the markup as written, the toggle pressed in to come back. */
export const HtmlTextSource: Story = {
  name: 'A text holding HTML → its source',
  args: { pipeCode: 'plain_text_result', value: { text: MARKUP } },
  play: async ({ canvasElement }) => {
    await pressAll(canvasElement, S.showSource);
    await expect(within(canvasElement).queryAllByRole('table')).toHaveLength(0);
    await expect(canvasElement.textContent).toContain('<table>');
    await expect(
      within(canvasElement).getAllByRole('button', { name: S.showSource, pressed: true }),
    ).toHaveLength(BOTH_THEMES);
  },
};

/** A list of texts holding HTML: each under its number. */
export const HtmlTexts: Story = {
  name: 'Texts holding HTML → Text 1, Text 2',
  args: {
    contracts: LISTS,
    outputForm: LISTS_FORM,
    domain: 'lists',
    pipeCode: 'texts',
    value: { items: MARKUP_PARTS.map((text) => ({ text })) },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('article', { name: S.textNumber(1) })).toHaveLength(
      BOTH_THEMES,
    );
    await expect(canvas.getAllByRole('article', { name: S.textNumber(2) })).toHaveLength(
      BOTH_THEMES,
    );
    await expect(canvas.getAllByRole('button', { name: S.showSource })).toHaveLength(BOTH_THEMES);
  },
};

/** Pages: each page's picture beside its text and images, and "Show JSON" over them. */
export const Pages: Story = {
  name: 'Pages → the picture beside the text',
  args: { pipeCode: 'page_result', value: PAGES },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(S.pageView)).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(S.textAndImages)).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByRole('button', { name: S.showJson })).toHaveLength(BOTH_THEMES);
    // No picture was found on the page: "Images", a dash and 0 items.
    await expect(canvasElement.querySelectorAll('[data-empty-list]')).toHaveLength(BOTH_THEMES);
    // The picture sits to the right of the text at this width.
    const page = canvas.getAllByRole('article', { name: S.pageNumber(1) })[0]!;
    const view = within(page).getByText(S.pageView).closest('figure')!;
    const text = within(page).getByText(S.textAndImages);
    await expect(view.getBoundingClientRect().left).toBeGreaterThan(
      text.getBoundingClientRect().right,
    );
  },
};

/** An empty list of pages: one line, a dash and "0 items", and no toggle over nothing. */
export const NoPages: Story = {
  name: 'Pages → none',
  args: { pipeCode: 'page_result', value: { items: [] } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-empty-list]')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('[data-view-toggle]')).toHaveLength(0);
  },
};

/** A page with nothing in it (the run's page emptied): one dash under its number. */
export const EmptyPage: Story = {
  name: 'Pages → an empty page',
  args: { pipeCode: 'page_result', value: { items: [{ text_and_images: { images: [] } }] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('article', { name: S.pageNumber(1) })).toHaveLength(
      BOTH_THEMES,
    );
    await expect(canvas.queryAllByText(S.textAndImages)).toHaveLength(0);
    await expect(canvas.queryAllByText(S.pageImages)).toHaveLength(0);
    await expect(canvasElement.querySelectorAll('[data-empty-list]')).toHaveLength(0);
  },
};

/** The same pages with "Show JSON" pressed: their data, and "Show pages" to come back. */
export const PagesJson: Story = {
  name: 'Pages → their JSON',
  args: { pipeCode: 'page_result', value: PAGES },
  play: async ({ canvasElement }) => {
    await pressAll(canvasElement, S.showJson);
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByText(S.textAndImages)).toHaveLength(0);
    await expect(canvas.getAllByRole('button', { name: S.showPages })).toHaveLength(BOTH_THEMES);
  },
};

const INVOICE = READABILITY_RUNS['readability.invoice_check'] as Record<string, unknown>;

/**
 * A structure in a column narrower than its list of records: labels sized to
 * themselves, the values right after them, and the lines a table that scrolls
 * sideways with no word broken, its shadow on the side that scrolls.
 */
export const Structure: Story = {
  name: 'A structure → narrow labels, a table that scrolls',
  args: {
    contracts: READABILITY,
    outputForm: READABILITY_FORM,
    domain: 'readability',
    pipeCode: 'invoice_check',
    value: INVOICE,
    width: 480,
    tableLayout: 'stack',
  },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getAllByRole('group', { name: 'Lines' })[0]!;
    await expect(box.getAttribute('tabindex')).toBe('0');
    await waitFor(() => expect(box.scrollWidth).toBeGreaterThan(box.clientWidth));
    const shadow = box.parentElement!.querySelector('[data-scroll-shadow="end"]')!;
    await waitFor(() => expect(getComputedStyle(shadow).opacity).toBe('1'));
    // No header breaks inside a word.
    for (const header of box.querySelectorAll('th')) {
      const lines = new Set([...header.getClientRects()].map((rect) => Math.round(rect.top)));
      await expect(lines.size).toBeLessThanOrEqual(1);
    }
  },
};

/** The same structure with its list of records emptied: a dash and "0 items" on its label's line. */
export const EmptyListInStructure: Story = {
  name: 'A structure → an empty list',
  args: {
    pipeCode: 'nested_result',
    value: { ...(RESULT_RUNS['results.nested_result'] as Record<string, unknown>), lines: [] },
  },
  play: async ({ canvasElement }) => {
    const empties = canvasElement.querySelectorAll('[data-empty-list]');
    await expect(empties).toHaveLength(BOTH_THEMES);
    for (const empty of empties) {
      await expect(empty.textContent).toBe(`${S.resultAbsent}${S.itemsCount(0)}`);
    }
    await expect(within(canvasElement).queryAllByRole('table')).toHaveLength(0);
  },
};
