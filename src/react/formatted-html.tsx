'use client';

import * as React from 'react';
import { useMemo, useRef, useSyncExternalStore } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { ExtractedPageText } from './extracted-page-text';
import { splitExtractedText } from './extracted-text';
import { useFieldStrings } from './field-strings';
import { parseMarkup } from './markup-parse';
import { focusOutlineClass } from './role-tokens';
import { ScrollEdgeShadows, useScrollEdges } from './scroll-edges';
import { headingClass } from './style-tokens';
import { cn } from './utils';

/**
 * A text that holds HTML, drawn as the formatted content it is: headings,
 * paragraphs with their line breaks, lists, tables drawn as tables, and a
 * figure as a quiet box under its caption. Never its raw tags, and never its
 * markup: see `FormattedHtml`.
 *
 * ## When a text holds HTML
 *
 * A document reader returns the text of each part of a page as HTML
 * (`<p>…</p><h2>…</h2><table>…</table><!-- PageBreak -->`), and printed as
 * text a reader saw a wall of tags. Whether a text is typeset this way is a
 * decision about typesetting one value, the decision `Markdown` makes for a
 * `prose` value, and never about which kind a field is: the descriptor says
 * the value is text, and only its first characters say the text is markup.
 * A text holds HTML when, past whitespace and comments, it opens on the tag of
 * an HTML element this view draws, closes some element later on, and writes
 * no Markdown of its own outside its tags. A text that merely mentions a tag
 * (`Use <br> here`) does not open on one, a Markdown text with a table inside
 * it opens on its words, and a document reader's Markdown page that opens on
 * a `<figure>` or a `<table>` and goes on with `# Invoice` or `**Total**`
 * writes Markdown: all three stay Markdown, read by the Markdown walker or
 * `splitExtractedText`, which draw their tables too.
 */
export function holdsHtml(text: string): boolean {
  const opening = /^\s*(?:<!--[\s\S]*?-->\s*)*<([a-z][a-z0-9]*)(?=[\s/>])[^<>]*>/i.exec(text);
  if (!opening) return false;
  const name = (opening[1] ?? '').toLowerCase();
  if (!OPENING_ELEMENTS.has(name) || !/<\/[a-z][a-z0-9]*\s*>/i.test(text)) return false;
  return !writesMarkdown(text);
}

/**
 * Whether a text holding HTML (`holdsHtml`) opens on a heading of its own, an
 * `<h1>` to `<h6>` past whitespace and comments: the HTML twin of a Markdown
 * text opening on `#`, read by the result view to let a label give way to the
 * heading that already names the text. A regular expression, so a server reads
 * it as the browser does.
 */
export function opensWithHtmlHeading(text: string): boolean {
  return /^\s*(?:<!--[\s\S]*?-->\s*)*<h[1-6](?=[\s/>])/i.test(text);
}

/**
 * Whether a text writes Markdown outside its elements: a line of its top-level
 * text that opens a Markdown block (a heading, a list item, a quote, a fence,
 * a pipe table's row) or holds a strong span. Only the text no element holds
 * is read, the comments taken out first, so what an element holds (a
 * signature's `________`, a line of a `<pre>`, a `- ` inside a `<p>`) is the
 * HTML's text and never Markdown.
 */
function writesMarkdown(text: string): boolean {
  const outside = topLevelText(text.replace(/<!--[\s\S]*?-->/g, ''));
  return MARKDOWN_BLOCK.test(outside) || MARKDOWN_STRONG.test(outside);
}

/** Elements that never hold anything, so their tag opens no depth. */
const VOID_ELEMENTS: ReadonlySet<string> = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

