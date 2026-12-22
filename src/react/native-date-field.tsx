'use client';

import type { DateRunField, ObjectRunField } from '../core';
import { DateField } from './date-field';

interface NativeDateFieldProps {
  /** A `native.Date` node: an `object` over its content model, `{date, time}`. */
  field: ObjectRunField;
  value: Record<string, unknown> | undefined;
  onChange: (value: Record<string, unknown> | undefined) => void;
  id: string;
  error?: string;
  disabled?: boolean;
}

/**
 * The model's `date` member: the one a person picks. Absent when the node does
 * not carry it as a date, and the input then keeps its structure.
 */
export function nativeDateMember(field: ObjectRunField): DateRunField | undefined {
  const member = field.fields.find((each) => each.name === 'date');
  return member?.kind === 'date' ? member : undefined;
}

/**
 * A `native.Date` input in an app: one date picker, as the Pipelex Studio
 * canvas's Input · Date board draws a date, rather than the structure its
 * content model projects as (a date beside an optional time, with the model's
 * ISO help under it). The node is still an `object` on the wire and its value
 * keeps the model's shape: the picker writes `{date}`, keeps a `time` the value
 * already holds, and empties the input when the day is cleared. The renderer
 * picks it by the concept the descriptor states (`isNativeDateNode`), the way
 * the result view reads a date. See docs/method-form.md, "A date in an app".
 */
export function NativeDateField({
  field,
  member,
  value,
  onChange,
  id,
  error,
  disabled,
}: NativeDateFieldProps & { member: DateRunField }) {
  const day = typeof value?.date === 'string' ? value.date : undefined;
  return (
    <DateField
      // The input's own label, description and presence, over the member's
      // date format.
      field={{
        ...member,
        name: field.name,
        title: field.title,
        description: field.description,
        conceptRef: field.conceptRef,
        required: field.required,
        presence: field.presence,
        defaultValue: field.defaultValue,
      }}
      value={day}
      onChange={(next) => onChange(next === undefined ? undefined : { ...value, date: next })}
      id={id}
      error={error}
      disabled={disabled}
    />
  );
}
