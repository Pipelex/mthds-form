/**
 * A missing result as the view draws it: the item's place, its position, its
 * words, and nothing of the absence document itself. `Outputs/Missing results`
 * shows the same lists; what is asserted here is what a picture cannot say.
 */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RunField } from '../../core';
import { getPipeIOContract } from '../../core/contracts';
import { buildResultField } from '../../core/derive';
import { getPipeOutputForm } from '../../core/output-form';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/gaps';
import {
  FILES_ONE_MISSING,
  FINDINGS_ONE_MISSING,
  NOTES_ONE_MISSING,
  OLDER_FORM,
  PICTURES,
  PICTURES_ONE_MISSING,
  REPAIRS,
  REPAIRS_ALL_MISSING,
  REPAIRS_MANY_MISSING,
  REPAIRS_ONE_MISSING,
  WIDTHS,
  WIDTHS_ONE_MISSING,
  expected,
  refused,
  skipped,
} from '../../__stories__/outputs/gap-payloads';
import {
  DEFAULT_FIELD_STRINGS,
  FieldPresentationProvider,
  JsonView,
  ResultEnvProvider,
  ResultField,
  StuffViewer,
  type FieldPresentation,
  type ReadAbsenceReason,
  type StuffViewerProps,
} from '..';
import { stubClipboard } from './stub-clipboard';

const REFUSAL = 'The model refused this photo on policy grounds.';

function fieldOf(pipe: string): RunField {
  return buildResultField(
    getPipeOutputForm(OUTPUT_FORM, 'gaps', pipe)!,
    getPipeIOContract(CONTRACTS, 'gaps', pipe)!.output.json_schema,
  );
}

function show(
  pipe: string,
  value: unknown,
  {
    presentation = 'studio',
    readAbsenceReason,
    ...props
  }: {
    presentation?: FieldPresentation;
    readAbsenceReason?: ReadAbsenceReason;
  } & Partial<StuffViewerProps> = {},
) {
  return render(
    <FieldPresentationProvider presentation={presentation}>
      <ResultEnvProvider {...(readAbsenceReason ? { readAbsenceReason } : {})}>
        <StuffViewer field={fieldOf(pipe)} value={value} {...props} />
      </ResultEnvProvider>
    </FieldPresentationProvider>,
  ).container;
}

const gaps = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[data-missing]')];
const positions = (root: HTMLElement) =>
  [...root.querySelectorAll('[data-position]')].map((node) => node.textContent);

afterEach(cleanup);

