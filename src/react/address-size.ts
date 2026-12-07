'use client';

import { useEffect, useState } from 'react';

/**
 * How a file's size is asked of its address, or `undefined` when it is not
 * asked. An address on the page's own origin, which a host's resolver answers,
 * is asked for its first byte (`range`: a `GET` with `Range: bytes=0-0`), and
 * its total read from the `206`'s `Content-Range`. A `HEAD`'s `Content-Length`
 * is not enough: a host's framework may strip `Content-Length` from what its
 * route handlers answer (Next does, for every route handler), while a
 * `Content-Range` gets through. A `blob:` address, the browser's own file, is
 * asked with a plain `GET` (`blob`), which answers its `Content-Length` at no
 * cost. A third party's address is never asked: its storage may refuse a
 * request it did not sign for, or answer no CORS headers, and either is a
 * failed request in the console for a size the line can do without. A
 * redirect is not followed (`redirect: 'manual'`), so an address on the page's
 * origin that sends the browser on to a third party's storage leaves the size
 * unknown rather than asking that storage, and leaves the console clean.
 */
export function sizeRequestKind(address: string): 'range' | 'blob' | undefined {
  if (typeof window === 'undefined') return undefined;
  let parsed: URL;
  try {
    parsed = new URL(address, window.location.href);
  } catch {
    return undefined;
  }
  if (parsed.protocol === 'blob:') return 'blob';
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
  return parsed.origin === window.location.origin ? 'range' : undefined;
}

/** `Content-Range: bytes 0-0/<total>`, with `*` for a total the server does not know. */
const CONTENT_RANGE = /^bytes\s+\d+-\d+\/(\d+|\*)$/i;

/**
 * The whole file's size an answer states, or `undefined` when it states none:
 * a `206`'s `Content-Range` total (none when it is `*` or the header is
 * missing or malformed, never the part's own `Content-Length`), a `200`'s
 * `Content-Length` (a server that ignores ranges answers the whole file), and
 * nothing for any other status, a redirect's opaque `0` included. A zero is no
 * size either.
 */
export function answeredSize(response: Pick<Response, 'status' | 'headers'>): number | undefined {
  let bytes: number;
  if (response.status === 206) {
    const total = CONTENT_RANGE.exec(response.headers.get('content-range')?.trim() ?? '')?.[1];
    if (total === undefined || total === '*') return undefined;
    bytes = Number(total);
  } else if (response.status === 200) {
    const length = response.headers.get('content-length');
    if (length === null || length.trim() === '') return undefined;
    bytes = Number(length);
  } else {
    return undefined;
  }
  return Number.isSafeInteger(bytes) && bytes > 0 ? bytes : undefined;
}

/**
 * The size in bytes of the file at `address`, once the address has answered;
 * `undefined` until then, when the address is not asked (`sizeRequestKind`),
 * and when its answer states no whole file's size (`answeredSize`). Asked once
 * per address, and the body is never read: the request is aborted as soon as
 * the headers are in, so a server that ignores the range and starts sending
 * the whole recording is stopped there.
 */
export function useAddressSize(address: string | undefined): number | undefined {
  const [answer, setAnswer] = useState<{ address: string; bytes: number } | undefined>(undefined);
  useEffect(() => {
    if (address === undefined || typeof fetch !== 'function') return;
    const kind = sizeRequestKind(address);
    if (kind === undefined) return;
    const controller = new AbortController();
    fetch(address, {
      method: 'GET',
      ...(kind === 'range' ? { headers: { Range: 'bytes=0-0' } } : {}),
      redirect: 'manual',
      signal: controller.signal,
      referrerPolicy: 'no-referrer',
    }).then(
      (response) => {
        // The headers are all that is read: the body is let go at once.
        void response.body?.cancel().catch(() => undefined);
        controller.abort();
        const bytes = answeredSize(response);
        if (bytes !== undefined) setAnswer({ address, bytes });
      },
      // A refused or aborted request leaves the line without a size.
      () => undefined,
    );
    return () => controller.abort();
  }, [address]);
  return answer !== undefined && answer.address === address ? answer.bytes : undefined;
}
