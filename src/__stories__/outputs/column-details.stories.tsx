import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import type { OutputForm, PipeIOContracts } from '../../core';
import { ResultView } from '../result-view';

/**
 * What a table says of its columns, on one list that states all of it: a
 * reference in mono, a title in bold, amounts with their cents where one has
 * some, the totals as the table's last row, and on each header, on hover and
 * on focus, the column's name in the method, its type and its description.
 *
 * The artifacts are hand-written, the exception `ledger.stories.tsx` makes
 * too: no generated case holds a list of records with an identifier, a title
 * and two sums and neither a summary nor a verdict, and a record with one of
 * those is a card in `app` rather than a row. Its members are scalars, which
 * the wire carries bare, so the payload holds no envelope to get wrong. The
 * real runs are in `Outputs/Designed Results`.
 */

const REF = 'invoices.match_invoices';

const CONTRACTS: PipeIOContracts = {
  [REF]: {
    inputs: {},
    output: {
      concept_ref: 'invoices.InvoiceMatch',
      multiplicity: 'variable',
      item_count: null,
      optional: false,
      json_schema: {
        type: 'array',
        items: {
          type: 'object',
          title: 'InvoiceMatch',
          properties: {
            invoice: { type: 'string' },
            supplier: { type: 'string' },
            invoiced: { type: 'number' },
            ordered: { type: 'number' },
            status: { type: 'string', enum: ['match', 'price_gap', 'no_order'] },
          },
          required: ['invoice', 'supplier', 'invoiced', 'status'],
        },
      },
    },
  },
} as unknown as PipeIOContracts;

const OUTPUT_FORM: OutputForm = {
  [REF]: {
    field: {
      kind: 'list',
      name: 'output',
      concept_ref: 'invoices.InvoiceMatch',
      required: true,
      item: {
        kind: 'object',
        name: 'item',
        concept_ref: 'invoices.InvoiceMatch',
        required: true,
        fields: [
          {
            kind: 'text',
            name: 'invoice',
            required: true,
            max_length: 20,
            hints: { intent: 'identifier' },
          },
          {
            kind: 'text',
            name: 'supplier',
            required: true,
            max_length: 60,
            hints: { part: 'title' },
          },
          {
            kind: 'number',
            name: 'invoiced',
            description: 'What the supplier asks for.',
            required: true,
            unit: 'EUR',
            aggregate: 'sum',
          },
          {
            kind: 'number',
            name: 'ordered',
            description: 'What the purchase order agreed.',
            required: false,
            unit: 'EUR',
            aggregate: 'sum',
          },
          {
            kind: 'enum',
            name: 'status',
            description: 'Matches, or the difference found.',
            required: true,
            choices: ['match', 'price_gap', 'no_order'],
            options: [
              { value: 'match', label: 'Match', tone: 'positive' },
              { value: 'price_gap', label: 'Price gap', tone: 'caution' },
              { value: 'no_order', label: 'No order', tone: 'negative' },
            ],
          },
        ],
      },
    },
  },
} as unknown as OutputForm;

const MATCHES = [
  {
    invoice: 'INV-7731',
    supplier: 'Harbor Pumps Ltd',
    invoiced: 4120,
    ordered: 4000,
    status: 'price_gap',
  },
  {
    invoice: 'INV-2207',
    supplier: 'Nordlys Office',
    invoiced: 971.05,
    ordered: 971,
    status: 'match',
  },
  {
    invoice: 'INV-0388',
    supplier: 'Atelier Verne',
    invoiced: 18449.95,
    ordered: null,
    status: 'no_order',
  },
];

const meta = {
  title: 'Outputs/Column Details',
  component: ResultView,
  args: {
    contracts: CONTRACTS,
    outputForm: OUTPUT_FORM,
    domain: 'invoices',
    pipeCode: 'match_invoices',
    value: MATCHES,
    presentation: 'app',
    maxWidth: 720,
  },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

const BOTH_THEMES = 2;

/** Every figure of a column ends at its column's right edge, the total with them. */
export const TotalsUnderTheirColumns: Story = {
  play: async ({ canvasElement }) => {
    const tables = [...canvasElement.querySelectorAll('table')];
    await expect(tables).toHaveLength(BOTH_THEMES);
    for (const table of tables) {
      const foot = table.tFoot!.rows[0]!;
      await expect([...foot.cells].map((cell) => cell.textContent)).toEqual([
        'Total',
        '',
        '€23,541.00',
        '€4,971',
        '',
      ]);
      for (const index of [2, 3]) {
        const figures = [table.tBodies[0]!.rows[0]!, foot].map((row) =>
          row.cells[index]!.querySelector('.tabular-nums')!.getBoundingClientRect(),
        );
        await expect(Math.abs(figures[0]!.right - figures[1]!.right)).toBeLessThanOrEqual(1);
      }
      const [reference, name] = table.tBodies[0]!.rows[0]!.cells;
      await expect(getComputedStyle(reference!.querySelector('span')!).fontFamily).toMatch(/mono/i);
      await expect(getComputedStyle(name!.querySelector('span')!).fontWeight).toBe('600');
    }
  },
};

/** The same table in French: the symbol after the amount, a comma before the cents. */
export const InFrench: Story = {
  args: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    const foot = canvasElement.querySelector('tfoot tr')!;
    await expect(foot.textContent).toContain('23 541,00 €');
    await expect(foot.textContent).toContain('4 971 €');
  },
};

/** A header's tooltip, opened from the keyboard, on a column the method does not describe. */
export const HeaderTooltip: Story = {
  play: async ({ canvasElement }) => {
    within(canvasElement).getAllByText('Supplier')[0]!.focus();
    await waitFor(() => {
      const facts = document.querySelector('[data-column-facts]');
      expect(facts?.textContent).toBe('supplierText');
    });
  },
};

/** The same tooltip on a described column, its name, its type and its description. */
export const DescribedHeaderTooltip: Story = {
  play: async ({ canvasElement }) => {
    within(canvasElement).getAllByText('Ordered')[0]!.focus();
    await waitFor(() => {
      const facts = document.querySelector('[data-column-facts]');
      expect(facts?.textContent).toBe('orderedNumberWhat the purchase order agreed.');
    });
  },
};

/**
 * At a phone's width the rows are blocks, and so is the total, each sum beside
 * its column's label; nothing scrolls sideways.
 */
export const OnAPhone: Story = {
  args: { width: 343, tableLayout: 'stack' },
  play: async ({ canvasElement }) => {
    for (const table of canvasElement.querySelectorAll('table')) {
      const box = table.parentElement!;
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
      const shown = [...table.tFoot!.rows[0]!.cells].filter((cell) => cell.offsetHeight > 0);
      await expect(shown.map((cell) => cell.textContent)).toEqual([
        'Total',
        'Invoiced€23,541.00',
        'Ordered€4,971',
      ]);
    }
  },
};

/** The same fitting table at a desktop column's width, where it is a table again. */
export const FittingItsBox: Story = {
  args: { width: 720, tableLayout: 'stack' },
  play: async ({ canvasElement }) => {
    for (const table of canvasElement.querySelectorAll('table')) {
      const box = table.parentElement!;
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
      for (const figure of table.tFoot!.querySelectorAll<HTMLElement>('.tabular-nums')) {
        await expect(figure.getClientRects()).toHaveLength(1);
      }
    }
  },
};
