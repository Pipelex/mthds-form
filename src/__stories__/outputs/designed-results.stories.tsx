import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ResultView } from '../result-view';
import { CONTRACTS, OUTPUT_FORM } from '../_generated/meaning';
import { PAYLOADS } from '../_generated/meaning.payloads';

/**
 * What a method's meaning draws on a result page (MTHDS `9.2.0`): the verdict
 * first, in its tone; a record's title, summary and headline numbers; cards
 * for a list of records with a title; badges from an option's tone; money,
 * percentages and measures from a `unit`; a meter between two bounds; the
 * totals and averages a field declares; and a list counted by its verdict.
 *
 * Each descriptor is an output carrier of the `meaning` case
 * (`src/__stories__/_structures/meaning.mthds`), projected by the engine with
 * those facts stated, and each payload is what running that carrier returned
 * (`_generated/meaning.payloads.ts`, from `make fixtures-runs ONLY=meaning`).
 * Every story renders twice - the `ThemePair` decorator shows both themes.
 */

const meta = {
  title: 'Outputs/Designed Results',
  component: ResultView,
  args: {
    contracts: CONTRACTS,
    outputForm: OUTPUT_FORM,
    domain: 'meaning',
    pipeCode: 'links_checked',
    value: PAYLOADS['meaning.links_checked'],
    presentation: 'app',
    maxWidth: 720,
  },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

const BOTH_THEMES = 2;

/** An amount as the English locale writes euros, so an assertion follows the payload a run returned. */
const euros = (amount: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    // A whole amount is written without cents.
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);

interface Link {
  status: string;
  response_ms: number;
}
const links = PAYLOADS['meaning.links_checked'] as Link[];
const itinerary = PAYLOADS['meaning.itinerary'] as {
  estimated_total: number;
  costs: { amount: number }[];
};
const invoice = PAYLOADS['meaning.invoice'] as {
  total: number;
  lines: { quantity: number; unit_price: number }[];
};

/**
 * A list of link checks, as cards: each its url as a title and its status as
 * a toned verdict, the list counted by status above them and the average
 * response time below them, in milliseconds.
 */
export const CountedCardsWithAverage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-verdict-counts]')).toHaveLength(BOTH_THEMES);
    const up = links.filter((link) => link.status === 'up').length;
    await expect(canvas.getAllByRole('list', { name: 'By verdict' })[0]).toHaveTextContent(
      `${up} Up`,
    );
    await expect(canvasElement.querySelectorAll('[data-record-cards]')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('[data-aggregate="average"]')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/**
 * The same list in `studio`: a table, its addresses in bold, its status column
 * as badges, the response times right-aligned in their unit, and their average
 * the table's last row.
 */
export const TableInStudio: Story = {
  args: { presentation: 'studio' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('table')).toHaveLength(BOTH_THEMES);
    await expect(
      canvasElement.querySelectorAll('td [data-tone="negative"]').length,
    ).toBeGreaterThan(0);
    await expect(canvasElement.querySelectorAll('tfoot [data-aggregate="average"]')).toHaveLength(
      BOTH_THEMES,
    );
    const address = canvasElement.querySelector<HTMLElement>('tbody td > div > span')!;
    await expect(getComputedStyle(address).fontWeight).toBe('600');
  },
};

/**
 * An itinerary: its title as the heading, its overview as the lead, the
 * estimated total as a tile in euros, the days as cards, and the costs in
 * euros with their total under them.
 */
export const RecordAnatomy: Story = {
  args: {
    pipeCode: 'itinerary',
    value: PAYLOADS['meaning.itinerary'],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-record-title]').length).toBeGreaterThan(0);
    // The total is looked for inside the tiles: the costs add up to it, so the
    // summed footer under them shows the same amount and would satisfy a query
    // over the whole canvas whatever the tile showed.
    const tiles = [...canvasElement.querySelectorAll<HTMLElement>('[data-metric-tiles]')];
    await expect(tiles).toHaveLength(BOTH_THEMES);
    for (const tile of tiles) {
      await expect(within(tile).getByText(euros(itinerary.estimated_total))).toBeTruthy();
    }
    await expect(canvasElement.querySelectorAll('[data-aggregate="sum"]')).toHaveLength(
      BOTH_THEMES,
    );
    // The practical notes are sentences in chips: each wraps inside its row,
    // where a one-line chip wider than the pane ran out of it to the left.
    const chips = [...canvasElement.querySelectorAll<HTMLElement>('[data-chips] > *')];
    await expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) {
      const row = chip.closest<HTMLElement>('[data-chips]')!.getBoundingClientRect();
      const box = chip.getBoundingClientRect();
      await expect(box.left).toBeGreaterThanOrEqual(row.left - 0.5);
      await expect(box.right).toBeLessThanOrEqual(row.right + 0.5);
    }
  },
};

