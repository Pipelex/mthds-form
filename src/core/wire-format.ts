/**
 * Converts between the simplified inputs.json format and the full RJSF form format.
 *
 * The inputs.json file uses a SIMPLIFIED format for users:
 * - Text:       "my text"                     (instead of { text: "my text" })
 * - Document:   "file.pdf" or { url: "..." }  (instead of { url: "...", ... })
 * - Image:      same as Document
 * - Audio:      same as Document
 * - Text[]:     ["t1", "t2"]
 * - Document[]: ["f1.pdf"] or [{ url: "..." }] (and so Image[], Page[], Audio[])
 * - Text[] holding a stored text, and every Markdown[], Html[] and JSON[]:
 *               { concept, content: [item, item] } (one list-level envelope)
 * - Custom:     { concept, content }           (no simplification)
 *
 * The RJSF form uses the FULL concept structure from the json_schema.
 *
 * Two directions:
 * - deflate: form (full) → inputs.json (simplified) - for writing inputs.json / API calls
 * - inflate: inputs.json (simplified) → form (full)  - for populating the form from inputs.json
 */

import { fillableSchema, isGap } from './contracts';
import { asCalendarDate } from './date-format';
import { hasOwnProp, ownProp } from './own-property';
import { collectSchemaDefs, resolveSchemaIndirection, schemaTypeOf } from './schema-utils';
import { readStoredReference } from './stored-value';

// ─── The wire taxonomy ──────────────────────────────────────────────────────
//
// Which native concepts use a SIMPLIFIED wire form is a fact about the
// runtime's input parser, not about rendering - so this module states it for
// itself, and it is the one native-concept knowledge left in the package now
// that the render taxonomy is gone (the field mapper reads the wire descriptor;
// see docs/derivation-swap.md). `native.Date` and `native.Html` are absent on
// purpose: both travel through the structured `{ concept, content }` branch,
// which since the derivation swap carries their REAL content models
// (`DateContent {date, time}`, `HtmlContent {inner_html, css_class}`) rather
// than the historical `{text}` drift.

/** Both spellings a concept ref uses: bare (`Text`) and namespaced (`native.Text`). */
function nativeSet(...names: string[]): ReadonlySet<string> {
  return new Set(names.flatMap((n) => [n, `native.${n}`]));
}

/** Concepts whose simplified wire form is a bare string (`{text} ↔ "..."`). */
const WIRE_TEXT_CONCEPTS = nativeSet('Text');

/** Concepts whose simplified wire form is a bare URL string. */
const WIRE_DOCUMENT_LIKE_CONCEPTS = nativeSet('Document', 'Image', 'Page', 'Audio');

/**
 * Concepts whose items have no bare form, so a list of them travels as one
 * list-level `{ concept, content: [...] }` envelope. The runtime refuses a
 * bare list of per-item `{ concept, content }` envelopes for these, and reads
 * the list-level envelope by handing each item to the concept's content model,
 * which takes its value inline or as a stored reference.
 */
const WIRE_ENVELOPED_LIST_CONCEPTS = nativeSet('Markdown', 'Html', 'JSON');

function isTextConcept(concept: string): boolean {
  return WIRE_TEXT_CONCEPTS.has(concept);
}

function isDocumentLikeConcept(concept: string): boolean {
  return WIRE_DOCUMENT_LIKE_CONCEPTS.has(concept);
}

/** The node `readStoredReference` reads a text concept's value against. */
const TEXT_NODE = { conceptRef: 'native.Text' } as const;

/**
 * A text held in storage: no `text`, and a `url` naming where it is, beside
 * its `size`, `mime_type` and `preview`. Read only for a value of a text
 * concept, so this reads the documented stored form of a stated concept rather
 * than guessing which concept a value is, and it is `./stored-value`'s own
 * reading of that form, so the two cannot disagree. It has no simplified form
 * - a bare string is the text itself - so it travels as the runtime's explicit
 * `{ concept, content }` form, and inflates as itself.
 */
