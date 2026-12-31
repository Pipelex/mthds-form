/**
 * The ONE derivation function: wire input-form descriptor → `RunField[]`.
 *
 * `buildRunFields` maps the standard's per-pipe descriptor STRUCTURALLY onto
 * the kernel's `RunField` shape. It decides nothing: what a field IS - its
 * kind, its constraints, its refinement chain, whether Run gates on it - is
 * stated by the wire, derived by the engine from the resolved library. The
 * heuristics that used to live here (native-concept sets, the url-bearing
 * object test, the depth-based prose/label rule) are deleted, not bypassed;
 * docs/derivation-swap.md is the record of that swap and of every behaviour
 * that moved with it.
 *
 * The contract is still consulted, for exactly three facts the wire deliberately
 * does not carry:
 *
 * - **`contentKey`** - the single property a native scalar's value sits inside
 *   on the wire (`TextContent {text}`, `NumberContent {number}`). A renderer
 *   holds the bare scalar; the value bridge wraps by this name. It is read off
 *   the contract's `json_schema` because it is a fact about the PAYLOAD shape,
 *   which is the schema's job - the descriptor describes the form, never the
 *   payload. A text whose value may be stored (`native.Text`,
 *   `native.Markdown`, a concept refining one, or a description-only concept)
 *   is the exception: its schema
 *   declares the reference's members beside the value, so the CONCEPT names the
 *   property (`./stored-value`) and the schema only confirms it declares it.
 * - **Nested list bounds** - the wire puts `item_count` only on a top-level
 *   fixed `[N]` slot, but the model behind a structured concept may state
 *   `minItems`/`maxItems` on an array property of its own, and ajv enforces
 *   them. Reading them off the schema is what keeps readiness from being more
 *   permissive than the gate.
 * - **`jsonTypes`** - which JSON types an `unknown` node's schema takes. The
 *   standard sends a renderer meeting that kind to raw entry against the
 *   slot's `json_schema`, and the text entered cannot be read without it: in
 *   a box where an object goes, `abc` is a mistake, and in one that takes
 *   anything it is a string (`./json-box`).
 *
 * All are structural reads (a property count, keywords the gate's validator
 * itself enforces), not judgements - the mapper stays honest about owning no taxonomy.
 */

import type { PipeInputFormDescriptor } from 'mthds/protocol';
import type { InputForm, InputFormField, InputFormItem } from 'mthds/protocol';

import { buildPipeRef, type PipeInputContract } from './contracts';
import { formatsForSite } from './file-formats';
import type { JsonType, RunField, RunFieldCommon } from './descriptor';
import { jsonTypeOf } from './json-box';
import { hasOwnProp, ownProp } from './own-property';
import { storedValueKeyOf } from './stored-value';
import {
  collectSchemaDefs,
  elementSchemaOf,
  resolveSchemaNode,
  type JsonSchema,
} from './schema-utils';

/**
 * Look up a pipe's input-form descriptor by pipe code, tolerant of both key
 * conventions - the exact mirror of `getPipeIOContract`, because the standard
 * keys `input_form` by the same `pipe_ref` set as `pipe_io_contracts` and a
 * host tracks the same bare codes either way.
 */
export function getPipeInputForm(
  inputForm: InputForm | null | undefined,
  domain: string | null | undefined,
  pipeCode: string | null | undefined,
): PipeInputFormDescriptor | undefined {
  if (!inputForm || !pipeCode) return undefined;
  if (domain) {
    const byRef = ownProp(inputForm, buildPipeRef(domain, pipeCode));
    if (byRef) return byRef;
  }
  return ownProp(inputForm, pipeCode);
}

/**
 * The single property a scalar content model holds its value in - `TextContent
 * {text}`, `NumberContent {number}`, `YesNoContent {yes_no}`.
 *
 * A wrapper is a schema declaring EXACTLY ONE property. A multi-property
 * content model (`DateContent {date, time}`, `HtmlContent {inner_html,
 * css_class}`) is not one and deliberately answers `undefined` - those travel
 * as the structures they are, which the wire now also says by giving them
 * `kind: "object"`. Reading the declared shape rather than keeping a list of
 * wrapping concepts is what covers a concept nobody remembered to add.
 */
function scalarWrapperKey(schema: JsonSchema | undefined): string | undefined {
  const props = schema?.properties as Record<string, JsonSchema> | undefined;
  const keys = props ? Object.keys(props) : [];
  return keys.length === 1 ? keys[0] : undefined;
}

