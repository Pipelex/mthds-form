/**
 * The gate every run passes through, whichever surface starts it.
 *
 * A host may offer more than one place to run a method - a schema-driven
 * inputs panel (an RJSF form) and a standalone run page (a bespoke field
 * renderer), say. **Only the rendering of inputs differs.** Everything between
 * "the user pressed Run" and "the payload goes on the wire" lives here, so
 * those surfaces cannot drift:
 *
 *   1. `buildRunInputsSchema` - the combined JSON Schema, whose `required` list
 *      is `inputMustBeFilled` (optional `?` and variable-plural `[]` never
 *      block; a fixed-count `[N]` list does).
 *   2. `prepareRunInputs` - heal legacy wrappers, then prune empty optionals.
 *   3. `validateRunInputs` - the schema pass, plus the missing-input scan that names the
 *      VARIABLE at fault.
 *   4. `apiInputsFromSchemaData` - the `{concept, content}` payload, built from
 *      the PREPARED data so the pruning reaches the wire too.
 *
 * **`gateRunInputs` is that whole chain as one call**, and it is what a server
 * should use. The four steps stay exported because a host that renders its own
 * panel needs the schema and the verdict separately, but assembling them is not
 * a host's job: the step between validation and the payload is an emptiness
 * check with four look-alike predicates to choose from, only two of which are
 * the ones the Run button reads, and choosing the near-miss pair produces a
 * server that is more permissive than the button in front of it.
 *
 * This module is pure: no React, no toasts, no i18n. Each caller renders the
 * verdict in its own idiom.
 */
import { fillableSchema, inputMustBeFilled, isOptionalInput, isPluralInput } from './contracts';
import { gatingFieldsFromInputs } from './gating-fields';
import { holdsNonFinite } from './json-box';
import { fieldFilled, mustBeFilled, sentHoldsValue } from './readiness';
import { validateRunInputsSchema, type RunInputError } from './gate-validator';
import { healStringWrappers, pruneEmptyOptionals } from './wire-format';
import { prepareSchemaForRjsf } from './normalize-schema';
import { ownProp } from './own-property';
import type { PipeIOContract, PipeInputContract } from './contracts';

type Dict = Record<string, unknown>;

/** What an absence document matches and no value does: `isGap`, as a schema. */
const GAP_SCHEMA: Dict = {
  type: 'object',
  properties: { _absent: { const: true } },
  required: ['_absent'],
};

/**
 * Combine the per-input schemas into one object schema.
 *
 * Each input variable becomes a property, titled with the variable name and
 * described with the concept code. Only the inputs the method actually demands
 * land in `required` - an optional (`?`) or variable-plural (`[]`) input must
 * not block the form (see `inputMustBeFilled`).
 *
 * The per-input schema travels verbatim, which is how a fixed-count (`[N]`)
 * list's declared count reaches the validator: pipelex states it as `minItems`/`maxItems`
 * on the array wrapper, so the count is enforced here without the kernel
 * restating it.
 *
 * The one exception is a list with gaps (`Concept?[]`): its items take the
 * element's schema and refuse an absence document by name, since a form fills
 * the list with values and never sends a gap. The refusal is stated because an
 * element that forbids no unknown member, such as a text whose value may be
 * stored, would let an absence document through.
 */
export function buildRunInputsSchema(inputs: Record<string, PipeInputContract>): Dict {
  const properties: Dict = {};
  const required: string[] = [];

  for (const [varName, input] of Object.entries(inputs)) {
    const inputSchema = { ...fillableSchema(input) } as Dict;
    if (input.optional_items === true) {
      const items = (inputSchema.items ?? {}) as Dict;
      const allOf = Array.isArray(items.allOf) ? items.allOf : [];
      inputSchema.items = { ...items, allOf: [...allOf, { not: GAP_SCHEMA }] };
    }
    inputSchema.title = varName;
    if (input.concept_ref && input.concept_ref !== varName) {
      inputSchema.description = input.concept_ref;
    }
    properties[varName] = inputSchema;
    if (inputMustBeFilled(input)) required.push(varName);
  }

  return prepareSchemaForRjsf({ type: 'object', properties, required });
}

