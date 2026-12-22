'use client';

import { useId, type Ref, type SyntheticEvent } from 'react';
import { X } from 'lucide-react';
import { givenLink } from './file-link';
import { useFieldStrings } from './field-strings';
import { appControlClass, appIconButtonClass } from './field-styles';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

/** What an app's link input holds: the text typed or pasted, and whether Add refused it. */
export interface LinkDraft {
  text: string;
  refused: boolean;
}

/** An empty link input, as "or paste a link" or "Paste a link" opens it. */
export const EMPTY_LINK_DRAFT: LinkDraft = { text: '', refused: false };

interface LinkEntryProps {
  /** The input's accessible name. */
  ariaLabel: string;
  /** What the input holds, kept by the field so a move of the row keeps it. */
  draft: LinkDraft;
  onDraft: (draft: LinkDraft) => void;
  /**
   * Given the address Add or Enter took, written as `givenLink` writes it.
   * The field writes it and shuts the input, or empties it for the next.
   */
  onAdd: (url: string) => void;
  /** Shuts the input: the cross, and Escape. Absent where the link is the only way in. */
  onCancel?: () => void;
  /** Shut: the form is disabled, an upload is on its way, or the list has no room left. */
  disabled: boolean;
  /** Takes focus as it mounts: it was opened by a click or a key, never on page load. */
  autoFocus?: boolean;
  /** Centred under a drop zone's formats, as the canvas draws it there; otherwise from the left. */
  centered?: boolean;
  /** The address input, for a field that sends focus back to it after an add. */
  inputRef?: Ref<HTMLInputElement>;
}

/**
 * An app's link input, as the Pipelex Studio canvas's Input field draws it:
 * one row of an address input set in mono, a primary "Add" and a quiet cross
 * that shuts it. What is typed is given only by Add or Enter, never on each
 * keystroke; only an `https://` or a `pipelex-storage://` address is taken,
 * and any other keeps the row open, marks the input and says so under it.
 *
 * It sits inside a drop zone, which browses on a click and takes a link
 * pasted on it: the clicks, keys and pastes inside this row stop here. See
 * docs/upload-seam.md, "A link inside the drop zone".
 */
export function LinkEntry({
  ariaLabel,
  draft,
  onDraft,
  onAdd,
  onCancel,
  disabled,
  autoFocus = false,
  centered = false,
  inputRef,
}: LinkEntryProps) {
  const s = useFieldStrings();
  const errorId = useId();
  const keep = (event: SyntheticEvent) => event.stopPropagation();
  const add = () => {
    if (disabled || draft.text.trim() === '') return;
    const url = givenLink(draft.text);
    if (url === null) onDraft({ text: draft.text, refused: true });
    else onAdd(url);
  };
  return (
    <div
      data-link-entry=""
      onClick={keep}
      onKeyDown={keep}
      onPaste={keep}
      className={cn(
        'flex w-full max-w-[520px] cursor-default flex-col gap-1.5 text-left',
        centered && 'mx-auto self-stretch',
      )}
    >
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          autoFocus={autoFocus}
          value={draft.text}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={draft.refused || undefined}
          aria-describedby={draft.refused ? errorId : undefined}
          placeholder={s.givenLinkPlaceholder}
          // An address, not a sentence: a phone keyboard with the keys an
          // address needs, and no capital, correction or spelling mark on it.
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onDraft({ text: event.target.value, refused: false })}
          onKeyDown={(event) => {
            // Enter adds the address, and never submits a form the host wraps
            // the fields in. The Enter that confirms an input method's
            // composition is the composition's, not an add.
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault();
              add();
            } else if (event.key === 'Escape' && onCancel) {
              event.preventDefault();
              onCancel();
            }
          }}
          className={cn(
            appControlClass,
            'h-[34px] min-w-0 flex-1 px-3 font-mono text-[12.5px] max-md:h-11',
          )}
        />
        <button
          type="button"
          disabled={disabled || draft.text.trim() === ''}
          onClick={add}
          className={cn(
            'inline-flex h-[34px] shrink-0 items-center justify-center rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground transition-[filter]',
            'enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11',
            focusOutlineClass,
          )}
        >
          {s.addLink}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label={s.cancelLink}
            title={s.cancelLink}
            className={cn(appIconButtonClass, focusOutlineClass)}
          >
            <X className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </div>
      {draft.refused && (
        <p id={errorId} role="alert" className="m-0 text-[12.5px] leading-[17px] text-destructive">
          {s.linkRefused}
        </p>
      )}
    </div>
  );
}
