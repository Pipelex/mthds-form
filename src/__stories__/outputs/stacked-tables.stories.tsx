import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CONTRACTS as LISTS, OUTPUT_FORM as LISTS_FORM } from '../_generated/lists';
import { PAYLOADS as LIST_RUNS } from '../_generated/lists.payloads';
import { CONTRACTS as RESULTS, OUTPUT_FORM as RESULTS_FORM } from '../_generated/results';
import { PAYLOADS as RESULT_RUNS } from '../_generated/results.payloads';
import { CONTRACTS as TABLES, OUTPUT_FORM as TABLES_FORM } from '../_generated/tables';
import { PAYLOADS as TABLE_RUNS } from '../_generated/tables.payloads';
import { DEFAULT_FIELD_STRINGS } from '../../react';
import { ResultView, itemsOf } from '../result-view';
import { atWidth, pinnedTo } from '../touch-target';
import { REPORT } from './media-payloads';

/**
 * Record tables under `tableLayout="stack"`, the layout a host opts into for a
 * reader on a phone, where nothing may scroll sideways.
 *
 * | The table shows… | At 343px | At 720px |
 * | --- | --- | --- |
 * | up to three columns | a table, wrapping | a table, wrapping |
 * | three columns whose rows open, on a phone | blocks | (no phone is 720px wide) |
 * | four to six columns | one block of label and value pairs per row | a table, wrapping |
 * | more than six columns | blocks | blocks |
 *
 * 343px is what a 375px phone leaves inside 16px gutters, and 720px a result
 * column on a desktop. The width is the table's own box, read by a container
 * query, so each story pins the panel to it exactly rather than leaving it to
 * whatever the runner's viewport gives. The stories about a phone's headers
 * also pin a 375px viewport, below `sm`, where a row's chevron is 44px square
 * in a 3.25rem column, and the panel at the 309px a host's padded panel leaves
 * there.
 *
 * Every story asserts the one promise first, in a browser because jsdom lays
 * nothing out: no table's box is wider inside than out. Then it asserts which
 * of the two shapes the table took, from computed styles, since a class name
 * says what was asked for and only the browser says what the container query
 * answered.
 *
 * Every payload is a real run, or a real run's rows sliced, except the file
 * case's, which `media-payloads.ts` supplies for the reason it gives.
 */

