'use client';

import type { Ref } from 'react';
import { Link2 } from 'lucide-react';
import { useFieldStrings } from './field-strings';
import { focusOutlineClass, linkHoverWashClass, linkTextClass } from './role-tokens';
import { cn } from './utils';

interface PasteLinkButtonProps {
  /** Shut: the form is disabled, or the list has no room left. */
  disabled: boolean;
  /** Opens the list's link input (`LinkEntry`), which takes focus. */
  onOpen: () => void;
  /** The button, which focus comes back to once an address is added. */
  buttonRef?: Ref<HTMLButtonElement>;
}

/**
 * An `app` list of files' way in by address once it holds a file: "Paste a
 * link", in the accent beside "Add more files", as the Pipelex Studio
 * canvas's "Several: links and uploads mixed" board draws it (under a grid of
 * pictures, whose "Add more images" is a cell of the grid, it stands under
 * the grid). It opens the list's link input, with Add, whose address becomes
 * a file of the list, `{ url }`, in its first free row or a new one after the
 * last. An empty list's drop zone holds "or paste a link" instead
 * (`ZoneLink`). See docs/upload-seam.md, "A list of files in `app`".
 */
export function PasteLinkButton({ disabled, onOpen, buttonRef }: PasteLinkButtonProps) {
  const s = useFieldStrings();
  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      onClick={onOpen}
      data-paste-link=""
      className={cn(
        'inline-flex h-8 w-fit items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors max-md:min-h-11',
        linkTextClass,
        linkHoverWashClass,
        'disabled:cursor-not-allowed disabled:opacity-50',
        focusOutlineClass,
      )}
    >
      <Link2 className="size-3.5 shrink-0" aria-hidden="true" />
      {s.pasteALink}
    </button>
  );
}