/**
 * Last-gate repair, in two passes against the exact schema the validator judges.
 *
 * 1. **HEAL** - persisted `inputData` may still carry the legacy double-wrapped
 *    `{ text: { text } }` shape (or a form's state may lag a store fix).
 * 2. **PRUNE** - RJSF fills every unset string with `""` on mount, which an
 *    optional CONSTRAINED field rejects (`DateContent.time` is `format: "time"`)
 *    - blocking a run on a field the user never opened. An absent optional field
 *    is what pipelex means by `None` anyway, so dropping it is the semantically
 *    correct repair, not a validation dodge.
 */
export function prepareRunInputs(data: Dict, schema: Dict): Dict {
  return pruneEmptyOptionals(healStringWrappers(data, schema), schema) as Dict;
}

export interface RunInputsVerdict {
  isValid: boolean;
  /** Variable names the scan could pin a missing required field on. */
  missingInputs: string[];
  /** Raw schema errors, for when the scan cannot name anything. */
  errors: RunInputError[];
}

/**
 * Validate PREPARED data against the combined schema.
 *
 * `missingInputs` is reported by VARIABLE NAME - the name on the node the user
 * clicks - never by `concept_ref`, which used to produce "Missing required
 * fields in: native.Text" and named neither the input at fault nor, when several
 * inputs share a concept, which of them. Inputs the method declared omittable
 * are skipped: an empty `?` input is not a missing one.
 *
 * The scan can come up empty even on an invalid form (a wrong value shape, a
 * nested mismatch); `errors` is what the caller falls back to then, so a failure
 * is never undiagnosable.
 *
 * `preparedData` is `unknown` for the same reason `gateRunInputs`' `data` is: on
 * a public endpoint the body is whatever was sent, and the validator must be shown that
 * rather than a repair of it, or `must be object` is a verdict no caller can
 * ever receive. The name-the-variable scan below needs something indexable, so
 * a body that is not a record scans against nothing and names every input the
 * method demands - which is the honest answer for a body that carried none.
 */
export function validateRunInputs(
  preparedData: unknown,
  inputs: Record<string, PipeInputContract>,
  schema: Dict,
): RunInputsVerdict {
  const errors = validateRunInputsSchema(preparedData, schema);
  if (errors.length === 0) return { isValid: true, missingInputs: [], errors: [] };

  const record0 =
    typeof preparedData === 'object' && preparedData !== null && !Array.isArray(preparedData)
      ? (preparedData as Dict)
      : undefined;
  const missingInputs: string[] = [];
  for (const [varName, input] of Object.entries(inputs)) {
    if (!inputMustBeFilled(input)) continue;
    const varData = ownProp(record0, varName);
    // A demanded input that is not there at all is missing whatever its concept
    // declares inside. The check has to come BEFORE the required-children one:
    // a struct whose concept demands no child used to fall out of the scan
    // here, so the run was refused by the combined schema's `required` list
    // while the scan named nothing and the caller could only quote ajv.
    if (varData == null) {
      missingInputs.push(varName);
      continue;
    }
    const inputSchema = input.json_schema as Dict;
    const requiredFields = (inputSchema.required as string[]) || [];
    if (requiredFields.length === 0) continue;
    if (typeof varData !== 'object') {
      missingInputs.push(varName);
      continue;
    }
    const record = varData as Dict;
    if (
      requiredFields.some((f) => {
        const child = ownProp(record, f);
        return child === undefined || child === '';
      })
    ) {
      missingInputs.push(varName);
    }
  }

  return { isValid: false, missingInputs, errors };
}

/**
 * Build the `{ concept, content }` map a run expects, from PREPARED data.
 *
 * The two ways a method says "this may be nothing" land differently on the wire:
 * - an **optional (`?`)** input left blank is OMITTED, so the runtime records a
 *   real absence the method can branch on - sending `{ text: "" }` would look
 *   like the caller supplied an empty string;
 * - a **plural (`[]`)** input keeps its key, because a plural slot is never
 *   absent - its empty form IS the empty list, and the runtime requires the key.
 *   When that list is EMPTY it is sent BARE, without the envelope: the envelope
 *   is the runtime's "explicit form", which bypasses the top-down shaper and
 *   hands the value to the bottom-up factory, and that factory types a list from
 *   its first item - so an empty list there raises "Cannot create Stuff from
 *   empty list in content". The bare form keeps the shaper, which reads the
 *   DECLARED concept and builds the empty list correctly. (pipelex/#1096 makes
 *   the envelope agree; the bare form runs today and stays correct after.)
 *
 * A fixed-count (`[N]`) list takes that same empty-list path, and an empty one
 * is not a payload the method can accept. It is unreachable through the gate,
 * which demands the input and rejects a short list on `minItems`; building the
 * payload straight from unvalidated data is what would reach it, and inventing
 * a different absence here would only hide that.
 */
