'use client';

import { useEffect, useRef, useState } from 'react';
import { Link2 } from 'lucide-react';
import { typedLinkValue } from './file-field';
import { useFieldStrings } from './field-strings';
import { appMiniButtonClass, fieldControlClass, quietToggleClass } from './field-styles';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

interface ListLinkProps {
  /** The list's label as the form shows it, which names the input. */
  label: string;
  /**
   * Whether the link is the list's only way in, there being no upload: the
   * input is then open from the start, with no toggle to open it.
   */
  only: boolean;
  /**
   * Opened already, by the "or paste a link" inside the empty list's drop zone:
   * the input shows at once and takes focus, with no toggle of its own.
   */
  open?: boolean;
  /**
   * Called when the toggle opens the input, so the list keeps it open, and
   * mounted with what it holds, when its last file is removed.
   */
  onOpen?: () => void;
  /** Shut: the form is disabled, or the list has no room left. */
  disabled: boolean;
  /**
   * Adds the address to the list; answers whether it went in. When it fills
   * the list, the list moves focus to the row it went into, since the input
   * shuts under it.
   */
  onAdd: (url: string) => boolean;
}

/**
 * An `app` list of files' way in by address, under its drop area: "Paste a
 * link instead", as under a single file field's drop zone, which opens an
 * input and an "Add link" button beside it. What is typed there stays in the
 * input until it is added, by the button or by Enter, and then becomes a file
 * of the list, `{ url }`, written as the single field's link input writes it
 * (`typedLinkValue`): the list's first free row takes it, or a new one after
 * the last. The input then empties and takes focus, from the button too,
 * which shuts as it empties, so a second address can follow; an address that
 * fills the list shuts the input as well, and the list hands focus to its
 * row. With no upload it is the list's way in, open from the start. See
 * docs/upload-seam.md, "A list of files in `app`".
 */
export function ListLink({ label, only, open = false, disabled, onAdd, onOpen }: ListLinkProps) {
  const s = useFieldStrings();
  const [opened, setOpened] = useState(open);
  const [text, setText] = useState('');
  const url = typedLinkValue(text);
  const inputRef = useRef<HTMLInputElement>(null);
  // Set by an add, read once the input has emptied: focus goes back to the
  // input while the list has room, and is the list's to place when it has none.
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    if (!disabled) inputRef.current?.focus();
  });
  const add = () => {
    if (disabled || url === '') return;
    if (!onAdd(url)) return;
    setText('');
    refocus.current = true;
  };

  if (!only && !opened) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setOpened(true);
          onOpen?.();
        }}
        className={cn(focusOutlineClass, quietToggleClass(true))}
      >
        <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {s.pasteUrlInstead}
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2" data-list-link="">
      <input
        ref={inputRef}
        type="text"
        // Focus follows the click that opened it; open from the start, it
        // would pull focus into the form on page load.
        autoFocus={opened}
        value={text}
        disabled={disabled}
        aria-label={s.listUrlAria(label)}
        placeholder={s.urlPlaceholder}
        inputMode="url"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // Enter adds the address, and never submits a form the host wraps
          // the fields in. The Enter that confirms an input method's
          // composition is the composition's, not an add.
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          add();
        }}
        className={cn(fieldControlClass, 'h-11 min-w-0 flex-1 px-3')}
      />
      <button
        type="button"
        disabled={disabled || url === ''}
        onClick={add}
        className={cn(appMiniButtonClass, focusOutlineClass, 'h-11 shrink-0')}
      >
        {s.addLink}
      </button>
    </div>
  );
}