const meta = {
  title: 'Outputs/Stacked tables',
  component: ResultView,
  args: {
    contracts: TABLES,
    outputForm: TABLES_FORM,
    domain: 'tables',
    tableLayout: 'stack',
    presentation: 'app',
  },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every story renders twice - the `ThemePair` decorator shows both themes. */
const BOTH_THEMES = 2;
/** What a 375px phone leaves inside 16px gutters. */
const PHONE = 343;
/** What a 375px phone leaves inside the 24px gutters a host's page may keep. */
const NARROW_PHONE = 327;
/** A result column on a desktop. */
const COLUMN = 720;
/**
 * What a 375px phone leaves a host's result panel: 16px gutters on the page,
 * then the panel's own 1px border and 16px padding on each side.
 */
const HOST_PANEL_ON_PHONE = 309;

const lists = { contracts: LISTS, outputForm: LISTS_FORM, domain: 'lists' };
const results = { contracts: RESULTS, outputForm: RESULTS_FORM, domain: 'results' };

function tablesIn(canvasElement: HTMLElement): HTMLTableElement[] {
  return [...canvasElement.querySelectorAll('table')];
}

/** The promise the layout makes: no table's box scrolls, and nothing in it pokes out. */
async function expectNothingScrollsSideways(canvasElement: HTMLElement) {
  const tables = tablesIn(canvasElement);
  await expect(tables.length).toBeGreaterThan(0);
  for (const table of tables) {
    const box = table.parentElement as HTMLElement;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    const right = box.getBoundingClientRect().right;
    for (const cell of table.querySelectorAll('td, th')) {
      if (getComputedStyle(cell).display === 'none') continue;
      await expect(cell.getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.5);
    }
  }
}

/** A row's value cells: every cell but the chevron's, whose own child is the toggle. */
function valueCells(row: HTMLTableRowElement): HTMLTableCellElement[] {
  return [...row.cells].filter((cell) => !cell.querySelector(':scope > button'));
}

/** The header row's column names, without the chevron column's hidden one. */
function headerNames(table: HTMLTableElement): string[] {
  return [...table.tHead!.rows[0]!.cells]
    .map((cell) => cell.textContent ?? '')
    .filter((name) => name !== DEFAULT_FIELD_STRINGS.rowDetailsColumn);
}

async function expectTable(table: HTMLTableElement, columns: number) {
  await expect(getComputedStyle(table).display).toBe('table');
  await expect(getComputedStyle(table.tHead!).display).toBe('table-header-group');
  await expect(headerNames(table)).toHaveLength(columns);
  for (const row of table.tBodies[0]!.rows) {
    for (const cell of valueCells(row)) {
      // A table carries its labels in its header, so no cell shows one: a
      // table that would stack while narrow keeps its labels, hidden.
      for (const label of [...cell.children].slice(0, -1)) {
        await expect(getComputedStyle(label).display).toBe('none');
      }
    }
  }
}

/** One word of a rendered cell: its text, its width and whether it sits on one line. */
interface RenderedWord {
  text: string;
  width: number;
  whole: boolean;
  /**
   * What the boxes around it take of its column: a chip's padding and border
   * (`CHIP_CHROME`), a toned badge's padding, border, dot and gap
   * (`BADGE_CHROME`), or both for a badge in a chip.
   */
  chrome: number;
}

/** What a chip's horizontal padding (`0.5rem` a side) and its 1px border take of its column. */
const CHIP_CHROME = 18;
/**
 * What a toned badge takes of its column beside its words: its padding
 * (`0.5rem` a side), its 1px border, its dot (`0.5rem`) and the gap after the
 * dot (`0.375rem`).
 */
const BADGE_CHROME = 32;

/**
 * The words of one cell as the browser laid them out. A word ends at a space, a
 * hyphen or a slash, where a line may break without breaking a word, so a
 * compound like "dommages-intérêts" wrapping after its hyphen is two whole
 * words. A word is whole when every box the browser drew for it shares one line.
 */
function wordsIn(cell: Element): RenderedWord[] {
  const words: RenderedWord[] = [];
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    // A label hidden while the table is a table lays nothing out.
    if (!parent || parent.getClientRects().length === 0) continue;
    for (const match of (node.textContent ?? '').matchAll(/[^\s/-]+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const boxes = [...range.getClientRects()].filter((box) => box.width > 0);
      words.push({
        text: match[0],
        width: boxes.reduce((sum, box) => sum + box.width, 0),
        whole: new Set(boxes.map((box) => Math.round(box.top))).size <= 1,
        chrome:
          (parent.closest('[data-chips]') !== null ? CHIP_CHROME : 0) +
          (parent.closest('[data-tone]') !== null ? BADGE_CHROME : 0),
      });
    }
  }
  return words;
}

/** The cells of one column, its header first: `index` counts the value columns. */
function columnCells(table: HTMLTableElement, index: number): Element[] {
  const header = [...table.tHead!.rows[0]!.cells].filter(
    (cell) => cell.textContent !== DEFAULT_FIELD_STRINGS.rowDetailsColumn,
  )[index]!;
  return [header, ...[...table.tBodies[0]!.rows].map((row) => valueCells(row)[index]!)];
}

/**
 * What each column beside the record's name is promised at the least: room for
 * its longest word, up to an equal share of what the name's floor (`28cqw` at
 * a phone's width), the cells' padding and the chevron column leave.
 */
function shareBesideName(table: HTMLTableElement, columns: number): number {
  const box = table.parentElement as HTMLElement;
  const padding = columns * 24 + 32;
  return (0.72 * box.clientWidth - padding) / (columns - 1);
}

/**
 * The words promise: beside the name, no word that fits its column's share is
 * broken across two lines, a word in a chip or a badge counting the box's own
 * padding and border against that share. The name column keeps its own floor
 * and its own rule, so it is not read here. A table whose rows cannot open
 * passes its share, which no chevron column takes from.
 */
async function expectWordsWholeBesideName(
  table: HTMLTableElement,
  columns: number,
  share = shareBesideName(table, columns),
) {
  const broken: string[] = [];
  for (let index = 1; index < columns; index++) {
    for (const cell of columnCells(table, index)) {
      for (const word of wordsIn(cell)) {
        if (!word.whole && word.width + word.chrome <= share) {
          broken.push(`${word.text} (${word.width.toFixed(1)}px of ${share.toFixed(1)}px)`);
        }
      }
    }
  }
  await expect(broken).toEqual([]);
}

/**
 * A list of records inside a structure: a table that scrolls sideways inside
 * its box, which takes focus so a keyboard can scroll it, and breaks no word
 * of a header or a cell, whatever layout the host asked of the result's own
 * tables (docs/result-view.md, "A table inside a structure").
 */
async function expectScrollsWithWordsWhole(table: HTMLTableElement) {
  await expect(getComputedStyle(table).display).toBe('table');
  const box = table.parentElement as HTMLElement;
  await expect(box.getAttribute('tabindex')).toBe('0');
  const broken = [...table.querySelectorAll('th, td')].flatMap((cell) =>
    wordsIn(cell)
      .filter((word) => !word.whole)
      .map((word) => word.text),
  );
  await expect(broken).toEqual([]);
}

async function expectStacked(table: HTMLTableElement, columns: number) {
  await expect(getComputedStyle(table).display).toBe('block');
  await expect(getComputedStyle(table.tHead!).display).toBe('none');
  const names = headerNames(table);
  await expect(names).toHaveLength(columns);
  for (const row of table.tBodies[0]!.rows) {
    // A block: a grid of two columns whose cells share it (`subgrid`).
    await expect(getComputedStyle(row).display).toBe('grid');
    const cells = valueCells(row);
    // The row's pairs, labelled by the header they replace, in its order.
    await expect(cells.map((cell) => cell.firstElementChild!.textContent)).toEqual(names);
    const valueStarts = new Set<number>();
    for (const cell of cells) {
      await expect(getComputedStyle(cell).display).toBe('grid');
      const label = cell.firstElementChild!;
      await expect(getComputedStyle(label).display).toBe('block');
      // The label column is sized to the labels, from 72px up to 200px.
      const width = label.getBoundingClientRect().width;
      await expect(width).toBeGreaterThanOrEqual(71.5);
      await expect(width).toBeLessThanOrEqual(200.5);
      const value = label.nextElementSibling;
      if (value) valueStarts.add(Math.round(value.getBoundingClientRect().left));
    }
    // Every value of a block starts on one edge.
    await expect(valueStarts.size).toBeLessThanOrEqual(1);
  }
}

// ─── Up to three columns: a table ────────────────────────────────────────────

/** A checklist of three short columns, on a phone: still a table, header and all. */
export const ThreeColumnsPhone: Story = {
  name: 'Three columns, 343px → a table',
  args: { ...lists, pipeCode: 'steps', value: LIST_RUNS['lists.steps'], width: PHONE },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectTable(table, 3);
  },
};

