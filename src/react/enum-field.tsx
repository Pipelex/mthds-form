'use client';

import { use } from 'react';
import { shownAsOptional } from '../core/readiness';
import { Check } from 'lucide-react';
import {
  borderStrongHoverClass,
  linkStateBorderClass,
  linkTextClass,
  selectedStateBorderClass,
} from './role-tokens';
import { appControlHeight, appLineWidthClass } from './field-styles';
import { ListRowContext, useCompactControl, useStructureDepth } from './field-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import type { EnumRunField } from '../core';
import { FieldShell } from './field-shell';
import { useFieldStrings } from './field-strings';
import { useFieldDomId } from './field-dom-id';
import { enumLabeler, fieldLabel, useFieldPresentation } from './field-presentation';
import { cn } from './utils';
import { focusOutlineClass } from './role-tokens';
import { hasOptionDescriptions, hasTones, optionDetail, optionTone } from '../core/hints';
import { ToneDot } from './tone-badge';

interface EnumFieldProps {
  field: EnumRunField;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  id: string;
  error?: string;
  disabled?: boolean;
}

/**
 * Radix `Select` cannot carry an item whose value is `""` - it reserves the empty
 * string for "no selection". The field is optional and was clearable through a
 * blank `<option>`, so the clear entry rides a sentinel instead and maps back to
 * `undefined` on the way out.
 */
const CLEAR_VALUE = '__none__';

/**
 * What the vendored primitives are handed for an option: its position, never
 * its code. A method may declare `''` as a code, and both the single-choice
 * group and the select read `''` as "nothing chosen", so an option `''` could
 * not be chosen. A position is never empty and never the clear sentinel.
 */
const optionKey = (index: number) => `option-${index}`;

/** The key the primitives show as chosen for `value`: `''` when it is none of the options. */
function keyOfValue(options: readonly string[], value: string | undefined): string {
  if (value === undefined) return '';
  const index = options.indexOf(value);
  return index === -1 ? '' : optionKey(index);
}

/** The option a key names, or `undefined` for none (`''`, the clear sentinel). */
function valueOfKey(options: readonly string[], key: string): string | undefined {
  const match = /^option-(\d+)$/.exec(key);
  return match ? options[Number(match[1])] : undefined;
}

/**
 * Pick-one. A short option set (≤4, each label brief) renders as a segmented
 * control - every choice visible at a glance - and falls back to a select once
 * the set grows past what fits on a row.
 *
 * An option's LABEL follows the presentation and its value does not. In `app`
 * a person picks "Unit price differs from po" and the form stores
 * `unit_price_differs_from_po`, because the result that run produces shows the
 * same field in words too, and a form and its result have to read the same
 * way - which is why both apply one rule, including its fallback to the codes
 * when two options would read the same. The segmented rule measures the label
 * it shows, which is the text that has to fit on the row.
 */