/** The text of `markup` that no element holds, its runs joined by line breaks. */
function topLevelText(markup: string): string {
  const tag = /<(\/?)([a-z][a-z0-9]*)\b[^>]*?(\/?)>/gi;
  const runs: string[] = [];
  let depth = 0;
  let last = 0;
  for (let match = tag.exec(markup); match !== null; match = tag.exec(markup)) {
    if (depth === 0) runs.push(markup.slice(last, match.index));
    last = match.index + match[0].length;
    const name = (match[2] ?? '').toLowerCase();
    if (match[1]) depth = Math.max(0, depth - 1);
    else if (!match[3] && !VOID_ELEMENTS.has(name)) depth += 1;
  }
  if (depth === 0) runs.push(markup.slice(last));
  return runs.join('\n');
}

/** A line that opens a Markdown block: `# `, `- `, `* `, `+ `, `1. `, `> `, a fence, or a pipe row. */
const MARKDOWN_BLOCK = /^[ \t]{0,3}(?:#{1,6}[ \t]|[-*+][ \t]|\d{1,9}[.)][ \t]|>|```|~~~|\|)/m;

/** A strong span written in Markdown: `**Total**` or `__Total__`. */
const MARKDOWN_STRONG = /(\*\*|__)(?=[^\s*_])[^\n]*?[^\s*_]\1/;

/** The elements a text holding HTML may open on: what a document reader and a model write first. */
const OPENING_ELEMENTS: ReadonlySet<string> = new Set([
  'article',
  'b',
  'blockquote',
  'div',
  'em',
  'figure',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'i',
  'ol',
  'p',
  'section',
  'span',
  'strong',
  'table',
  'ul',
]);

/** Dropped with everything inside them: not text a reader reads, or not ours to run or load. */
const DROPPED: ReadonlySet<string> = new Set([
  'audio',
  'button',
  'canvas',
  'embed',
  'form',
  'head',
  'iframe',
  'img',
  'input',
  'link',
  'math',
  'meta',
  'noscript',
  'object',
  'picture',
  'script',
  'select',
  'source',
  'style',
  'svg',
  'template',
  'textarea',
  'title',
  'video',
]);

const HEADING_CLASS: Readonly<Record<string, string>> = {
  h1: cn('text-[16px]', headingClass(600)),
  h2: cn('text-[15px]', headingClass(600)),
  h3: cn('text-[14px]', headingClass(600)),
  h4: cn('text-[13.5px]', headingClass(600)),
  h5: cn('text-[13px]', headingClass(600)),
  h6: cn('text-[13px]', headingClass(600)),
};

/** The hydration-safe "are we in a browser yet": `false` on the server and in the first paint. */
const noSubscription = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/**
 * A text holding HTML, formatted.
 *
 * **Nothing of the source runs, and nothing of it is injected.** The markup is
 * parsed into an inert tree (`parseMarkup`: a `DOMParser` document runs no
 * script and fetches nothing), and that tree is walked into React elements
 * this package writes, from an allow-list: text reaches the DOM only as a text
 * child, no attribute is ever copied (so no `on…` handler, no `style`, no
 * `href`), a comment is not walked at all (a page break's marker), and a
 * `<script>`, a `<style>`, an `<img>` and every element that loads or runs
 * something are dropped with their content. An element the walk does not know
 * keeps its text. A table is drawn as a table: its header cells in bold,
 * numbers aligned right, its spans kept, and its box scrolling sideways when
 * it is wider than the column, with a shadow on the side that scrolls. A
 * figure reads as a quiet box under its caption ("Figure: Company stamp").
 *
 * Where there is no `DOMParser` (a server render, and the first paint after
 * it, so the two agree) the text is read by `splitExtractedText`, which drops
 * the comments, reads the tables and reduces every other tag to its text, so
 * the server never shows a tag either.
 */
export function FormattedHtml({ html, className }: { html: string; className?: string }) {
  const browser = useSyncExternalStore(noSubscription, inBrowser, onServer);
  const tree = useMemo(() => (browser ? parseMarkup(html) : undefined), [browser, html]);
  const segments = useMemo(() => (tree ? [] : splitExtractedText(html)), [tree, html]);
  return (
    <div
      data-formatted-html=""
      className={cn('space-y-2 text-[13px] leading-relaxed text-foreground', className)}
    >
      {tree ? <Children node={tree.root} /> : <ExtractedPageText segments={segments} />}
    </div>
  );
}

/**
 * The elements whose whitespace between children is layout, not text: a text
 * child there would be a stray space, and inside a list an invalid one.
 */
const BLOCK_PARENTS: ReadonlySet<string> = new Set([
  'article',
  'aside',
  'blockquote',
  'body',
  'div',
  'figure',
  'footer',
  'header',
  'main',
  'nav',
  'ol',
  'section',
  'ul',
]);

function Children({ node }: { node: Node }) {
  const out: React.ReactNode[] = [];
  const parent = node.nodeType === ELEMENT_NODE ? (node as Element).localName : undefined;
  const blocky = parent === undefined || BLOCK_PARENTS.has(parent);
  node.childNodes.forEach((child, index) => {
    if (blocky && child.nodeType === TEXT_NODE && !child.textContent?.trim()) return;
    const drawn = drawNode(child, index);
    if (drawn !== null) out.push(drawn);
  });
  return <>{out}</>;
}

function drawNode(node: Node, key: number): React.ReactNode {
  if (node.nodeType === TEXT_NODE) return node.textContent;
  if (node.nodeType !== ELEMENT_NODE) return null;
  const element = node as Element;
  const name = element.localName;
  if (DROPPED.has(name)) return null;
  switch (name) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6': {
      const Tag = name as 'h1';
      return (
        <Tag key={key} className={cn('mt-3 first:mt-0', HEADING_CLASS[name])}>
          <Children node={element} />
        </Tag>
      );
    }
    case 'p':
      return (
        <p key={key}>
          <Children node={element} />
        </p>
      );
    case 'br':
      return <br key={key} />;
    case 'hr':
      return <hr key={key} className="border-border" />;
    case 'strong':
    case 'b':
      return (
        <strong key={key} className="font-semibold">
          <Children node={element} />
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key}>
          <Children node={element} />
        </em>
      );
    case 'ul':
    case 'ol': {
      const Tag = name as 'ul';
      return (
        <Tag
          key={key}
          className={cn('space-y-1 ps-5', name === 'ol' ? 'list-decimal' : 'list-disc')}
        >
          <Children node={element} />
        </Tag>
      );
    }
    case 'li':
      return (
        <li key={key} className="marker:text-muted-foreground">
          <Children node={element} />
        </li>
      );
    case 'blockquote':
      return (
        <blockquote key={key} className="border-s-2 border-border ps-3 text-muted-foreground">
          <Children node={element} />
        </blockquote>
      );
    case 'pre':
    case 'code':
      return name === 'pre' ? (
        <pre
          key={key}
          className="whitespace-pre-wrap wrap-break-word rounded-md border border-border bg-card/40 p-2.5 text-[12px]"
        >
          {element.textContent}
        </pre>
      ) : (
        <code key={key} className="rounded bg-muted px-1 font-mono text-[12px]">
          {element.textContent}
        </code>
      );
    case 'table':
      return <HtmlTable key={key} table={element as HTMLTableElement} />;
    case 'figure':
      return <HtmlFigure key={key} figure={element} />;
    case 'div':
    case 'section':
    case 'article':
    case 'header':
    case 'footer':
    case 'main':
    case 'aside':
    case 'nav':
      return (
        <div key={key} className="space-y-2">
          <Children node={element} />
        </div>
      );
    default:
      // Text-level markup this view gives no look of its own (`span`, `a`,
      // `u`, `sub`…), and any element it does not know: its text, kept.
      return (
        <React.Fragment key={key}>
          <Children node={element} />
        </React.Fragment>
      );
  }
}

