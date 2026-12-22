'use client';

import { useFieldStrings, type DropZoneWhat } from './field-strings';
import { linkTextClass } from './role-tokens';
import { cn } from './utils';

/**
 * An app drop zone's headline, as the Pipelex Studio canvas's Input field
 * writes it: what the input takes, then "browse" underlined in the accent,
 * "Drop images or browse". The whole zone browses on a click, so the link is
 * a mark of where to click rather than a control of its own, and it stays
 * text inside the headline. Its words come from `dropZoneLine`, so a host's
 * language places the link where its sentence puts it.
 */
export function DropZoneLine({ what }: { what: DropZoneWhat }) {
  const line = useFieldStrings().dropZoneLine(what);
  return (
    <>
      {line.before}
      <u className={cn(linkTextClass, 'underline-offset-[3px]')}>{line.link}</u>
      {line.after}
    </>
  );
}
