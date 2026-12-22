import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CaseForm } from '../case-form';
import { CONTRACTS, INPUT_FORM } from '../_generated/meaning';

/**
 * The controls a method's meaning draws (MTHDS `9.2.0`): a number's unit and
 * bounds, a text's format, length and pattern, its examples, described and
 * toned options, and the `intent` hints. Each story is a carrier of the
 * `meaning` case (`src/__stories__/_structures/meaning.mthds` and its slot
 * spec), whose descriptor the engine projected with those facts stated.
 *
 * Every story renders twice - the `ThemePair` decorator shows both themes -
 * so each assertion counts two.
 */

const meta = {
  title: 'Inputs/Designed Controls',
  component: CaseForm,
  args: {
    contracts: CONTRACTS,
    inputForm: INPUT_FORM,
    domain: 'meaning',
    pipeCode: 'amount_in_euros',
    presentation: 'app',
  },
} satisfies Meta<typeof CaseForm>;

export default meta;
type Story = StoryObj<typeof meta>;

const BOTH_THEMES = 2;

/** An amount in euros: the symbol where the locale writes it, the bounds in euros, examples as chips that fill it. */
export const AmountInEuros: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-unit-affix]')).toHaveLength(BOTH_THEMES);
    const chips = canvas.getAllByRole('button', { name: /€1,200$/ });
    await userEvent.click(chips[0]!);
    await expect(canvas.getAllByRole('spinbutton')[0]).toHaveValue(1200);
  },
};

/** A share in percent, between its bounds: in the studio a slider beside the input, `%` after it (an app draws the stepper). */
export const ShareInPercent: Story = {
  args: { pipeCode: 'share_in_percent', presentation: 'studio' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-number-slider]')).toHaveLength(BOTH_THEMES);
  },
};

/** A rating from 1 to 5: in the studio a row of steps, one per value (an app draws the stepper). */
export const RatingScale: Story = {
  args: { pipeCode: 'rating_scale', presentation: 'studio' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-rating-scale]')).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByRole('radio', { name: '4 out of 5' })).toHaveLength(BOTH_THEMES);
  },
};

/** A measure in square metres, above zero: the unit's symbol after the value. */
export const AreaInSquareMetres: Story = { args: { pipeCode: 'area_in_m2' } };

/** A capped headline with its counter and examples, and a question's composer box. */
export const CappedTextAndQuestion: Story = {
  args: { pipeCode: 'capped_and_question' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('0 / 60')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('textarea[data-intent="question"]')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/** An email, a web address and a time of day, each in the browser's own input. */
export const FormatAwareText: Story = {
  args: { pipeCode: 'formats' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('input[type="email"]')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('input[type="url"]')).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('input[type="time"]')).toHaveLength(BOTH_THEMES);
  },
};

/** An IBAN under a pattern, set in monospace as an identifier, with an example. */
export const IdentifierWithPattern: Story = {
  args: { pipeCode: 'identifiers' },
};

