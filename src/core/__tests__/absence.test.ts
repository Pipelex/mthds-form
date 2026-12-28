/**
 * What an absence is, which cause it is told by, and how a list with gaps is laid
 * out. The words are the language packs', asserted in
 * `src/react/__tests__/absence-words.test.ts`.
 *
 * The descriptors are the generated ones of the `gaps` case, so the test asks
 * of a list what a real `X?[]` states, and the same documents are read beside a
 * list declared `X[]`, where they are values.
 */
import { describe, expect, it } from 'vitest';
import {
  buildResultField,
  collectStuffFiles,
  getPipeIOContract,
  getPipeOutputForm,
  isAbsence,
  isMissingItem,
  loadStoredValues,
  planStuffSave,
  readAbsence,
  readListEntries,
  type RunField,
} from '..';
import { CONTRACTS, OUTPUT_FORM } from '../../__stories__/_generated/gaps';
import { CONTRACTS as LISTS, OUTPUT_FORM as LISTS_FORM } from '../../__stories__/_generated/lists';
import {
  FINDINGS,
  OLDER_FORM,
  PICTURES_ONE_MISSING,
  REPAIRS,
  REPAIRS_EVERY_KIND,
  REPAIRS_MANY_MISSING,
  refused,
  skipped,
} from '../../__stories__/outputs/gap-payloads';

function gapsField(pipe: string): RunField {
  return buildResultField(
    getPipeOutputForm(OUTPUT_FORM, 'gaps', pipe)!,
    getPipeIOContract(CONTRACTS, 'gaps', pipe)!.output.json_schema,
  );
}
const REPAIRS_FIELD = gapsField('repairs');
const PLAIN_LIST = buildResultField(
  getPipeOutputForm(LISTS_FORM, 'lists', 'steps')!,
  getPipeIOContract(LISTS, 'lists', 'steps')!.output.json_schema,
);
const REFUSAL = 'The model refused this photo on policy grounds.';

describe('what is an absence', () => {
  it('is decided by `_absent: true` alone, whatever the kind', () => {
    expect(isAbsence({ _absent: true })).toBe(true);
    expect(isAbsence({ _absent: true, kind: 'expired', reason: 'x' })).toBe(true);
    for (const value of [{ _absent: false }, { _absent: 'true' }, null, [], 'x', FINDINGS[0]]) {
      expect(isAbsence(value)).toBe(false);
    }
  });

  it('reads the older form, unless the concept declares a field named `absent`', () => {
    expect(isAbsence(OLDER_FORM)).toBe(true);
    expect(isAbsence({ absent: true, reason: 'On leave' })).toBe(false);
    const attendance: RunField = {
      kind: 'object',
      name: 'attendance',
      required: true,
      fields: [{ kind: 'boolean', name: 'absent', required: true }],
    };
    expect(isAbsence(OLDER_FORM, attendance)).toBe(false);
    expect(isAbsence({ ...OLDER_FORM, _absent: true }, attendance)).toBe(true);
  });

  it('is a gap only in a list declared `X?[]`', () => {
    expect(isMissingItem(REPAIRS_FIELD, refused('repair'))).toBe(true);
    expect(isMissingItem(REPAIRS_FIELD, OLDER_FORM)).toBe(true);
    expect(isMissingItem(PLAIN_LIST, refused('step'))).toBe(false);
    expect(readListEntries(PLAIN_LIST, [refused('step')]).missing).toBe(0);
  });
});

describe('its first cause', () => {
  it('is the absence that following `upstream` ends at', () => {
    const chain = skipped('c', skipped('b', refused('a')));
    expect(readAbsence(chain)).toMatchObject({
      word: 'failed',
      reason: REFUSAL,
      cause: { kind: 'failed', variable_name: 'a' },
    });
  });

  it('is the skipped one itself when it names no cause, or names itself', () => {
    const orphan = { _absent: true, kind: 'skipped', reason: 'A step was skipped.' };
    const loop: Record<string, unknown> = { ...orphan };
    loop.upstream = loop;
    for (const absence of [orphan, loop]) {
      expect(readAbsence(absence)).toMatchObject({
        word: 'missing',
        reason: 'A step was skipped.',
      });
    }
  });

  it('keeps the reason of a kind this version does not know', () => {
    expect(readAbsence({ _absent: true, kind: 'expired', reason: 'Too old.' })).toMatchObject({
      word: 'missing',
      kind: 'expired',
      reason: 'Too old.',
    });
  });
});

describe('a list with gaps', () => {
  const laid = (items: readonly unknown[], ...rest: [((reason: string) => string | undefined)?]) =>
    readListEntries(REPAIRS_FIELD, items, ...rest);
  const drawn = (list: ReturnType<typeof laid>) =>
    list.entries.map((entry) =>
      entry.gap ? `${entry.position} ${`${entry.count} ${entry.absence.word}`}` : entry.position,
    );

  it('keeps each item in its place, and folds the neighbours missing for one reason', () => {
    const list = laid(REPAIRS_MANY_MISSING);
    expect(drawn(list)).toEqual(['1', '2', '3', '4 1 failed', '5–20 16 not_attempted']);
    expect(list.held).toEqual(REPAIRS);
    expect(list.missing).toBe(17);
  });

  it('folds by what is said, and never across a result or another reason', () => {
    expect(drawn(laid(REPAIRS_EVERY_KIND))).toEqual([
      '1',
      '2–3 2 failed',
      '4–5 2 declared_absent',
      '6',
      '7 1 not_provided',
      '8 1 missing',
      '9 1 not_attempted',
    ]);
    const other = { ...refused('x'), reason: 'It timed out.' };
    expect(laid([refused('x'), other]).entries).toHaveLength(2);
    // To a reader shown neither reason the two say the same thing.
    expect(drawn(laid([refused('x'), other], () => undefined))).toEqual(['1–2 2 failed']);
  });

  it('gives an entry the index its item has in the list', () => {
    const entries = laid([refused('x'), refused('x'), REPAIRS[0]]).entries;
    expect(entries.map(({ index }) => index)).toEqual([0, 2]);
  });
});

describe('what a list with gaps saves', () => {
  it('names each file by its own place, and keeps every gap in the JSON', () => {
    const field = gapsField('pictures');
    const files = collectStuffFiles(field, PICTURES_ONE_MISSING);
    expect(files.map(({ path }) => path)).toEqual(['output.0', 'output.2', 'output.3']);
    const json = planStuffSave(field, PICTURES_ONE_MISSING, { baseName: 'photos' }).files.at(-1);
    expect(JSON.parse(json!.text!)).toEqual(PICTURES_ONE_MISSING);
  });

  it('loads the stored texts around a gap and leaves the gap as it is', async () => {
    const gap = refused('note');
    const { value, unloaded } = await loadStoredValues(
      gapsField('notes'),
      { items: [{ url: 'mem://a' }, gap] },
      (url) => Promise.resolve(`text of ${url}`),
    );
    expect(value).toEqual({ items: [{ text: 'text of mem://a' }, gap] });
    expect(unloaded).toBe(0);
  });
});