/** The same checklist in a desktop column: the table it always was. */
export const ThreeColumnsColumn: Story = {
  name: 'Three columns, 720px → a table',
  args: { ...lists, pipeCode: 'steps', value: LIST_RUNS['lists.steps'], width: COLUMN },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectTable(table, 3);
  },
};

/**
 * **Three columns of full sentences, on a phone.** A services contract's
 * clauses, under a budget of three: the subject, the obligation and the
 * exception. Headers and cells wrap with no fixed floor, so the three fit the
 * 343px, and a cell shows three lines of its sentence with the row opening onto
 * the rest. No column is squeezed into a ribbon beside a longer one.
 */
export const ThreeLongColumnsPhone: Story = {
  name: 'Three long columns, 343px → a table that wraps',
  args: {
    pipeCode: 'clauses',
    value: TABLE_RUNS['tables.clauses'],
    tableColumns: 3,
    width: PHONE,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 3);
      for (const cell of valueCells(table.tBodies[0]!.rows[0]!)) {
        // A share of the box each, not one letter a line.
        await expect(cell.getBoundingClientRect().width).toBeGreaterThan(PHONE / 6);
      }
    }
    // Opening a row shows the whole clause, the column the budget left out
    // included.
    const canvas = within(canvasElement);
    const [toggle] = canvas.getAllByRole('button', {
      name: DEFAULT_FIELD_STRINGS.toggleRowDetails(1),
    });
    await userEvent.click(toggle!);
    const first = itemsOf(TABLE_RUNS['tables.clauses'])[0] as { remedy: string };
    await waitFor(() => expect(canvas.getByText(first.remedy)).toBeTruthy());
    await expectNothingScrollsSideways(canvasElement);
  },
};

