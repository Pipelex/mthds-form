/**
 * A file given as a link in `app`, as the Pipelex Studio canvas's "Input · A
 * file given as a link" board takes it: only an `https://` or a
 * `pipelex-storage://` address is taken, and the file it names is shown by
 * the address's last segment, or its host when it has none. See
 * docs/upload-seam.md, "A link inside the drop zone".
 */

/** An address the app takes: `https://` or `pipelex-storage://`, a host, and the rest without a space. */
const GIVEN_LINK_RE = /^(https|pipelex-storage):\/\/([^\s/?#]+)([^\s?#]*)(\?[^\s#]*)?(#\S*)?$/i;

/** Anything written as an address, `scheme://…`: what a paste on a drop zone is read as a link by. */
const ANY_LINK_RE = /^[a-z][a-z0-9+.-]*:\/\/\S+$/i;

/**
 * The value an app writes for the text given as a link, or `null` when the
 * text is not an address it takes. Trimmed, with its scheme in lower case
 * (`Https://` is `https://`, RFC 3986 § 3.1); the rest is left as written,
 * since the rest of an address can be case-sensitive.
 */
export function givenLink(text: string): string | null {
  const trimmed = text.trim();
  const match = GIVEN_LINK_RE.exec(trimmed);
  if (!match) return null;
  return match[1]!.toLowerCase() + trimmed.slice(match[1]!.length);
}

/** Whether pasted text is an address at all, `scheme://…`, which a drop zone then takes or refuses as a link. */
export function looksLikeLink(text: string): boolean {
  return ANY_LINK_RE.test(text.trim());
}

/** What a file line says of a file given as a link. */
export interface LinkFacts {
  /** The address's last path segment, decoded, or its host when the path has none. */
  name: string;
  /** The address's host, without any `user:password@`: the bucket or the area, for a `pipelex-storage://` one. */
  host: string;
  /** A `pipelex-storage://` address, which the run reads from storage rather than fetches. */
  storage: boolean;
}

/** The facts of an address the app takes, or `null` for any other value. */
export function linkFacts(url: string): LinkFacts | null {
  const match = GIVEN_LINK_RE.exec(url.trim());
  if (!match) return null;
  // The authority without its userinfo: a `user:password@` written into an
  // address is never printed on the file's line.
  const authority = match[2]!;
  const host = authority.slice(authority.lastIndexOf('@') + 1);
  const segments = (match[3] ?? '').split('/').filter(Boolean);
  let last = segments[segments.length - 1] ?? '';
  try {
    last = decodeURIComponent(last);
  } catch {
    // A malformed escape is kept as written.
  }
  return { name: last || host, host, storage: match[1]!.toLowerCase() === 'pipelex-storage' };
}
