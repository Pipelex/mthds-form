/**
 * The size of a spoken result's recording, asked of the address it streams
 * from. A host's own origin is asked for one byte, and the total read from the
 * `206`'s `Content-Range`, because a host's framework may strip
 * `Content-Length` from its route handlers' answers while `Content-Range` gets
 * through; a server that ignores ranges answers a `200` with the whole file's
 * `Content-Length`. The request is aborted once its headers are in.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { answeredSize, sizeRequestKind, useAddressSize } from '../address-size';

afterEach(() => {
  vi.unstubAllGlobals();
});

/** An answer with these headers, whose body records being let go. */
function answer(status: number, headers: Record<string, string>) {
  return { status, headers: new Headers(headers), body: { cancel: vi.fn(async () => undefined) } };
}

/** Stubs `fetch` with `response`, keeping each call's init to inspect its signal. */
function stubFetch(response: ReturnType<typeof answer>) {
  const fetch = vi.fn(async (_address: string, _init: RequestInit) => response);
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('answeredSize', () => {
  it('reads the total of a 206’s Content-Range, never the part’s own length', () => {
    expect(
      answeredSize(answer(206, { 'content-range': 'bytes 0-0/5000000', 'content-length': '1' })),
    ).toBe(5000000);
  });

  it('knows no size from a 206 whose total is `*`, or with no Content-Range', () => {
    expect(answeredSize(answer(206, { 'content-range': 'bytes 0-0/*' }))).toBeUndefined();
    expect(answeredSize(answer(206, { 'content-length': '1' }))).toBeUndefined();
    expect(answeredSize(answer(206, { 'content-range': 'items 0-0/12' }))).toBeUndefined();
  });

  it('falls back to a 200’s Content-Length, from a server that ignores ranges', () => {
    expect(answeredSize(answer(200, { 'content-length': '1572864' }))).toBe(1572864);
  });

  it('knows no size from a 200 without Content-Length, or a zero one', () => {
    expect(answeredSize(answer(200, {}))).toBeUndefined();
    expect(answeredSize(answer(200, { 'content-length': '0' }))).toBeUndefined();
  });

  it('knows no size from a redirect, whose status is an opaque 0, or a failure', () => {
    expect(answeredSize(answer(0, {}))).toBeUndefined();
    expect(answeredSize(answer(404, { 'content-length': '120' }))).toBeUndefined();
  });
});

describe('useAddressSize', () => {
  it('asks its own origin for the first byte, with no redirect followed, and reads the total', async () => {
    const fetch = stubFetch(answer(206, { 'content-range': 'bytes 0-0/5000000' }));
    const { result } = renderHook(() => useAddressSize('/api/assets/summary.mp3'));
    await waitFor(() => expect(result.current).toBe(5000000));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      '/api/assets/summary.mp3',
      expect.objectContaining({
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        redirect: 'manual',
        referrerPolicy: 'no-referrer',
      }),
    );
  });

  it('takes a 200’s Content-Length when the server ignores the range', async () => {
    stubFetch(answer(200, { 'content-length': '1572864' }));
    const { result } = renderHook(() => useAddressSize('/api/assets/summary.mp3'));
    await waitFor(() => expect(result.current).toBe(1572864));
  });

  it('aborts the request and lets the body go as soon as the headers are in', async () => {
    // A server that ignores the range starts sending the whole recording.
    const response = answer(200, { 'content-length': '1572864' });
    const fetch = stubFetch(response);
    const { result } = renderHook(() => useAddressSize('/api/assets/summary.mp3'));
    await waitFor(() => expect(result.current).toBe(1572864));
    // Still mounted: the abort is the answer's, not the cleanup's.
    expect(fetch.mock.calls[0]![1].signal!.aborted).toBe(true);
    expect(response.body.cancel).toHaveBeenCalled();
  });

  it('stays unknown for a 200 with no length, a `*` total and a redirect', async () => {
    for (const response of [
      answer(200, {}),
      answer(206, { 'content-range': 'bytes 0-0/*' }),
      answer(0, {}),
    ]) {
      const fetch = stubFetch(response);
      const { result, unmount } = renderHook(() => useAddressSize('/api/assets/summary.mp3'));
      await waitFor(() => expect(response.body.cancel).toHaveBeenCalled());
      expect(fetch.mock.calls[0]![1].signal!.aborted).toBe(true);
      expect(result.current).toBeUndefined();
      unmount();
    }
  });

  it('asks a blob: address with a plain GET, as before', async () => {
    const fetch = stubFetch(answer(200, { 'content-length': '4096' }));
    const address = 'blob:http://localhost:3000/0b9c5e4a-recording';
    const { result } = renderHook(() => useAddressSize(address));
    await waitFor(() => expect(result.current).toBe(4096));
    const init = fetch.mock.calls[0]![1];
    expect(init.method).toBe('GET');
    expect(init.headers).toBeUndefined();
  });

  it('asks a third party nothing', () => {
    const fetch = stubFetch(answer(206, { 'content-range': 'bytes 0-0/5000000' }));
    const { result } = renderHook(() =>
      useAddressSize('https://storage.example.com/summary.mp3?signature=x'),
    );
    expect(fetch).not.toHaveBeenCalled();
    expect(result.current).toBeUndefined();
    expect(sizeRequestKind('https://storage.example.com/summary.mp3')).toBeUndefined();
    expect(sizeRequestKind('data:audio/wav;base64,AAAA')).toBeUndefined();
  });
});