// ─── Long English and French text ────────────────────────────────────────────

/**
 * **The same contract in French, four columns, on a phone.** Four columns stack
 * below 640px: each clause becomes one block, its four parts labelled by the
 * headers they replace. French runs longer than English and its words do too
 * ("réciproquement", "confidentialité"), which is what a value that wraps
 * anywhere has to absorb without pushing its line wider than the block.
 */
export const FrenchPhone: Story = {
  name: 'Long French text, four columns, 343px → blocks',
  args: { pipeCode: 'clauses_fr', value: TABLE_RUNS['tables.clauses_fr'], width: PHONE },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    const tables = tablesIn(canvasElement);
    await expect(tables).toHaveLength(BOTH_THEMES);
    for (const table of tables) await expectStacked(table, 4);
  },
};

/** The French clauses in a desktop column: four columns are a table from 640px. */
export const FrenchColumn: Story = {
  name: 'Long French text, four columns, 720px → a table that wraps',
  args: { pipeCode: 'clauses_fr', value: TABLE_RUNS['tables.clauses_fr'], width: COLUMN },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectTable(table, 4);
  },
};

/** The English clauses, four columns, on a phone: blocks, as the French. */
export const EnglishPhone: Story = {
  name: 'Long English text, four columns, 343px → blocks',
  args: { pipeCode: 'clauses', value: TABLE_RUNS['tables.clauses'], width: PHONE },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectStacked(table, 4);
  },
};

// ─── Words on a phone ────────────────────────────────────────────────────────

/**
 * **Short words beside an over-long token, on a phone.** A link checker's
 * report under a budget of three: the address, which is one token wider than
 * any phone, then the status and the date it was checked. The address wraps
 * inside its column rather than pushing the table wider, and it takes only
 * what the short columns leave it: "Redirect" and "Checked on" stay whole
 * words, where breaking anywhere let the address squeeze them into "Redire/ct".
 */
export const ShortWordsBesideALongTokenPhone: Story = {
  name: 'Short words beside an over-long token, 327px → whole words',
  args: {
    pipeCode: 'links',
    value: TABLE_RUNS['tables.links'],
    tableColumns: 3,
    width: NARROW_PHONE,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    const share = (table: HTMLTableElement) => shareBesideName(table, 3);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 3);
      await expectWordsWholeBesideName(table, 3);
      // Every word of the two short columns is narrower than its share, so
      // every one of them is whole.
      for (const index of [1, 2]) {
        for (const cell of columnCells(table, index)) {
          for (const word of wordsIn(cell)) await expect(word.width).toBeLessThan(share(table));
        }
      }
      // The first address is one token many times wider than its column, and
      // it wraps there instead.
      const [address] = wordsIn(valueCells(table.tBodies[0]!.rows[0]!)[0]!).sort(
        (a, b) => b.width - a.width,
      );
      await expect(address!.width).toBeGreaterThan(NARROW_PHONE);
      await expect(address!.whole).toBe(false);
    }
  },
};

