import type { RunField, RunFieldKind } from '../core';
import { isNativeDateNode } from '../core/native-content';
import type { FieldStrings } from './field-strings';

/**
 * The type of a value that is not a list, as `FieldStrings.typeName` words it:
 * a descriptor kind, with a long text under `text`, as the method's author
 * writes both, and a whole number apart from any other.
 */
export type FieldTypeWord = Exclude<RunFieldKind, 'list' | 'prose'> | 'integer';

/**
 * A field's type in the reader's words: "Text", "Integer", "List · Text". A
 * structure is named by its concept, which is the method's own name for it
 * (`demo.LineItem` reads "LineItem"); a date is a date whether the wire states
 * it as one or as `native.Date`'s structure.
 */
export function fieldTypeName(
  field: RunField,
  s: Pick<FieldStrings, 'typeName' | 'typeList'>,
): string {
  switch (field.kind) {
    case 'list':
      return s.typeList(fieldTypeName(field.item, s));
    case 'prose':
      return s.typeName('text');
    case 'number':
      return s.typeName(field.integer ? 'integer' : 'number');
    case 'object': {
      if (isNativeDateNode(field)) return s.typeName('date');
      return field.conceptRef?.split('.').pop() || s.typeName('object');
    }
    default:
      return s.typeName(field.kind);
  }
}
