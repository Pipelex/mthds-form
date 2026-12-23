'use client';

import type * as React from 'react';
import { Braces, CodeXml, FileText, Image } from 'lucide-react';
import { useFieldStrings } from './field-strings';
import { focusOutlineClass } from './role-tokens';
import { TooltipContent, TooltipProvider, TooltipRoot, TooltipTrigger } from './ui/tooltip';
import { cn } from './utils';

/**
 * What a press of a view's toggle shows: a picture's or pages' data (`json`),
 * the picture or the pages back, a formatted text's source, or the text
 * formatted again.
 */
export type ViewShown = 'json' | 'picture' | 'pages' | 'source' | 'formatted';

/**
 * The row of controls above a result's own view, on the right: the toggle that
 * shows what the view is made of (a picture's data, a formatted text's source,
 * pages' data), and whatever else the value offers beside it, such as a text's
 * Copy. The toggle is a square icon with no word: `{}` shows the JSON and the
 * picture's or the pages' icon comes back from it; `</>` shows a text's source
 * and, pressed in, comes back to the text formatted. Its accessible name and
 * its tooltip are the full name of what a press shows ("Show JSON", "Show
 * picture"), so it still names the view a reader is not looking at. See
 * docs/result-view.md, "A view and its source".
 */
export function ViewControls({
  toggle,
  children,
}: {
  /** The toggle, when the view offers one here: what a press shows. */
  toggle?: { shows: ViewShown; onToggle: () => void };
  children?: React.ReactNode;
}) {
  if (!toggle && !children) return null;
  return (
    <div className="flex items-center justify-end gap-2">
      {toggle && <ViewToggle {...toggle} />}
      {children}
    </div>
  );
}

function ViewToggle({ shows, onToggle }: { shows: ViewShown; onToggle: () => void }) {
  const s = useFieldStrings();
  const label = {
    json: s.showJson,
    picture: s.showPicture,
    pages: s.showPages,
    source: s.showSource,
    formatted: s.showFormatted,
  }[shows];
  const Icon = {
    json: Braces,
    picture: Image,
    pages: FileText,
    source: CodeXml,
    formatted: CodeXml,
  }[shows];
  // The source's toggle keeps `</>` both ways, so the source being shown reads
  // as the icon pressed in rather than as a different icon.
  const pressedIn = shows === 'formatted';
  return (
    <TooltipProvider delayDuration={300}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-view-toggle=""
            data-shows={shows}
            onClick={onToggle}
            aria-label={label}
            className={cn(
              'inline-grid size-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground max-sm:size-11',
              pressedIn ? 'bg-muted text-foreground' : 'bg-card/40',
              focusOutlineClass,
            )}
          >
            <Icon aria-hidden className="size-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{label}</TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
