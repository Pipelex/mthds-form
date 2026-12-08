/**
 * The web origins, beside the page's own, from which a file field paints a
 * picture straight from its address: `['https://cdn.example.com']`, or `[]`
 * for the page's own origin alone. Absent, every web address is painted, as
 * it always was. A picture at an address on any other origin is shown as a
 * link to open instead, so a host whose content policy keeps `img-src` to its
 * own origin never has the field load a third party's picture. See
 * docs/upload-seam.md, "Which addresses a field paints as a picture".
 *
 * Each entry is an origin, written as a URL (`https://cdn.example.com`, a
 * path after it ignored); an entry that is not an absolute URL names no
 * origin and matches nothing, which shows a link where a picture was meant,
 * never the other way round.
 */
export type PictureOrigins = readonly string[];

/**
 * Whether a file field paints `src`, a URL the URL gate has already admitted,
 * as a picture straight from its address under `origins`: always when the
 * host names no list; otherwise for a `data:` or `blob:` URL, which carries
 * or is the page's own bytes, and for an address whose origin is the page's
 * own or one the list names. A relative address (`/api/assets/a.png`) is read
 * against `baseUrl`, the document's base URL, as the browser will fetch it:
 * a `<base href>` on another origin sends a root-relative path there, so it is
 * judged by that origin, not taken for the page's. `pageOrigin` and `baseUrl`
 * are `undefined` where there is no page to ask (a server's render), where an
 * absolute address counts by the list alone and a relative one is not painted
 * until the page is known.
 */
export function paintsDirectly(
  src: string,
  origins: PictureOrigins | undefined,
  pageOrigin: string | undefined,
  baseUrl: string | undefined = pageOrigin,
): boolean {
  if (origins === undefined) return true;
  if (/^(data|blob):/i.test(src)) return true;
  const origin = originOf(src, baseUrl);
  if (origin === undefined) return false;
  if (pageOrigin !== undefined && origin === pageOrigin) return true;
  return origins.some((entry) => originOf(entry) === origin);
}

/**
 * The origin of an `http:` or `https:` URL, read against `base` when it is
 * relative and one is given, or `undefined` for anything else.
 */
function originOf(url: string, base?: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url, base);
  } catch {
    return undefined;
  }
  return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.origin : undefined;
}

/**
 * A key that is equal for two `PictureOrigins` written the same way, in any
 * order and with repeats dropped, so a host writing the list inline
 * (`pictureOrigins={[]}`) hands a memoised environment the same answer on
 * every render; `pictureOriginsOfKey` turns it back into the value. Absent is
 * its own key, since it means something else than an empty list.
 */
export function pictureOriginsKey(origins: PictureOrigins | undefined): string | undefined {
  return origins === undefined ? undefined : JSON.stringify([...new Set(origins)].sort());
}

/** The `PictureOrigins` a `pictureOriginsKey` stands for. */
export function pictureOriginsOfKey(key: string | undefined): PictureOrigins | undefined {
  return key === undefined ? undefined : (JSON.parse(key) as string[]);
}
