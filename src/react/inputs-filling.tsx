'use client';

import { createContext, use, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { linkSheenClass } from './role-tokens';
import { cn } from './utils';

/**
 * The state of inputs a host is filling: synthetic inputs are being made, and
 * the form takes them once they are. Each input then shows that its value is
 * on its way, its control faded under its header and a sheen sweeping across
 * its card, until the values land and the host marks them `generated`. See docs/method-form.md, "Inputs being filled".
 */

const InputsFillingContext = createContext(false);

/**
 * Says whether the inputs inside are being filled. `MethodForm` mounts it from
 * its `filling`; a host whose designed layout places the inputs itself, each in
 * an `InputCard`, mounts it around the layout, and holds its controls
 * read-only with its own `FieldEnv.disabled`.
 */
export function InputsFillingProvider({
  filling,
  children,
}: {
  filling: boolean;
  children: ReactNode;
}) {
  return <InputsFillingContext value={filling}>{children}</InputsFillingContext>;
}

/** Whether the inputs around this control are being filled. */
export function useInputsFilling(): boolean {
  return use(InputsFillingContext);
}

/** How long one sweep of the sheen takes, in milliseconds, as the canvas draws it. */
const SWEEP_MS = 1100;

/**
 * Where the sheen's background sits as a sweep starts and ends. They are one
 * tile apart, so the loop has no seam: the background is 2.5 times as wide as
 * the card (`linkSheenClass`), so a position of P percent lays it at -1.5 P of
 * the card's width, and 500/3 percent is the 2.5 widths of one tile.
 */
const SWEEP_FROM = '120% 0';
const SWEEP_TO = 'calc(120% - 500% / 3) 0';

/**
 * Fades an input's control under its header while the input is filled: what
 * stands beside the header (`data-input-header`, one per input of an `app`)
 * is the control and what belongs to it. The header stays at full strength,
 * so the form still says what it is waiting for.
 */
export const fillingFadeClass =
  '[&_[data-input-header]~*]:opacity-65 [&_[data-input-header]~*]:transition-opacity motion-reduce:[&_[data-input-header]~*]:transition-none';

/**
 * The sheen over everything a card holds. It is a pseudo-element rather than
 * a child, so the card's content is laid out as it was, and it takes no
 * pointer.
 */
const CARD_FILLING = cn(
  "relative after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
  linkSheenClass,
  fillingFadeClass,
);

/** What an input's card puts on its element to show that its input is being filled. */
interface FillingCard {
  ref: RefObject<HTMLDivElement | null>;
  className: string | undefined;
  /** Says the state to assistive technology: what the card holds is about to change. */
  'aria-busy': true | undefined;
}

/**
 * Draws an input's card as being filled while `filling`. The sweep runs
 * through the Web Animations API rather than a stylesheet's keyframes: a host
 * that compiles the package's utilities itself loads no stylesheet of the
 * package's, so keyframes of our own would not reach it. A person who asks for
 * reduced motion gets the same card with a still tint and no sweep, and the
 * preference is followed while the card is on screen.
 */
export function useFillingCard(filling: boolean): FillingCard {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = ref.current;
    // A platform with no Web Animations, jsdom among them, keeps the sheen still.
    if (!filling || !card || typeof card.animate !== 'function') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let sweep: Animation | null = null;
    const follow = () => {
      sweep?.cancel();
      sweep = reduced.matches
        ? null
        : card.animate([{ backgroundPosition: SWEEP_FROM }, { backgroundPosition: SWEEP_TO }], {
            duration: SWEEP_MS,
            iterations: Infinity,
            pseudoElement: '::after',
          });
    };
    follow();
    reduced.addEventListener('change', follow);
    return () => {
      reduced.removeEventListener('change', follow);
      sweep?.cancel();
    };
  }, [filling]);
  return {
    ref,
    className: filling ? CARD_FILLING : undefined,
    'aria-busy': filling || undefined,
  };
}
