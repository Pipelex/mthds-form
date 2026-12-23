'use client';

import { use } from 'react';
import type { DateRunField, ObjectRunField } from '../core';
import { ownProp } from '../core/own-property';
import { DateField } from './date-field';
import { fieldLabel, useFieldPresentation } from './field-presentation';
import { useFieldStrings } from './field-strings';
import { attemptRefusal, PatternBreachesContext, RefusedStructureContext } from './object-field';
import { locatedProblemMessage } from './value-problem';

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
 * already holds while a day is picked, and empties the input, `{}`, when the day is cleared. The renderer
 * picks it by the concept the descriptor states (`isNativeDateNode`), the way
 * the result view reads a date. See docs/method-form.md, "What the component renders".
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
  // A value that is not a record, an ISO string a host wrote raw above all,
  // holds no `date` member the picker could read or keep: it starts empty.
  const held =
    value !== null && typeof value === 'object' && !Array.isArray(value) ? value : undefined;
  const day = typeof held?.date === 'string' ? held.date : undefined;
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  // A member the picker does not draw can still be refused, a held `time` its
  // format refuses above all: the run waits on it, so the picker carries its
  // mark, as a structure marks its member, once a run has been attempted.
  const refused = use(RefusedStructureContext) === id;
  const breaches = use(PatternBreachesContext);
  const memberError = (): string | undefined => {
    if (!refused) return undefined;
    for (const child of field.fields) {
      const { refusal, located } = attemptRefusal(
        child,
        `${id}.${child.name}`,
        ownProp(held ?? {}, child.name),
        child.required,
        breaches,
      );
      if (refusal === 'required') return s.requiredField;
      if (refusal === 'incomplete') return s.incompleteField;
      if (refusal === 'invalid' && located)
        return locatedProblemMessage(located, s, (leaf) =>
          fieldLabel(leaf.title, leaf.name, presentation),
        );
    }
    return undefined;
  };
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
      // Clearing the day empties the input and keeps it open, `{}`:
      // `undefined` would close an optional input and fold it away under the
      // person's cursor, and a held `time` kept without its day would leave
      // an input that looks empty refused as incomplete, with no control to
      // clear it. An open structure holding nothing is absent on the wire.
      onChange={(next) => onChange(next !== undefined ? { ...held, date: next } : {})}
      id={id}
      error={error ?? memberError()}
      disabled={disabled}
    />
  );
}
