'use client';

import type { ReactNode } from 'react';
import type { RunField } from '../core';
import { useFieldStrings } from './field-strings';
import { fieldTypeName } from './field-type';
import { TooltipContent, TooltipProvider, TooltipRoot, TooltipTrigger } from './ui/tooltip';

/**
 * A description, on hover and on focus — and nothing at rest.
 *
 * ## Why no dotted underline, and no info icon either
 *
 * The dotted underline is the `<abbr>` convention, and it does not survive
 * density: ten described fields in a record is ten underlined labels, which
 * reads as damage rather than as an affordance. An info icon is the other usual
 * answer and has the same problem one step removed — ten glyphs competing with
 * the concept pill already sitting beside each label.
 *
 * So: **nothing at rest.** The cue arrives when the pointer does — `cursor:
 * help` and a faint highlight, both at the moment the reader is already pointing
 * at the label, and neither costing anything when they are not. That is the
 * trade a supplementary fact deserves: the value is what the reader came for,
 * and the description is available rather than advertised.
 *
 * ## The part that is not a trade
 *
 * A fact reachable only by pointing is a fact a keyboard user does not have, so
 * the trigger is focusable and Radix shows the tooltip on focus as it does on
 * hover, wiring `aria-describedby` either way. That costs a tab stop per
 * described field, and it is the right cost: extra stops are an annoyance,
 * unreachable content is a failure.
 */
export function Described({
  description,
  label,
  children,
}: {
  description?: ReactNode;
  /** The tooltip in one sentence, for assistive technology, when it is more than a text. */
  label?: string;
  children: ReactNode;
}) {
  if (!description) return <>{children}</>;
  return (
    <TooltipProvider delayDuration={200}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="-mx-1 cursor-help rounded px-1 outline-hidden transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            {children}
          </span>
        </TooltipTrigger>
        <TooltipContent {...(label === undefined ? {} : { 'aria-label': label })}>
          {description}
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}

/**
 * A table column's header, saying on hover and on focus what the column is:
 * its name in the method, its type and its description. The header itself may
 * be a title or a worded name, so the name is the one the method's author and
 * its JSON use. It is there with no description too, since a name and a type
 * are always known.
 */
export function DescribedColumn({ field, children }: { field: RunField; children: ReactNode }) {
  const s = useFieldStrings();
  const type = fieldTypeName(field, s);
  return (
    <Described
      label={`${field.name}, ${type}${field.description ? `. ${field.description}` : ''}`}
      description={
        <span data-column-facts="" className="flex flex-col items-start gap-0.5 text-left">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono font-semibold wrap-anywhere">{field.name}</span>
            <span className="rounded border border-border bg-muted px-1.5 text-[11px] text-muted-foreground">
              {type}
            </span>
          </span>
          {field.description && <span className="text-muted-foreground">{field.description}</span>}
        </span>
      }
    >
      {children}
    </Described>
  );
}
