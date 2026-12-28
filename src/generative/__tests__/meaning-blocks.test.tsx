import type { Spec } from '@json-render/core';
import { createStateStore } from '@json-render/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RunField } from '../../core';
import { FrameHostProvider } from '../frame-host';
import { GenerativePage } from '../page';

/**
 * The meaning blocks, as DOM facts: each reads its fact from the descriptor at
 * the path it names - a unit, a pair of bounds, an option's words and tone, a
 * column's aggregate, an input's examples - and draws it through the kernel's
 * own parts, in the status tokens, never a colour the layout picked.
 */

const page = (elements: Spec['elements'], children: string[]): Spec => ({
  root: 'page',
  elements: {
    page: { type: 'Stack', props: { direction: 'vertical' }, children },
    ...elements,
  },
});

const review: RunField = {
  kind: 'object',
  name: 'review',
  required: true,
  fields: [
    {
      kind: 'enum',
      name: 'verdict',
      required: true,
      options: ['sign', 'walk_away'],
      optionDetails: [
        { value: 'sign', label: 'Sign it', tone: 'positive' },
        { value: 'walk_away', label: 'Walk away', tone: 'negative' },
      ],
      hints: { part: 'verdict' },
    } as RunField,
    { kind: 'number', integer: false, name: 'exposure', required: true, unit: 'EUR' },
    {
      kind: 'number',
      integer: false,
      name: 'confidence',
      required: true,
      min: 0,
      max: 1,
      unit: '%',
    },
    {
      kind: 'list',
      name: 'lines',
      required: true,
      item: {
        kind: 'object',
        name: 'line',
        required: true,
        fields: [
          { kind: 'text', name: 'clause', required: true },
          {
            kind: 'enum',
            name: 'risk',
            required: true,
            options: ['low', 'high'],
            optionDetails: [
              { value: 'low', tone: 'positive' },
              { value: 'high', label: 'High', tone: 'negative' },
            ],
          } as RunField,
          {
            kind: 'number',
            integer: false,
            name: 'cost',
            required: true,
            unit: 'EUR',
            aggregate: 'sum',
          },
        ],
      },
    },
  ],
};

const state = {
  result: {
    verdict: 'walk_away',
    exposure: 12500,
    confidence: 0.8,
    lines: [
      { clause: 'Liability', risk: 'high', cost: 1000 },
      { clause: 'Term', risk: 'low', cost: 250.5 },
    ],
  },
};

const resultPage = (spec: Spec) =>
  render(<GenerativePage spec={spec} store={createStateStore(state)} scope={{ result: review }} />);

