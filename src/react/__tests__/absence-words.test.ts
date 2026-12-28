/**
 * The words of a missing result, in both language packs: what each absence is
 * told as, and when it gives a reason.
 */
import { describe, expect, it } from 'vitest';
import { absenceLine, absenceWords, outputAbsenceWords, readAbsence } from '../../core/absence';
import { expected, notGiven, refused, skipped } from '../../__stories__/outputs/gap-payloads';
import { EN_FIELD_STRINGS as EN } from '../locales/en';
import { FR_FIELD_STRINGS as FR } from '../locales/fr';

const REFUSAL = 'The model refused this photo on policy grounds.';

describe('what it is told as', () => {
  const words = (absence: object, count?: number) => absenceWords(readAbsence(absence), EN, count);

  it('is told by its first cause', () => {
    const chain = skipped('c', skipped('b', refused('a')));
    expect(words(chain)).toEqual({ label: 'Could not be made', reason: REFUSAL });
  });

  it('says a kind it does not know as missing, with its reason', () => {
    expect(words({ _absent: true, kind: 'expired', reason: 'Too old.' })).toEqual({
      label: 'Missing',
      reason: 'Too old.',
    });
  });

  it('never explains with the run’s words what was left out on purpose', () => {
    expect(words(expected('x'))).toEqual({
      label: 'Nothing to show',
      reason: 'This item has no result, and that is expected.',
    });
  });

  it('says that no reason was given, and nothing when the host kept it', () => {
    const silent = { _absent: true, kind: 'failed', reason: ' ' };
    expect(words(silent).reason).toBe('No reason was given.');
    const kept = readAbsence(refused('x'), () => undefined);
    expect(absenceWords(kept, EN)).toEqual({ label: 'Could not be made' });
    expect(outputAbsenceWords(kept, EN)).toEqual({
      label: 'The run finished, but this result is missing.',
    });
    // The host is asked with the reason and the kind of the first cause.
    const read = readAbsence(skipped('b', refused('a')), (reason, kind) => `${kind}: ${reason}`);
    expect(read.reason).toBe(`failed: ${REFUSAL}`);
  });

  it('gives a whole output no reason when nothing went wrong', () => {
    const of = (absence: object, onlyOutput?: boolean) =>
      outputAbsenceWords(readAbsence(absence), EN, onlyOutput === undefined ? {} : { onlyOutput });
    expect(of(expected('x'), true)).toEqual({ label: 'The run finished with nothing to show.' });
    expect(of(notGiven('x'))).toEqual({ label: 'This result has nothing to show.' });
    expect(of(refused('x'))).toEqual({
      label: 'The run finished, but this result is missing.',
      reason: REFUSAL,
    });
  });

  it('fits on one line of a data view, in either language', () => {
    expect(absenceLine(readAbsence(refused('x')), EN)).toBe(
      `missing · Could not be made: ${REFUSAL}`,
    );
    expect(absenceLine(readAbsence(refused('x')), FR)).toBe(
      `manquant · N’a pas pu être produit\u00a0: ${REFUSAL}`,
    );
  });
});