function isStoredTextReference(value: unknown): value is Record<string, unknown> {
  return readStoredReference(TEXT_NODE, value) !== undefined;
}

/** A concept ref like `native.Document[]` → base `native.Document`, isList true. */
function isListConcept(conceptCode: string): { isList: boolean; baseConcept: string } {
  if (conceptCode.endsWith('[]')) return { isList: true, baseConcept: conceptCode.slice(0, -2) };
  return { isList: false, baseConcept: conceptCode };
}

// ─── Deflate: form (full) → inputs.json (simplified) ──────────────────────

/**
 * Convert a single form value to the simplified inputs.json format.
 * Used when writing inputs.json and when calling the run API.
 *
 * Rules:
 * - Text { text: "hello" } → "hello"
 * - Document { url: "file.pdf", ... } → "file.pdf" (if only url) or { url, ... }
 * - Image: same as Document
 * - Page: same as Document
 * - Audio: same as Document
 * - List types → array of deflated items, except a text list holding a stored
 *   text and a non-empty Markdown, Html or JSON list → one `{ concept, content }`
 * - Custom → { concept, content }
 */
export function deflateInput(value: unknown, conceptCode: string): unknown {
  const { isList, baseConcept } = isListConcept(conceptCode);

  if (isList) {
    const items = Array.isArray(value) ? value : [];
    // pipelex reads a bare list of a native input as one scalar per item (a
    // string for a text, a URL for a document), never a list of dicts, so the
    // items are simplified to that form. Two kinds of list have an item with
    // no scalar form, and go as ONE list-level `{ concept, content: [...] }`
    // envelope instead, whose items the runtime hands to the concept's
    // content model: a text list holding a stored text (a reference is not a
    // string), and every Markdown, Html or JSON list (a per-item envelope is
    // refused). An EMPTY list still goes bare: the runtime types an enveloped
    // list by its first item, and has none to read.
    if (isTextConcept(baseConcept) && items.some(isStoredTextReference)) {
      return {
        concept: baseConcept,
        content: items.map((item) =>
          isStoredTextReference(item) ? item : { text: deflateListItem(item, baseConcept) },
        ),
      };
    }
    if (WIRE_ENVELOPED_LIST_CONCEPTS.has(baseConcept) && items.length > 0) {
      return { concept: baseConcept, content: items.map(unwrapAllWrappers) };
    }
    return items.map((item) => deflateListItem(item, baseConcept));
  }

  return deflateSingleValue(value, baseConcept);
}

/** Deflate a single item within a list - always reduces to the simplest scalar form. */
function deflateListItem(value: unknown, concept: string): unknown {
  if (isTextConcept(concept)) {
    if (value && typeof value === 'object' && 'text' in value) {
      return (value as { text: string }).text;
    }
    return typeof value === 'string' ? value : String(value ?? '');
  }

  if (isDocumentLikeConcept(concept)) {
    // Always extract just the URL for list items - pipelex resolves metadata at runtime
    if (value && typeof value === 'object' && 'url' in value) {
      return (value as { url: string }).url;
    }
    if (typeof value === 'string') return value;
    return '';
  }

  // Custom structured concept → { concept, content }.
  //
  // IDEMPOTENT ON PURPOSE - see `unwrapAllWrappers`. Wrapping unconditionally
  // corrupted persisted inputs: a host panel seeds the form with the RAW
  // stored value when the input schemas aren't loaded yet (no dry run yet),
  // so the form could hold an ALREADY-wrapped value; the next change deflated
  // it again and saved `{ concept, content: { concept, content: {...} } }`.
  // Wrapping exactly once, whatever we're handed, makes that unreachable.
  return { concept, content: unwrapAllWrappers(value) };
}

