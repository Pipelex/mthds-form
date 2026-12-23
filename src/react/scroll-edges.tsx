'use client';

import type * as React from 'react';
import { useEffect, useState } from 'react';
import { cn } from './utils';

/** Which sides of a box that scrolls sideways have more to show beyond them. */
export interface ScrollEdges {
  /** Something is scrolled out of view on the left. */
  start: boolean;
  /** Something is still out of view on the right. */
  end: boolean;
}

const NONE: ScrollEdges = { start: false, end: false };

/**
 * Which sides of `ref`'s box hide content, kept current as it scrolls, resizes
 * or its content changes. Measured, because only the browser knows whether a
 * table is wider than its column; what it decides is a shadow, never the
 * layout, so a server and the first paint render the same table.
 */
export function useScrollEdges(ref: React.RefObject<HTMLElement | null>): ScrollEdges {
  const [edges, setEdges] = useState<ScrollEdges>(NONE);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      // A pixel of slack: a fractional width rounds either way.
      const start = box.scrollLeft > 1;
      const end = box.scrollLeft + box.clientWidth < box.scrollWidth - 1;
      setEdges((current) =>
        current.start === start && current.end === end ? current : { start, end },
      );
    };
    measure();
    box.addEventListener('scroll', measure, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(box);
    const content = box.firstElementChild;
    if (content) observer?.observe(content);
    return () => {
      box.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [ref]);
  return edges;
}

/**
 * The soft shadows a box that scrolls sideways shows on the side that hides
 * more, drawn over it by its caller's `relative` wrapper. Each says "there is
 * more this way" and is gone once that side is reached, so a table that fits
 * shows neither. They are decoration: hidden from assistive technology, and
 * never in the way of a click.
 */
export function ScrollEdgeShadows({ edges }: { edges: ScrollEdges }) {
  const shadow =
    'pointer-events-none absolute inset-y-0 w-3.5 from-foreground/15 to-transparent transition-opacity duration-150';
  return (
    <>
      <span
        aria-hidden
        data-scroll-shadow="start"
        className={cn(shadow, 'left-0 bg-linear-to-r', edges.start ? 'opacity-100' : 'opacity-0')}
      />
      <span
        aria-hidden
        data-scroll-shadow="end"
        className={cn(shadow, 'right-0 bg-linear-to-l', edges.end ? 'opacity-100' : 'opacity-0')}
      />
    </>
  );
}
