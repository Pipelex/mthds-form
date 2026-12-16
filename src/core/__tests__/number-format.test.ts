import { describe, expect, it, vi } from 'vitest';
import type { NumberRunField } from '..';
import {
  amountsHaveCents,
  canonicalNumberLocale,
  currencyAffix,
  formatFieldNumber,
  isCurrencyUnit,
  unitSymbol,
} from '..';
import { boundedRounding, formatFieldLimit } from '../number-format';

const field = (facts: Partial<NumberRunField> = {}): NumberRunField => ({
  kind: 'number',
  name: 'n',
  required: true,
  integer: false,
  ...facts,
});

describe('formatFieldNumber', () => {
  it('rounds a float’s noise away and keeps a small value’s digits', () => {
    expect(formatFieldNumber(field(), 2116.2000000000003, 'en-GB')).toBe('2,116.2');
    expect(formatFieldNumber(field(), 0.9999, 'en-GB')).toBe('0.9999');
    expect(formatFieldNumber(field(), 999.999, 'en-GB')).toBe('999.999');
    expect(formatFieldNumber(field(), 1234.5678, 'en-GB')).toBe('1,234.57');
  });

  it('leaves a whole number with nothing saying it is an amount ungrouped', () => {
    expect(formatFieldNumber(field({ integer: true }), 2024, 'en-GB')).toBe('2024');
    expect(
      formatFieldNumber(field({ integer: true, hints: { intent: 'quantity' } }), 12345, 'en-GB'),
    ).toBe('12,345');
  });

  it('writes money in its currency, where the locale writes it', () => {
    expect(formatFieldNumber(field({ unit: 'EUR' }), 1840.5, 'en-GB')).toBe('€1,840.50');
    expect(formatFieldNumber(field({ unit: 'EUR' }), 1840.5, 'fr-FR')).toBe('1\u202f840,50\u00a0€');
    expect(formatFieldNumber(field({ unit: 'JPY' }), 1200, 'en-GB')).toBe('¥1,200');
  });

  it('writes a negative number with the true minus sign, in every locale', () => {
    const euros = field({ unit: 'EUR' });
    expect(formatFieldNumber(euros, -971.05, 'en-GB')).toBe('\u2212€971.05');
    expect(formatFieldNumber(euros, -4120, 'en-GB')).toBe('\u2212€4,120');
    expect(formatFieldNumber(euros, -971.05, 'fr-FR')).toBe('\u2212971,05\u00a0€');
    expect(formatFieldNumber(field({ unit: 'percent' }), -7, 'en-GB')).toBe('\u22127%');
    expect(formatFieldNumber(field({ unit: 'kg' }), -2.5, 'en-GB')).toBe('\u22122.5\u00a0kg');
    expect(formatFieldNumber(field({ integer: true }), -3, 'en-GB')).toBe('\u22123');
    expect(formatFieldLimit(euros, -50, 'en-GB')).toBe('\u2212€50');
    expect(formatFieldLimit(field({ unit: 'percent' }), -7.125, 'en-GB')).toBe('\u22127.125%');
    expect(formatFieldLimit(field(), -0.5, 'en-GB')).toBe('\u22120.5');
  });

  it('writes a percentage with 100 as the whole', () => {
    expect(formatFieldNumber(field({ unit: 'percent' }), 12.5, 'en-GB')).toBe('12.5%');
  });

  // A no-break space between a number and its unit, so a line never breaks
  // between them.
  it('writes a unit of measure with its symbol', () => {
    expect(formatFieldNumber(field({ unit: 'm2' }), 40, 'en-GB')).toBe('40\u00a0m²');
    expect(formatFieldNumber(field({ unit: 'kg' }), 12.5, 'en-GB')).toBe('12.5\u00a0kg');
    expect(unitSymbol('ml')).toBe('mL');
    expect(unitSymbol('toString')).toBe('toString');
  });

  it('falls back to its locale rather than throwing', () => {
    expect(canonicalNumberLocale('en_US')).toBe('en-GB');
    expect(canonicalNumberLocale('')).toBe('en-GB');
    expect(formatFieldNumber(field({ unit: 'EUR' }), 1, 'not a locale')).toBe('€1');
  });

  it('writes a value that is not finite as it is', () => {
    expect(formatFieldNumber(field(), Number.POSITIVE_INFINITY, 'en-GB')).toBe('Infinity');
  });
});

describe('currencies', () => {
  it('knows a currency from three capitals Intl lists', () => {
    expect(isCurrencyUnit('EUR')).toBe(true);
    expect(isCurrencyUnit('eur')).toBe(false);
    expect(isCurrencyUnit('KWH')).toBe(false);
    expect(isCurrencyUnit(undefined)).toBe(false);
  });

  it('places the symbol where the locale writes it', () => {
    expect(currencyAffix('EUR', 'en-GB')).toEqual({ symbol: '€', position: 'before' });
    expect(currencyAffix('EUR', 'fr-FR')).toEqual({ symbol: '€', position: 'after' });
  });
});