describe('the result blocks', () => {
  it('writes an Amount in the unit the method gives it', () => {
    resultPage(
      page(
        {
          a: {
            type: 'Amount',
            props: { path: '/result/exposure', label: 'Exposure' },
            children: [],
          },
        },
        ['a'],
      ),
    );
    expect(screen.getByText('Exposure')).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/12,500/);
    expect(document.body.textContent).toMatch(/€|EUR/);
  });

  it('draws a Meter against the bounds the method gives it', () => {
    resultPage(
      page(
        {
          m: {
            type: 'Meter',
            props: { path: '/result/confidence', label: 'Confidence' },
            children: [],
          },
        },
        ['m'],
      ),
    );
    const meter = screen.getByRole('meter');
    expect(meter.getAttribute('aria-valuemin')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('1');
    expect(meter.getAttribute('aria-valuenow')).toBe('0.8');
  });

  it("shows a choice in a ToneBadge as its option's words, in its tone", () => {
    const { container } = resultPage(
      page({ t: { type: 'ToneBadge', props: { path: '/result/verdict' }, children: [] } }, ['t']),
    );
    expect(screen.getByText('Walk away')).toBeInTheDocument();
    expect(container.querySelector('[data-tone="negative"]')).not.toBeNull();
  });

  it('heads the result with its verdict, large, beside the title as the h1', () => {
    const { container } = resultPage(
      page(
        {
          h: {
            type: 'VerdictHeader',
            props: {
              path: '/result/verdict',
              title: 'Acme supply contract',
              eyebrow: null,
              subtitle: null,
            },
            children: [],
          },
        },
        ['h'],
      ),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Acme supply contract' }),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-verdict-header] [data-tone="negative"]')).not.toBeNull();
    expect(screen.getByText('Walk away')).toBeInTheDocument();
  });

  it('writes a table by its path: numbers in their unit, toned choices as badges, the total in its foot', () => {
    const { container } = resultPage(
      page(
        {
          t: {
            type: 'DataTable',
            props: {
              path: '/result/lines',
              columns: [
                { path: 'clause', label: 'Clause' },
                { path: 'risk', label: 'Risk' },
                { path: 'cost', label: 'Cost' },
              ],
              caption: null,
            },
            children: [],
          },
        },
        ['t'],
      ),
    );
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells[0]).toBe('Liability');
    expect(cells[1]).toBe('High');
    expect(cells[2]).toMatch(/1,000/);
    expect(container.querySelectorAll('tbody [data-tone]')).toHaveLength(2);
    // The total is a row of the table, under its own column, and the column
    // keeps the cents one of its amounts has.
    const foot = [...container.querySelectorAll('tfoot tr > *')].map((cell) => cell.textContent);
    expect(foot).toEqual(['Total', '', '€1,250.50']);
    expect(cells[2]).toBe('€1,000.00');
  });

  it('keeps a missing row in its place, with why, and out of the total', () => {
    const repairs: RunField = {
      kind: 'list',
      name: 'repairs',
      required: true,
      optionalItems: true,
      item: {
        kind: 'object',
        name: 'repair',
        required: true,
        fields: [
          { kind: 'text', name: 'place', required: true },
          { kind: 'number', integer: true, name: 'cost', required: true, aggregate: 'sum' },
        ],
      },
    };
    const gap = { _absent: true, variable_name: 'repair', kind: 'failed', reason: 'Refused.' };
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result',
                columns: [
                  { path: 'place', label: 'Place' },
                  { path: 'cost', label: 'Cost' },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({
          result: [{ place: 'Roof', cost: 40 }, gap, { place: 'Cellar', cost: 2 }],
        })}
        scope={{ result: repairs }}
      />,
    );
    const cells = (row: Element) => [...row.children].map((cell) => cell.textContent);
    expect([...container.querySelectorAll('tbody tr')].map(cells)).toEqual([
      ['1', 'Roof', '40'],
      ['2', 'Could not be made Refused.'],
      ['3', 'Cellar', '2'],
    ]);
    expect(container.querySelector('tfoot')!.textContent).toBe('Total · 1 missing42');
  });

  it('says what a column is on its header, and sets a title bold and a reference in mono', async () => {
    const orders: RunField = {
      kind: 'list',
      name: 'orders',
      required: true,
      item: {
        kind: 'object',
        name: 'order',
        required: true,
        fields: [
          { kind: 'text', name: 'po_number', required: true, hints: { intent: 'identifier' } },
          { kind: 'text', name: 'supplier', required: true, hints: { part: 'title' } },
        ],
      },
    };
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result/orders',
                columns: [
                  { path: 'po_number', label: 'Order' },
                  { path: 'supplier', label: 'From' },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({
          result: { orders: [{ po_number: 'PO-1', supplier: 'Nordlys' }] },
        })}
        scope={{
          result: { kind: 'object', name: 'output', required: true, fields: [orders] },
        }}
      />,
    );
    const [order, from] = container.querySelectorAll('tbody td');
    expect(order!.className).toContain('font-mono');
    expect(from!.className).toContain('font-semibold');
    expect(container.querySelector('tfoot')).toBeNull();
    screen.getByText('Order').focus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('po_number, Text');
  });

  it('writes a choice with no tones as a neutral badge, and an empty one as a dash', () => {
    const bills: RunField = {
      kind: 'list',
      name: 'bills',
      required: true,
      item: {
        kind: 'object',
        name: 'bill',
        required: true,
        fields: [
          { kind: 'enum', name: 'stage', required: false, options: ['rejected', 'paid_late'] },
          { kind: 'number', integer: false, name: 'due', required: true, unit: 'EUR' },
        ],
      },
    };
    const rows = [
      { stage: 'paid_late', due: -971.05 },
      { stage: '', due: 12.5 },
    ];
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result/bills',
                columns: [
                  { path: 'stage', label: 'Stage' },
                  { path: 'due', label: 'Due' },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({ result: { bills: rows } })}
        scope={{
          result: { kind: 'object', name: 'result', required: true, fields: [bills] },
        }}
      />,
    );
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells).toEqual(['Paid late', '\u2212€971.05', '—', '€12.50']);
    const tones = [...container.querySelectorAll('tbody [data-tone]')];
    expect(tones.map((badge) => badge.getAttribute('data-tone'))).toEqual(['neutral']);
  });

  it('writes the total of a column named with a leading slash', () => {
    const { container } = resultPage(
      page(
        {
          t: {
            type: 'DataTable',
            props: {
              path: '/result/lines',
              columns: [{ path: '/cost', label: 'Cost' }],
              caption: null,
            },
            children: [],
          },
        },
        ['t'],
      ),
    );
    expect(container.querySelector('[data-aggregate="sum"]')?.textContent).toMatch(/1,250\.5/);
  });

  it("writes a date as a day, and a number the method says nothing of as its column's format says", () => {
    const logged: RunField = {
      kind: 'list',
      name: 'stops',
      required: true,
      item: {
        kind: 'object',
        name: 'stop',
        required: true,
        fields: [
          { kind: 'date', name: 'on', required: true, datetime: false },
          { kind: 'number', integer: false, name: 'latitude', required: true },
        ],
      },
    } as RunField;
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result',
                columns: [
                  { path: 'on', label: 'On', format: null },
                  { path: 'latitude', label: 'Latitude', format: 'text' },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({ result: [{ on: '2025-03-09', latitude: 48.8566143 }] })}
        scope={{ result: logged }}
      />,
    );
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells[0]).not.toBe('2025-03-09');
    expect(cells[0]).toMatch(/2025/);
    expect(cells[1]).toBe('48.8566143');
  });

  it("writes a yes or no in the kernel's words, as every other block does", () => {
    const settled: RunField = {
      kind: 'list',
      name: 'invoices',
      required: true,
      item: {
        kind: 'object',
        name: 'invoice',
        required: true,
        fields: [
          { kind: 'text', name: 'reference', required: true },
          { kind: 'boolean', name: 'paid', required: true },
          {
            kind: 'list',
            name: 'reminders',
            required: true,
            item: { kind: 'boolean', name: 'reminder', required: true },
          },
        ],
      },
    } as RunField;
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result',
                columns: [
                  { path: 'reference', label: 'Reference', format: null },
                  { path: 'paid', label: 'Paid', format: 'text' },
                  { path: 'reminders', label: 'Reminders sent', format: null },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({
          result: [
            { reference: 'INV-1', paid: true, reminders: [] },
            { reference: 'INV-2', paid: false, reminders: [true, false] },
          ],
        })}
        scope={{ result: settled }}
      />,
    );
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells).toEqual(['INV-1', 'Yes', '', 'INV-2', 'No', 'Yes, No']);
  });

  it("writes a column that names a nested member by that member's meaning", () => {
    const priced: RunField = {
      kind: 'object',
      name: 'order',
      required: true,
      fields: [
        {
          kind: 'list',
          name: 'lines',
          required: true,
          item: {
            kind: 'object',
            name: 'line',
            required: true,
            fields: [
              { kind: 'text', name: 'label', required: true },
              {
                kind: 'object',
                name: 'price',
                required: true,
                fields: [
                  { kind: 'number', integer: false, name: 'amount', required: true, unit: 'EUR' },
                ],
              },
            ],
          },
        },
      ],
    };
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            t: {
              type: 'DataTable',
              props: {
                path: '/result/lines',
                columns: [
                  { path: 'label', label: 'Item' },
                  { path: 'price/amount', label: 'Price' },
                ],
                caption: null,
              },
              children: [],
            },
          },
          ['t'],
        )}
        store={createStateStore({
          result: { lines: [{ label: 'Retainer', price: { amount: 1200 } }] },
        })}
        scope={{ result: priced }}
      />,
    );
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells[1]).toMatch(/1,200/);
    expect(cells[1]).toMatch(/€|EUR/);
  });
});