export function EnumField({ field, value, onChange, id, error, disabled }: EnumFieldProps) {
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const labelOf = optionLabeler(field, presentation);
  const toned = hasTones(field);
  const described = hasOptionDescriptions(field);
  const isApp = presentation === 'app';
  const compact = useCompactControl();
  // In an app a choice in a structure's row is always a select, as the
  // canvas's InputNested and InputOptional draw it; a list's row of bare
  // choices keeps the rule every card follows.
  // A structure resets the list-row context for its own fields, so a list's
  // row inside a structure still reads as a list's row here.
  const inListRow = use(ListRowContext);
  const inStructureRow = useStructureDepth() > 0 && !inListRow;
  const isSegmented =
    !(isApp && inStructureRow) &&
    !described &&
    field.options.length <= 4 &&
    field.options.every((o) => labelOf(o).length <= 16);
  const domId = useFieldDomId(id);
  const groupLabel = fieldLabel(field.title, field.name, presentation);
  const chosenKey = keyOfValue(field.options, value);
  const choose = (key: string) => onChange(valueOfKey(field.options, key));

  return (
    <FieldShell
      name={field.name}
      title={field.title}
      conceptRef={field.conceptRef}
      category="choice"
      description={field.description}
      required={!shownAsOptional(field)}
      error={error}
      htmlFor={isSegmented || described ? undefined : domId}
    >
      {described ? (
        // Options the method describes are cards: each its label, its tone's
        // dot and the sentence saying what choosing it means, so the person
        // reads the consequence before picking. The same single-choice group
        // as the segmented row, with its roving focus and arrow keys.
        <ToggleGroup
          type="single"
          value={chosenKey}
          onValueChange={choose}
          disabled={disabled}
          aria-label={groupLabel}
          data-option-cards=""
          className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-2"
        >
          {field.options.map((option, index) => {
            const detail = optionDetail(field, option);
            return (
              <ToggleGroupItem
                key={optionKey(index)}
                value={optionKey(index)}
                variant="outline"
                className={cn(
                  'h-auto min-w-0 flex-col items-start justify-start gap-1 whitespace-normal rounded-lg border-border bg-input px-3.5 py-3 text-left text-foreground hover:bg-muted',
                  selectedStateBorderClass,
                )}
              >
                <span className="flex w-full items-center gap-2 text-[13.5px] font-medium">
                  {toned && <ToneDot tone={optionTone(field, option)} />}
                  <span className="min-w-0 flex-1">{labelOf(option)}</span>
                  {value === option && (
                    <Check
                      className={cn('size-3.5 shrink-0', linkTextClass)}
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </span>
                {detail?.description && (
                  <span className="text-[12.5px] leading-snug font-normal text-muted-foreground">
                    {detail.description}
                  </span>
                )}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      ) : isSegmented ? (
        // `type="single"` gives the roving tabindex and arrow-key navigation a
        // radiogroup owes its user, and emits `''` when the active item is
        // pressed again - which is the field's "clear" path.
        <ToggleGroup
          type="single"
          value={chosenKey}
          onValueChange={choose}
          disabled={disabled}
          // The group is named with the label the field SHOWS, so a screen
          // reader announces "Risk level" where the page reads it, not the
          // `risk_level` identifier behind it in `app`.
          aria-label={groupLabel}
          className="flex flex-wrap justify-start gap-1.5"
        >
          {field.options.map((option, index) => (
            <ToggleGroupItem
              key={optionKey(index)}
              value={optionKey(index)}
              variant={isApp ? 'default' : 'outline'}
              // The pressed fill and its text are the toggle's own selected state,
              // and the pressed edge is the accent's, as a tag's is. Below `sm`
              // each option grows to the 44 pixels a finger needs, in both
              // directions, as every other control of the kernel does there.
              className={cn(
                isApp
                  ? [
                      // The Studio input's choice: wells of the field fill, the
                      // chosen one tinted and edged in the accent, no checkmark.
                      'h-[34px] min-w-0 rounded-lg border-[1.5px] border-transparent bg-input px-[13px] text-[13px] font-medium text-foreground hover:bg-input hover:text-foreground max-md:h-11 max-md:min-w-11',
                      borderStrongHoverClass,
                      linkStateBorderClass,
                    ]
                  : [
                      'h-9 min-w-0 gap-1.5 border-border bg-input px-3 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground data-[state=on]:font-medium max-sm:h-11 max-sm:min-w-11',
                      selectedStateBorderClass,
                    ],
              )}
            >
              {!isApp && value === option ? (
                <Check
                  className={cn('size-3.5', linkTextClass)}
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              ) : (
                toned && <ToneDot tone={optionTone(field, option)} />
              )}
              {labelOf(option)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : (
        <Select value={chosenKey} disabled={disabled} onValueChange={choose}>
          <SelectTrigger
            id={domId}
            aria-invalid={!!error}
            className={
              isApp
                ? cn(
                    // Focus is the kernel's outline, as on every app control,
                    // never a ring.
                    'rounded-lg border-transparent text-[14px]',
                    focusOutlineClass,
                    appControlHeight(compact),
                    !compact && appLineWidthClass,
                  )
                : 'h-11'
            }
          >
            <SelectValue placeholder={s.selectPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CLEAR_VALUE}>{s.selectPlaceholder}</SelectItem>
            {field.options.map((option, index) => (
              <SelectItem key={optionKey(index)} value={optionKey(index)}>
                <span className="flex items-center gap-2">
                  {toned && <ToneDot tone={optionTone(field, option)} />}
                  {labelOf(option)}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FieldShell>
  );
}

/**
 * How a choice's options are worded: the label the method gives an option
 * (MTHDS `9.2.0` option tables), shown verbatim in both presentations as an
 * authored title is, and otherwise the presentation's rule (`enumLabeler`):
 * the code in `studio`, the code in words in `app`. The stored value is always
 * the code. Shared with the result view, so a result reads as its form did.
 */
export function optionLabeler(
  field: EnumRunField,
  presentation: ReturnType<typeof useFieldPresentation>,
): (option: string) => string {
  const fallback = enumLabeler(field.options, presentation);
  const worded = (option: string) => optionDetail(field, option)?.label ?? fallback(option);
  // Two options the method labels alike, or an authored label that reads as
  // another option's worded code, would be one choice twice on the page: each
  // of those is said with its own code beside its label, as `enumLabeler`
  // falls back to the codes when two worded codes collide.
  const seen = new Map<string, number>();
  for (const option of field.options) {
    const label = worded(option);
    seen.set(label, (seen.get(label) ?? 0) + 1);
  }
  return (option) => {
    const label = worded(option);
    if ((seen.get(label) ?? 0) < 2 || optionDetail(field, option)?.label === undefined)
      return label;
    return `${label} (${fallback(option)})`;
  };
}