describe('the bounded rounding', () => {
  it('never cuts the whole part of a large amount', () => {
    expect(formatFieldNumber(field(), 1234567.89, 'en-GB')).toBe('1,234,567.89');
  });

  it('makes the same choice by hand where the runtime ignores roundingPriority', () => {
    const write = (value: number) =>
      new Intl.NumberFormat('en-GB', boundedRounding(value, false)).format(value);
    expect(write(1234567.89)).toBe('1,234,567.89');
    expect(write(2116.2000000000003)).toBe('2,116.2');
    expect(write(999.999)).toBe('999.999');
    expect(write(0.000123456789)).toBe('0.000123457');
    expect(write(0)).toBe('0');
  });

  it('keeps a small percentage’s digits', () => {
    expect(formatFieldNumber(field({ unit: 'percent' }), 0.004, 'en-GB')).toBe('0.004%');
    expect(formatFieldNumber(field({ unit: 'percent' }), 12.5, 'en-GB')).toBe('12.5%');
    expect(formatFieldNumber(field({ unit: 'percent' }), 1234.567, 'en-GB')).toBe('1,234.57%');
  });
});

describe('a formatter the runtime refuses', () => {
  it('never throws out of a render, even when the fallback locale refuses the options too', () => {
    expect(() => currencyAffix('EURO', 'en')).not.toThrow();
    expect(currencyAffix('EURO', 'en')).toEqual({ symbol: 'EURO', position: 'before' });
  });

  it('retries without the options the runtime does not read', () => {
    const Real = Intl.NumberFormat;
    const spy = vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (
      locale?: string | string[],
      options?: Intl.NumberFormatOptions,
    ) {
      if (options && 'roundingPriority' in options) throw new RangeError('unsupported');
      return new Real(locale, options);
    } as unknown as typeof Intl.NumberFormat);
    try {
      expect(formatFieldNumber(field({ hints: { intent: 'quantity' } }), 0.123456, 'es-MX')).toBe(
        '0.123456',
      );
    } finally {
      spy.mockRestore();
    }
  });
});

describe('a whole amount of money', () => {
  const euros = field({ unit: 'EUR' });

  it('has no decimals alone, and an amount with cents keeps them', () => {
    expect(formatFieldNumber(euros, 4120, 'en-GB')).toBe('€4,120');
    expect(formatFieldNumber(euros, 4120, 'fr-FR')).toBe('4\u202f120\u00a0€');
    expect(formatFieldNumber(euros, 971.05, 'en-GB')).toBe('€971.05');
    expect(formatFieldNumber(euros, 971.5, 'fr-FR')).toBe('971,50\u00a0€');
    expect(formatFieldNumber(euros, 0, 'en-GB')).toBe('€0');
  });

  it('is whole when its currency rounds it to one, whatever binary arithmetic left', () => {
    expect(formatFieldNumber(euros, 2399.999, 'en-GB')).toBe('€2,400');
    expect(formatFieldNumber(euros, 0.1 + 0.2, 'en-GB')).toBe('€0.30');
    expect(formatFieldNumber(euros, 1.005, 'en-GB')).toBe('€1.01');
  });

  it('keeps its cents in a column where another amount has some', () => {
    const write = (amounts: number[], locale: string) => {
      const cents = amountsHaveCents(euros, amounts);
      return amounts.map((amount) => formatFieldNumber(euros, amount, locale, { cents }));
    };
    expect(write([4120, 380], 'en-GB')).toEqual(['€4,120', '€380']);
    expect(write([4120, 971.05], 'en-GB')).toEqual(['€4,120.00', '€971.05']);
    expect(write([4120, 380], 'fr-FR')).toEqual(['4\u202f120\u00a0€', '380\u00a0€']);
    expect(write([4120, 971.05], 'fr-FR')).toEqual(['4\u202f120,00\u00a0€', '971,05\u00a0€']);
  });

  it('follows the digits of its own currency', () => {
    const yen = field({ unit: 'JPY' });
    expect(amountsHaveCents(yen, [1200.4])).toBe(false);
    expect(formatFieldNumber(yen, 1200, 'en-GB', { cents: true })).toBe('¥1,200');
    const dinars = field({ unit: 'KWD' });
    expect(formatFieldNumber(dinars, 12, 'en-GB')).toMatch(/12$/);
    expect(formatFieldNumber(dinars, 12, 'en-GB', { cents: true })).toMatch(/12\.000$/);
  });

  it('says nothing of a number that is not money', () => {
    for (const unit of [undefined, 'percent', 'kg']) {
      expect(amountsHaveCents(field({ unit }), [1, 2.5])).toBe(false);
    }
    expect(formatFieldNumber(field({ unit: 'kg' }), 12, 'en-GB', { cents: true })).toBe(
      '12\u00a0kg',
    );
  });

  it('is written the same as a limit, which otherwise keeps every decimal', () => {
    expect(formatFieldLimit(euros, 500, 'en-GB')).toBe('€500');
    expect(formatFieldLimit(euros, 500, 'fr-FR')).toBe('500\u00a0€');
    expect(formatFieldLimit(euros, 10.5, 'en-GB')).toBe('€10.50');
    expect(formatFieldLimit(euros, 10.005, 'en-GB')).toBe('€10.005');
  });
});
