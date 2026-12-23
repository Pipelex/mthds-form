'use client';

import type { SyntheticEvent } from 'react';
import { useFieldStrings } from './field-strings';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

interface ZoneLinkProps {
  /** Shut: the form is disabled, an upload is on its way, or the list has no room left. */
  disabled: boolean;
  /** Opens the input's link input, which takes focus. */
  onOpen: () => void;
}

/**
 * The way in by address inside an app's drop zone, under its formats, as the
 * Pipelex Studio canvas's Input field draws it: a quiet underlined "or paste a
 * link", which opens the input's link input. Offered only where the host takes
 * links on the input's kind, while the zone is empty.
 *
 * The zone browses on a click anywhere in it, so the click and the keys on
 * this button stop here: opening the link never opens the file dialog behind
 * it. See docs/upload-seam.md, "A link inside the drop zone".
 */
export function ZoneLink({ disabled, onOpen }: ZoneLinkProps) {
  const s = useFieldStrings();
  const keep = (event: SyntheticEvent) => event.stopPropagation();
  return (
    <button
      type="button"
      disabled={disabled}
      data-zone-link=""
      onClick={(event) => {
        keep(event);
        onOpen();
      }}
      onKeyDown={keep}
      className={cn(
        // 8px under the formats line and 12px over the team's files, as the
        // canvas's Input · Document board sets "or paste a link" between them.
        'mt-0.5 -mb-1.5 self-center rounded-md px-1.5 py-0.5 text-[12.5px] leading-[18px] font-medium text-muted-foreground transition-colors',
        'underline decoration-[color:var(--border-strong,var(--border,hsl(240_5.9%_90%)))] underline-offset-[3px]',
        'enabled:hover:text-foreground enabled:hover:decoration-current',
        'disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11',
        focusOutlineClass,
        'focus-visible:outline-offset-2',
      )}
    >
      {s.orPasteALink}
    </button>
  );
}