/** A sentiment: the verdict first and large, in its tone, the confidence as a meter between 0 and 1. */
export const VerdictAndMeter: Story = {
  args: {
    pipeCode: 'sentiment',
    value: PAYLOADS['meaning.sentiment'],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-verdict-line]')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('[role="meter"]')).toHaveLength(BOTH_THEMES);
  },
};

/**
 * An invoice in euros: its total as a tile, its lines' prices in euros, all
 * with cents because one has some, and their quantities summed under their own
 * column, where the prices, which the method sums nowhere, have nothing.
 */
export const MoneyAndTotals: Story = {
  args: {
    pipeCode: 'invoice',
    value: PAYLOADS['meaning.invoice'],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(euros(invoice.total)).length).toBeGreaterThanOrEqual(
      BOTH_THEMES,
    );
    const feet = [...canvasElement.querySelectorAll('tfoot tr')];
    await expect(feet).toHaveLength(BOTH_THEMES);
    const quantity = invoice.lines.reduce((total, line) => total + line.quantity, 0);
    for (const foot of feet) {
      await expect([...foot.children].map((cell) => cell.textContent)).toEqual([
        'Total',
        String(quantity),
        '',
      ]);
    }
    await expect(canvas.getAllByText('€1,200.00')).toHaveLength(BOTH_THEMES);
  },
};

/** The same invoice in French: the euro after the amount, a comma for the decimals. */
export const MoneyInFrench: Story = {
  args: {
    pipeCode: 'invoice',
    value: PAYLOADS['meaning.invoice'],
    locale: 'fr',
  },
};

/**
 * A header's tooltip, opened from the keyboard: the column's name in the
 * method, its type in words and its description.
 */
export const HeaderTooltip: Story = {
  args: { presentation: 'studio' },
  play: async ({ canvasElement }) => {
    const header = [...canvasElement.querySelectorAll<HTMLElement>('thead th [tabindex="0"]')].find(
      (label) => label.textContent === 'status',
    )!;
    header.focus();
    await waitFor(async () => {
      const facts = document.querySelector('[data-column-facts]');
      await expect(facts).toHaveTextContent('status');
      await expect(facts).toHaveTextContent('Choice');
      await expect(facts).toHaveTextContent('What the check found');
    });
  },
};

/** The costs' total is whole: written as the payload sums, on one line, in a box that does not scroll. */
const costsFoot: Story['play'] = async ({ canvasElement }) => {
  const total = itinerary.costs.reduce((sum, cost) => sum + cost.amount, 0);
  const figures = [...canvasElement.querySelectorAll('tfoot [data-aggregate="sum"] .tabular-nums')];
  await expect(figures).toHaveLength(BOTH_THEMES);
  for (const figure of figures) {
    await expect(figure).toHaveTextContent(euros(total));
    await expect(figure.getClientRects()).toHaveLength(1);
    const box = figure.closest('[data-table-box]')!;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  }
  // The costs' category is a choice its method gives no tones: every one is a
  // badge, and every badge is neutral.
  const badges = [...canvasElement.querySelectorAll('tbody [data-tone]')];
  await expect(badges).toHaveLength(itinerary.costs.length * BOTH_THEMES);
  for (const badge of badges) await expect(badge).toHaveAttribute('data-tone', 'neutral');
};

/**
 * The trip's costs in a table that fits its box, at a phone's width: the total
 * ends the table and its figure stays on one line, with nothing scrolling sideways.
 */
export const TotalOnAPhone: Story = {
  args: {
    pipeCode: 'itinerary',
    value: PAYLOADS['meaning.itinerary'],
    width: 343,
    tableLayout: 'stack',
  },
  play: costsFoot,
};

/** The same table at a desktop column's width. */
export const TotalInAFittingTable: Story = {
  args: { ...TotalOnAPhone.args, width: 720 },
  play: costsFoot,
};