/**
 * **French clauses, three columns, on a phone.** The contract's subject, then
 * its obligation and its exception in full sentences. Two columns of sentences
 * beside a name cannot hold every French word at 327px - "réciproquement" and
 * "confidentialité" are wider than either column can be - so those break, and
 * only those: a word that fits its column's share, such as "obligation",
 * "publiques" or "s'applique", stays whole.
 */
export const FrenchWordsPhone: Story = {
  name: 'French clauses, three columns, 327px → words whole where they fit',
  args: {
    pipeCode: 'clauses_fr',
    value: TABLE_RUNS['tables.clauses_fr'],
    tableColumns: 3,
    width: NARROW_PHONE,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 3);
      await expectWordsWholeBesideName(table, 3);
    }
  },
};

// ─── Headers on a phone ──────────────────────────────────────────────────────

/** Every word of a table's header row that the browser broke across two lines. */
function brokenHeaderWords(table: HTMLTableElement): string[] {
  return [...table.tHead!.rows[0]!.cells]
    .flatMap((cell) => wordsIn(cell))
    .filter((word) => !word.whole)
    .map((word) => `${word.text} (${word.width.toFixed(1)}px)`);
}

/**
 * **An invoice's lines on a 375px phone, in a host's panel.** A name and two
 * numbers, which fit a cell whole, so the rows cannot open and no chevron
 * column is drawn. The columns beside the name then share all the box leaves
 * them: a chevron column used to be reserved from that share anyway, 3.25rem on
 * a phone, which left a host's invoice table too little for its header
 * "Quantity" and broke it as "Quantit" over "y". Each value's word floor is
 * read back from the browser, so the share is measured rather than assumed.
 */
export const InvoiceLinesPhone: Story = {
  name: 'Invoice lines, 375px → no chevron, its share left to the columns',
  ...pinnedTo('phone'),
  args: {
    ...results,
    pipeCode: 'plural_result',
    value: RESULT_RUNS['results.plural_result'],
    width: HOST_PANEL_ON_PHONE,
  },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 3);
      await expect(table.querySelector('button')).toBeNull();
      await expect(brokenHeaderWords(table)).toEqual([]);
      const box = table.parentElement as HTMLElement;
      // Two columns beside the name split what the name's floor (28cqw) and
      // three cells' padding leave of the box, and nothing for a chevron.
      const share = (0.72 * box.clientWidth - 3 * 24) / 2;
      for (const row of table.tBodies[0]!.rows) {
        for (const cell of valueCells(row).slice(1)) {
          const floor = Number.parseFloat(getComputedStyle(cell, '::after').maxWidth);
          await expect(floor).toBeCloseTo(share, 0);
        }
      }
    }
  },
};

/**
 * **An invoice's lines checked against their order, on a 375px phone, in a
 * host's panel.** A line, its amount and what the check found, a choice whose
 * options carry tones, so each finding is a badge in its tone. The rows
 * cannot open, so no chevron column is drawn. A badge kept its words on one
 * line, cut short with an ellipsis, so its longest option, "Unit price
 * differs from purchase order", was its column's floor whole, and the table
 * was wider than its box. In a table that fits, a badge's words wrap anywhere
 * above a floor of its longest word, capped at the column's share less the
 * badge's own padding, border and dot, as a chip's do.
 */
export const TonedFindingsPhone: Story = {
  name: 'Toned findings, 375px → badges that wrap inside the box',
  ...pinnedTo('phone'),
  args: {
    pipeCode: 'line_checks',
    value: TABLE_RUNS['tables.line_checks'],
    width: HOST_PANEL_ON_PHONE,
  },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await expectNothingScrollsSideways(canvasElement);
    const tables = tablesIn(canvasElement);
    await expect(tables).toHaveLength(BOTH_THEMES);
    for (const table of tables) {
      await expectTable(table, 3);
      await expect(table.querySelector('button')).toBeNull();
      await expect(table.querySelectorAll('[data-tone]').length).toBe(
        itemsOf(TABLE_RUNS['tables.line_checks']).length,
      );
      // Two columns beside the name split what the name's floor (28cqw) and
      // three cells' padding leave of the box, and nothing for a chevron.
      const box = table.parentElement as HTMLElement;
      await expectWordsWholeBesideName(table, 3, (0.72 * box.clientWidth - 3 * 24) / 2);
      await expectBadgesHugTheirWords(table);
    }
  },
};

