import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { atWidth, pinnedTo } from '../../touch-target';
import { AppForm, FIFTY_MB, picture } from '../../app-form';
import { fileSourceOf } from '../../story-file-picker';

/**
 * The inputs of one app on `MethodForm`'s grid: two big inputs share a row,
 * up to three small ones stack beside a lone big one, the rest share rows of
 * up to three, every card as tall as its content, and an empty file input
 * beside a neighbour filling its row with its drop zone. On a phone every
 * card takes the whole width.
 */
const meta = {
  title: 'Inputs/Kinds/In an app',
  component: AppForm,
  args: {
    pipeCode: 'app_inputs',
    maxFileBytes: FIFTY_MB,
    upgradeHref: '#plans',
    fileSource: fileSourceOf('team'),
  },
} satisfies Meta<typeof AppForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const ImagesFilled: Story = {
  args: {
    initialValues: {
      photos: Array.from({ length: 5 }, (_, i) => picture(`P10${10 + i}`, i)),
      supplier: 'Kestrel Metals SA',
      deep_check: true,
    },
  },
};

/**
 * **Being filled**: the host's synthetic inputs are being made. Every card
 * shimmers, its header stays readable, and its control fades and takes
 * nothing, until the values land.
 */
export const BeingFilled: Story = {
  args: { filling: true },
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll<HTMLElement>('[data-input-card]')];
    await expect(cards.length).toBeGreaterThan(1);
    for (const card of cards) {
      await expect(card).toHaveAttribute('aria-busy', 'true');
      await expect(getComputedStyle(card, '::after').backgroundImage).toContain('linear-gradient');
      const sweeps = card
        .getAnimations({ subtree: true })
        .filter((each) => (each.effect as KeyframeEffect).pseudoElement === '::after');
      await expect(sweeps.map((each) => each.playState)).toEqual(['running']);
      const header = card.querySelector<HTMLElement>('[data-input-header]')!;
      await expect(getComputedStyle(header).opacity).toBe('1');
      await waitFor(() =>
        expect(Number(getComputedStyle(header.nextElementSibling!).opacity)).toBeLessThan(1),
      );
      for (const control of card.querySelectorAll('input, textarea, button')) {
        await expect(control).toBeDisabled();
      }
    }
  },
};

/**
 * **Filled by the host**: the fill has landed, so each card holds its value,
 * says "Generated" and is the person's again.
 */
export const JustFilled: Story = {
  args: {
    ...ImagesFilled.args,
    filling: false,
    generated: ['photos', 'supplier', 'deep_check'],
  },
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll('[data-input-card]')) {
      await expect(card).not.toHaveAttribute('aria-busy');
    }
    await expect(within(canvasElement).getAllByText('Generated').length).toBeGreaterThan(0);
  },
};

/** **Being filled, one under the other**: a stack has no card to shimmer, so its controls fade alone. */
export const StackedBeingFilled: Story = { args: { layout: 'stack', filling: true } };

/** One under the other, the `stack` layout a host's own panel takes. */
export const Stacked: Story = { args: { layout: 'stack' } };

/**
 * **On a phone**: the grid takes one column, each header keeps its label
 * readable and sets its Form / Paste JSON switch under it when both do not
 * fit, and nothing scrolls sideways. The two themes stand one above the other.
 */
export const OnAPhone: Story = {
  ...pinnedTo('phone'),
  args: {
    initialValues: {
      photos: Array.from({ length: 3 }, (_, i) => picture(`P10${10 + i}`, i)),
      supplier: 'Kestrel Metals SA',
    },
  },
  play: async ({ canvasElement }) => {
    await atWidth('phone');
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    for (const cell of canvasElement.querySelectorAll<HTMLElement>('[data-input-cell]')) {
      const grid = cell.parentElement!.getBoundingClientRect();
      await expect(Math.round(cell.getBoundingClientRect().width)).toBe(Math.round(grid.width));
    }
  },
};
