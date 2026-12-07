'use client';

import { useEffect, useState } from 'react';

/**
 * How a file's size is asked of its address, or `undefined` when it is not
 * asked: `HEAD` of an address on the page's own origin, which a host's
 * resolver answers with the file's headers and no body, and `GET` of a
 * `blob:` address, the browser's own file, which answers the same headers at
 * no cost (a `blob:` address takes no `HEAD`). A third party's address is
 * never asked: its storage may refuse a `HEAD` on a link signed for `GET`, or
 * answer no CORS headers, and either is a failed request in the console for a
 * size the line can do without. A redirect is not followed (`redirect:
 * 'manual'`), so an address on the page's origin that sends the browser on to
 * a third party's storage leaves the size unknown rather than asking that
 * storage, and leaves the console clean.
 */
export function sizeRequestMethod(address: string): 'HEAD' | 'GET' | undefined {
  if (typeof window === 'undefined') return undefined;
  let parsed: URL;
  try {
    parsed = new URL(address, window.location.href);
  } catch {
    return undefined;
  }
  if (parsed.protocol === 'blob:') return 'GET';
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
  return parsed.origin === window.location.origin ? 'HEAD' : undefined;
}

/**
 * The size in bytes of the file at `address`, from its `Content-Length`, once
 * the address has answered; `undefined` until then, when the address is not
 * asked (`sizeRequestMethod`), and when it answers no whole file's length (a
 * failure, a partial answer, a missing or zero header). Asked once per
 * address, and the body, when one comes, is never read.
 */
export function useAddressSize(address: string | undefined): number | undefined {
  const [answer, setAnswer] = useState<{ address: string; bytes: number } | undefined>(undefined);
  useEffect(() => {
    if (address === undefined || typeof fetch !== 'function') return;
    const method = sizeRequestMethod(address);
    if (method === undefined) return;
    const controller = new AbortController();
    fetch(address, {
      method,
      redirect: 'manual',
      signal: controller.signal,
      referrerPolicy: 'no-referrer',
    }).then(
      (response) => {
        // The headers are all that is read: the body of a `blob:` answer is let go.
        // A redirect answers an opaque status 0, which is no size.
        void response.body?.cancel().catch(() => undefined);
        if (response.status !== 200) return;
        const bytes = Number(response.headers.get('content-length'));
        if (Number.isFinite(bytes) && bytes > 0) setAnswer({ address, bytes });
      },
      // A refused or aborted request leaves the line without a size.
      () => undefined,
    );
    return () => controller.abort();
  }, [address]);
  return answer !== undefined && answer.address === address ? answer.bytes : undefined;
}