/**
 * The property a text node's value sits inside on the wire.
 *
 * A text whose value may live in storage (`native.Text`, `native.Markdown`, a
 * concept refining either, a description-only concept) is `{text}` inline and
 * `{url, size, mime_type, preview}` stored, so its schema declares five
 * properties and `scalarWrapperKey` has nothing to count. Its concept names the
 * property instead, read off the descriptor's `kind`, `concept_ref` and
 * `refines` (`storedValueKeyOf`; a description-only concept names no native and
 * is known by its text-valued kind), and the schema
 * must declare it: a structure's member that happens to name `native.Text` but
 * is a bare string on the wire keeps no key, and a missing schema degrades to
 * none, as it always has. Every other text answers as before.
 */
function textContentKey(node: InputFormItem, schema: JsonSchema | undefined): string | undefined {
  const props = schema?.properties as Record<string, JsonSchema> | undefined;
  const stored = storedValueKeyOf({
    kind: node.kind,
    conceptRef: node.concept_ref,
    refines: node.refines,
  });
  if (stored !== undefined && props && hasOwnProp(props, stored)) return stored;
  return scalarWrapperKey(schema);
}

function numOrUndef(v: unknown): number | undefined {
  return typeof v === 'number' ? v : undefined;
}

/** The inclusive bound a control can express for a wire-stated exclusive one.
 *  On an integer the open interval has a nearest neighbour and the conversion
 *  is exact (`> 0` IS `>= 1`), so `toNearest` steps off the endpoint onto it.
 *  It rounds rather than adding one, because the endpoint need not be integral
 *  - JSON Schema allows `> 0.5` on an integer node, whose nearest neighbour is
 *  `1`, not `1.5`. On a float the interval has no nearest neighbour, and the
 *  answer is to publish no bound at all: a control that only clamps cannot
 *  express an open interval, and naming the excluded endpoint would advertise
 *  the one value the gate is about to refuse. */
function inclusiveFrom(
  bound: number | undefined,
  integer: boolean | undefined,
  toNearest: (endpoint: number) => number,
): number | undefined {
  return typeof bound === 'number' && integer === true ? toNearest(bound) : undefined;
}

/** Resolve one schema node the same way the gate's validator will see it -
 *  to the FIXPOINT, so a nullable `$ref` (pydantic's Optional concept-typed
 *  field) yields its definition rather than an unresolved reference. */
function resolveSchema(
  schema: JsonSchema | undefined,
  defs: Record<string, JsonSchema>,
): JsonSchema | undefined {
  return schema ? resolveSchemaNode(schema, defs) : undefined;
}

const JSON_TYPES: readonly JsonType[] = [
  'null',
  'boolean',
  'integer',
  'number',
  'string',
  'array',
  'object',
];

/** How many unions `jsonTypesOf` looks inside before it stops: a cyclic one has no floor. */
const MAX_UNION_DEPTH = 8;

/**
 * The JSON types a schema takes: its `type`, the types of its `const` or
 * `enum`, or those of its union's branches, and every type where it states
 * none. `undefined` when there is no schema to read.
 */
function jsonTypesOf(
  rawSchema: JsonSchema | undefined,
  defs: Record<string, JsonSchema>,
  depth = 0,
): readonly JsonType[] | undefined {
  const schema = resolveSchema(rawSchema, defs);
  if (!schema) return undefined;
  if (depth > MAX_UNION_DEPTH) return JSON_TYPES;
  const only = (types: readonly unknown[]) => JSON_TYPES.filter((type) => types.includes(type));
  if (typeof schema.type === 'string') return only([schema.type]);
  if (Array.isArray(schema.type)) return only(schema.type);
  if (hasOwnProp(schema, 'const')) return only([jsonTypeOf(schema.const)]);
  if (Array.isArray(schema.enum)) return only(schema.enum.map(jsonTypeOf));
  for (const union of [schema.anyOf, schema.oneOf]) {
    if (!Array.isArray(union)) continue;
    return only(
      (union as JsonSchema[]).flatMap((branch) => jsonTypesOf(branch, defs, depth + 1) ?? []),
    );
  }
  return JSON_TYPES;
}

/** The slots every wire node carries, mapped onto the descriptor's names. */
function commonOf(node: InputFormItem, name: string): RunFieldCommon {
  return {
    name,
    title: node.title,
    conceptRef: node.concept_ref,
    refines: node.refines,
    description: node.description,
    required: node.required,
    defaultValue: node.default_value,
    examples: node.examples,
    hints: node.hints,
  };
}

/**
 * Map one wire node onto a `RunField`, walking the aligned `json_schema` node
 * beside it. The schema walk supplies only `contentKey` and list bounds (see
 * the module header); a missing or misaligned schema degrades to their absence,
 * never to a different field.
 */