function deflateSingleValue(value: unknown, concept: string): unknown {
  if (isTextConcept(concept)) {
    // A stored text: the explicit form, which the runtime reads a text input
    // given as a URL from. `String()` of it wrote "[object Object]".
    if (isStoredTextReference(value)) return { concept, content: value };
    // { text: "hello" } → "hello"
    if (value && typeof value === 'object' && 'text' in value) {
      return (value as { text: string }).text;
    }
    // Already a string (passthrough)
    return typeof value === 'string' ? value : String(value ?? '');
  }

  if (isDocumentLikeConcept(concept)) {
    // Always extract just the URL - pipelex resolves metadata at runtime.
    // A bare dict without a 'concept' key is rejected by StuffFactory.
    if (value && typeof value === 'object' && 'url' in value) {
      return (value as { url: string }).url;
    }
    // Already a string URL (passthrough)
    if (typeof value === 'string') return value;
    return '';
  }

  // Custom structured concept → { concept, content }.
  //
  // IDEMPOTENT ON PURPOSE - see `unwrapAllWrappers`. Wrapping unconditionally
  // corrupted persisted inputs: a host panel seeds the form with the RAW
  // stored value when the input schemas aren't loaded yet (no dry run yet),
  // so the form could hold an ALREADY-wrapped value; the next change deflated
  // it again and saved `{ concept, content: { concept, content: {...} } }`.
  // Wrapping exactly once, whatever we're handed, makes that unreachable.
  return { concept, content: unwrapAllWrappers(value) };
}

// ─── Inflate: inputs.json (simplified) → form (full) ──────────────────────

/**
 * Convert a simplified inputs.json value to the full form structure.
 * Used when populating the RJSF form from inputs.json.
 *
 * Rules:
 * - "hello" → { text: "hello" } (for Text concepts)
 * - "file.pdf" → { url: "file.pdf" } (for Document/Image/Page/Audio concepts)
 * - { url: "..." } → passthrough (already full)
 * - ["t1", "t2"] → inflated array of items
 * - { concept, content } → content (for custom concepts)
 */
export function inflateInput(value: unknown, conceptCode: string): unknown {
  const { isList, baseConcept } = isListConcept(conceptCode);

  if (isList) {
    // The sandbox may write the wrapped form at the LIST level:
    // { concept: "native.Document", content: [item, item] } - pipelex accepts it.
    // Unwrap before the array check, otherwise the wrapper itself gets treated
    // as a single list item and inflates to one empty entry.
    const unwrapped = isWrappedForm(value) ? value.content : value;
    // Handle: array (correct), single object (legacy/form default), or null/undefined
    let items: unknown[];
    if (Array.isArray(unwrapped)) {
      items = unwrapped;
    } else if (unwrapped != null && typeof unwrapped === 'object') {
      // Single object instead of array (e.g., {"url": ""} from form default) - wrap it
      items = [unwrapped];
    } else {
      items = [];
    }
    return items.map((item) => inflateSingleValue(item, baseConcept));
  }

  return inflateSingleValue(value, baseConcept);
}

/** Known optional fields on DocumentContent (from pipelex Pydantic model). */
const DOCUMENT_FIELDS = new Set(['url', 'public_url', 'mime_type', 'filename', 'title', 'snippet']);

/** Returns true if the object looks like a DocumentContent (has any known doc field). */
function looksLikeDocument(obj: Record<string, unknown>): boolean {
  return Object.keys(obj).some((k) => DOCUMENT_FIELDS.has(k));
}

/**
 * Detect the fully-qualified wrapper form `{ concept: "...", content: ... }`.
 * pipelex accepts this for any concept (native or custom), and the mthds-inputs
 * agent skill writes it by default for disambiguation. We unwrap before applying
 * concept-specific inflation so the form populates correctly.
 */
export function isWrappedForm(value: unknown): value is { concept: string; content: unknown } {
  return (
    !!value &&
    typeof value === 'object' &&
    'concept' in value &&
    'content' in value &&
    typeof (value as { concept: unknown }).concept === 'string'
  );
}

