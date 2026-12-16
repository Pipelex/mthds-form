/**
 * How the result view writes a number: in its unit when the method states
 * one, and otherwise grouped and rounded so that a float reads as a number
 * rather than as `2116.2000000000003`.
 *
 * What the method says decides, never the value:
 *
 * - **A currency** (an ISO 4217 code `Intl` lists, such as `EUR`) reads as
 *   money: a whole amount with no decimals (`€4,120`), any other in the
 *   currency's own fraction digits (`€971.05`). A table's column where one
 *   amount has cents writes them on every amount (`amountsHaveCents`, the
 *   `cents` option), so its figures line up.
 * - **`percent`** reads as a percentage, `100` being the whole: `12.5%`, with
 *   the same rounding as a unitless number, so `0.004` reads `0.004%`.
 * - **A unit of measure** reads with its symbol: `12.5 kg`, `40 m²`.
 * - **No unit**: up to two decimals, or six significant digits when that keeps
 *   more of a small value (`0.9999` stays `0.9999`, `999.999` stays itself
 *   rather than becoming `1,000`), and grouped only when the method says the
 *   number is an amount - a `unit` or an `intent` of `quantity` or `rating` -
 *   or the number is not whole. A whole number with neither keeps no grouping,
 *   because the descriptor cannot say whether it is a year or an identifier,
 *   and `2,024` is a wrong rendering of the year where `12345` is only a plain
 *   one of a count.
 *
 * The value itself is never changed: the JSON view and a download keep it as
 * the run returned it.
 *
 * A locale that `Intl` refuses (`en_US`, an empty string, a raw
 * `Accept-Language` header) falls back to `en-GB`, the generative layer's,
 * and options it refuses are dropped, rather than throwing out of a render; the formatters are cached by locale
 * and options, in a cache that empties itself when it grows past a bound.
 *
 * Pure module: no React.
 */

import type { NumberRunField } from './descriptor';
import { intentOf } from './hints';

/** The locale a number is written in when the reader's cannot be used. */
export const FALLBACK_NUMBER_LOCALE = 'en-GB';

const CACHE_LIMIT = 128;
const formats = new Map<string, Intl.NumberFormat>();

/** The locale as `Intl` reads it, or the fallback. */
export function canonicalNumberLocale(locale: string | undefined): string {
  if (!locale) return FALLBACK_NUMBER_LOCALE;
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? FALLBACK_NUMBER_LOCALE;
  } catch {
    return FALLBACK_NUMBER_LOCALE;
  }
}

/** The options a runtime may not read (ES2023's `roundingPriority`, a currency's `narrowSymbol`) left out. */
function withoutRecentOptions(options: Intl.NumberFormatOptions): Intl.NumberFormatOptions {
  const rest: Intl.NumberFormatOptions & { roundingPriority?: unknown } = { ...options };
  delete rest.roundingPriority;
  delete rest.currencyDisplay;
  return rest;
}

/**
 * A formatter for `locale` and `options`, and never a throw: the reader's
 * locale, then the fallback locale, then the fallback without the options a
 * runtime may not read, then the fallback with no options at all, which
 * always constructs. A currency code `Intl` refuses throws in every locale,
 * and a render must not.
 */
function formatter(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    const attempts: [string, Intl.NumberFormatOptions][] = [
      [locale, options],
      [FALLBACK_NUMBER_LOCALE, options],
      [FALLBACK_NUMBER_LOCALE, withoutRecentOptions(options)],
    ];
    for (const [tryLocale, tryOptions] of attempts) {
      try {
        format = new Intl.NumberFormat(tryLocale, tryOptions);
        break;
      } catch {
        // The next attempt asks for less.
      }
    }
    format ??= new Intl.NumberFormat(FALLBACK_NUMBER_LOCALE);
    if (formats.size >= CACHE_LIMIT) formats.clear();
    formats.set(key, format);
  }
  return format;
}

/**
 * `value` written by `format`, with the true minus sign (`−`, U+2212) where
 * the locale writes a hyphen: `−€971.05`, `−971,05 €`. A hyphen is shorter than
 * the digits beside it, and a line may break after one. Every number this
 * package shows goes through here. The sign alone is replaced, so whatever a
 * locale sets around it (Arabic's direction mark) stays.
 */
export function writeNumber(format: Intl.NumberFormat, value: number): string {
  if (value > 0) return format.format(value);
  return format
    .formatToParts(value)
    .map((part) => (part.type === 'minusSign' ? part.value.replace('-', '\u2212') : part.value))
    .join('');
}

/**
 * The currency codes `Intl` lists, where it can list them. A well-formed code
 * it does not know (`KWH`) makes no formatter throw, it is written as a symbol,
 * so a unit in capitals would read as money; the list is what says it is none.
 */
