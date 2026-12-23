'use client';

import type * as React from 'react';
import { Code } from 'lucide-react';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

/**
 * The row of controls above a result's own view, on the right: the toggle that
 * shows what the view is made of (a picture's data, a formatted text's source,
 * pages' data), and whatever else the value offers beside it, such as a text's
 * Copy. The toggle reads what a press shows ("Show JSON", then "Show picture"
 * to come back), so it names the view a reader is not looking at. See
 * docs/result-view.md, "A view and its source".
 */
export function ViewControls({
  toggle,
  children,
}: {
  /** The toggle, when the view offers one here. */
  toggle?: { label: string; onToggle: () => void };
  children?: React.ReactNode;
}) {
  if (!toggle && !children) return null;
  return (
    <div className="flex items-center justify-end gap-2">
      {toggle && (
        <button
          type="button"
          data-view-toggle=""
          onClick={toggle.onToggle}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border border-border bg-card/40 px-2 py-1 text-[12px] font-medium text-muted-foreground hover:text-foreground max-sm:min-h-11 max-sm:px-3',
            focusOutlineClass,
          )}
        >
          <Code aria-hidden className="size-3.5" />
          {toggle.label}
        </button>
      )}
      {children}
    </div>
  );
}
