/**
 * Reading a field's intent hints, and the words of its choice options, by
 * name.
 *
 * A field's `hints` is the flat `string → string` map the standard defines,
 * carried verbatim by `buildRunFields`; unknown keys and words ride through it
 * untouched. These readers answer the keys MTHDS `9.2.0` defines - `intent`,
 * `role` and `part` - with a word this build knows or `undefined`,
 * so a word from a later version, or an author's own, is ignored rather than
 * misread: a renderer that ignores a hint stays correct, which is the
 * standard's own rule.
 *
 * The vocabularies are restated here as values because `mthds` is a
 * types-only dependency (docs/dependency-budget.md); each tuple is checked
 * against the standard's union in both directions by
 * `src/core/__tests__/hints.test.ts`, so a word the standard adds fails the
 * build until it is read here. A word the standard has added that the `mthds`
 * client this build is typed against does not name yet is read ahead of it
 * (`INTENT_WORDS_AHEAD_OF_CLIENT`), and the same test fails once the client
 * names it, so the stopgap goes with the bump that makes it needless.
 *
 * Pure module: no React.
 */

import type { ChoiceOption, IntentWord, OptionTone, PartWord, RoleWord } from 'mthds/protocol';

import type { EnumRunField, RunField } from './descriptor';
import { ownProp } from './own-property';

/**
 * The intent words the standard defines that the `mthds` client's
 * `IntentWord` does not name yet: `webpage` (MTHDS `11.1.0`), a page on the
 * web given by its address, for document-valued sites. Read here so the file field can honour
 * it before the client catches up; once the client's union carries a word,
 * `hints.test.ts` fails until the word leaves this list.
 */
export const INTENT_WORDS_AHEAD_OF_CLIENT = ['webpage'] as const;

/** An intent word this build knows: the client's union, and the words read ahead of it. */
export type KnownIntentWord = IntentWord | (typeof INTENT_WORDS_AHEAD_OF_CLIENT)[number];

/** The `intent` words this build reads, in the standard's order. */
export const INTENT_WORDS = [
  'prose',
  'label',
  'rating',
  'quantity',
  'code',
  'identifier',
  'question',
  'photo',
  'screenshot',
  'scan',
  'webpage',
] as const satisfies readonly KnownIntentWord[];

/** The `role` words of MTHDS `9.2.0`: what part an input plays in the job. */
export const ROLE_WORDS = [
  'subject',
  'context',
  'guidance',
  'reference',
  'setting',
] as const satisfies readonly RoleWord[];

/** The `part` words of MTHDS `9.2.0`: what part of its record a structure field is. */
export const PART_WORDS = [
  'title',
  'summary',
  'verdict',
  'metric',
  'body',
  'evidence',
  'detail',
] as const satisfies readonly PartWord[];

/** The tones of a choice option, a group of their own in the theme (docs/theming.md). */
export const OPTION_TONES = [
  'positive',
  'caution',
  'negative',
  'neutral',
] as const satisfies readonly OptionTone[];

function wordOf<T extends string>(
  vocabulary: readonly T[],
  field: Pick<RunField, 'hints'>,
  key: string,
): T | undefined {
  const word = field.hints ? ownProp(field.hints, key) : undefined;
  return typeof word === 'string' && (vocabulary as readonly string[]).includes(word)
    ? (word as T)
    : undefined;
}

/** The field's `intent`, when it is a word this build knows. */
export function intentOf(field: Pick<RunField, 'hints'>): KnownIntentWord | undefined {
  return wordOf(INTENT_WORDS, field, 'intent');
}

/**
 * The input's `role`, when it states one this build knows. Meaningful on a
 * top-level field only: a `role` on a nested field applies to nothing, and a
 * caller reading a structure's member does not ask.
 */
export function roleOf(field: Pick<RunField, 'hints'>): RoleWord | undefined {
  return wordOf(ROLE_WORDS, field, 'role');
}

/**
 * The structure field's `part`, when it states one this build knows and it
 * applies to the field: `title` and `summary` to a text-valued field,
 * `verdict` to a choice, a yes or no, a number or a structure, `metric` to a
 * number, and none of these to a list, as the standard rules. A verdict
 * that is a structure is a judge's own record (`native.YesNo`,
 * `native.Rating`, `native.Choice`, each an `object` node), which a record's
 * head draws through the result view, where the verdict arm reads its answer
 * (docs/result-view.md, "A verdict"). A word attached where it does not apply
 * has no defined meaning, so it reads as absent.
 */
export function partOf(field: RunField): PartWord | undefined {
  const part = wordOf(PART_WORDS, field, 'part');
  switch (part) {
    case 'title':
    case 'summary':
      return field.kind === 'text' || field.kind === 'prose' ? part : undefined;
    case 'verdict':
      return field.kind === 'enum' ||
        field.kind === 'boolean' ||
        field.kind === 'number' ||
        field.kind === 'object'
        ? part
        : undefined;
    case 'metric':
      return field.kind === 'number' ? part : undefined;
    default:
      return part;
  }
}

/**
 * The first member of a structure holding `part`, in declared order: the
 * standard's rule when two fields claim one of the singular parts, so two
 * consumers pick the same field.
 */
export function memberWithPart(fields: readonly RunField[], part: PartWord): RunField | undefined {
  return fields.find((member) => partOf(member) === part);
}

/** The words and tone the method gives one option of a choice, if any. */
export function optionDetail(field: EnumRunField, value: string): ChoiceOption | undefined {
  return field.optionDetails?.find((option) => option.value === value);
}

/**
 * How an option reads: its stated tone, or `neutral` when it states none or a
 * word this build does not know. A tone is never
 * inferred from a value or a label - only the method knows that `HIGH_RISK`
 * is bad.
 */
export function optionTone(field: EnumRunField, value: string): OptionTone {
  return toneWord(optionDetail(field, value)?.tone) ?? 'neutral';
}

/**
 * A tone as the wire states it, when it is one of `OPTION_TONES`. The wire
 * types the slot, but a producer from a later version, or a hand-built
 * descriptor, can send another word, and a renderer keys its icons and
 * colours by the tone: an unknown word reads as no tone at all.
 */
export function toneWord(tone: unknown): OptionTone | undefined {
  return typeof tone === 'string' && (OPTION_TONES as readonly string[]).includes(tone)
    ? (tone as OptionTone)
    : undefined;
}

/** Whether any option of the choice carries a tone this build knows, so a renderer draws badges at all. */
export function hasTones(field: EnumRunField): boolean {
  return field.optionDetails?.some((option) => toneWord(option.tone) !== undefined) ?? false;
}

/** Whether any option of the choice carries a description, so a picker draws described cards. */
export function hasOptionDescriptions(field: EnumRunField): boolean {
  return field.optionDetails?.some((option) => option.description !== undefined) ?? false;
}