export function apiInputsFromSchemaData(
  preparedData: Dict,
  inputs: Record<string, PipeInputContract>,
): Dict {
  const out: Dict = {};
  const fields = new Map(gatingFieldsFromInputs(inputs).map((field) => [field.name, field]));
  for (const [varName, input] of Object.entries(inputs)) {
    const raw = ownProp(preparedData, varName);
    const filled = sentHoldsValue(fields.get(varName)!, raw);
    if (isOptionalInput(input) && !filled) continue;
    if (isPluralInput(input) && !filled) {
      out[varName] = [];
      continue;
    }
    const content = isPluralInput(input) && !Array.isArray(raw) ? [] : raw;
    out[varName] = { concept: input.concept_ref, content };
  }
  return out;
}

// ─── The whole chain, as one call ────────────────────────────────────────────

/** The gate's verdict: the payload to send, or why the run may not start. */
export type RunInputsGateResult =
  | { ok: true; inputs: Dict }
  | {
      ok: false;
      /** Variable names the caller left empty or short. */
      missingInputs: string[];
      /** Raw schema errors, for when the scan cannot name anything. */
      errors: RunInputError[];
      /** The repaired data the verdict was reached on - what
       *  `describeValidationError` needs to quote the value it received. */
      preparedData: Dict;
    };

/**
 * One schema object per contract, for the lifetime of the process.
 *
 * `buildRunInputsSchema` is a pure function of the contract, so rebuilding it is
 * *semantically* free - but the validator remembers, per schema object, the
 * verdict of checking that schema against the meta-schema
 * (`schema-validator.ts`). A fresh object per call would repeat that check on
 * every request, on a publicly callable server endpoint where the cheapest
 * request there is - an empty body, rejected in a fraction of a millisecond -
 * would pay for it each time. (When the validator was ajv, a fresh object also
 * retained another compiled validator in a cache that was never evicted.)
 *
 * Weakly keyed, like the validator's own memo, so neither pins a contract or a
 * schema that goes out of scope.
 */
const SCHEMA_CACHE = new WeakMap<PipeIOContract, Dict>();

function schemaForContract(contract: PipeIOContract): Dict {
  const cached = SCHEMA_CACHE.get(contract);
  if (cached) return cached;
  const schema = buildRunInputsSchema(contract.inputs);
  SCHEMA_CACHE.set(contract, schema);
  return schema;
}