describe('a table with a gap', () => {
  it('numbers its rows and gives the gap one line across the columns', () => {
    const root = show('repairs', REPAIRS_ONE_MISSING);
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(positions(root)).toEqual(['1', '2', '3', '4']);
    expect(screen.getByRole('columnheader', { name: 'Position' })).toBeTruthy();
    const cells = within(rows[2]!).getAllByRole('cell');
    expect(cells).toHaveLength(2);
    expect(cells[1]!.getAttribute('colspan')).toBe('4');
    expect(cells[1]!.textContent).toBe(`Could not be made ${REFUSAL}`);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('counts and totals the results alone, and says how many are missing', () => {
    show('repairs', REPAIRS_ONE_MISSING);
    expect(screen.getByText('3 results · 1 missing')).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Total · 1 missing' })).toBeTruthy();
    expect(screen.getByText('€2,910')).toBeTruthy();
  });

  it('keeps an open row the item it is, whatever is missing above it', () => {
    render(
      <ResultEnvProvider tableColumns={2}>
        <StuffViewer field={fieldOf('repairs')} value={REPAIRS_ONE_MISSING} />
      </ResultEnvProvider>,
    );
    // The third item is the second one held: its toggle names its own place.
    expect(screen.queryByRole('button', { name: /details of row 2$/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /details of row 3$/ }));
    expect(screen.getByText('€640')).toBeTruthy();
  });

  it('says why under its headers when every item is missing', () => {
    const root = show('repairs', REPAIRS_ALL_MISSING);
    expect(positions(root)).toEqual(['1', '2–17']);
    expect(screen.getByText('0 results · 17 missing')).toBeTruthy();
    expect(root.querySelector('[data-aggregates]')).toBeNull();
  });
});

describe('every other layout', () => {
  it.each([
    ['findings', FINDINGS_ONE_MISSING, 'app', 'card', ['1', '2', '3']],
    ['pictures', PICTURES_ONE_MISSING, 'app', 'tile', ['1', '2', '3', '4']],
    ['pictures', PICTURES_ONE_MISSING, 'studio', 'tile', ['1', '2', '3', '4']],
    ['files', FILES_ONE_MISSING, 'studio', 'row', ['1', '2', '3']],
    ['notes', NOTES_ONE_MISSING, 'studio', 'row', ['1', '2', '3']],
    ['widths', WIDTHS_ONE_MISSING, 'app', 'row', ['1', '2', '3', '4']],
  ] as const)('%s keep the gap in its place, %#', (pipe, value, presentation, form, expectedAt) => {
    const root = show(pipe, value, { presentation });
    expect(positions(root)).toEqual(expectedAt);
    expect(gaps(root).map((gap) => gap.dataset.missing)).toEqual([form]);
    expect(root.textContent).not.toContain('variable_name');
  });

  it('names a numbered picture by its place and its file, in an app', () => {
    const root = show('pictures', PICTURES_ONE_MISSING, { presentation: 'app' });
    expect(root.textContent).toContain('1 · stairwell');
    expect(root.textContent).toContain('4 · courtyard');
  });

  it('draws frames, not file rows, when every picture is missing', () => {
    const root = show('pictures', { items: [skipped('picture', refused('photo'))] });
    expect(gaps(root)[0]!.dataset.missing).toBe('tile');
  });

  it('shows no position when nothing is missing', () => {
    for (const [pipe, value] of [
      ['repairs', REPAIRS],
      ['pictures', { items: PICTURES }],
      ['widths', { items: WIDTHS }],
    ] as const) {
      const root = show(pipe, value);
      expect(positions(root)).toEqual([]);
      expect(root.textContent).toContain('3 items');
      cleanup();
    }
  });

  it('keeps the gaps of the lists a composite is made of', () => {
    const composite: RunField = {
      kind: 'unknown',
      name: 'survey',
      required: true,
      conceptRef: 'native.Composite',
    };
    const { container } = render(
      <ResultField
        field={composite}
        value={{ repairs: REPAIRS_ONE_MISSING, notes: NOTES_ONE_MISSING, plan: refused('plan') }}
      />,
    );
    expect(gaps(container)).toHaveLength(3);
    expect(positions(container)).toEqual(['1', '2', '3', '4', '1', '2', '3']);
    expect(container.textContent).not.toContain('variable_name');
  });
});

describe('a reason the host reads', () => {
  it('is left out where the host answers nothing, and only the words stay', () => {
    const root = show('repairs', REPAIRS_MANY_MISSING, {
      readAbsenceReason: (reason, kind) => (kind === 'failed' ? undefined : reason),
    });
    const [failed, stopped] = gaps(root);
    expect(failed!.textContent).toBe('Could not be made');
    expect(stopped!.textContent).toContain('your credit ran out');
  });
});

describe('a whole output that is missing', () => {
  // So a copy control that is drawn is found.
  stubClipboard();

  it.each([
    ['the standard’s form', refused('finding')],
    ['the older form', OLDER_FORM],
  ])('says so, with nothing to save, copy or switch to: %s', (_form, value) => {
    const root = show('finding', value, { name: 'finding' });
    expect(gaps(root)[0]!.textContent).toBe(
      `The run finished, but this result is missing. ${REFUSAL}`,
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('says that there is nothing to show, by whether it is the only output', () => {
    expect(show('finding', expected('finding')).textContent).toContain(
      'This result has nothing to show.',
    );
    cleanup();
    expect(show('finding', expected('finding'), { onlyOutput: true }).textContent).toContain(
      'The run finished with nothing to show.',
    );
  });

  it('is read by a field a host mounts on its own too', () => {
    const { container } = render(<ResultField field={fieldOf('notes')} value={refused('notes')} />);
    expect(gaps(container)[0]!.dataset.missing).toBe('whole');
  });
});

describe('the data view', () => {
  stubClipboard();

  const composite: RunField = {
    kind: 'unknown',
    name: 'survey',
    required: true,
    conceptRef: 'native.Composite',
  };
  const SURVEY = {
    repairs: REPAIRS_ONE_MISSING,
    plan: refused('plan'),
    visit: { notes: NOTES_ONE_MISSING, by: 'gap 0' },
    raw: { json_obj: { _absent: true } },
  };
  const report: RunField = {
    kind: 'object',
    name: 'report',
    required: true,
    fields: [{ kind: 'text', name: 'site', required: true }, composite],
  };
  const reports: RunField = { kind: 'list', name: 'reports', required: true, item: report };

  it.each([
    ['on its own', composite, SURVEY],
    ['in a structure', report, { site: 'North', survey: SURVEY }],
    ['in the cell of a table', reports, [{ site: 'North', survey: SURVEY }]],
  ])('tells the gaps of a composite, and keeps what the host keeps: %s', (_where, field, value) => {
    for (const view of ['rendered', 'json'] as const) {
      const { container } = render(
        <ResultEnvProvider readAbsenceReason={() => undefined}>
          <StuffViewer field={field} value={value} defaultView={view} />
        </ResultEnvProvider>,
      );
      expect(container.textContent!.match(/Could not be made/g)).toHaveLength(3);
      expect(container.innerHTML).not.toContain(REFUSAL);
      // The method's own data is shown as it is.
      expect(container.textContent).toContain('"by": "gap 0"');
      expect(container.textContent!.match(/_absent/g)).toHaveLength(1);
      cleanup();
    }
  });

  it.each([
    ['repairs', REPAIRS_ONE_MISSING],
    ['notes', NOTES_ONE_MISSING],
  ])('draws a gap of %s as one line and copies the whole document', (pipe, value) => {
    const { container } = render(<JsonView value={value} field={fieldOf(pipe)} />);
    expect(container.textContent).toContain(`missing · Could not be made: ${REFUSAL}\n`);
    expect(container.textContent).not.toContain('_absent');
    fireEvent.click(screen.getByRole('button', { name: DEFAULT_FIELD_STRINGS.copyJson }));
    const [copied] = vi.mocked(navigator.clipboard.writeText).mock.lastCall!;
    expect(JSON.parse(copied)).toEqual(value);
  });
});
