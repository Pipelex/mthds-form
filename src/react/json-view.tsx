'use client';

import type * as React from 'react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Copy } from 'lucide-react';
import type { RunField } from '../core';
import { absenceLine, isMissingItem, readAbsence } from '../core/absence';
import { isGap } from '../core/contracts';
import { isNativeCompositeNode } from '../core/native-content';
import { useFieldStrings } from './field-strings';
import { useReadAbsenceReason } from './result-env';
import { unwrap } from './result-unwrap';
import { focusOutlineClass } from './role-tokens';
import { cn } from './utils';

/** A value that is not there: a dash on the page, and a sentence for assistive technology. */
export function Absent() {
  const s = useFieldStrings();
  return (
    <span className="text-[13px] text-muted-foreground">
      {/* The glyph is hidden from assistive tech and the sentence is hidden from
          the page: a column of dashes read aloud is noise, and a column of
          "not provided" read on the page is louder than the data beside it. */}
      <span aria-hidden>{s.resultAbsent}</span>
      <span className="sr-only">{s.resultAbsentDescription}</span>
    </span>
  );
}

/**
 * A structured value nothing named — as JSON, never as `[object Object]`.
 *
 * **`String(anObject)` is `"[object Object]"`, and that string must never reach
 * a reader.** It is not a rendering of anything: it says a value was present and
 * throws it away, which is strictly worse than both honest answers. There are
 * only two of those — *there is nothing here*, or *here is what is here* — and
 * this is the second.
 *
 * When it happens at all is a narrower question than it looks. A descriptor
 * states a `kind`, and every structured kind has an arm; so a record reaching
 * this component means the payload disagrees with the descriptor that described
 * it, or the node is `unknown` — the standard's own escape hatch for a kind
 * newer than the pinned `mthds`, whose entire contract is that a consumer may
 * not know what it is holding. Raw JSON is the right answer to both: the reader
 * sees the value, and nobody has invented a shape for it.
 */
export function stringifyValue(value: object): string | undefined {
  try {
    // A BigInt throws rather than serializing, and it can arrive from a JSON
    // parser configured to produce them. Naming it is better than failing.
    const text = JSON.stringify(value, (_key, member) =>
      typeof member === 'bigint' ? member.toString() : member,
    );
    if (text === undefined || text === '{}' || text === '[]') return undefined;
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    // Circular, and so unserializable. Still SOMETHING: name its members rather
    // than falling back to the one string this whole function exists to avoid.
    const keys = Array.isArray(value) ? [] : Object.keys(value);
    return keys.length > 0 ? `{ ${keys.join(', ')} }` : undefined;
  }
}

/**
 * JSON, with the structure receding and the data forward.
 *
 * A flat `<pre>` is the right shape for a receipt and stays one — what it was
 * missing is contrast. Keys, braces and commas are scaffolding a reader skips;
 * values are what they came for, and undifferentiated monospace makes finding
 * one a character-by-character scan.
 *
 * Two decisions worth stating. **Weight and the muted token, never a palette**:
 * the host owns its colours and a hand-picked green for strings is a colour that
 * fails somebody's theme, so structure is `muted-foreground` and data is
 * `foreground`. And **no collapsible tree**: that would be a second structured
 * browser competing with the Result view, which already reads the descriptor and
 * does structure properly. Two views, not three — the same argument, one level
 * down.
 */
const JSON_TOKEN_RE =
  /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function highlight(json: string, gaps: ReadonlyMap<string, string>) {
  const out: React.ReactNode[] = [];
  let last = 0;
  // A gap's line is a sentence, so the comma that would follow its value goes.
  let afterGap = false;
  for (const match of json.matchAll(JSON_TOKEN_RE)) {
    const [token, key, str, literal] = match;
    const at = match.index;
    if (at > last) {
      // Braces, brackets, commas and whitespace - the scaffolding.
      out.push(
        <span key={`p${last}`} className="text-muted-foreground">
          {afterGap ? json.slice(last, at).replace(/^,/, '') : json.slice(last, at)}
        </span>,
      );
    }
    out.push(
      <span
        key={at}
        className={
          key || gaps.has(token)
            ? 'text-muted-foreground'
            : str
              ? 'text-foreground'
              : 'font-semibold text-foreground'
        }
      >
        {gaps.get(token) ?? token}
      </span>,
    );
    last = at + token.length;
    afterGap = gaps.has(token);
    void literal;
  }
  if (last < json.length) {
    out.push(
      <span key="tail" className="text-muted-foreground">
        {json.slice(last)}
      </span>,
    );
  }
  return out;
}