/**
 * The same findings in a desktop column, where each fits on one line: a
 * badge is as wide as its words, its floor's copy adding nothing.
 */
export const TonedFindingsColumn: Story = {
  name: 'Toned findings, 720px → badges as wide as their words',
  args: {
    pipeCode: 'line_checks',
    value: TABLE_RUNS['tables.line_checks'],
    width: COLUMN,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 3);
      await expect(table.querySelectorAll('[data-tone] > [data-fit]').length).toBe(
        itemsOf(TABLE_RUNS['tables.line_checks']).length,
      );
      await expectBadgesHugTheirWords(table);
    }
  },
};

/**
 * A badge whose words sit on one line is as wide as its words, no wider: the
 * invisible copy that floors its label measures the label's own words in the
 * label's own type, so it adds nothing to a badge that does not wrap. A copy
 * set larger than the label would widen every short badge by the difference.
 */
async function expectBadgesHugTheirWords(table: HTMLTableElement) {
  const wide: string[] = [];
  for (const label of table.querySelectorAll<HTMLElement>('[data-tone] > [data-fit]')) {
    const range = document.createRange();
    range.selectNodeContents(label);
    const boxes = [...range.getClientRects()].filter((box) => box.width > 0);
    if (new Set(boxes.map((box) => Math.round(box.top))).size !== 1) continue;
    const words = boxes.reduce((sum, box) => sum + box.width, 0);
    const width = label.getBoundingClientRect().width;
    if (width > words + 0.5) {
      wide.push(`${label.textContent} (${width.toFixed(1)}px for ${words.toFixed(1)}px of words)`);
    }
  }
  await expect(wide).toEqual([]);
}

/**
 * **A contract's clauses on a 375px phone, in a host's panel.** Three columns
 * of sentences whose rows open: on a phone the chevron's column takes 3.25rem
 * around the 44px a finger is given, which leaves the two columns beside the
 * subject about 48px each. As a table, its headers "Obligation" and
 * "Exception" broke in the middle of the word, and kept whole they pushed the
 * table past its box. So on a phone three columns whose rows open are blocks,
 * as four to six are, each value labelled by the header it replaces.
 */
export const ThreeColumnsThatOpenPhone: Story = {
  name: 'Three columns whose rows open, 375px → blocks',
  ...pinnedTo('phone'),
  args: {
    pipeCode: 'clauses',
    value: TABLE_RUNS['tables.clauses'],
    tableColumns: 3,
    width: HOST_PANEL_ON_PHONE,
  },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectStacked(table, 3);
  },
};

// ─── Four to six columns: blocks while narrow ────────────────────────────────

/**
 * **Six columns of instrument readings, on a phone**, under a budget of six and
 * in the builder's own identifiers, the harder labels to fit. Six columns are
 * blocks below 640px; the row still opens onto the six fields the budget left
 * out.
 */
export const SixColumnsPhone: Story = {
  name: 'Six columns, 343px → blocks',
  args: {
    ...lists,
    pipeCode: 'readings',
    value: LIST_RUNS['lists.readings'],
    tableColumns: 6,
    presentation: 'studio',
    width: PHONE,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectStacked(table, 6);
  },
};

/** The same six columns in a desktop column: a table from 640px, wrapping to fit. */
export const SixColumnsColumn: Story = {
  name: 'Six columns, 720px → a table',
  args: {
    ...lists,
    pipeCode: 'readings',
    value: LIST_RUNS['lists.readings'],
    tableColumns: 6,
    presentation: 'studio',
    width: COLUMN,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectTable(table, 6);
  },
};