function inflateSingleValue(value: unknown, concept: string): unknown {
  // Unwrap { concept, content } for native concepts - the content IS the value.
  // For custom concepts we unwrap below (historical behaviour) but after concept-specific checks.
  if (isWrappedForm(value) && (isTextConcept(concept) || isDocumentLikeConcept(concept))) {
    return inflateSingleValue(value.content, concept);
  }

  if (isTextConcept(concept)) {
    // "hello" → { text: "hello" }
    if (typeof value === 'string') {
      return { text: value };
    }
    // A stored text is already full, and is kept: inflating it to `{ text: '' }`
    // emptied the input and lost the reference.
    if (isStoredTextReference(value)) return value;
    // Already full structure { text: "..." }
    if (value && typeof value === 'object' && 'text' in value) {
      return value;
    }
    return { text: '' };
  }

  if (isDocumentLikeConcept(concept)) {
    // "file.pdf" → { url: "file.pdf" }
    if (typeof value === 'string') {
      return { url: value };
    }
    // Already full structure { url: "..." }
    if (value && typeof value === 'object' && 'url' in value) {
      return value;
    }
    // Object without url key but with other document fields (e.g. from RJSF defaults)
    // Ensure the required url field is present
    if (value && typeof value === 'object' && looksLikeDocument(value as Record<string, unknown>)) {
      return { ...(value as Record<string, unknown>), url: '' };
    }
    return { url: '' };
  }

  // Custom structured: unwrap { concept, content } → content.
  //
  // Unwrap REPEATEDLY. `deflateSingleValue` used to wrap unconditionally, so a
  // form change made while the input schemas weren't loaded yet re-wrapped an
  // already-wrapped value and persisted `{ concept, content: { concept,
  // content: {...} } }` to DynamoDB. Unwrapping a single level left the FORM
  // holding `{ concept, content }` - properties no schema declares, so RJSF
  // matched nothing and rendered every field empty, with the real values
  // sitting one level deeper. Deflate is idempotent now, but the corrupted
  // shape survives in persisted inputData, so this heals it on read.
  return unwrapAllWrappers(value);
}

/** Strip every `{ concept, content }` layer - one, or the double wrap a
 *  non-idempotent deflate persisted. */
function unwrapAllWrappers(value: unknown): unknown {
  let current = value;
  while (isWrappedForm(current)) {
    current = current.content;
  }
  // A `{ content }` with no `concept` is the historical half-wrapper.
  if (current && typeof current === 'object' && !Array.isArray(current) && 'content' in current) {
    return (current as { content: unknown }).content;
  }
  return current;
}

/**
 * The entries of a list with gaps (`Concept?[]`) that are values. The form has
 * no row for a missing item, and an absence document must never be read as a
 * value: it has members a concept may declare too (`reason`, `kind`), which
 * would fill the fields of a row and be sent.
 */
export function withoutGaps(items: unknown[]): unknown[] {
  return items.filter((item) => !isGap(item));
}

// ─── Schema helpers ─────────────────────────────────────────────────────

interface InputSchema {
  concept_ref: string;
  json_schema?: Record<string, unknown>;
  optional_items?: true;
}

/**
 * The validation API returns concept_ref WITHOUT the [] suffix for list inputs.
 * The array-ness is only encoded in json_schema.type === "array".
 * This helper resolves the correct concept ref by checking the schema.
 */
export function resolveConceptCode(schema: InputSchema): string {
  const code = schema.concept_ref;
  // Defensive: a malformed/partial contract entry (missing concept) must
  // degrade, never throw and blank the whole input panel.
  if (!code) return '';
  if (!code.endsWith('[]') && (schema.json_schema as Record<string, unknown>)?.type === 'array') {
    return code + '[]';
  }
  return code;
}

// ─── Batch helpers for full inputData objects ────────────────────────────

/**
 * Deflate all inputs from form format to simplified inputs.json format.
 * Used by InputConfigPanel when preparing data for the run API.
 */
export function deflateAllInputs(
  formData: Record<string, unknown>,
  inputSchemas: Record<string, InputSchema>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [stuffName, schema] of Object.entries(inputSchemas)) {
    result[stuffName] = deflateInput(ownProp(formData, stuffName), resolveConceptCode(schema));
  }
  return result;
}