/** A value with each of its gaps standing as a mark, and the line each mark, as JSON, is drawn as. */
interface FoldedGaps {
  value: unknown;
  gaps: ReadonlyMap<string, string>;
}

/**
 * Folds every gap of a value to one line, in its place: a gap holds a dozen
 * members about a value that is not there. What is copied is the value itself.
 *
 * Where gaps may stand is the descriptor's to say, a list of items that may be
 * absent (`isMissingItem`), except in a composite, which declares no members
 * and keeps the gaps of what it is made of: there every member and entry is
 * read, as the rendered view reads them.
 */
function foldGaps(
  field: RunField | undefined,
  value: unknown,
  line: (gap: object) => string,
): FoldedGaps {
  const unwrapped = field ? unwrap(field, value) : undefined;
  if (!field || typeof unwrapped !== 'object' || unwrapped === null) {
    return { value, gaps: new Map() };
  }
  if (isNativeCompositeNode(field.kind === 'list' ? field.item : field)) {
    return foldUndescribedGaps(value, line);
  }
  if (!Array.isArray(unwrapped)) return { value, gaps: new Map() };
  const fold = marker(value, line);
  const items = unwrapped.map((item: unknown) => (isMissingItem(field, item) ? fold(item) : item));
  // Under the property the payload carries its items in, when it does.
  const drawn =
    unwrapped === value || !field.contentKey
      ? items
      : { ...(value as Record<string, unknown>), [field.contentKey]: items };
  return { value: drawn, gaps: fold.gaps };
}

/** The same for a value nothing describes, a composite or a part of one, at every depth. */
export function foldUndescribedGaps(value: unknown, line: (gap: object) => string): FoldedGaps {
  const fold = marker(value, line);
  const ancestors = new Set<object>();
  const walk = (held: unknown): unknown => {
    // A value that holds itself is `stringifyValue`'s to answer for.
    if (typeof held !== 'object' || held === null || ancestors.has(held)) return held;
    if (isGap(held)) return fold(held);
    ancestors.add(held);
    const walked = Array.isArray(held)
      ? held.map(walk)
      : Object.fromEntries(
          // A `native.JSON`'s own data may hold any name, `_absent` among them.
          Object.entries(held).map(([key, member]) => [
            key,
            key === 'json_obj' ? member : walk(member),
          ]),
        );
    ancestors.delete(held);
    return walked;
  };
  return { value: walk(value), gaps: fold.gaps };
}

/** Marks the gaps of `value`, each with a text of its own that `value` does not hold. */
function marker(
  value: unknown,
  line: (gap: object) => string,
): ((gap: object) => string) & { gaps: ReadonlyMap<string, string> } {
  const gaps = new Map<string, string>();
  let prefix: string | undefined;
  const mark = (gap: object) => {
    if (prefix === undefined) {
      const text = jsonText(value) ?? '';
      prefix = 'gap ';
      while (text.includes(prefix)) prefix = `-${prefix}`;
    }
    const held = `${prefix}${gaps.size}`;
    gaps.set(JSON.stringify(held), line(gap));
    return held;
  };
  return Object.assign(mark, { gaps });
}

/** The text of a value nothing describes, each of its gaps on one line. */
export function foldedText(value: object, line: (gap: object) => string): string | undefined {
  const folded = foldUndescribedGaps(value, line);
  let text = jsonText(folded.value);
  // With the comma that would follow its value, since a line is a sentence.
  for (const [mark, words] of folded.gaps) {
    text = text?.replace(`${mark},`, () => words).replace(mark, () => words);
  }
  return text;
}

