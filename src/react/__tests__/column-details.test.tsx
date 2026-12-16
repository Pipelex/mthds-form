/**
 * What a result's table says of its columns: the totals and averages as rows
 * of its own, each under its column, a header's tooltip naming the column as
 * the method does, a title in bold, a reference in mono, and the decimals of a
 * column of money. Hand-built `RunField`s, one branch each.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type {
  EnumRunField,
  ListRunField,
  NumberRunField,
  RunField,
  TextRunField,
} from '../../core';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';
import { DEFAULT_FIELD_STRINGS, FieldStringsProvider } from '../field-strings';
import { fieldTypeName } from '../field-type';
import { FR_FIELD_STRINGS } from '../locales/fr';
import { ResultEnvProvider, type TableLayout } from '../result-env';
import { ResultField } from '../result-field';

const text = (name: string, hints?: Record<string, string>): TextRunField => ({
  kind: 'text',
  name,
  required: true,
  // Bounded, so a table of these opens no row unless a test hides a column.
  maxLength: 40,
  ...(hints ? { hints } : {}),
});
const number = (name: string, facts: Partial<NumberRunField> = {}): NumberRunField => ({
  kind: 'number',
  name,
  required: true,
  integer: false,
  ...facts,
});
const money = (name: string, aggregate?: 'sum' | 'average') =>
  number(name, { unit: 'EUR', ...(aggregate ? { aggregate } : {}) });

const rows = (fields: RunField[]): ListRunField => ({
  kind: 'list',
  name: 'output',
  required: true,
  item: { kind: 'object', name: 'output', conceptRef: 'demo.Match', required: true, fields },
});

function table(
  fields: RunField[],
  value: Record<string, unknown>[],
  {
    presentation = 'app',
    locale,
    tableColumns,
    tableLayout,
  }: {
    presentation?: FieldPresentation;
    locale?: string;
    tableColumns?: number;
    tableLayout?: TableLayout;
  } = {},
) {
  const { container } = render(
    <ResultEnvProvider
      {...(tableColumns === undefined ? {} : { tableColumns })}
      {...(tableLayout === undefined ? {} : { tableLayout })}
    >
      <FieldStringsProvider locale={locale}>
        <FieldPresentationProvider presentation={presentation}>
          <ResultField field={rows(fields)} value={value} />
        </FieldPresentationProvider>
      </FieldStringsProvider>
    </ResultEnvProvider>,
  );
  const cells = (selector: string) =>
    [...container.querySelectorAll(selector)].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );
  return { container, body: () => cells('tbody tr'), foot: () => cells('tfoot tr') };
}

const INVOICES = [
  { invoice: 'INV-1', supplier: 'Harbor Pumps', invoiced: 4120, ordered: 4000 },
  { invoice: 'INV-2', supplier: 'Nordlys', invoiced: 971.05, ordered: 1000 },
];

describe('a table’s totals', () => {
  const fields = [
    text('invoice'),
    text('supplier'),
    money('invoiced', 'sum'),
    money('ordered', 'sum'),
  ];

  it('are a row of the table, each sum under its own column, in bold', () => {
    const { container, foot } = table(fields, INVOICES);
    expect(foot()).toEqual([['Total', '', '€5,091.05', '€5,000']]);
    expect(container.querySelector('tfoot tr')!.className).toContain('font-semibold');
    expect(screen.getByRole('rowheader', { name: 'Total' })).toBeTruthy();
    // One foot and no strip under the table.
    expect(container.querySelectorAll('[data-aggregates]')).toHaveLength(1);
  });

  it('are written in the reader’s language', () => {
    const { foot } = table(fields, INVOICES, { locale: 'fr' });
    expect(foot()).toEqual([['Total', '', '5 091,05 €', '5 000 €']]);
  });

  it('leave a column that asks for none empty, and a table that asks for none without a foot', () => {
    const one = table([text('invoice'), money('invoiced', 'sum'), money('ordered')], INVOICES);
    expect(one.foot()).toEqual([['Total', '€5,091.05', '']]);
    const none = table([text('invoice'), money('invoiced'), money('ordered')], INVOICES);
    expect(none.container.querySelector('tfoot')).toBeNull();
    expect(none.container.querySelector('[data-aggregates]')).toBeNull();
  });

  it('keep averages on a row of their own', () => {
    const { foot } = table(
      [text('invoice'), money('invoiced', 'sum'), number('days', { aggregate: 'average' })],
      [
        { invoice: 'INV-1', invoiced: 10, days: 3 },
        { invoice: 'INV-2', invoiced: 20, days: 6 },
      ],
    );
    expect(foot()).toEqual([
      ['Total', '€30', ''],
      ['Average', '', '4.5'],
    ]);
  });

  it('name the row beside the sum when the first column is the one summed', () => {
    const { foot } = table(
      [money('invoiced', 'sum'), text('supplier'), money('ordered', 'sum')],
      INVOICES,
    );
    expect(foot()).toEqual([['Total €5,091.05', '', '€5,000']]);
    // That cell is the row's header, so the next figure is read under "Total".
    expect(screen.getByRole('rowheader', { name: 'Total €5,091.05' })).toBeTruthy();
  });

  it('stand clear of the chevron column, and name a hidden column’s total under the table', () => {
    const { container, foot } = table(fields, INVOICES, { tableColumns: 3 });
    // The budget hides `ordered`: its sum has no column to stand under.
    expect(foot()).toEqual([['', 'Total', '', '€5,091.05']]);
    const strip = container.querySelector('div[data-aggregates]')!;
    expect(strip.textContent).toBe('Total · Ordered€5,000');
  });

  it('carry their column’s label in a table that can turn into blocks', () => {
    const { container } = table(fields, INVOICES, { tableLayout: 'stack' });
    const total = container.querySelector('[data-aggregate="sum"]')!;
    expect(total.firstElementChild?.textContent).toBe('Invoiced');
    // While it is a table, its figure never breaks inside its digits.
    expect(total.querySelector('.wrap-anywhere .tabular-nums')).toBeNull();
    // An empty cell is gone with the header once the rows are blocks.
    const empty = [...container.querySelectorAll('tfoot td')].find((td) => !td.textContent)!;
    expect(empty.className).toContain('@max-[640px]:hidden');
  });
});

describe('a list that is not a table', () => {
  const listOf = (conceptRef: string, fields: RunField[]): ListRunField => ({
    kind: 'list',
    name: 'output',
    required: true,
    item: { kind: 'object', name: 'output', conceptRef, required: true, fields },
  });
  const probability = number('probability', { aggregate: 'average' });
  const verdict: RunField = { kind: 'boolean', name: 'answer', required: true };

  it.each([
    ['verdicts', 'native.YesNo', 'app', [{ answer: true, probability: 0.5 }]],
    ['pages', 'native.Page', 'studio', [{ text: 'One', probability: 0.5 }]],
    ['transcripts', 'native.Transcript', 'studio', [{ text: 'One', probability: 0.5 }]],
    ['search results', 'native.SearchResult', 'app', [{ answer: 'One', probability: 0.5 }]],
  ] as const)('names its average in a strip under the list: %s', (_, concept, as, value) => {
    const { container } = render(
      <FieldPresentationProvider presentation={as}>
        <ResultField field={listOf(concept, [verdict, probability])} value={value} />
      </FieldPresentationProvider>,
    );
    expect(container.querySelector('tfoot')).toBeNull();
    expect(container.querySelector('[data-aggregate="average"]')?.textContent).toContain('0.5');
  });
});

describe('a column of money', () => {
  it('has no decimals when every amount is whole, and cents everywhere when one has some', () => {
    const { body } = table([text('invoice'), money('invoiced'), money('ordered')], INVOICES);
    expect(body()).toEqual([
      ['INV-1', '€4,120.00', '€4,000'],
      ['INV-2', '€971.05', '€1,000'],
    ]);
  });

  it('follows the same rule in French', () => {
    const { body } = table([text('invoice'), money('invoiced'), money('ordered')], INVOICES, {
      locale: 'fr',
    });
    expect(body()[0]).toEqual(['INV-1', '4 120,00 €', '4 000 €']);
  });

  it('counts its average, so its figures line up to the foot', () => {
    const { body, foot } = table(
      [text('invoice'), money('invoiced', 'average')],
      [
        { invoice: 'INV-1', invoiced: 10 },
        { invoice: 'INV-2', invoiced: 11 },
      ],
    );
    expect(body().map((row) => row[1])).toEqual(['€10.00', '€11.00']);
    expect(foot()).toEqual([['Average', '€10.50']]);
  });

  it('says the same in a cell’s tooltip', () => {
    const { container } = table([text('invoice'), money('invoiced')], INVOICES);
    expect(container.querySelector('[title="€4,120.00"]')).not.toBeNull();
  });
});

describe('a column header’s tooltip', () => {
  it('says the column’s name in the method, its type and its description', async () => {
    table(
      [
        text('invoice'),
        {
          ...number('gap_pct', { integer: true }),
          title: 'Gap',
          description: 'Invoiced minus ordered.',
        },
      ],
      [{ invoice: 'INV-1', gap_pct: 3 }],
    );
    // Nothing at rest; it opens on keyboard focus as on hover.
    expect(screen.queryByRole('tooltip')).toBeNull();
    screen.getByText('Gap').focus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'gap_pct, Integer. Invoiced minus ordered.',
    );
    const shown = document.querySelector('[data-column-facts]')!;
    expect([...shown.firstElementChild!.children].map((span) => span.textContent)).toEqual([
      'gap_pct',
      'Integer',
    ]);
    expect(shown.lastElementChild?.textContent).toBe('Invoiced minus ordered.');
  });

  it('appears when the method gives no description, in the reader’s language', async () => {
    table([text('unit_name')], [{ unit_name: 'a' }], { locale: 'fr' });
    screen.getByText('Unit name').focus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('unit_name, Texte');
  });

  it('leaves a stacked label plain when there is no description to reach', () => {
    const fields = [text('invoice'), money('a'), money('b'), money('c')];
    const { container } = table(fields, [{ invoice: 'INV-1', a: 1, b: 2, c: 3 }], {
      tableLayout: 'stack',
    });
    expect(container.querySelector('tbody [tabindex]')).toBeNull();
    expect(container.querySelectorAll('thead [tabindex="0"]')).toHaveLength(fields.length);
  });

  it('words every type in English and in French', () => {
    const date: RunField = {
      kind: 'object',
      name: 'on',
      conceptRef: 'native.Date',
      required: true,
      fields: [],
    };
    const line: RunField = { ...date, conceptRef: 'demo.LineItem' };
    const bare: RunField = { kind: 'object', name: 'line', required: true, fields: [] };
    const list: RunField = { kind: 'list', name: 'tags', required: true, item: text('tag') };
    const typed = [number('n'), date, line, bare, list];
    expect(typed.map((field) => fieldTypeName(field, DEFAULT_FIELD_STRINGS))).toEqual([
      'Number',
      'Date',
      'LineItem',
      'Record',
      'List · Text',
    ]);
    expect(typed.map((field) => fieldTypeName(field, FR_FIELD_STRINGS))).toEqual([
      'Nombre',
      'Date',
      'LineItem',
      'Fiche',
      'Liste · Texte',
    ]);
  });
});

describe('a column’s face', () => {
  const cellOf = (container: HTMLElement, words: string) =>
    [...container.querySelectorAll('tbody td > div')].find((div) => div.textContent === words)!;

  it.each(['app', 'studio'] as const)('sets a title bold and a reference in mono, in %s', (as) => {
    const { container } = table(
      [
        text('invoice', { intent: 'identifier' }),
        text('supplier', { part: 'title' }),
        text('city'),
      ],
      [{ invoice: 'INV-1', supplier: 'Nordlys', city: 'Oslo' }],
      { presentation: as },
    );
    expect(cellOf(container, 'INV-1').className).toContain('font-mono');
    expect(cellOf(container, 'INV-1').className).not.toContain('font-semibold');
    expect(cellOf(container, 'Nordlys').className).toContain('font-semibold');
    expect(cellOf(container, 'Nordlys').className).not.toContain('font-mono');
    expect(cellOf(container, 'Oslo').className).not.toMatch(/font-mono|font-semibold/);
  });

  it('measures a fitting column in the face its words are drawn in', () => {
    const { container } = table(
      [text('supplier'), text('order', { intent: 'identifier' })],
      [{ supplier: 'Nordlys', order: 'PO-5512' }],
      { tableLayout: 'stack' },
    );
    expect(container.querySelector('[data-fit="PO-5512"]')!.className).toContain('after:font-mono');
  });
});

describe('a status column', () => {
  it('takes no colour from its words when the method states no tone', () => {
    const status: EnumRunField = {
      kind: 'enum',
      name: 'status',
      required: true,
      options: ['match', 'no_order'],
    };
    const { container } = table(
      [text('invoice'), status],
      [
        { invoice: 'INV-1', status: 'match' },
        { invoice: 'INV-2', status: 'no_order' },
      ],
    );
    const tones = [...container.querySelectorAll('tbody [data-tone]')].map((badge) =>
      badge.getAttribute('data-tone'),
    );
    expect(tones).toEqual(['neutral', 'neutral']);
    expect(screen.getByText('No order')).toBeTruthy();
  });
});
