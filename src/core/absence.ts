/**
 * What an absence is, and what it says to a person: the one place that decides it.
 *
 * A value a run did not produce arrives as an **absence document**, an object
 * whose `_absent` is `true`, standing where the value would (MTHDS, "CLI I/O
 * Contract", "The Absence Document"). Two places hold one: a slot of a list
 * declared `X?[]`, where it is called a gap, and a whole output.
 *
 * Everything here is a function of the document and the descriptor, with no
 * React and no words of its own: the words come in as {@link AbsenceStrings},
 * which every language pack of the control set (`FieldStrings`) carries. So the
 * result view, a server that writes a line about a run and a host that draws
 * its own lists all say the same thing.
 */
import { isGap } from './contracts';
import type { RunField } from './descriptor';
import { ownProp } from './own-property';

/**
 * What an absence is told as, one per set of words. `missing` is the word for a
 * kind this version does not know, since the standard's kinds may grow: the
 * value is still absent, and its reason is still the one thing to show.
 */
export type AbsenceWord =
  'failed' | 'not_attempted' | 'declared_absent' | 'not_provided' | 'missing';

const WORDS: readonly string[] = ['failed', 'not_attempted', 'declared_absent', 'not_provided'];

/** An absence, read: its first cause, which holds the words and the reason to show. */
export interface AbsenceView {
  word: AbsenceWord;
  /** The first cause's `kind`, as written: `failed`, or a kind this version does not know. */
  kind: string;
  /** The first cause's reason, when it states one and its reader may read it. */
  reason?: string;
  /** Whether the host kept the reason from this reader ({@link ReadAbsenceReason}). */
  withheld?: true;
  /** The first cause itself, for a host that reads more of it, such as its `problem`. */
  cause: Record<string, unknown>;
}

/**
 * The host's reading of a reason, for the person in front of it: the reason, or
 * the part of it they may read, or `undefined` to leave it out and show the
 * words alone. It is asked for every reason the run wrote.
 *
 * A reason is written by the run and may name the method's inner parts, which
 * tell nothing to someone who only runs the method. Which readers those are,
 * and which reasons, is the host's to say. Without it every reason is shown.
 */
export type ReadAbsenceReason = (reason: string, kind: string) => string | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * The form an absence had before `_absent`: `absent: true`, with the variable
 * it stands for and the reason. Results stored then still hold it. A concept
 * may declare a field named `absent`, which `_absent` rules out, so a node
 * whose descriptor declares one never reads its record as an absence.
 */
function isOlderAbsence(value: Record<string, unknown>, field: RunField | undefined): boolean {
  return (
    ownProp(value, 'absent') === true &&
    typeof ownProp(value, 'variable_name') === 'string' &&
    typeof ownProp(value, 'reason') === 'string' &&
    !(field?.kind === 'object' && field.fields.some((member) => member.name === 'absent'))
  );
}

/**
 * Whether what stands in a value's place is an absence. `_absent` alone decides,
 * whatever else the record holds, and the older form is read beside it. `field`
 * is the descriptor of the value that would stand there.
 *
 * For a whole output. An item of a list is asked of {@link readListEntries},
 * since only a list whose items may be absent has gaps.
 */
export function isAbsence(value: unknown, field?: RunField): value is Record<string, unknown> {
  return isGap(value) || (isRecord(value) && isOlderAbsence(value, field));
}

/** The absence that following `upstream` from a `skipped` one ends at. */
function firstCause(absence: Record<string, unknown>): Record<string, unknown> {
  const seen = new Set<unknown>();
  let cause = absence;
  while (ownProp(cause, 'kind') === 'skipped' && !seen.has(cause)) {
    seen.add(cause);
    const upstream = ownProp(cause, 'upstream');
    if (!isRecord(upstream)) break;
    cause = upstream;
  }
  return cause;
}

/** What an absence says: the words' key and the reason of its first cause. */
export function readAbsence(absence: object, readReason?: ReadAbsenceReason): AbsenceView {
  const cause = firstCause(absence as Record<string, unknown>);
  const kindHeld = ownProp(cause, 'kind');
  const kind = typeof kindHeld === 'string' ? kindHeld : '';
  const word = WORDS.includes(kind) ? (kind as AbsenceWord) : 'missing';
  const held = ownProp(cause, 'reason');
  const written = typeof held === 'string' ? held.trim() : '';
  // Something left out on purpose has a sentence of its own, never the run's.
  if (written === '' || word === 'declared_absent') return { word, kind, cause };
  const read = readReason ? readReason(written, kind)?.trim() : written;
  return read ? { word, kind, reason: read, cause } : { word, kind, withheld: true, cause };
}

/** One result of a list, in its place. */
export interface ListItemEntry {
  gap: false;
  /** Its index in the list, from 0, which addresses it whatever is missing around it. */
  index: number;
  /** Its position as a person reads it, from 1. */
  position: string;
  item: unknown;
}

/** One gap of a list, or several neighbours missing for one and the same reason. */
export interface ListGapEntry {
  gap: true;
  /** The index of the first item it stands for. */
  index: number;
  /** The position, or the range of positions: `2`, `5–20`. */
  position: string;
  /** How many items it stands for. */
  count: number;
  absence: AbsenceView;
}

