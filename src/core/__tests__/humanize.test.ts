import { describe, expect, it } from 'vitest';
import { enumValueLabeler, humanizeEnumValue, humanizeFieldName } from '../humanize';

describe('humanizeFieldName', () => {
  it('turns a snake_case identifier into a sentence-case label', () => {
    expect(humanizeFieldName('full_name')).toBe('Full name');
  });

  it('handles kebab-case and runs of separators', () => {
    expect(humanizeFieldName('invoice-number')).toBe('Invoice number');
    expect(humanizeFieldName('a__b--c')).toBe('A b c');
  });

  it('capitalises only the first word - these are labels, not titles', () => {
    expect(humanizeFieldName('date_of_birth')).toBe('Date of birth');
  });

  it('passes an already-humanised name through unchanged', () => {
    expect(humanizeFieldName('Your full name')).toBe('Your full name');
  });

  it('leaves a name that is only separators or blank alone', () => {
    expect(humanizeFieldName('___')).toBe('___');
    expect(humanizeFieldName('')).toBe('');
  });
});

describe('humanizeEnumValue', () => {
  it('words a snake_case code as a field name is worded', () => {
    expect(humanizeEnumValue('unit_price_differs_from_po')).toBe('Unit price differs from po');
    expect(humanizeEnumValue('in_progress')).toBe('In progress');
  });

  it('words a kebab-case code', () => {
    expect(humanizeEnumValue('hold-for-review')).toBe('Hold for review');
  });

  it('lowercases an all-caps code of several words before wording it', () => {
    // "HIGH RISK" in a sentence-case page reads as an alarm; the capitals are a
    // convention of the code, not an emphasis its author meant.
    expect(humanizeEnumValue('HIGH_RISK')).toBe('High risk');
    expect(humanizeEnumValue('Q1_REPORT')).toBe('Q1 report');
    expect(humanizeEnumValue('HOLD-FOR-REVIEW')).toBe('Hold for review');
  });

  it('leaves a single all-caps token exactly as written', () => {
    // No separator: far more often an acronym, a unit or a currency than a
    // shouted word, and lowercasing it would misspell it ("Usd").
    expect(humanizeEnumValue('USD')).toBe('USD');
    expect(humanizeEnumValue('EUR')).toBe('EUR');
    expect(humanizeEnumValue('OK')).toBe('OK');
    expect(humanizeEnumValue('HIGH')).toBe('HIGH');
    expect(humanizeEnumValue('Q1')).toBe('Q1');
    expect(humanizeEnumValue('A')).toBe('A');
  });

  it('does not guess acronyms inside a longer code', () => {
    // Accepted: `po` where a reader expects `PO`, exactly as a field name
    // reads today. The cure is a label the author writes, not a guess here.
    expect(humanizeEnumValue('matches_po')).toBe('Matches po');
    expect(humanizeEnumValue('unit_price_differs_from_po')).toBe('Unit price differs from po');
    expect(humanizeEnumValue('PAID_IN_USD')).toBe('Paid in usd');
  });

  it('capitalises a lowercase single word and leaves a mixed-case one alone', () => {
    expect(humanizeEnumValue('positive')).toBe('Positive');
    expect(humanizeEnumValue('HighRisk')).toBe('HighRisk');
  });

  it('words a code that opens with a count, as the canvas writes "30 days"', () => {
    expect(humanizeEnumValue('30_days')).toBe('30 days');
    expect(humanizeEnumValue('2_weeks_notice')).toBe('2 weeks notice');
    expect(humanizeEnumValue('2024_10')).toBe('2024_10');
    expect(humanizeEnumValue('2024_Q1')).toBe('2024_Q1');
  });

  it('shows a value that is not a code verbatim', () => {
    // Its separators are spelling rather than structure: a range, an
    // abbreviation and authored words.
    expect(humanizeEnumValue('18-24')).toBe('18-24');
    expect(humanizeEnumValue('N/A')).toBe('N/A');
    expect(humanizeEnumValue('Very satisfied')).toBe('Very satisfied');
    expect(humanizeEnumValue('_private')).toBe('_private');
  });

  it('leaves an empty string empty', () => {
    expect(humanizeEnumValue('')).toBe('');
  });
});

describe('enumValueLabeler', () => {
  const STATUSES = ['matches_po', 'unit_price_differs_from_po', 'HIGH_RISK', 'USD'];

  it('words every declared option', () => {
    const label = enumValueLabeler(STATUSES);
    expect(STATUSES.map(label)).toEqual([
      'Matches po',
      'Unit price differs from po',
      'High risk',
      'USD',
    ]);
  });

  it('words lowercase choices as a designed form would', () => {
    // The case that asked for a display label on the wire: `keynote`,
    // `executives` and `formal` read raw on a produced layout, where a
    // hand-drawn mockup of the same screen said "Keynote".
    const label = enumValueLabeler(['keynote', 'executives', 'formal']);
    expect(['keynote', 'executives', 'formal'].map(label)).toEqual([
      'Keynote',
      'Executives',
      'Formal',
    ]);
  });

  it('shows a value the enum does not declare as it came', () => {
    // The payload disagreeing with its descriptor: worded, `HIGH_RISK` could
    // pass for the declared `high_risk`.
    expect(enumValueLabeler(['high_risk', 'low_risk'])('HIGH_RISK')).toBe('HIGH_RISK');
  });

  describe('falls back to the codes, for every option, when two would read the same', () => {
    it.each([
      ['a snake_case code and its all-caps twin', ['high_risk', 'HIGH_RISK', 'low_risk']],
      ['a kebab-case code and its snake_case twin', ['foo-bar', 'foo_bar', 'baz']],
      ['a code and its capitalised twin', ['approve', 'Approve', 'reject']],
      ['a code and the words it would become', ['very_satisfied', 'Very satisfied', 'unhappy']],
    ])('%s', (_, options) => {
      const label = enumValueLabeler(options);
      expect(options.map(label)).toEqual(options);
    });
  });

  it('does not count a repeated option as a collision', () => {
    // One code listed twice is still one code, and reads as one.
    const label = enumValueLabeler(['in_progress', 'in_progress', 'done']);
    expect(label('in_progress')).toBe('In progress');
    expect(label('done')).toBe('Done');
  });

  it('answers the same for the same options, however often it is asked', () => {
    // The labeler is kept per options array; a second ask must not change the
    // answer.
    const options = ['foo-bar', 'foo_bar'];
    expect(enumValueLabeler(options)('foo-bar')).toBe('foo-bar');
    expect(enumValueLabeler(options)('foo_bar')).toBe('foo_bar');
    const distinct = ['foo_bar', 'baz'];
    expect(enumValueLabeler(distinct)('foo_bar')).toBe('Foo bar');
    expect(enumValueLabeler(distinct)('foo_bar')).toBe('Foo bar');
  });
});