function mapNode(
  node: InputFormItem,
  name: string,
  rawSchema: JsonSchema | undefined,
  defs: Record<string, JsonSchema>,
): RunField {
  const schema = resolveSchema(rawSchema, defs);
  const common = commonOf(node, name);

  switch (node.kind) {
    case 'text':
    case 'prose':
      return {
        ...common,
        contentKey: textContentKey(node, schema),
        kind: node.kind,
        minLength: node.min_length,
        maxLength: node.max_length,
        pattern: node.pattern,
        format: node.format,
      };
    case 'date':
      return { ...common, kind: 'date', datetime: node.datetime };
    case 'number':
      return {
        ...common,
        contentKey: scalarWrapperKey(schema),
        kind: 'number',
        integer: node.integer,
        // A number control clamps; it does not express open intervals. So an
        // exclusive bound becomes the nearest inclusive one where that is
        // exact (integers) and is dropped where it is not (floats) - never
        // the excluded endpoint itself, which the control would clamp onto
        // and the gate would then refuse. ajv enforces the exact keyword off
        // the schema either way, so the bound is a hint, never the rule.
        min:
          node.minimum ??
          inclusiveFrom(
            node.exclusive_minimum,
            node.integer,
            (endpoint) => Math.floor(endpoint) + 1,
          ),
        max:
          node.maximum ??
          inclusiveFrom(
            node.exclusive_maximum,
            node.integer,
            (endpoint) => Math.ceil(endpoint) - 1,
          ),
        exclusiveMin: node.exclusive_minimum,
        exclusiveMax: node.exclusive_maximum,
        unit: node.unit,
        aggregate: node.aggregate,
      };
    case 'boolean':
      return { ...common, contentKey: scalarWrapperKey(schema), kind: 'boolean' };
    case 'enum':
      // The wire carries the authored `choices` verbatim (`unknown[]`); the
      // control set renders and stores strings, as it always has.
      // `options` rides beside them only when an option carries a word, one per
      // choice in the same order - a producer obligation the type cannot state,
      // so a list of another length is dropped rather than misaligned.
      return {
        ...common,
        kind: 'enum',
        options: node.choices.map(String),
        ...(node.options && node.options.length === node.choices.length
          ? { optionDetails: node.options }
          : {}),
      };
    case 'document':
    case 'image':
    case 'audio': {
      // `formats` is a renderer-side affordance the wire deliberately does not
      // state - which bytes a runtime can decode is a property of the runtime,
      // not of the method. The list is therefore ours, and it is one table
      // (`./file-formats`) rather than a literal here. The field carries the
      // LIST, not a label made from it, so the hint a user reads, the filter the
      // dropzone applies and the check it enforces all read one value and cannot
      // disagree - and a host narrowing it (`narrowFileFormats`) moves all three.
      // They used to disagree: this line advertised `TXT`, which no format
      // covered, and later the hint was a label while the filter and the check
      // went back to the kind's table, so rewriting the label moved nothing else.
      // Since MTHDS 11.2.0 the node may state the formats the METHOD takes
      // (`file_formats`); the list is then the rows of those tokens, every one
      // of which the table has, and a node stating none keeps the default table.
      const formats = formatsForSite(node.kind, node.file_formats);
      return {
        ...common,
        kind: node.kind,
        formats,
        ...(node.file_formats !== undefined ? { statedFormats: formats } : {}),
      };
    }
    case 'object': {
      const props = schema?.properties as Record<string, JsonSchema> | undefined;
      return {
        ...common,
        kind: 'object',
        fields: node.fields.map((child: InputFormField) =>
          mapNode(child, child.name, props ? ownProp(props, child.name) : undefined, defs),
        ),
      };
    }
    case 'list': {
      // The item keeps the parent's name (unused for labels - the index labels
      // items), exactly as the wire's `item` carries no `name` of its own.
      // The items of a list with gaps are a value or an absence document, and
      // `node.item` describes the value.
      const items = schema?.items as JsonSchema | undefined;
      const itemSchema = items && node.optional_items ? elementSchemaOf(items) : items;
      const item = mapNode(node.item, name, itemSchema, defs);
      const itemCount = node.item_count ?? numOrUndef(schema?.minItems);
      const maxItemCount = numOrUndef(schema?.maxItems) ?? node.item_count;
      return {
        ...common,
        kind: 'list',
        item,
        ...(itemCount === undefined ? {} : { itemCount }),
        ...(maxItemCount === undefined ? {} : { maxItemCount }),
        ...(node.optional_items ? { optionalItems: true } : {}),
      };
    }
    case 'unknown':
      return { ...common, kind: 'unknown', jsonTypes: jsonTypesOf(schema, defs) };
  }
  // Version drift: the wire states a kind this build's pinned `mthds` does not
  // define. The switch above is exhaustive over `InputFormItem`, so
  // `satisfies never` keeps the build LOUD when the PIN grows a kind - and
  // this return keeps the mapper TOTAL when a SERVER is ahead of that pin,
  // which no type can rule out. The standard's own escape hatch is the honest
  // answer (`unknown` exists so a derivation can be total truthfully): the
  // field keeps its name and falls back to raw entry against the contract's
  // `json_schema`. Returning nothing produced a field with no `name` at all -
  // unaddressable by the value bridge and unnameable by readiness.
  node satisfies never;
  return { ...common, kind: 'unknown', jsonTypes: jsonTypesOf(schema, defs) };
}

