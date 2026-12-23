import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CONTRACTS, OUTPUT_FORM } from '../_generated/results';
import { PAYLOADS } from '../_generated/results.payloads';
import { formatFieldNumber, readDateContent } from '../../core';
import { DEFAULT_FIELD_STRINGS } from '../../react';
import { ResultView, itemsOf } from '../result-view';

/**
 * A pipe's RESULT, rendered from its output descriptor.
 *
 * **Everything on this page came out of a real run.** The descriptors are
 * `output_form` and the payload schemas are `json_schema` on the output
 * contract — both standard artifacts, read off the engine's own builders by
 * `make fixtures` — and the payloads beside them are the `main_stuff.json` the
 * real `pipelex run bundle` CLI wrote when each pipe was actually executed
 * (`make fixtures-runs`). Nothing here is hand-written, and the payloads could
 * not be: what a run returns is knowable only by running it.
 *
 * What these stories demonstrate is that **an output is a concept ref exactly
 * like an input**: the same descriptor vocabulary, mapped by the same
 * `buildResultField`/`buildRunFields` mapper, into the same `RunField`. Only the
 * presentation differs — a result is read, not edited.
 *
 * ## What the corpus covers, and why it is this wide
 *
 * A renderer that has only ever met one shape is a renderer nobody has tested.
 * These pipes were chosen to span the result surface rather than to repeat it:
 * every native scalar (a wrapping content model and a multi-property one), a
 * flat structure, one and four levels of nesting, a list long enough to scroll,
 * and both file-bearing kinds — the second of which needs a `PipeExtract`,
 * because the language forbids a `PipeLLM` resolving to a concept containing
 * images.
 *
 * ## Why the assertions read the fixture instead of naming values
 *
 * A live model does not answer the same way twice — the sentiment case came back
 * `neutral` on one sweep and `positive` on the next, both defensible. A play
 * function that hard-codes `'neutral'` asserts the model's mood rather than the
 * renderer, and fails on the next sweep for a reason nobody should have to
 * investigate. So each assertion reads the value out of the payload it is
 * rendering and checks it reached the DOM, which is what the renderer is
 * actually responsible for.
 */

const meta = {
  title: 'Outputs/Results',
  component: ResultView,
  args: { contracts: CONTRACTS, outputForm: OUTPUT_FORM, domain: 'results' },
} satisfies Meta<typeof ResultView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every story renders twice - the `ThemePair` decorator shows both themes. */
const BOTH_THEMES = 2;

function payload(pipeCode: string): Record<string, unknown> {
  return PAYLOADS[`results.${pipeCode}`] as Record<string, unknown>;
}

/** A live payload is arbitrary text; a substring of it is not a valid pattern. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** One story's args, with its own payload wired in. */
function story(pipeCode: string, maxWidth?: number) {
  return { pipeCode, value: payload(pipeCode), ...(maxWidth ? { maxWidth } : {}) };
}

// ─── Native scalars ──────────────────────────────────────────────────────────

/**
 * A `Text` output. Its content model wraps the value under `text`, so the
 * renderer unwraps by that property NAME — read off the payload schema, never
 * worked out by counting the value's properties.
 */
export const NativeText: Story = {
  args: story('plain_text_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opening = (payload('plain_text_result').text as string).slice(0, 24);
    await expect(canvas.getAllByText(new RegExp(escapeRegExp(opening)))).toHaveLength(BOTH_THEMES);
  },
};

/**
 * A `Number` output — the same single-property unwrap, over `number`, written
 * grouped and rounded as every number is (`formatFieldNumber`, read here as an
 * oracle).
 */
export const NativeNumber: Story = {
  args: story('number_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const value = payload('number_result').number as number;
    const written = formatFieldNumber(
      { integer: false },
      value,
      DEFAULT_FIELD_STRINGS.numberLocale,
    );
    await expect(canvas.getAllByText(written)).toHaveLength(BOTH_THEMES);
  },
};

/**
 * A `YesNo` output. The payload is a boolean under `yes_no`, and `false` is a
 * VALUE — the arm that used to render as an absence.
 */