/** What the wire says each column of the link checker means, in the order the table shows them. */
function linkDescriptions(): string[] {
  const { field } = TABLES_FORM['tables.links']!;
  if (field.kind !== 'list' || field.item.kind !== 'object') {
    throw new Error('tables.links is a list of records');
  }
  return field.item.fields.map((column) => column.description ?? '');
}

/**
 * **A record whose rows cannot open, on a phone.** A link checker's four
 * columns are an address, which wraps whole, and three values that fit a cell
 * whole, so no row has more to show and no row opens. Four columns stack below
 * 640px, which hides the header and the descriptions it carries, so each label
 * in a block carries its column's description instead, on hover and on focus.
 */
export const DescribedLabelsPhone: Story = {
  name: 'Rows that cannot open, 343px → descriptions on the labels',
  args: { pipeCode: 'links', value: TABLE_RUNS['tables.links'], width: PHONE },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    const canvas = within(canvasElement);
    await expect(
      canvas.queryAllByRole('button', { name: DEFAULT_FIELD_STRINGS.toggleRowDetails(1) }),
    ).toHaveLength(0);
    const [table] = tablesIn(canvasElement);
    await expectStacked(table!, 4);
    const descriptions = linkDescriptions();
    await expect(descriptions.every((description) => description !== '')).toBe(true);
    // The last label of the first block: focus reaches it, and the tooltip
    // says what the column means.
    const label = valueCells(table!.tBodies[0]!.rows[0]!)[3]!.firstElementChild!
      .firstElementChild as HTMLElement;
    label.focus();
    await expect(document.activeElement).toBe(label);
    const tooltip = await within(document.body).findByRole('tooltip');
    await expect(tooltip).toHaveTextContent(descriptions[3]!);
  },
};

// ─── More than six columns: blocks at every width ────────────────────────────

/** Seven columns in a desktop column: about ninety pixels each would be a column of broken words. */
export const SevenColumnsColumn: Story = {
  name: 'Seven columns, 720px → blocks',
  args: {
    ...lists,
    pipeCode: 'readings',
    value: LIST_RUNS['lists.readings'],
    tableColumns: 7,
    presentation: 'studio',
    width: COLUMN,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectStacked(table, 7);
  },
};

/** Every one of the twelve columns, for a host that lifts the budget: blocks, at a desktop's width. */
export const TwelveColumnsColumn: Story = {
  name: 'Twelve columns, 720px → blocks',
  args: {
    ...lists,
    pipeCode: 'readings',
    value: LIST_RUNS['lists.readings'],
    tableColumns: Infinity,
    presentation: 'studio',
    width: COLUMN,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) await expectStacked(table, 12);
  },
};

// ─── Edges ───────────────────────────────────────────────────────────────────

/**
 * **Fifteen milestones of a project plan, on a phone**: fifteen blocks, each
 * divided from the next by the hairline a table row carries.
 */
export const ManyRowsPhone: Story = {
  name: 'Many rows, 343px → a block each',
  args: {
    ...results,
    pipeCode: 'long_list_result',
    value: RESULT_RUNS['results.long_list_result'],
    width: PHONE,
  },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    const rows = itemsOf(RESULT_RUNS['results.long_list_result']);
    await expect(rows.length).toBeGreaterThan(10);
    for (const table of tablesIn(canvasElement)) {
      await expectStacked(table, 4);
      await expect(table.tBodies[0]!.rows).toHaveLength(rows.length);
    }
  },
};

/** No rows: a dash and "0 items" on one line, and no table to stack. */
export const EmptyPhone: Story = {
  name: 'An empty list, 343px → a dash and 0 items',
  args: { ...lists, pipeCode: 'steps', value: { items: [] }, width: PHONE },
  play: async ({ canvasElement }) => {
    await expect(tablesIn(canvasElement)).toHaveLength(0);
    const empties = canvasElement.querySelectorAll('[data-empty-list]');
    await expect(empties).toHaveLength(BOTH_THEMES);
    for (const empty of empties) {
      await expect(empty.textContent).toBe(
        `${DEFAULT_FIELD_STRINGS.resultAbsent}${DEFAULT_FIELD_STRINGS.itemsCount(0)}`,
      );
    }
  },
};