/**
 * Heal values against their json_schema: the run-form bridge used to
 * double-wrap plain string properties as `{ text: "..." }` (fixed in
 * run-values.ts, but the corrupted shape survives in persisted inputData -
 * store and server copies). Wherever the schema expects a string but the
 * value is a lone `{ text: string }` wrapper, unwrap it. Walks nested
 * objects and arrays, resolving `#/$defs/...` refs against the root schema;
 * anything already valid passes through untouched.
 */
export function healStringWrappers(
  value: unknown,
  rawSchema: Record<string, unknown> | undefined,
  defs?: Record<string, Record<string, unknown>>,
): unknown {
  if (!rawSchema || value == null) return value;

  // Resolve $ref / nullable-anyOf indirection (Pydantic emits `{$ref}` for
  // nested models and `anyOf: [T, {type:'null'}]` for optionals). The `$defs`
  // walk deliberately keeps its historical no-array-traversal mode - see
  // `CollectDefsOptions` in schema-utils.
  const allDefs = defs ?? collectSchemaDefs(rawSchema, {}, { traverseArrays: false });
  const schema = resolveSchemaIndirection(rawSchema, allDefs);
  const type = schemaTypeOf(schema);

  // A `format: date` field takes a calendar date ALONE. `DateContent` in pipelex
  // enforces that with a `mode="before"` validator (`_reject_lax_temporal`) that
  // deliberately closes pydantic's lax coercion - a datetime string on `date`
  // would silently drop its time and offset (DT3, "no silent midnight"), so the
  // runner answers a 500, not a coercion.
  //
  // An agent-written or hand-written inputs.json says `"2026-07-06T00:00:00Z"`
  // anyway - that is how every system exports a date. So NORMALIZE it here to
  // the day it denotes rather than forwarding it to fail at the runner: the
  // padding is noise, and dropping noise is not the fidelity loss DT3 forbids.
  // A value carrying a REAL time (15:40) returns null and is left untouched -
  // it must fail, because silently discarding it is precisely the corruption
  // the rule exists to prevent.
  if (type === 'string' && schema.format === 'date' && typeof value === 'string') {
    return asCalendarDate(value) ?? value;
  }

  if (type === 'string') {
    if (
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === 1 &&
      typeof (value as { text?: unknown }).text === 'string'
    ) {
      return (value as { text: string }).text;
    }
    return value;
  }
  if (type === 'object' && typeof value === 'object' && !Array.isArray(value)) {
    const props = schema.properties as Record<string, Record<string, unknown>> | undefined;
    if (!props) return value;
    const out = { ...(value as Record<string, unknown>) };
    for (const [key, propSchema] of Object.entries(props)) {
      if (hasOwnProp(out, key)) out[key] = healStringWrappers(out[key], propSchema, allDefs);
    }
    return out;
  }
  if (type === 'array' && Array.isArray(value)) {
    const items = schema.items as Record<string, unknown> | undefined;
    return value.map((item) => healStringWrappers(item, items, allDefs));
  }
  return value;
}

/** Nothing left worth sending, once this value has itself been pruned. */
function isEmptyAfterPruning(value: unknown): boolean {
  if (value === '' || value === null || value === undefined) return true;
  // An object whose every property was itself pruned away carries nothing, and
  // that is what an untouched OPTIONAL STRUCTURED input looks like by the time
  // it reaches here - a shell of empty children, emptied out. Keeping the `{}`
  // handed it to ajv against the concept's full schema, which rejected the run
  // for a required child of an input the method said may be omitted. Dropping
  // it is the same judgement the wire payload already makes one step later
  // (`apiInputsFromSchemaData` omits it as unfilled); making the prune agree is
  // what stops the gate from failing a run it was about to omit anyway.
  //
  // An empty ARRAY is deliberately NOT empty: a plural slot is never absent in
  // MTHDS - its empty form IS the empty list - so dropping it would invent an
  // absence the method cannot express.
  return typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0;
}

/**
 * How deep `holdsNothing` walks a row before it stops looking. Past the cap
 * the answer is "holds something": the row is kept, as every row was before
 * blank rows were dropped, and the gate judges it as it came.
 */