// `Node.TEXT_NODE` and `Node.ELEMENT_NODE`, spelled out so the module reads no
// DOM global at import, where a server has none.
const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

/** A cell's text reads as a number when it is digits with the signs and marks a figure carries. */
const NUMERIC = /^[\s(+\-−–]*[$€£¥]?\s*\d[\d\s.,  ]*(?:%|[$€£¥]|[A-Z]{3})?\)?\s*$/u;

function isNumeric(text: string): boolean {
  return NUMERIC.test(text.trim());
}

/** A positive whole number from an attribute, or nothing: a span the markup states, kept only when sane. */
function spanOf(element: Element, attribute: 'colspan' | 'rowspan'): number | undefined {
  const raw = element.getAttribute(attribute);
  if (raw === null) return undefined;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 1 && value <= 1000 ? value : undefined;
}

function rowsOf(table: HTMLTableElement): Element[] {
  // A table's own rows, in order, whatever group holds them: `rows` would also
  // be right, but reading children keeps a nested table's rows out.
  const rows: Element[] = [];
  for (const child of Array.from(table.children)) {
    if (child.localName === 'tr') rows.push(child);
    else if (['thead', 'tbody', 'tfoot'].includes(child.localName)) {
      for (const row of Array.from(child.children)) if (row.localName === 'tr') rows.push(row);
    }
  }
  return rows;
}