/** A value as the text the view writes, or `undefined` for one with nothing to show. */
function jsonText(value: unknown): string | undefined {
  // `stringifyValue` handles the shapes `JSON.stringify` refuses (a BigInt, a
  // circular reference) rather than throwing inside a view whose whole purpose
  // is to show what is there.
  if (value === null || value === undefined) return undefined;
  return typeof value === 'object' ? stringifyValue(value) : JSON.stringify(value);
}

/** The clipboard's presence never changes while a page is open. */
const noSubscription = () => () => {};
const hasClipboard = () => typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

/**
 * The payload as JSON — the receipt, with the whole of it one click from the
 * clipboard.
 *
 * Exported because it is also the honest FLOOR: a host that holds a value but
 * not the artifacts describing it (an older engine, a spec restored without its
 * validate report) should show the value and say why it is not laid out, rather
 * than show nothing. That is a different thing from what `StuffViewer`'s JSON
 * tab was — one labelled fallback, not one of three guesses offered as a
 * choice.
 *
 * Given the `field` that describes the value, a missing item of a list is drawn
 * as one line, "missing · Could not be made: …", in its place, instead of the
 * members of its absence document. Copy hands over the value as it arrived,
 * each gap in the standard's own form.
 */
export function JsonView({ value, field }: { value: unknown; field?: RunField }) {
  const s = useFieldStrings();
  const readReason = useReadAbsenceReason();
  const [copied, setCopied] = useState(false);
  // Whether the page can copy: `false` on the server and while hydrating,
  // the clipboard's answer after. Read while rendering, it drew the Copy JSON
  // button and the block's room for it on the client alone, a hydration
  // mismatch.
  const canCopy = useSyncExternalStore(noSubscription, hasClipboard, () => false);
  // The check mark reverts after a moment. The timer belongs to the effect, so
  // it is cleared when the control unmounts rather than firing into a
  // component, or a document, that is gone.
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const folded = foldGaps(field, value, (gap) => absenceLine(readAbsence(gap, readReason), s));
  const text = jsonText(folded.value);

  // Whether a line is wider than the block, so the block scrolls sideways: a
  // scroll is a place a keyboard must reach, so the block takes focus while it
  // overflows, and only then, as a result table's box does. A short value
  // left a stop per block that scrolled nothing. Measured, because only the
  // browser knows a line's width; it decides a tab stop, never the block's
  // shape, so a server and the first paint render the same block.
  const block = useRef<HTMLPreElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const pre = block.current;
    if (!pre) return;
    const measure = () => setOverflows(pre.scrollWidth > pre.clientWidth);
    measure();
    // A host's monospace webfont that arrives after this widens every line
    // inside a box that keeps its size, which the observer never hears of.
    const fonts = typeof document === 'undefined' ? undefined : document.fonts;
    fonts?.addEventListener('loadingdone', measure);
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(pre);
    return () => {
      fonts?.removeEventListener('loadingdone', measure);
      observer?.disconnect();
    };
  }, [text]);

  if (text === undefined) {
    return <Absent />;
  }
  return (
    <div className="relative">
      {canCopy && (
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(jsonText(value) ?? '').then(() => setCopied(true));
          }}
          aria-label={s.copyJson}
          className={cn(
            // 44 by 44 on a phone, like every control a finger taps.
            'absolute right-2 top-2 inline-flex items-center justify-center rounded border border-border bg-card p-1 text-muted-foreground hover:text-foreground max-sm:size-11',
            focusOutlineClass,
          )}
        >
          {copied ? (
            <Check aria-hidden className="size-3.5" />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
        </button>
      )}
      {/* A region that scrolls sideways takes focus while it does, so a
          keyboard can scroll it, and is named, as a result table's is. On a
          phone, beside the Copy JSON button, it is never shorter than the
          button's 44px and its inset, so a scalar's one line keeps the button
          inside its border. */}
      <pre
        ref={block}
        role="group"
        aria-label={s.viewJson}
        {...(overflows ? { tabIndex: 0 } : {})}
        className={cn(
          'overflow-x-auto rounded-lg border border-border bg-card/40 px-3.5 py-3 pr-12 font-mono text-[12px] leading-relaxed',
          canCopy && 'max-sm:min-h-[60px] max-sm:pr-14',
          focusOutlineClass,
        )}
      >
        {highlight(text, folded.gaps)}
      </pre>
    </div>
  );
}