const MAX_BLANK_DEPTH = 64;

/**
 * Nothing in this value was put there by anyone, read against its schema: a
 * `''` where the schema states a string, an absent (`null` or `undefined`)
 * member, or a structure or list made only of those.
 *
 * It walks only what the schema declares, so the judgement is about the form's
 * own shells and never about a caller's data. A value under a key the schema
 * does not describe, or under one whose schema declares no members (a JSON
 * value's `json_obj`, which holds whatever the caller put there), counts as
 * something whatever it holds: `{json_obj: {status: null}}` is a value. So
 * does a value of a shape the schema does not state - an array or `''` where
 * an object is declared - which is left for the validator to refuse rather
 * than quietly dropped here.
 *
 * This is the row test, and it is wider than `isEmptyAfterPruning` on purpose:
 * the prune keeps a REQUIRED key whatever it holds, so the shell the value
 * bridge builds for an untouched row of `Brief {name, notes}` prunes to
 * `{name: ''}`, not `{}`, and that row is as blank as one whose every child
 * was optional. It is still narrower than `isFilled`: whitespace is something
 * a person typed, so nothing this drops is filled by `isFilled`'s measure,
 * which keeps the one-way rule `docs/run-gate.md` states.
 */
function holdsNothing(
  value: unknown,
  rawSchema: Record<string, unknown> | undefined,
  defs: Record<string, Record<string, unknown>>,
  depth = 0,
): boolean {
  // A key the schema does not declare is the caller's, so even its `null` is
  // something: only a DECLARED member can be absent.
  if (!rawSchema) return false;
  if (value === null || value === undefined) return true;
  if (depth >= MAX_BLANK_DEPTH) return false;
  const schema = resolveSchemaIndirection(rawSchema, defs);
  const type = schemaTypeOf(schema);
  if (typeof value === 'string') return value === '' && type === 'string';
  if (Array.isArray(value)) {
    if (type !== 'array') return false;
    const items = schema.items as Record<string, unknown> | undefined;
    return value.every((item) => holdsNothing(item, items, defs, depth + 1));
  }
  if (typeof value !== 'object' || type !== 'object') return false;
  const props = schema.properties as Record<string, Record<string, unknown>> | undefined;
  if (!props) return false;
  return Object.entries(value as Record<string, unknown>).every(([key, child]) =>
    holdsNothing(child, ownProp(props, key), defs, depth + 1),
  );
}

/**
 * A row the prune drops from a list: present, of the shape its item schema
 * states, and holding nothing. A `null` or missing row is no blank form row
 * but a malformed one, so it is left for the validator too.
 */
function isBlankRow(
  item: unknown,
  itemSchema: Record<string, unknown> | undefined,
  defs: Record<string, Record<string, unknown>>,
): boolean {
  return item !== null && item !== undefined && holdsNothing(item, itemSchema, defs);
}

