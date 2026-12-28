import type { Meta, StoryObj } from '@storybook/react-vite';
import { createStateStore } from '@json-render/core';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  CONTRACTS as COMPOSITE_CONTRACTS,
  OUTPUT_FORM as COMPOSITE_FORM,
} from '../_generated/composites';
import { CONTRACTS, OUTPUT_FORM } from '../_generated/gaps';
import { buildResultField, getPipeIOContract, getPipeOutputForm } from '../../core';
import { GenerativePage } from '../../generative';
import { ResultView } from '../result-view';
import {
  FILES_ONE_MISSING,
  FINDINGS_ONE_MISSING,
  NOTES_ONE_MISSING,
  LONG_REASON,
  OLDER_FORM,
  PICTURES,
  PICTURES_ONE_MISSING,
  REPAIRS_ALL_MISSING,
  REPAIRS_EVERY_KIND,
  REPAIRS_MANY_MISSING,
  REPAIRS_ONE_MISSING,
  WIDTHS_ONE_MISSING,
  expected,
  refused,
} from './gap-payloads';

/**
 * A result that is missing, in the place it would have taken.
 *
 * A list declared `X?[]` keeps a slot for every item it was asked for, and a
 * missing one holds the reason it is missing. Each story is one layout a list
 * takes, with the gap drawn as that layout keeps it: a line across a table, a
 * dashed card, a dashed frame the size of a picture, a numbered line. As soon
 * as one item is missing every item shows its position, and a list nothing is
 * missing from (`Outputs/Lists`) shows none.
 *
 * Never an alert, never a red: the run finished, and this is part of what it
 * says. See docs/missing-results.md.
 */
const meta = {
  title: 'Outputs/Missing results',
  component: ResultView,
  args: {
    contracts: CONTRACTS,
    outputForm: OUTPUT_FORM,
    domain: 'gaps',
    maxWidth: 720,
    pipeCode: 'repairs',
    value: REPAIRS_ONE_MISSING,
  },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every story renders twice - the `ThemePair` decorator shows both themes. */
const BOTH_THEMES = 2;

/** The phone's panel: a 375px screen less its margins. */
const PHONE = 343;

async function expectGaps(canvasElement: HTMLElement, form: string, count: number) {
  await expect(canvasElement.querySelectorAll(`[data-missing="${form}"]`)).toHaveLength(
    count * BOTH_THEMES,
  );
  // Told, never announced: nothing here is an alert, and no raw document shows.
  await expect(within(canvasElement).queryAllByRole('alert')).toHaveLength(0);
  await expect(canvasElement.textContent).not.toContain('_absent');
}

/** Scrolls each table to both its ends, and holds the gap's words inside what shows of it. */
async function expectWordsStayInView(canvasElement: HTMLElement, selector: string) {
  const boxes = canvasElement.querySelectorAll<HTMLElement>(selector);
  await expect(boxes).toHaveLength(BOTH_THEMES);
  for (const box of boxes) {
    await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    const words = box.querySelector<HTMLElement>('[data-missing]')!;
    for (const left of [0, box.scrollWidth]) {
      box.scrollLeft = left;
      const seen = box.getBoundingClientRect();
      await waitFor(() => {
        const drawn = words.getBoundingClientRect();
        expect(drawn.left).toBeGreaterThanOrEqual(seen.left);
        expect(drawn.right).toBeLessThanOrEqual(seen.right + 1);
      });
    }
    box.scrollLeft = 0;
  }
}

export const InATable: Story = {
  name: 'Table → a line across the row',
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'row', 1);
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('3 results · 1 missing')).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText('Total · 1 missing')).toHaveLength(BOTH_THEMES);
  },
};

export const InATableInAnApp: Story = {
  name: 'Table, in an app',
  args: { presentation: 'app', name: 'repairs' },
};

/** On a phone the table scrolls sideways, and the gap's words stay whole in view. */
export const InATableOnAPhone: Story = {
  name: 'Table, on a phone',
  args: { width: PHONE, presentation: 'app', name: 'repairs' },
  play: async ({ canvasElement }) => {
    await expectWordsStayInView(canvasElement, '[data-table-box]');
  },
};

/** A composite declares no members, and its lists keep their gaps all the same. */
export const InAComposite: Story = {
  name: 'Composite, on a phone',
  args: {
    contracts: COMPOSITE_CONTRACTS,
    outputForm: COMPOSITE_FORM,
    domain: 'composites',
    pipeCode: 'launch_report',
    value: {
      repairs: REPAIRS_ONE_MISSING.map((repair) => ({ ...repair, checked_by_the_inspector: true })),
      notes: NOTES_ONE_MISSING,
      plan: refused('plan'),
    },
    width: PHONE,
    presentation: 'app',
  },
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'row', 3);
    await expectWordsStayInView(canvasElement, '[data-table-box]');
  },
};

/** The table of a layout written for one method, as wide as its columns ask. */
export const InAGenerativeTable: Story = {
  name: 'Generative table, on a phone',
  render: () => (
    <div style={{ width: PHONE }}>
      <GenerativePage
        spec={{
          root: 'table',
          elements: {
            table: {
              type: 'DataTable',
              props: {
                path: '/result',
                columns: [
                  { path: 'place', label: 'Place on the site' },
                  { path: 'urgency', label: 'Urgency of the work' },
                  { path: 'width', label: 'Width of the crack' },
                  { path: 'cost', label: 'Cost of the repair' },
                ],
                caption: null,
              },
              children: [],
            },
          },
        }}
        store={createStateStore({ result: REPAIRS_ONE_MISSING })}
        scope={{
          result: buildResultField(
            getPipeOutputForm(OUTPUT_FORM, 'gaps', 'repairs')!,
            getPipeIOContract(CONTRACTS, 'gaps', 'repairs')!.output.json_schema,
          ),
        }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'row', 1);
    await expectWordsStayInView(canvasElement, '[data-data-table] > div');
  },
};