/**
 * Gate a run: repair the caller's data, validate it against the contract,
 * refuse anything the Run button would have refused, and build the payload.
 *
 * Returns a verdict rather than throwing. A server endpoint must not throw
 * across the boundary to its client - frameworks routinely strip the message to
 * an opaque digest in a production build - and a rejection here is an ordinary
 * outcome, not an exceptional one.
 *
 * **`data` is `unknown` because that is what it is.** A run endpoint is public
 * and no framework enforces a declared parameter type, so the argument is
 * whatever the caller put in the body. The chain indexes the payload by
 * variable name without first checking it is indexable, so a `null` body would
 * throw *after* ajv had already reported `must be object` and before any
 * verdict came back.
 *
 * So the two uses are separated rather than collapsed into one repair. **The validator
 * judges the value the caller actually sent**, which is what makes `must be
 * object` the verdict for a body that is not one; the indexing that follows
 * uses a safe `{}` stand-in, which is what keeps the gate from throwing. Repair
 * FIRST - coercing a non-object to `{}` before validating - is the shape that
 * looks equivalent and is not: a contract whose inputs are all optional has an
 * empty `required` list, so `{}` validates, and `gateRunInputs("garbage", …)`
 * came back `ok: true` on a body the caller never meant as a run. Fail-closed
 * costs a malformed caller an error it earned; the other direction bills a run.
 *
 * **The schema alone is not the rule.** The schema's `required` asserts only that a
 * key is PRESENT, and a content model carries no `minLength` - so a required
 * input that arrived empty (`{document: {url: ""}}`, `{text: {text: ""}}`)
 * satisfies the schema. That is the natural payload, not a contrived one:
 * `rjsfDataFromRunValues({}, fields)` emits exactly that when nothing is
 * selected. So the gate re-applies the emptiness rule using
 * `computeReadiness`'s OWN two functions over the same derived fields, which is
 * the only way to be sure the two sides cannot disagree.
 *
 * Picking a pair that merely looks equivalent is not enough, and this is the
 * whole reason the assembly lives here rather than in each host: the obvious
 * choice, `inputMustBeFilled` + `isFilled`, agrees on every leaf kind and
 * diverges on a structured concept in BOTH directions - `isFilled` on an object
 * is `some(child filled)` where `fieldFilled` is `every(required child
 * filled)`. That accepts a half-filled struct the browser refuses (a paid run
 * past a disabled button) and rejects a filled all-optional struct the browser
 * accepts. A host whose methods happen to use only native concepts has no test
 * that can catch either.
 */
export function gateRunInputs(contract: PipeIOContract, data: unknown): RunInputsGateResult {
  const isRecord = typeof data === 'object' && data !== null && !Array.isArray(data);
  const payload = isRecord ? (data as Dict) : {};
  const schema = schemaForContract(contract);
  const preparedData = prepareRunInputs(payload, schema);

  // The value the validator is shown is the caller's, not the stand-in - see above.
  const verdict = validateRunInputs(isRecord ? preparedData : data, contract.inputs, schema);
  if (!verdict.isValid) {
    return {
      ok: false,
      missingInputs: verdict.missingInputs,
      errors: verdict.errors,
      preparedData,
    };
  }

  // JSON writes `NaN` and the infinities as `null`, so a run sent one would
  // receive nothing where the caller gave a number. The schema cannot refuse
  // it: to the validator an infinity is a number, and under a schema that
  // states no type it is anything.
  const nonFinite = Object.keys(contract.inputs).filter((name) =>
    holdsNonFinite(ownProp(preparedData, name)),
  );
  if (nonFinite.length) {
    const message = 'must hold only finite numbers';
    const errors = nonFinite.map((name) => ({
      name: 'finite',
      property: `.${name}`,
      message,
      stack: `.${name} ${message}`,
    }));
    return { ok: false, missingInputs: [], errors, preparedData };
  }

  // The SELECTION is half the rule, and leaving it out is what made the two
  // halves disagree. `computeReadiness` reckons with an input the method
  // demands AND one it left optional that the user has touched - because a
  // structure with something in it owes its concept every field the concept
  // declares. Filtering on `mustBeFilled` alone dropped the second kind, so a
  // half-filled optional struct was refused by the button and accepted here.
  //
  // The validator cannot cover for it: a required child that is a plain string arrives as
  // `''`, which satisfies `required`. And the payload builder below then SENDS
  // that input, because `sentHoldsValue` is exactly what it tests. Which is the rule
  // stated properly: the gate holds to its concept precisely the inputs it is
  // about to put on the wire, and nothing it will omit.
  //
  // The tree the predicates run over is the gate's own, walked structurally
  // from the same `json_schema` the validator just judged - NOT the render tree, which
  // is built from the input-form descriptor. A server validating a payload must
  // never need that presentation artifact; see `gating-fields.ts`.
  const missingInputs = gatingFieldsFromInputs(contract.inputs)
    .filter(
      (field) => mustBeFilled(field) || sentHoldsValue(field, ownProp(preparedData, field.name)),
    )
    .filter((field) => !fieldFilled(field, ownProp(preparedData, field.name)))
    .map((field) => field.name);
  if (missingInputs.length) return { ok: false, missingInputs, errors: [], preparedData };

  return { ok: true, inputs: apiInputsFromSchemaData(preparedData, contract.inputs) };
}