/**
 * Drop what the user never filled, so an untouched field cannot fail
 * validation or reach the API as an empty value. Two rules, one per container.
 *
 * **A property** is dropped when it is optional and empty after pruning.
 *
 * RJSF fills EVERY unset string property with `""` on mount. That is harmless
 * for a plain string, but `prepareSchemaForRjsf` collapses pydantic's
 * `anyOf: [T, null]` by dropping the null branch, so an optional *constrained*
 * field - `DateContent.time`, declared `datetime.time | None` and rendered
 * `{ type: "string", format: "time" }` - is left demanding a well-formed time.
 * `""` is not one, and the run was blocked on a field the user never opened.
 *
 * Pruning is the semantically correct repair, not a validation dodge: for
 * pipelex an absent optional field IS `None`, and `""` would fail pydantic at
 * the runner just as it fails ajv here. Only properties absent from their
 * parent's `required` are dropped - an empty REQUIRED field must still fail, so
 * the user is told about it.
 *
 * What counts as empty is `isEmptyAfterPruning`, and it includes an optional
 * STRUCTURE the user never opened, on exactly the same grounds.
 *
 * **A row** of a variable list is dropped when it holds nothing at all
 * (`isBlankRow`), at every depth. Leaving a row empty is how a person says
 * there is no item there, and readiness already reads such a row as an
 * absence that blocks nothing - so sending it contradicted the Run button.
 * It also failed runs outright: a stored-value text declares its value key
 * optional beside the `url` that may replace it, so a blank row of a text list
 * pruned to `{}`, which the runtime refuses because a text holds its value or
 * a reference to it and never neither. Only blank rows go, so no filled item
 * moves relative to another; a half-filled row is kept, and `fieldFilled`
 * refuses it by name. A list left with no row becomes `[]`, the empty form of
 * a plural slot, and is kept like any empty list.
 *
 * A list whose schema states a count keeps its rows: a **fixed-count** list
 * (`Concept[N]`, `minItems` and `maxItems`), and a list nested in a structure
 * that states either bound alone. Its count is a contract fact that readiness
 * reads off every row: it names the input while a row of a fixed list is
 * blank, and refuses a list holding more rows than its ceiling. Dropping a row
 * here would swap the first for a bare `minItems` error, and let the gate
 * accept the second, which the Run button refuses.
 *
 * Dropping a row moves the rows after it, so a validator error's `property`
 * (`.briefs.0.email`) indexes the pruned list, `preparedData`, and not the
 * form's rows.
 */
export function pruneEmptyOptionals(
  value: unknown,
  rawSchema: Record<string, unknown> | undefined,
  defs?: Record<string, Record<string, unknown>>,
): unknown {
  if (!rawSchema || value == null) return value;

  const allDefs = defs ?? collectSchemaDefs(rawSchema, {}, { traverseArrays: false });
  const schema = resolveSchemaIndirection(rawSchema, allDefs);
  const type = schemaTypeOf(schema);

  if (type === 'array' && Array.isArray(value)) {
    const items = schema.items as Record<string, unknown> | undefined;
    const pruned = value.map((item) => pruneEmptyOptionals(item, items, allDefs));
    // A list that states a count keeps its rows: readiness counts every row
    // against the bound, so dropping one here would let the gate accept a list
    // the Run button refuses, or swap a named refusal for a bare count error.
    if (typeof schema.minItems === 'number' || typeof schema.maxItems === 'number') return pruned;
    return pruned.filter((item) => !isBlankRow(item, items, allDefs));
  }
  if (type !== 'object' || typeof value !== 'object' || Array.isArray(value)) return value;

  const props = schema.properties as Record<string, Record<string, unknown>> | undefined;
  if (!props) return value;
  const required = new Set(Array.isArray(schema.required) ? (schema.required as string[]) : []);
  // Entries, not assignments: assigning `__proto__`, which JSON may well name,
  // makes no member of it.
  const out: [string, unknown][] = [];
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const propSchema = ownProp(props, key);
    if (!propSchema) {
      out.push([key, raw]);
      continue;
    }
    const pruned = pruneEmptyOptionals(raw, propSchema, allDefs);
    if (isEmptyAfterPruning(pruned) && !required.has(key)) continue;
    out.push([key, pruned]);
  }
  return Object.fromEntries(out);
}

/**
 * Inflate all inputs from simplified inputs.json format to form format.
 * Used by onInputUpdate when receiving inputs.json changes from the sandbox.
 */
export function inflateAllInputs(
  simplifiedData: Record<string, unknown>,
  inputSchemas: Record<string, InputSchema>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [stuffName, value] of Object.entries(simplifiedData)) {
    const schema = ownProp(inputSchemas, stuffName);
    if (schema) {
      // The gaps go first: inflating one makes a blank text or file of it.
      const list = isWrappedForm(value) ? value.content : value;
      const values = schema.optional_items && Array.isArray(list) ? withoutGaps(list) : value;
      result[stuffName] = healStringWrappers(
        inflateInput(values, resolveConceptCode(schema)),
        fillableSchema(schema),
      );
    } else {
      // Unknown input - pass through unchanged
      result[stuffName] = value;
    }
  }
  return result;
}