const KNOWN_CURRENCIES: ReadonlySet<string> | null = (() => {
  try {
    return typeof Intl.supportedValuesOf === 'function'
      ? new Set(Intl.supportedValuesOf('currency'))
      : null;
  } catch {
    return null;
  }
})();

/** Whether a unit names a currency: three capital letters, listed by `Intl` where it can list. */
export function isCurrencyUnit(unit: string | undefined): unit is string {
  if (unit === undefined || !/^[A-Z]{3}$/.test(unit)) return false;
  return KNOWN_CURRENCIES === null || KNOWN_CURRENCIES.has(unit);
}

/** The symbols the standard's units of measure are written with, where it differs from the identifier. */
const UNIT_SYMBOLS: Readonly<Record<string, string>> = {
  m2: 'm²',
  km2: 'km²',
  m3: 'm³',
  ml: 'mL',
  l: 'L',
  celsius: '°C',
  fahrenheit: '°F',
};

/** How a unit of measure is written beside a number: its symbol, or the identifier as authored. */
export function unitSymbol(unit: string): string {
  return Object.prototype.hasOwnProperty.call(UNIT_SYMBOLS, unit) ? UNIT_SYMBOLS[unit]! : unit;
}

/**
 * Whether this runtime's `Intl` reads `roundingPriority` (ES2023). One that
 * does not ignores the key and lets `maximumSignificantDigits` win over
 * `maximumFractionDigits`, which writes 1234567.89 as `1,234,570` - a
 * different amount, not a rounder one. So the support is detected, never
 * assumed, and without it the same choice is made by hand
 * (`boundedRounding`).
 */
const ROUNDING_PRIORITY_READ: boolean = (() => {
  try {
    const options = new Intl.NumberFormat('en', {
      maximumFractionDigits: 2,
      maximumSignificantDigits: 6,
      roundingPriority: 'morePrecision',
    } as Intl.NumberFormatOptions).resolvedOptions() as { roundingPriority?: string };
    return options.roundingPriority === 'morePrecision';
  } catch {
    return false;
  }
})();

/**
 * The rounding every unitless number, percentage and unit of measure shares:
 * up to two decimals, or six significant digits when that keeps more of a
 * small value, whichever keeps more precision - ES2023's
 * `roundingPriority: 'morePrecision'`. Where the runtime does not read that
 * key, the choice is made here from the value's magnitude: six significant
 * digits keep more decimals than two exactly when the value is below 1,000,
 * so the whole part of a larger amount is never cut. Exported for its test,
 * not from the entry.
 */
export function boundedRounding(
  value: number,
  roundingPriorityRead: boolean = ROUNDING_PRIORITY_READ,
): Intl.NumberFormatOptions {
  if (roundingPriorityRead) {
    return {
      maximumFractionDigits: 2,
      maximumSignificantDigits: 6,
      roundingPriority: 'morePrecision',
    } as Intl.NumberFormatOptions;
  }
  return Math.abs(value) < 1000 && value !== 0
    ? { maximumSignificantDigits: 6 }
    : { maximumFractionDigits: 2 };
}

/** Whether the method says a number is an amount, which is what earns it grouping. */
function readsAsAmount(field: Pick<NumberRunField, 'unit' | 'hints'>): boolean {
  if (field.unit !== undefined) return true;
  const intent = intentOf(field);
  return intent === 'quantity' || intent === 'rating';
}

/**
 * Whether an amount has cents once written in its currency's own fraction
 * digits. Asked of the formatter rather than of the number, so a payload's
 * `2399.999` is the whole `2,400` it reads as, and an amount binary arithmetic
 * left a hair off a whole one is whole too. A yen has no cents to have.
 */
function hasCents(currency: string, value: number): boolean {
  if (!Number.isFinite(value) || Number.isInteger(value)) return false;
  // In the fallback locale, whose digits are the ones the test below reads.
  const fraction = formatter(FALLBACK_NUMBER_LOCALE, { style: 'currency', currency })
    .formatToParts(value)
    .find((part) => part.type === 'fraction');
  return fraction !== undefined && !/^0+$/.test(fraction.value);
}

/**
 * Whether the amounts of one column are written with their cents, which is
 * when any of them has some: `€4,120` alone, and `€4,120.00` above `€971.05`.
 * Always false for a field that is not money, whose numbers keep the decimals
 * each one has.
 */
export function amountsHaveCents(
  field: Pick<NumberRunField, 'unit'>,
  values: Iterable<number>,
): boolean {
  const unit = field.unit;
  if (!isCurrencyUnit(unit)) return false;
  for (const value of values) if (hasCents(unit, value)) return true;
  return false;
}