export const NativeYesNo: Story = {
  args: story('yes_no_result'),
};

/**
 * A `Date` output. `native.Date`'s content model is `{date, time}` — two
 * properties, so nothing unwraps, and the `date` arm reads the model itself.
 * That is the opposite of a `date` FIELD inside a structure, which arrives in
 * the serializer's typed envelope; both are read by the same `readDateContent`,
 * keyed by the kind the descriptor states.
 */
export const NativeDate: Story = {
  args: story('date_result'),
};

/**
 * An `Html` output — a multi-property content model (`{inner_html, css_class}`),
 * so it renders as an object rather than unwrapping.
 *
 * The markup is rendered in a sandboxed frame with no scripts, never injected
 * into the host's DOM: a model's HTML there would be an XSS sink on the host's
 * origin. See `docs/result-view.md` § Markup, and `Outputs/Html page` for a
 * whole document.
 */
export const NativeHtml: Story = {
  args: story('html_result', 720),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText(/\[object Object\]/)).toBeNull();
  },
};

// ─── Structures ──────────────────────────────────────────────────────────────

/** A flat structure: an enum, a number and an optional prose field, from one run. */
export const FlatStructure: Story = {
  args: story('flat_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const value = payload('flat_result');
    await expect(canvas.getAllByText(String(value.label))).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(String(value.confidence))).toHaveLength(BOTH_THEMES);
  },
};

// ─── Presentation ───────────────────────────────────────────────────────────────

/**
 * The SAME invoice, in the two presentations - the pair is the point.
 *
 * Every other story on this page renders in `studio`, the default, where a
 * label is the identifier the author wrote in `src/__stories__/_structures/results.mthds`:
 * `issued_on`, in mono, beside `results.Invoice`. Nothing is prettified,
 * because in this mode a prettified name is a name that no longer matches the
 * bundle you would go and edit.
 *
 * `app` is the other audience. There the person reading has never seen the
 * source, so the identifier becomes a humanised sans label and the concept pill
 * - the method's vocabulary, not the reader's - goes away.
 *
 * The result side follows this switch because the INPUT side does, and the two
 * describe the same fields: a form asking for `issued_on` and a result
 * announcing "Issued on" would be two spellings of one identifier on one
 * screen. That divergence shipped once.
 */
export const StudioLabels: Story = {
  args: story('nested_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The authored identifier, verbatim - and its humanised twin absent.
    await expect(canvas.getAllByText('issued_on')).toHaveLength(BOTH_THEMES);
    await expect(canvas.queryByText('Issued on')).toBeNull();
    await expect(canvas.getAllByText('results.Invoice')).toHaveLength(BOTH_THEMES);
  },
};

export const AppLabels: Story = {
  args: { ...story('nested_result'), presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('Issued on')).toHaveLength(BOTH_THEMES);
    await expect(canvas.queryByText('issued_on')).toBeNull();
    await expect(canvas.queryByText('results.Invoice')).toBeNull();
  },
};

/**
 * One level of nesting: a structure carrying a date, a boolean and a list of
 * concepts.
 *
 * The date is the story: nothing in the descriptor says what form it arrives
 * in, only a real payload does — and two real runs answered differently. The
 * runtime's own serializer wraps it in a typed envelope, `{date, __class__,
 * __module__}`, and the hosted worker, rendering a structure the bundle
 * defines from raw content, sends a plain ISO string. The assertion reads the
 * date through `readDateContent`, which is how the renderer reads it, so the
 * story holds whichever form the last sweep captured.
 */
export const NestedStructure: Story = {
  args: story('nested_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const value = payload('nested_result');
    const issuedOn = readDateContent(value.issued_on)?.date ?? '';
    await expect(issuedOn).not.toBe('');
    await expect(canvas.getAllByText(String(value.reference))).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(issuedOn)).toHaveLength(BOTH_THEMES);
    await expect(canvas.queryByText(/__class__/)).toBeNull();
  },
};