function HtmlTable({ table }: { table: HTMLTableElement }) {
  const s = useFieldStrings();
  const scroller = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(scroller);
  const caption = Array.from(table.children).find((child) => child.localName === 'caption');
  const captionText = caption?.textContent?.trim() || undefined;
  const rows = rowsOf(table);
  if (rows.length === 0) return null;
  return (
    <figure className="space-y-1.5">
      {captionText && (
        <figcaption className="text-[12.5px] text-muted-foreground">{captionText}</figcaption>
      )}
      <div className="relative w-fit max-w-full">
        <div
          ref={scroller}
          role="group"
          aria-label={captionText ?? s.extractedTable}
          tabIndex={0}
          className={cn('overflow-x-auto rounded-lg border border-border', focusOutlineClass)}
        >
          <table className="border-collapse text-[12.5px] text-foreground">
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border/60 last:border-b-0">
                  {Array.from(row.children).map((cell, cellIndex) => {
                    if (cell.localName !== 'td' && cell.localName !== 'th') return null;
                    const header = cell.localName === 'th';
                    const text = cell.textContent ?? '';
                    const colSpan = spanOf(cell, 'colspan');
                    const rowSpan = spanOf(cell, 'rowspan');
                    const Cell = header ? 'th' : 'td';
                    return (
                      <Cell
                        key={cellIndex}
                        {...(header ? { scope: rowIndex === 0 ? 'col' : 'row' } : {})}
                        {...(colSpan ? { colSpan } : {})}
                        {...(rowSpan ? { rowSpan } : {})}
                        className={cn(
                          'px-3 py-1.5 align-top whitespace-nowrap',
                          header ? 'bg-muted/60 text-start font-semibold' : 'text-start',
                          !header && isNumeric(text) && 'text-end tabular-nums',
                        )}
                      >
                        <Children node={cell} />
                      </Cell>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ScrollEdgeShadows edges={edges} />
      </div>
    </figure>
  );
}

/**
 * A figure, as a quiet box naming it: its caption, else its picture's
 * alternative text, after "Figure:". The picture itself is not loaded (it is
 * a page's, fetched from wherever the page said), and a figure's other text
 * follows the box.
 */
function HtmlFigure({ figure }: { figure: Element }) {
  const s = useFieldStrings();
  const caption = Array.from(figure.children).find((child) => child.localName === 'figcaption');
  const named =
    caption?.textContent?.trim() || figure.querySelector('img')?.getAttribute('alt')?.trim() || '';
  const rest = Array.from(figure.childNodes).filter(
    (child) => child !== caption && !(child.nodeType === TEXT_NODE && !child.textContent?.trim()),
  );
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border px-3 py-2.5 text-[13px] text-muted-foreground">
        <ImageIcon aria-hidden className="size-4 shrink-0" />
        <span>{s.htmlFigure(named)}</span>
      </div>
      {rest.map((child, index) => drawNode(child, index))}
    </div>
  );
}