/** Code: monospace, no spelling help, lines kept whole. */
export const CodeInput: Story = {
  args: { pipeCode: 'code_input' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('textarea[data-intent="code"]')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/** Options the method describes, as cards, one carrying a caution tone; a bounded quantity; a capped footnote. */
export const DescribedOptionCards: Story = {
  args: { pipeCode: 'described_options' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-option-cards]')).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByText('Opens in any browser; reflows on a phone.')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/** A photo: the camera first, the file picker after it. */
export const PhotoFirst: Story = { args: { pipeCode: 'photo_first' } };

/** A screenshot: a paste button beside the dropzone, and pasting into it works too. */
export const ScreenshotPaste: Story = {
  args: { pipeCode: 'screenshot_paste' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-paste-screenshot]')).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/** A scan: the camera first, named for scanning pages. */
export const ScanFlow: Story = { args: { pipeCode: 'scan_flow' } };

/** A web page's address, as a person types it. */
const PAGE_ADDRESS = 'https://example.org/pricing';
const PAGE_LINK = 'Address of the web page for Page';

/**
 * A web page: the link input first, as the way in, and the upload folded
 * behind "Upload a file instead", the mirror of a document's "Paste a link
 * instead". Opening it in one pane brings that pane's drop zone under the link.
 */
export const WebpageLinkFirst: Story = {
  args: { pipeCode: 'webpage_link' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('textbox', { name: PAGE_LINK })).toHaveLength(BOTH_THEMES);
    await expect(canvasElement.querySelectorAll('[data-drop-zone]')).toHaveLength(0);
    await expect(canvas.queryAllByRole('button', { name: 'Paste a link instead' })).toHaveLength(0);
    const toggles = canvas.getAllByRole('button', { name: 'Upload a file instead' });
    await expect(toggles).toHaveLength(BOTH_THEMES);
    await userEvent.click(toggles[0]!);
    await expect(canvasElement.querySelectorAll('[data-drop-zone]')).toHaveLength(1);
  },
};

/** A web page given: its address in the link input, and the card of the value under it. */
export const WebpageLinkGiven: Story = {
  args: { pipeCode: 'webpage_link', initialValues: { page: { url: PAGE_ADDRESS } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const link of canvas.getAllByRole('textbox', { name: PAGE_LINK })) {
      await expect(link).toHaveValue(PAGE_ADDRESS);
    }
    await expect(canvas.queryAllByRole('button', { name: 'Upload a file instead' })).toHaveLength(
      0,
    );
  },
};

/** A web page in a studio: the link input first, set as code, and the upload behind it. */
export const WebpageLinkFirstStudio: Story = {
  args: { pipeCode: 'webpage_link', presentation: 'studio' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByRole('textbox', { name: 'Address of the web page for page' }),
    ).toHaveLength(BOTH_THEMES);
    await expect(canvas.getAllByRole('button', { name: 'Upload a file instead' })).toHaveLength(
      BOTH_THEMES,
    );
  },
};

/** A web page given, in a studio. */
export const WebpageLinkGivenStudio: Story = {
  args: {
    pipeCode: 'webpage_link',
    presentation: 'studio',
    initialValues: { page: { url: PAGE_ADDRESS } },
  },
};

/** A web page where the host takes no links: the word has nothing to change, and the drop zone stays. */
export const WebpageWithoutLinks: Story = {
  args: { pipeCode: 'webpage_link', allowUrl: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-drop-zone]')).toHaveLength(BOTH_THEMES);
    await expect(canvas.queryAllByRole('textbox')).toHaveLength(0);
    await expect(canvas.queryAllByRole('button', { name: 'Upload a file instead' })).toHaveLength(
      0,
    );
  },
};

/**
 * A list of web pages in an app: a list of addresses, each row a web page
 * field that opens its link first with its upload folded under it, and "Add
 * item" under the rows, where a list of files would draw its own drop area.
 */
export const WebpageList: Story = {
  args: { pipeCode: 'webpage_list' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-drop-zone]')).toHaveLength(0);
    const [add] = canvas.getAllByRole('button', { name: 'Add item' });
    await userEvent.click(add!);
    const link = canvas.getByRole('textbox', { name: /^Address of the web page/ });
    await expect(canvas.getAllByRole('button', { name: 'Upload a file instead' })).toHaveLength(1);
    await userEvent.type(link, PAGE_ADDRESS);
    await expect(link).toHaveValue(PAGE_ADDRESS);
  },
};

/** A list of web pages given: each address in its row's link input, to read and edit. */
export const WebpageListGiven: Story = {
  args: {
    pipeCode: 'webpage_list',
    initialValues: {
      pages: [{ url: PAGE_ADDRESS }, { url: 'https://example.org/en-GB/pricing/enterprise' }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole('textbox', { name: /^Address of the web page/ });
    await expect(links).toHaveLength(2 * BOTH_THEMES);
    await expect(links[0]).toHaveValue(PAGE_ADDRESS);
  },
};

/** A list of web pages in a studio: its rows link first, as they always were there. */
export const WebpageListStudio: Story = {
  args: { pipeCode: 'webpage_list', presentation: 'studio', initialValues: { pages: [null] } },
};

/** A list of web pages where the host takes no links: a list of files, as before. */
export const WebpageListWithoutLinks: Story = {
  args: { pipeCode: 'webpage_list', allowUrl: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole('textbox')).toHaveLength(0);
    await expect(canvas.queryAllByRole('button', { name: 'Add item' })).toHaveLength(0);
    await expect(canvasElement.querySelectorAll('input[type="file"]').length).toBeGreaterThan(0);
  },
};

/**
 * The browser's own keyboard, when the stories run as tests: `vitest/browser`
 * drives Playwright's, so the keys reach the time input's segments as a
 * person's would. Absent in the Storybook UI, where the play function stops
 * short of the typing.
 */
async function browserKeyboard() {
  try {
    return (await import('vitest/browser')).userEvent;
  } catch {
    return undefined;
  }
}

/**
 * A time of day typed digit by digit, in the browser's own picker: every digit
 * lands in its segment. The value written back used to carry seconds the input
 * had not shown, which reset the segment being typed, so `1430` stored
 * `14:00:00`.
 */
export const TimeTypedDigitByDigit: Story = {
  args: { pipeCode: 'formats' },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="time"]')!;
    const keyboard = await browserKeyboard();
    if (!keyboard) return;
    await keyboard.click(input);
    await keyboard.keyboard('1430');
    await keyboard.keyboard('15');
    await expect(input.value).toBe('14:30:15');
  },
};