/**
 * **Four levels of nesting**, each adding a different kind beside its list:
 * a company holding divisions holding teams holding people, with enums, dates,
 * booleans, numbers and lists of plain text at four different depths.
 *
 * This is the one that answers "does the recursion actually hold up" — a list
 * inside an object inside a list inside an object inside a list, rendered by one
 * component calling itself.
 */
export const DeeplyNested: Story = {
  args: story('deep_result', 720),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const divisions = payload('deep_result').divisions as { name: string }[];
    // The outer list is a table now, so the depth below it arrives on demand
    // rather than all at once - which is the point: a company's every team
    // member laid out at once was two thousand pixels of page.
    await expect(canvas.getAllByRole('columnheader', { name: 'teams' })).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(divisions[0]!.name)).toHaveLength(BOTH_THEMES);
    // Opening one row reaches the level beneath it, and the recursion continues
    // from there - each nested list a table of its own.
    // Named, not indexed: the panel's Result/JSON switch comes first in the DOM,
    // so "the first button" stopped meaning "the first row's chevron".
    const [firstRow] = canvas.getAllByRole('button', {
      name: DEFAULT_FIELD_STRINGS.toggleRowDetails(1),
    });
    await userEvent.click(firstRow!);
    await expect(canvas.getAllByRole('columnheader', { name: 'members' }).length).toBeGreaterThan(
      0,
    );
  },
};

/** Every scalar kind at once, with two optionals a run may leave empty. */
export const EveryKind: Story = {
  args: story('every_kind_result', 640),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const value = payload('every_kind_result');
    await expect(canvas.getAllByText(String(value.title))).toHaveLength(BOTH_THEMES);
  },
};

// ─── Plurality ───────────────────────────────────────────────────────────────

/**
 * A `Concept[]` output. Two things at once: the descriptor is a `list` node
 * (plurality is carried by the descriptor, exactly as for a plural input), and
 * the payload schema is `ListContent[…]`, naming the `items` property the
 * renderer unwraps by the same `contentKey` path a scalar uses. What the wire
 * actually carries is either that envelope or a bare array — the hosted runner
 * renders a plural of a structure the bundle defines from raw content, without
 * the envelope — and `unwrap` passes an array through, so both render. See
 * `itemsOf` in `result-view.tsx`.
 */
export const PluralResult: Story = {
  args: story('plural_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = itemsOf(payload('plural_result')) as { label: string }[];
    await expect(items.length).toBeGreaterThan(1);
    for (const item of items) {
      await expect(canvas.getAllByText(item.label)).toHaveLength(BOTH_THEMES);
    }
  },
};

/**
 * **A long list** — fifteen structured entries, each an object of its own.
 *
 * Length is its own test. A list of two says nothing about the index labels, the
 * row chrome or the vertical rhythm at the scale a real result reaches, and it is
 * the case where a renderer that re-derives per row rather than per list starts
 * to be felt.
 */
export const LongList: Story = {
  args: story('long_list_result', 640),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = itemsOf(payload('long_list_result')) as { label: string }[];
    await expect(items.length).toBeGreaterThanOrEqual(10);
    // The last entry: if the list rendered short, this is what says so.
    await expect(canvas.getAllByText(items[items.length - 1]!.label)).toHaveLength(BOTH_THEMES);
  },
};

// ─── File-bearing ────────────────────────────────────────────────────────────

/**
 * A generated image — the arm that used to render `[object Object]`.
 *
 * `native.Image`'s content model is read through `readImageContent`, and the
 * `url` a run produces is a `pipelex-storage://` reference a browser cannot
 * paint. Resolving one is the host's seam (`docs/upload-seam.md`), so with no
 * resolver the reference is shown as what it is rather than as a broken image —
 * which is exactly what a host without a resolver sees.
 */
export const GeneratedImage: Story = {
  args: story('image_result'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const url = payload('image_result').url as string;
    // NAMED, not printed whole: ninety characters of UUID and hash wrapped over
    // five lines says one thing, and the thing it says is "this is a file". The
    // whole reference stays on the title, which is the part worth copying.
    const name = url.split('/').pop()!;
    await expect(canvas.getAllByText(name)).toHaveLength(BOTH_THEMES);
    // The whole reference is reachable: on the title, and on the clipboard.
    await expect(canvas.getAllByTitle(new RegExp(escapeRegExp(url))).length).toBeGreaterThanOrEqual(
      BOTH_THEMES,
    );
    await expect(canvas.queryByText(/\[object Object\]/)).toBeNull();
  },
};