/**
 * `value` written as the field's own cell or line shows it, in `locale`.
 * A non-finite number is written as `String` writes it. `cents` writes a
 * whole amount of money with its cents, for a column where another has some
 * (`amountsHaveCents`); a number that is not money ignores it.
 */
export function formatFieldNumber(
  field: Pick<NumberRunField, 'unit' | 'hints' | 'integer'>,
  value: number,
  locale: string | undefined,
  { cents = false }: { cents?: boolean } = {},
): string {
  if (!Number.isFinite(value)) return String(value);
  const lang = canonicalNumberLocale(locale);
  const unit = field.unit;
  if (isCurrencyUnit(unit)) {
    const money = formatter(lang, {
      style: 'currency',
      currency: unit,
      currencyDisplay: 'narrowSymbol',
      ...(cents || hasCents(unit, value)
        ? {}
        : { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    });
    return writeNumber(money, value);
  }
  if (unit === 'percent') {
    // The rounding applies to the percentage as written, so a small share
    // keeps its digits (`0.004%`) rather than rounding to `0%`.
    return writeNumber(
      formatter(lang, { style: 'percent', ...boundedRounding(value) }),
      value / 100,
    );
  }
  const grouped = readsAsAmount(field) || !Number.isInteger(value);
  const number = writeNumber(
    formatter(lang, { ...boundedRounding(value), useGrouping: grouped }),
    value,
  );
  return unit === undefined ? number : `${number}\u00a0${unitSymbol(unit)}`;
}

/**
 * How many decimals a currency's amounts are written with, as the currency
 * formatter resolves them: 2 for the euro, 0 for the yen, 3 for the Kuwaiti
 * dinar. What an amount control steps by. 2 when `Intl` cannot say.
 */
export function currencyFractionDigits(currency: string): number {
  const resolved = formatter(FALLBACK_NUMBER_LOCALE, {
    style: 'currency',
    currency,
  }).resolvedOptions();
  return resolved.style === 'currency' ? (resolved.maximumFractionDigits ?? 2) : 2;
}

/** How many decimals a number is written with, as JavaScript writes it (`1e-7` has seven). */
export function decimalsOf(n: number): number {
  if (!Number.isFinite(n) || Number.isInteger(n)) return 0;
  const written = String(n);
  const exponent = /e-(\d+)$/.exec(written);
  if (exponent) {
    const mantissa = written.slice(0, written.indexOf('e'));
    const fraction = mantissa.split('.')[1]?.length ?? 0;
    return fraction + Number(exponent[1]);
  }
  return written.split('.')[1]?.length ?? 0;
}

/**
 * A field's limit (a bound, in a hint or a problem) as the field writes a
 * number, in its unit, but with every decimal it has: the rounding
 * `formatFieldNumber` applies to a value would name another amount than the
 * limit the person must respect (`€10.01` for a maximum of 10.005). A whole
 * amount of money has no decimals here either (`€500`).
 */
export function formatFieldLimit(
  field: Pick<NumberRunField, 'unit' | 'hints' | 'integer'>,
  value: number,
  locale: string | undefined,
): string {
  if (!Number.isFinite(value)) return String(value);
  const lang = canonicalNumberLocale(locale);
  const digits = Math.min(20, decimalsOf(value));
  const unit = field.unit;
  if (isCurrencyUnit(unit)) {
    const money = formatter(lang, {
      style: 'currency',
      currency: unit,
      currencyDisplay: 'narrowSymbol',
      ...(digits === 0
        ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
        : { maximumFractionDigits: Math.max(digits, currencyFractionDigits(unit)) }),
    });
    return writeNumber(money, value);
  }
  if (unit === 'percent') {
    // The percentage's own decimals, which also round away the noise of the
    // division (`0.07 / 100` is `0.0007000000000000001`).
    return writeNumber(
      formatter(lang, { style: 'percent', maximumFractionDigits: digits }),
      value / 100,
    );
  }
  const grouped = readsAsAmount(field) || !Number.isInteger(value);
  const number = writeNumber(
    formatter(lang, { maximumFractionDigits: digits, useGrouping: grouped }),
    value,
  );
  return unit === undefined ? number : `${number}\u00a0${unitSymbol(unit)}`;
}

/**
 * Where a currency's symbol sits around an amount in `locale`, and what it
 * reads: `$` before in English, `€` after in French. What an amount control
 * draws beside its input.
 */
export function currencyAffix(
  currency: string,
  locale: string | undefined,
): { symbol: string; position: 'before' | 'after' } {
  const parts = formatter(canonicalNumberLocale(locale), {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).formatToParts(1);
  const at = parts.findIndex((part) => part.type === 'currency');
  const first = parts.findIndex((part) => part.type === 'integer');
  return {
    symbol: at === -1 ? currency : parts[at]!.value,
    position: at !== -1 && first !== -1 && at > first ? 'after' : 'before',
  };
}