/**
 * **A file in a cell, on a phone.** A report's figures are a table of a caption
 * and a picture, and the picture's cell keeps the kernel's thumbnail, linked to
 * the file, at any width.
 */
export const FileCellPhone: Story = {
  name: 'A file cell, 343px → its thumbnail, in a table',
  args: { ...results, pipeCode: 'nested_media_result', value: REPORT, width: PHONE },
  play: async ({ canvasElement }) => {
    await expectNothingScrollsSideways(canvasElement);
    for (const table of tablesIn(canvasElement)) {
      await expectTable(table, 2);
      await expect(table.querySelectorAll('tbody img')).toHaveLength(REPORT.figures.length);
    }
  },
};

/**
 * The outer width at which an open chapter row draws its sections table in a
 * box whose inside is `HOST_PANEL_ON_PHONE` wide: the open row's cell starts
 * after the outer chevron column (`2rem` above `sm`), pads its record by
 * `0.875rem` a side, and each of the two tables' boxes has a 1px border.
 */
const SECTIONS_IN_HOST_PANEL = HOST_PANEL_ON_PHONE + 32 + 2 * 14 + 2 * 2;

/**
 * **Chips beside a name, in a 309px box.** A book's chapters, opened: each
 * chapter's sections are a table of three columns, the heading, the page it
 * starts on and the points it makes, whose rows open since a point is
 * unbounded text, so a chevron column stands beside them. The points are
 * chips, and a chip's words used to be the column's floor however long they
 * were: "wavelength", "receptors" and "Combinations" held whole pushed the
 * table about ten pixels past its box. A chip's words now keep their column no
 * wider than its share, as a text cell's do, and break only where they are
 * wider than it.
 */
export const ChipsBesideANameNested: Story = {
  name: 'Chips beside a name, nested in an open row → a table that scrolls, words whole',
  args: {
    ...lists,
    pipeCode: 'chapters',
    value: LIST_RUNS['lists.chapters'],
    width: SECTIONS_IN_HOST_PANEL,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const toggle of canvas.getAllByRole('button', {
      name: DEFAULT_FIELD_STRINGS.toggleRowDetails(1),
    })) {
      await userEvent.click(toggle);
    }
    await waitFor(() => expect(tablesIn(canvasElement)).toHaveLength(2 * BOTH_THEMES));
    const sections = tablesIn(canvasElement).filter((table) => table.closest('td') !== null);
    await expect(sections).toHaveLength(BOTH_THEMES);
    // An open chapter is a structure, and its sections are a list of records
    // inside it: a table that scrolls rather than one that fits its box.
    for (const table of sections) await expectScrollsWithWordsWhole(table);
  },
};

/**
 * **A nested field, on a phone.** A company is a structure, and its divisions
 * are a list of records inside it: a table that scrolls sideways and breaks no
 * word, even under `tableLayout="stack"`, where a table that fits its box was
 * a column of broken words inside a structure's column. Opening a division
 * shows its record, whose teams are a table of their own that scrolls too.
 */
export const NestedPhone: Story = {
  name: 'A nested field, 343px → tables that scroll inside the structure',
  args: {
    ...results,
    pipeCode: 'deep_result',
    value: RESULT_RUNS['results.deep_result'],
    width: PHONE,
  },
  play: async ({ canvasElement }) => {
    const [outer] = tablesIn(canvasElement);
    await expectScrollsWithWordsWhole(outer!);
    // The light theme's table: open its first division.
    await userEvent.click(
      within(outer!).getByRole('button', { name: DEFAULT_FIELD_STRINGS.toggleRowDetails(1) }),
    );
    await waitFor(() => expect(outer!.querySelectorAll('table')).toHaveLength(1));
    await expectScrollsWithWordsWhole(outer!.querySelector('table') as HTMLTableElement);
  },
};