export type ListEntry = ListItemEntry | ListGapEntry;

/** A list as it is drawn, with what it holds counted apart from what it misses. */
export interface ListEntries {
  entries: readonly ListEntry[];
  /** The items the list does hold, in order: what a total or a count is made over. */
  held: readonly unknown[];
  /** How many items are missing. `0` for a list drawn as one with no gaps ever was. */
  missing: number;
}

/** Entries of `items`, each one `isMissing` accepts read as a gap and folded into its neighbour. */
function entriesOf(
  items: readonly unknown[],
  isMissing: (item: unknown) => item is Record<string, unknown>,
  readReason: ReadAbsenceReason | undefined,
): ListEntries {
  const entries: ListEntry[] = [];
  const held: unknown[] = [];
  items.forEach((item, index) => {
    if (!isMissing(item)) {
      held.push(item);
      entries.push({ gap: false, index, position: String(index + 1), item });
      return;
    }
    const absence = readAbsence(item, readReason);
    const last = entries.at(-1);
    // Compared as read: two reasons a reader is not shown are the same to them.
    if (
      last?.gap &&
      last.absence.word === absence.word &&
      last.absence.reason === absence.reason &&
      last.absence.withheld === absence.withheld
    ) {
      last.count += 1;
      last.position = `${last.index + 1}–${index + 1}`;
      return;
    }
    entries.push({ gap: true, index, position: String(index + 1), count: 1, absence });
  });
  return { entries, held, missing: items.length - held.length };
}

/**
 * Whether `item`, an entry of the list `field` describes, stands for a missing
 * one. Only a list declared `X?[]` has gaps: every item of any other list is a
 * value, whatever it holds.
 */
export function isMissingItem(field: RunField, item: unknown): item is Record<string, unknown> {
  return field.kind === 'list' && field.optionalItems === true && isAbsence(item, field.item);
}

/**
 * A list's items as they are drawn, each in its place, neighbours missing for
 * the same reason as one entry. See {@link isMissingItem} for which items are.
 */
export function readListEntries(
  field: RunField,
  items: readonly unknown[],
  readReason?: ReadAbsenceReason,
): ListEntries {
  return entriesOf(
    items,
    (item): item is Record<string, unknown> => isMissingItem(field, item),
    readReason,
  );
}

/**
 * The same for a list no descriptor describes, inside a `native.Composite`,
 * which keeps the gaps of the lists it is made of. `_absent` alone is read.
 */
export function readUndescribedEntries(
  items: readonly unknown[],
  readReason?: ReadAbsenceReason,
): ListEntries {
  return entriesOf(items, (value): value is Record<string, unknown> => isGap(value), readReason);
}

/** The words an absence is told in. Every `FieldStrings` pack carries them. */
export interface AbsenceStrings {
  /** What happened, for one missing item or several neighbours: "Not started", "16 not started". */
  absenceLabel: (word: AbsenceWord, count: number) => string;
  /** The reason of one item, or of several, left out on purpose. */
  absenceExpected: (count: number) => string;
  /** In place of a reason the run did not write. */
  absenceNoReason: string;
  /** How many items a list misses, beside the count of its results: "2 missing". */
  missingCount: (count: number) => string;
  /** The count of a list with gaps: "3 results · 17 missing". */
  resultsCount: (results: number, missing: number) => string;
  /** A whole output the run did not produce. Its reason follows. */
  outputMissing: string;
  /** A whole output with nothing to show on purpose: the run's only one, or one of several. */
  outputNothing: (onlyOutput: boolean) => string;
  /** A gap on one line of a data view, in place of its inner fields. */
  absenceInData: (label: string, reason?: string) => string;
}

/** What an absence says, in words: what happened, then why when there is a why to show. */
export interface AbsenceWords {
  label: string;
  reason?: string;
}

/** The words of a missing item, or of `count` neighbours missing for the same reason. */
export function absenceWords(
  absence: AbsenceView,
  strings: AbsenceStrings,
  count = 1,
): AbsenceWords {
  const label = strings.absenceLabel(absence.word, count);
  if (absence.word === 'declared_absent') return { label, reason: strings.absenceExpected(count) };
  if (absence.withheld) return { label };
  return { label, reason: absence.reason ?? strings.absenceNoReason };
}

/**
 * The words of a whole output that is missing. One left out on purpose, or never
 * given, has nothing to explain and gets no reason.
 */
export function outputAbsenceWords(
  absence: AbsenceView,
  strings: AbsenceStrings,
  { onlyOutput = false }: { onlyOutput?: boolean } = {},
): AbsenceWords {
  if (absence.word === 'declared_absent' || absence.word === 'not_provided') {
    return { label: strings.outputNothing(onlyOutput) };
  }
  if (absence.withheld) return { label: strings.outputMissing };
  return { label: strings.outputMissing, reason: absence.reason ?? strings.absenceNoReason };
}

/** A gap as one line of a data view: "missing · Could not be made: …". */
export function absenceLine(absence: AbsenceView, strings: AbsenceStrings): string {
  const { label, reason } = absenceWords(absence, strings);
  return strings.absenceInData(label, reason);
}