const inputs: RunField[] = [
  { kind: 'text', name: 'question', required: true, examples: ['What does it cost?'] },
  { kind: 'text', name: 'playbook', required: false, hints: { role: 'reference' } },
  { kind: 'number', integer: false, name: 'budget', required: false, hints: { role: 'setting' } },
];

describe('the input blocks', () => {
  it('offers the value a reference was given last, in one tap, when the host remembers it', () => {
    const store = createStateStore({ inputs: {} });
    render(
      <FrameHostProvider
        host={{
          lastValue: (path) =>
            path === '/inputs/playbook'
              ? { value: 'Q3 rules', label: 'Use last: Q3 rules' }
              : undefined,
        }}
      >
        <GenerativePage
          spec={page(
            {
              p: {
                type: 'ReferencePicker',
                props: { path: '/inputs/playbook', label: 'Playbook', hint: null },
                children: [],
              },
            },
            ['p'],
          )}
          store={store}
          scope={{ inputs }}
        />
      </FrameHostProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Use last: Q3 rules' }));
    expect(store.get('/inputs/playbook')).toBe('Q3 rules');
  });

  it('holds the last value back while the host has the page disabled', () => {
    const store = createStateStore({ inputs: {} });
    render(
      <FrameHostProvider
        host={{ lastValue: () => ({ value: 'Q3 rules', label: 'Use last: Q3 rules' }) }}
      >
        <GenerativePage
          spec={page(
            {
              p: {
                type: 'ReferencePicker',
                props: { path: '/inputs/playbook', label: 'Playbook', hint: null },
                children: [],
              },
            },
            ['p'],
          )}
          store={store}
          scope={{ inputs, env: { disabled: true } }}
        />
      </FrameHostProvider>,
    );
    const button = screen.getByRole('button', { name: 'Use last: Q3 rules' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(store.get('/inputs/playbook')).toBeUndefined();
  });

  it('writes an example as the value its input holds: a number as a number, a text as a text', () => {
    const typed: RunField[] = [
      {
        kind: 'number',
        integer: true,
        name: 'nights',
        required: true,
        examples: ['3', 'many'],
      },
      { kind: 'text', name: 'postcode', required: true, examples: [75001] },
      inputs[0]!,
    ];
    const store = createStateStore({ inputs: {} });
    render(
      <GenerativePage
        spec={page(
          {
            n: { type: 'ExampleChips', props: { path: '/inputs/nights' }, children: [] },
            c: { type: 'ExampleChips', props: { path: '/inputs/postcode' }, children: [] },
            q: { type: 'ExampleChips', props: { path: '/inputs/question' }, children: [] },
          },
          ['n', 'c', 'q'],
        )}
        store={store}
        scope={{ inputs: typed }}
      />,
    );
    // An example the number cannot hold draws no chip.
    expect(screen.queryByRole('button', { name: /many/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /3/ }));
    expect(store.get('/inputs/nights')).toBe(3);
    fireEvent.click(screen.getByRole('button', { name: /75001/ }));
    expect(store.get('/inputs/postcode')).toBe('75001');
    fireEvent.click(screen.getByRole('button', { name: /What does it cost\?/ }));
    expect(store.get('/inputs/question')).toBe('What does it cost?');
  });

  it('folds the settings away until the person opens them', () => {
    const { container } = render(
      <GenerativePage
        spec={page(
          {
            f: { type: 'SettingsFold', props: { title: 'Fine-tune', lede: null }, children: ['b'] },
            b: { type: 'MthdsField', props: { path: '/inputs/budget' }, children: [] },
          },
          ['f'],
        )}
        store={createStateStore({ inputs: {} })}
        scope={{ inputs }}
      />,
    );
    const fold = container.querySelector('details[data-settings-fold]') as HTMLDetailsElement;
    expect(fold.open).toBe(false);
    expect(screen.getByText('Fine-tune')).toBeInTheDocument();
  });
});