/**
 * Map a pipe's wire input-form descriptor onto the kernel's field descriptors,
 * with the pipe's input contracts beside it for the two schema-derived facts.
 *
 * The order is the DESCRIPTOR's - authored input order, the fact the contract's
 * `inputs` map deliberately does not carry. `required`, `presence` and `gating`
 * are taken from the wire verbatim: the standard's top-level type ties
 * `required` to the presence marker, and `gating` is the producer-derived
 * answer `mustBeFilled` reads - the kernel re-derives none of them.
 */
/**
 * The same mapping, for a single node that belongs to no slot — a pipe's OUTPUT.
 *
 * `buildRunFields` maps a descriptor's fields and then stamps each with the slot
 * facts (`presence`, `gating`) the wire states per input. An output has no slot,
 * so this stamps nothing: the node arrives without them and leaves without them,
 * which is exactly what the standard's optional members are for.
 *
 * Everything else is shared, deliberately. An output is a concept ref like an
 * input is, so its kinds, its nesting, its list bounds and its `contentKey` are
 * the same questions with the same answers — and a second mapper would be a
 * second place for them to drift.
 *
 * ## `schema` is REQUIRED, and that is the whole point
 *
 * It was optional once, and the renderer paid for it: with no schema it could
 * not know that `native.Text`'s payload sits under `text`, so it worked the
 * unwrapping out by COUNTING the value's properties, and worked a plural payload
 * out by looking for an `items` key. Both are shape sniffing — the exact pattern
 * [../../docs/derivation-swap.md] records deleting from the input side, where
 * `contentKey` is read off a schema and handed to a control as a property NAME.
 *
 * So the parameter is required, the two heuristics are gone, and what the
 * argument must be is stated precisely: **the schema of the PAYLOAD**, which for
 * every kind but `object` is the content model that wraps it —
 * `TextContent {text}` for a `native.Text` output, `ListContent {items}` for a
 * plural one. That is a change the standard has to make on the output contract
 * (see `./output-form`); until it does, a producer supplies it beside the
 * descriptor.
 */
export function buildResultField(
  descriptor: { field: InputFormField },
  schema: Record<string, unknown>,
): RunField {
  const node = descriptor.field;
  const defs: Record<string, JsonSchema> = {};
  collectSchemaDefs(schema as JsonSchema, defs, { traverseArrays: true });

  // Unwrap the content model, ONCE, at the top.
  //
  // A result's payload is its concept's content model, and for every kind but
  // `object` that model is a wrapper: the value sits under a single property the
  // schema names. Reading it here rather than in `mapNode` is what keeps the
  // schema walk ALIGNED with the descriptor beneath it — a plural output's node
  // is a `list`, so the schema it must be walked against is the `items` array,
  // not the `ListContent` object around it.
  //
  // Gated on the node's stated KIND, never on the value: an `object` output IS
  // its content model, and a structured concept that happens to declare exactly
  // one field would otherwise be mistaken for a wrapper. The kind comes from the
  // descriptor, so this is a read of what the field is, not a guess at it.
  //
  // A text whose value may be stored is no longer such a wrapper: its content
  // model declares the reference's members beside `text`, so nothing unwraps
  // here and the node is walked against the whole model, where `mapNode` reads
  // the property off its concept (`textContentKey`).
  const wrapperKey = node.kind === 'object' ? undefined : scalarWrapperKey(schema as JsonSchema);
  const inner =
    wrapperKey === undefined
      ? (schema as JsonSchema)
      : ((schema as JsonSchema).properties as Record<string, JsonSchema>)[wrapperKey];

  const field = mapNode(node, node.name, inner, defs);
  return wrapperKey === undefined ? field : { ...field, contentKey: wrapperKey };
}

export function buildRunFields(
  descriptor: PipeInputFormDescriptor,
  inputs: Record<string, PipeInputContract>,
): RunField[] {
  return descriptor.fields.map((node) => {
    const input = ownProp(inputs, node.name);
    const defs: Record<string, JsonSchema> = {};
    if (input) collectSchemaDefs(input.json_schema, defs, { traverseArrays: true });
    const field = mapNode(node, node.name, input?.json_schema as JsonSchema | undefined, defs);
    return { ...field, presence: node.presence, gating: node.gating };
  });
}
