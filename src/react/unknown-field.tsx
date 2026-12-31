'use client';

import { useState } from 'react';
import { stringifyJsonExactly } from '../core/exact-json';
import { jsonBoxText, jsonBoxValue } from '../core/json-box';
import { holdsValue, shownAsOptional } from '../core/readiness';
import { cn } from './utils';
import type { UnknownRunField } from '../core';
import { FieldShell } from './field-shell';
import { useFieldStrings } from './field-strings';
import { controlClass } from './field-styles';
import { useFieldDomId } from './field-dom-id';
import { useFieldPresentation } from './field-presentation';
import { JsonStatus, jsonStatusOf } from './paste-json';
import { useCompactControl } from './field-context';

interface UnknownFieldProps {
  field: UnknownRunField;
  /** The box's text, or a value it is to show as JSON: an authored default, a host's own seed. */
  value: unknown;
  onChange: (value: string | undefined) => void;
  id: string;
  error?: string;
  disabled?: boolean;
}

/** Whether two texts of one box are the same value, or are both nothing. */
function sameJson(field: UnknownRunField, a: string, b: string): boolean {
  if (a === b) return true;
  if (!holdsValue(field, a) && !holdsValue(field, b)) return true;
  const read = (text: string) => stringifyJsonExactly(jsonBoxValue(field.jsonTypes, text));
  return read(a) === read(b);
}

/**
 * Escape hatch for a concept whose shape we can't map to a known control. Rather
 * than block the run, we let the user hand-write the value as JSON - rare, but it
 * keeps every method runnable instead of dead-ending on an unusual input.
 *
 * What is typed stays as typed. A host that keeps the form's values as the JSON
 * they are hands each keystroke back re-written - `{"a":1}` over three lines,
 * `{}` as nothing - which would move the cursor or erase the text, so the box
 * shows the person's own text for as long as it is the value it is given.
 */
export function UnknownField({ field, value, onChange, id, error, disabled }: UnknownFieldProps) {
  const s = useFieldStrings();
  const domId = useFieldDomId(id);
  const isApp = useFieldPresentation() === 'app';
  const compact = useCompactControl();
  const statusId = `${domId}-status`;
  const given = typeof value === 'string' ? value : (jsonBoxText(field, value) ?? '');
  const [typed, setTyped] = useState<string | null>(null);
  const kept = typed !== null && sameJson(field, typed, given);
  // Another value took the place of what was typed: forget it, or clearing that
  // value later would bring an old `{}` back, both being nothing.
  if (typed !== null && !kept) setTyped(null);
  const text = kept ? typed : given;
  return (
    <FieldShell
      name={field.name}
      title={field.title}
      conceptRef={field.conceptRef}
      category="structured"
      description={field.description}
      // In an app the hint is the status line under the box, which says
      // whether what is typed is JSON yet.
      hint={isApp ? undefined : s.jsonHint}
      stack
      required={!shownAsOptional(field)}
      error={error}
      htmlFor={domId}
    >
      <textarea
        id={domId}
        value={text}
        disabled={disabled}
        aria-invalid={!!error}
        rows={3}
        spellCheck={false}
        placeholder={isApp ? '{ }' : '{\n  "key": "value"\n}'}
        aria-describedby={isApp ? statusId : undefined}
        onChange={(e) => {
          setTyped(e.target.value);
          onChange(e.target.value === '' ? undefined : e.target.value);
        }}
        className={cn(
          controlClass(isApp),
          'resize-y px-3 py-2.5 font-mono',
          isApp
            ? compact
              ? 'min-h-[72px] text-[12.5px] leading-[19px]'
              : 'min-h-[170px] text-[12.5px] leading-[19px]'
            : 'min-h-[80px] text-[12px]',
        )}
      />
      {isApp && <JsonStatus id={statusId} className="mt-3" status={jsonStatusOf(field, text, s)} />}
    </FieldShell>
  );
}
