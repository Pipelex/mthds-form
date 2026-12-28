'use client';

/**
 * A result that is missing, drawn in the place it would have taken: what
 * happened, then why. The words are `../core/absence`'s; this file is their
 * shape, one per place a result can be missing from.
 *
 * It is never an alert: the run finished, and a gap is one of the things it
 * says. So a dashed line, muted ink and one neutral icon, no colour of failure
 * and no live region. See docs/missing-results.md.
 */

import { useEffect, useRef, useState } from 'react';
import { SquareMinus } from 'lucide-react';
import { absenceWords, outputAbsenceWords, type AbsenceView } from '../core/absence';
import { useFieldStrings } from './field-strings';
import { focusOutlineInsetClass } from './role-tokens';
import { cn } from './utils';

/**
 * Where a result is missing from: a line of a table or of a list (`row`), a
 * record's card (`card`), a picture's frame (`tile`), the place a file would
 * open in (`panel`), or a whole output (`whole`).
 */
export type MissingItemForm = 'row' | 'card' | 'tile' | 'panel' | 'whole';

export interface MissingItemProps {
  form: MissingItemForm;
  /** What happened: "Could not be made". */
  label: string;
  /** Why, when there is a why to show. */
  reason?: string;
  /**
   * The position, or the range of positions, drawn beside the words. Left out
   * where the place already shows it: a table's column, a list's number, the
   * line under a picture.
   */
  position?: string;
  className?: string;
}

/** Every dashed form's edge: the muted ink, thinned. */
const DASHED = 'border border-dashed border-muted-foreground/48';

const FORM: Record<MissingItemForm, string> = {
  row: 'flex items-start gap-2.5',
  card: cn('flex items-start gap-2.5 rounded-lg px-3.5 py-3', DASHED),
  tile: cn('flex aspect-square w-full flex-col overflow-auto rounded-lg p-3 text-center', DASHED),
  panel: cn('flex items-start gap-2.5 rounded-lg px-5 py-5.5', DASHED),
  whole: 'flex flex-col items-center gap-2.5 px-4 py-6.5 text-center',
};

/** An item's position in its list, as every numbered list writes it. */
export function ItemPosition({ position, className }: { position: string; className?: string }) {
  return (
    <span
      data-position=""
      className={cn(
        'shrink-0 font-mono text-[12px] leading-5 font-medium whitespace-nowrap text-muted-foreground tabular-nums',
        className,
      )}
    >
      {position}
    </span>
  );
}

export function MissingItem({ form, label, reason, position, className }: MissingItemProps) {
  // A picture's frame keeps a picture's size, so a long reason scrolls inside
  // it, and a scroll is a place a keyboard must reach: the frame takes focus
  // while it overflows, and only then.
  const frame = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const box = frame.current;
    if (form !== 'tile' || !box) return;
    const measure = () => setOverflows(box.scrollHeight > box.clientHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [form, label, reason]);

  const centred = form === 'tile' || form === 'whole';
  const icon = (
    <SquareMinus
      aria-hidden
      strokeWidth={1.7}
      className={cn('shrink-0', centred ? 'size-5' : 'mt-0.5 size-4')}
    />
  );
  const words = (
    <>
      <span
        className={cn(
          form === 'whole' ? 'text-[14.5px]' : 'font-semibold',
          'text-foreground',
          !centred && 'mr-2',
          centred && 'block',
        )}
      >
        {label}
      </span>
      {/* A space for whoever reads the two as text: a screen reader, a copy. */}
      {reason !== undefined && ' '}
      {reason !== undefined && (
        <span className={cn(form === 'whole' && 'mt-1 block text-[13px]')}>{reason}</span>
      )}
    </>
  );
  return (
    <div
      ref={frame}
      data-missing={form}
      {...(overflows ? { tabIndex: 0, role: 'group', 'aria-label': label } : {})}
      className={cn(
        'min-w-0 text-[13px] leading-5 text-muted-foreground',
        FORM[form],
        overflows && focusOutlineInsetClass,
        className,
      )}
    >
      {position !== undefined && !centred && <ItemPosition position={position} />}
      {form === 'tile' ? (
        // `m-auto` centres it while it fits and lets it start at the top once
        // it does not, where centring would cut its first lines off.
        <div className="m-auto flex w-full flex-col items-center gap-2">
          {icon}
          <div className="w-full min-w-0 wrap-anywhere">{words}</div>
        </div>
      ) : form === 'whole' ? (
        <>
          <span className="rounded-lg bg-muted p-3">{icon}</span>
          <div className="max-w-[440px] min-w-0 wrap-anywhere">{words}</div>
        </>
      ) : (
        <>
          {icon}
          <div className="min-w-0 flex-1 wrap-anywhere">{words}</div>
        </>
      )}
    </div>
  );
}

/** One gap of a list, or the neighbours it stands for, in the words of the reader's language. */
export function ListGap({
  absence,
  count,
  ...place
}: {
  absence: AbsenceView;
  count: number;
  form: MissingItemForm;
  position?: string;
  className?: string;
}) {
  const s = useFieldStrings();
  return <MissingItem {...place} {...absenceWords(absence, s, count)} />;
}

/**
 * A gap's words in the cell that spans a table's columns: pinned to the edge of
 * the box the table scrolls in, and no wider than what shows of it, so they
 * stay whole in view however far the table is scrolled. Measured, because only
 * the browser knows both widths; until then they wrap in the cell.
 */
export function PinnedGap({ absence, count }: { absence: AbsenceView; count: number }) {
  const place = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<number>();
  useEffect(() => {
    const cell = place.current?.parentElement;
    const box = cell?.closest('table')?.parentElement;
    if (!cell || !box || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(cell);
      const around = Number.parseFloat(paddingInlineStart) + Number.parseFloat(paddingInlineEnd);
      setRoom(box.clientWidth - cell.offsetLeft - around);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={place}
      className="sticky start-2.5"
      {...(room !== undefined && room > 0 ? { style: { maxWidth: room } } : {})}
    >
      <ListGap form="row" absence={absence} count={count} />
    </div>
  );
}

/** A whole output the run did not produce. */
export function MissingOutput({
  absence,
  onlyOutput,
}: {
  absence: AbsenceView;
  onlyOutput: boolean;
}) {
  const s = useFieldStrings();
  return <MissingItem form="whole" {...outputAbsenceWords(absence, s, { onlyOutput })} />;
}
