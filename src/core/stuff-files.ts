import { isMissingItem } from './absence';
import { ownProp } from './own-property';
import {
  isNativeHtmlNode,
  isNativeSearchResultNode,
  readAudioContent,
  readDocumentContent,
  readHtmlContent,
  readImageContent,
} from './native-content';
import type { RunField } from './descriptor';

/**
 * One file a stuff carries: what to fetch, and what to call it once saved.
 */
export interface StuffFile {
  /**
   * The durable reference or URL the value states, for a file held BY
   * REFERENCE. Absent for inline content, which needs no fetch.
   */
  url?: string;
  /**
   * The content itself, for a file the stuff carries INLINE — markup, today.
   * Exactly one of `url` and `text` is set.
   */
  text?: string;
  /** The extension to save inline content under, without the dot. */
  extension?: string;
  /**
   * The URL that works outside this session, when the value carries one. A host
   * whose display URL is session-scoped (an owner-checked proxy route) needs
   * this for anything that leaves the browser.
   */
  publicUrl?: string;
  /** The file's own name when it states one — otherwise the caller derives it. */
  filename?: string;
  mimeType?: string;
  /**
   * Where it sat, dotted, starting at the root's name:
   * `report.attachments.2.scan`. A saved file with no name of its own is named
   * by the base name and the segments after the first (`report-attachments-2-scan`),
   * since the base name stands for the root, so a hand-built path must start at
   * the root's name too, or its first real segment is lost.
   */
  path: string;
  kind: StuffFileKind;
}

/**
 * What a file is: a picture, a document, an audio recording, or a page of
 * markup the stuff carries inline. It is the descriptor's statement (the node's kind, or its concept for
 * `native.Html`), never a reading of the bytes.
 */
export type StuffFileKind = 'image' | 'document' | 'audio' | 'markup';

/**
 * One file value, read as the file it is declared to be — or `undefined` when
 * the value holds nothing to save (no URL, no markup).
 *
 * The walk below calls this for every file node it reaches, and the result view
 * calls it for the one file a control is drawn beside, so a file's own download
 * button and the whole-result download read the value the same way. `kind` is
 * the caller's statement from the descriptor; this never inspects the value to
 * decide what it is.
 */
export function readStuffFile(
  kind: StuffFileKind,
  value: unknown,
  path: string,
): StuffFile | undefined {
  if (kind === 'markup') {
    const content = readHtmlContent(value);
    return content?.innerHtml
      ? { text: content.innerHtml, extension: 'html', path, kind }
      : undefined;
  }
  const content =
    kind === 'image'
      ? readImageContent(value)
      : kind === 'audio'
        ? readAudioContent(value)
        : readDocumentContent(value);
  if (!content?.url) return undefined;
  return {
    url: content.url,
    publicUrl: content.publicUrl,
    filename: content.filename,
    mimeType: content.mimeType,
    path,
    kind,
  };
}

/**
 * Every file inside a stuff, found by walking the DESCRIPTOR — never the value.
 *
 * The distinction is the whole point. A payload walk would have to decide what
 * a file is by looking at it: an object with a `url`, a string that ends in
 * `.pdf`. That is the guessing this package exists to remove, and it is wrong in
 * both directions — a method whose output legitimately has a `url` field of its
 * own is not a document, and a stored image whose reference carries no extension
 * is. The descriptor already states `kind: "image"`, `kind: "document"` or
 * `kind: "audio"`, so
 * the walk reads the declaration and consults the value only for the members
 * that declaration promises.
 *
 * Ordering is the authored one, depth-first, which is the order the rendered
 * view puts them in — so a download of three images numbers them the way the
 * reader saw them.
 */
export function collectStuffFiles(field: RunField, value: unknown): StuffFile[] {
  const found: StuffFile[] = [];
  walk(field, value, [], found);
  return found;
}

function walk(field: RunField, raw: unknown, path: string[], out: StuffFile[]): void {
  const value = unwrapContent(field, raw);
  const here = path.length > 0 ? path : [field.name];

  // Markup, before the kind switch, exactly as the renderer takes it: a
  // `native.Html` node's KIND is `object` (its content model has two members),
  // so the switch below would walk into it looking for files and find none.
  //
  // It is a file even though nothing stores it as one. The stuff IS a page —
  // the reader is looking at a rendered report — and handing them a JSON
  // envelope with the page inside it as a string is the same mistake as handing
  // them a URL instead of a picture. `isNativeHtmlNode` asks the descriptor
  // whether the concept refines `native.Html`, which is the standard's own way
  // to ask; it never looks at the value to decide.
  if (isNativeHtmlNode(field)) {
    const file = readStuffFile('markup', value, here.join('.'));
    if (file) out.push(file);
    return;
  }

  switch (field.kind) {
    case 'image':
    case 'document':
    case 'audio': {
      const file = readStuffFile(field.kind, value, here.join('.'));
      if (file) out.push(file);
      return;
    }
    case 'object': {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return;
      const record = value as Record<string, unknown>;
      // A search result's sources are the web pages its answer was written
      // from. Its model states each as a `native.Document`, but none is a file
      // the result holds: saving one would fetch somebody's page across
      // origins and file it as `output-sources-0`. The JSON copy keeps every
      // address. Only that member is passed over, so a concept refining a
      // search result keeps any file it adds; the concept says it, wherever
      // the node sits, and the value is never asked.
      const skipped = isNativeSearchResultNode(field) ? SEARCH_SOURCES : undefined;
      for (const child of field.fields) {
        if (child.name === skipped) continue;
        walk(child, ownProp(record, child.name), [...here, child.name], out);
      }
      return;
    }
    case 'list': {
      if (!Array.isArray(value)) return;
      // The element descriptor's own `name` is unused by the standard, so the
      // index is what identifies an entry — the same thing the rendered list
      // shows beside each row.
      // A gap holds no file, and the entries after it keep their own index.
      value.forEach((entry, index) => {
        if (!isMissingItem(field, entry)) walk(field.item, entry, [...here, String(index)], out);
      });
      return;
    }
    default:
      // Every other kind is a scalar. It cannot contain a file, and a `native`
      // node with no declared members (an `unknown` kind — a composite, say)
      // states nothing a walk could follow, so there is nothing to look at.
      return;
  }
}

/** The member of `native.SearchResult` that holds its sources, as its content model names it. */
const SEARCH_SOURCES = 'sources';

/**
 * The one unwrap path, matching the renderer's: a content model is opened by
 * the property the schema named, and by nothing else.
 */
function unwrapContent(field: RunField, value: unknown): unknown {
  if (!field.contentKey) return value;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
  const unwrapped = ownProp(value as Record<string, unknown>, field.contentKey);
  return unwrapped === undefined ? value : unwrapped;
}