/** The real extraction's first page, and the parts of it a reader is shown. */
function extractedPage() {
  const [page] = itemsOf(payload('page_result')) as {
    text_and_images: { text: { text: string } };
    page_view: { url: string };
  }[];
  if (!page) throw new Error('The page fixture holds no page');
  const text = page.text_and_images.text.text;
  const heading = /^# (.+)$/m.exec(text)?.[1];
  const caption = /<caption>([^<]+)<\/caption>/.exec(text)?.[1];
  if (!heading || !caption) throw new Error('The page fixture changed shape - re-read it');
  return { heading, caption, viewName: page.page_view.url.split('/').pop()! };
}

/**
 * **`native.Page[]` — the richest shape the standard defines**, read by its
 * own arm.
 *
 * A real extraction of a real PDF. Its descriptor is a list of `object`s over
 * `{text_and_images, page_view}`, which the structural renderer used to draw
 * as a table with a row per page and the text nowhere. Keyed by the concept,
 * each page is a captioned document: its text typeset, the extractor's
 * comments dropped and its `<table>` drawn as a table, never injected. In
 * `studio` the page view, the picture of the whole page, follows under its
 * own name, so a builder can compare the extraction with the page.
 */
export const ExtractedPages: Story = {
  args: story('page_result', 720),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pages = itemsOf(payload('page_result'));
    const { heading, caption, viewName } = extractedPage();
    // One card per page, each named by its own number, in each theme.
    for (let page = 1; page <= pages.length; page += 1) {
      await expect(
        canvas.getAllByRole('article', { name: DEFAULT_FIELD_STRINGS.pageNumber(page) }),
      ).toHaveLength(BOTH_THEMES);
    }
    await expect(canvas.getAllByRole('heading', { name: heading })).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByRole('group', { name: caption })).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(viewName)).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.textContent).not.toMatch(/<\/?t[rdh]\b|<!--|PageNumber/);
    await expect(canvas.queryByText(/\[object Object\]/)).toBeNull();
  },
};

/**
 * The same pages in `app`: the document alone. No "Output" title and no count
 * over it, which a host heading the result draws itself, and no page view,
 * since the page's text is there to read.
 */
export const ExtractedPagesInApp: Story = {
  name: 'Extracted pages in app',
  args: { ...story('page_result', 720), presentation: 'app' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pages = itemsOf(payload('page_result'));
    const { heading, caption, viewName } = extractedPage();
    await expect(canvas.getAllByRole('heading', { name: heading })).toHaveLength(BOTH_THEMES);
    const tables = canvas.getAllByRole('group', { name: caption });
    await expect(tables).toHaveLength(BOTH_THEMES);
    await expect(within(tables[0]!).getAllByRole('columnheader').length).toBeGreaterThan(0);
    // The page's picture of itself beside its text, under its caption.
    await expect(canvas.getAllByText(DEFAULT_FIELD_STRINGS.pageView)).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText(viewName)).toHaveLength(BOTH_THEMES);
    await expect(canvas.queryByText('Output')).toBeNull();
    await expect(canvas.queryByText(DEFAULT_FIELD_STRINGS.itemsCount(pages.length))).toBeNull();
  },
};

// ─── Absence ─────────────────────────────────────────────────────────────────

/**
 * An output the run resolved as an absence. `optional: true` on the contract
 * means a SUCCESSFUL run may leave it empty — not that the run failed — so this
 * is a normal state to render, not an error.
 */
export const AbsentResult: Story = {
  args: { pipeCode: 'flat_result', value: undefined },
};

/**
 * A structured result whose every field is absent. The distinction matters: the
 * output is present, its fields are not, and each says so on its own line rather
 * than the whole card collapsing into one absence.
 */
export const AbsentFields: Story = {
  args: { pipeCode: 'every_kind_result', value: {}, maxWidth: 640 },
};