export const InABlockTable: Story = {
  name: 'Table whose rows stack, on a phone',
  args: { width: PHONE, presentation: 'app', name: 'repairs', tableLayout: 'stack' },
};

/** Neighbours missing for the same reason are one line, with their range and their number. */
export const Many: Story = {
  name: 'Many missing → folded',
  args: { value: REPAIRS_MANY_MISSING },
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'row', 2);
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('5–20')).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText('16 not started')).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText('3 results · 17 missing')).toHaveLength(BOTH_THEMES);
  },
};

export const Every: Story = {
  name: 'Every one missing',
  args: { value: REPAIRS_ALL_MISSING, presentation: 'app', name: 'repairs' },
};

/** What each kind says. A skipped item is told by what stopped first. */
export const EveryKind: Story = {
  name: 'Every kind',
  args: { value: REPAIRS_EVERY_KIND },
};

export const InFrench: Story = {
  name: 'Every kind, in French',
  args: { value: REPAIRS_EVERY_KIND, presentation: 'app', name: 'réparations', locale: 'fr' },
};

/** `reason` is a field of this record too: only an absence document's mark makes a gap. */
export const AsCards: Story = {
  name: 'Cards → a dashed card',
  args: { pipeCode: 'findings', value: FINDINGS_ONE_MISSING, presentation: 'app' },
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'card', 1);
    await expect(canvasElement.querySelectorAll('[data-record-cards] > article')).toHaveLength(
      2 * BOTH_THEMES,
    );
  },
};

export const AsPictures: Story = {
  name: 'Pictures → a dashed frame, in an app',
  args: { pipeCode: 'pictures', value: PICTURES_ONE_MISSING, presentation: 'app' },
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'tile', 1);
  },
};

export const AsPicturesInStudio: Story = {
  name: 'Pictures',
  args: { pipeCode: 'pictures', value: PICTURES_ONE_MISSING },
};

export const AsPicturesOnAPhone: Story = {
  name: 'Pictures, on a phone',
  args: {
    pipeCode: 'pictures',
    value: PICTURES_ONE_MISSING,
    presentation: 'app',
    width: PHONE,
  },
};

/** A reason longer than a picture's frame scrolls inside it, from the keyboard too. */
export const ALongReason: Story = {
  name: 'Pictures → a long reason',
  args: {
    pipeCode: 'pictures',
    value: { items: [PICTURES[0], LONG_REASON] },
    presentation: 'app',
    width: PHONE,
  },
  play: async ({ canvasElement }) => {
    const frames = canvasElement.querySelectorAll<HTMLElement>('[data-missing="tile"]');
    await expect(frames).toHaveLength(BOTH_THEMES);
    for (const frame of frames) {
      await expect(frame.scrollHeight).toBeGreaterThan(frame.clientHeight);
      await expect(Math.abs(frame.offsetWidth - frame.offsetHeight)).toBeLessThanOrEqual(1);
      await expect(frame).toHaveAttribute('tabindex', '0');
    }
  },
};

export const AsFiles: Story = {
  name: 'Files → a numbered row',
  args: { pipeCode: 'files', value: FILES_ONE_MISSING },
};

export const AsTexts: Story = {
  name: 'Texts → numbered lines',
  args: { pipeCode: 'notes', value: NOTES_ONE_MISSING },
};

/** Numbers stop being chips, which say nothing of the one that is not there. */
export const AsNumbers: Story = {
  name: 'Numbers → numbered lines',
  args: { pipeCode: 'widths', value: WIDTHS_ONE_MISSING },
};

/** The data view draws a gap as one line. What it copies is the whole document. */
export const AsData: Story = {
  name: 'As data',
  args: { value: REPAIRS_ONE_MISSING },
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button', { name: 'JSON' })) {
      await userEvent.click(button);
    }
    await expect(canvasElement.textContent).toContain(
      'missing · Could not be made: The model refused this photo on policy grounds.',
    );
    await expect(canvasElement.textContent).not.toContain('variable_name');
  },
};

/** A host that shows results to people who only run the method keeps some reasons from them. */
export const ReasonKept: Story = {
  name: 'A reason the host leaves out',
  args: {
    value: REPAIRS_MANY_MISSING,
    presentation: 'app',
    name: 'repairs',
    readAbsenceReason: (reason, kind) => (kind === 'failed' ? undefined : reason),
  },
};

export const WholeOutput: Story = {
  name: 'A whole output',
  args: { pipeCode: 'finding', value: refused('finding'), name: 'finding' },
  play: async ({ canvasElement }) => {
    await expectGaps(canvasElement, 'whole', 1);
    // Nothing to save, to copy or to view another way.
    await expect(within(canvasElement).queryAllByRole('button')).toHaveLength(0);
  },
};

export const WholeOutputOlderForm: Story = {
  name: 'A whole output, in the older form, in an app',
  args: { pipeCode: 'finding', value: OLDER_FORM, presentation: 'app', name: 'finding' },
};

export const NothingToShow: Story = {
  name: 'A whole output with nothing to show',
  args: { pipeCode: 'finding', value: expected('finding'), name: 'finding', onlyOutput: true },
};
