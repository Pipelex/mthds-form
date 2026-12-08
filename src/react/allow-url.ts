import type { FileRunField } from '../core';

/** One of the file kinds a host may offer the link input on. */
export type FileKind = FileRunField['kind'];

/**
 * Which file fields offer the link input ("Paste a link instead"): `true`
 * every one (the default), `false` none, or the file kinds that do, so a host
 * can take a document's web address while keeping its pictures and recordings
 * upload-only (`['document']`). A kind left out of the list is a field whose
 * link input is off, exactly as under `false`. See docs/upload-seam.md, "Which
 * ways into a file value a host offers".
 */
export type AllowUrl = boolean | readonly FileKind[];

/** Whether a file field of `kind` offers the link input under `allowUrl`, absent meaning `true`. */
export function urlAllowedFor(allowUrl: AllowUrl | undefined, kind: FileKind): boolean {
  if (allowUrl === undefined || typeof allowUrl === 'boolean') return allowUrl ?? true;
  return allowUrl.includes(kind);
}

/**
 * A key that is equal for two `AllowUrl` values written the same way, a list
 * keyed by its kinds in any order and with repeats dropped, so a host writing
 * a list inline (`allowUrl={['document']}`) hands a memoised environment the
 * same answer on every render rather than a new array: `allowUrlOfKey` turns
 * it back into the value. It does not equate a boolean with the list that
 * means the same (`false` and `[]`), which costs one rebuild, never a wrong
 * answer.
 */
export function allowUrlKey(allowUrl: AllowUrl | undefined): string {
  if (allowUrl === undefined || typeof allowUrl === 'boolean') return String(allowUrl ?? true);
  return [...new Set(allowUrl)].sort().join(',');
}

/** The `AllowUrl` an `allowUrlKey` stands for. */
export function allowUrlOfKey(key: string): AllowUrl {
  if (key === 'true' || key === 'false') return key === 'true';
  return key === '' ? [] : (key.split(',') as FileKind[]);
}
