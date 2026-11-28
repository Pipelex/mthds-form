/**
 * The stand-in payloads of the `meaning` case's output carriers
 * (`src/__stories__/meaning-payloads.ts`) against the contracts those carriers
 * were generated with. A stand-in is another carrier's real run, taken because
 * the meaning carriers have not been run yet; it is only honest while the
 * meaning contract would accept it, so each is validated against its carrier's
 * generated output schema here, unwrapped into the schema's content model the
 * way a raw plural result is (a bare array where the schema wraps `items`).
 */
import { describe, expect, it } from 'vitest';
import { validateWithSchema } from '../../core/schema-validator';
import { CONTRACTS, OUTPUT_FORM } from '../_generated/meaning';
import { MEANING_PAYLOADS, PAYLOAD_SOURCES } from '../meaning-payloads';

interface ObjectSchema {
  properties?: Record<string, unknown>;
}

describe('the meaning case’s stand-in payloads', () => {
  it('stand in for every output carrier the case runs, and no other', () => {
    const runnable = Object.keys(OUTPUT_FORM).filter(
      (ref) => CONTRACTS[ref]!.output.concept_ref !== 'native.Text',
    );
    expect(Object.keys(PAYLOAD_SOURCES).sort()).toEqual(runnable.sort());
  });

  for (const [ref, source] of Object.entries(PAYLOAD_SOURCES)) {
    it(`holds ${source}'s run to the contract of ${ref}`, () => {
      const schema = CONTRACTS[ref]!.output.json_schema as ObjectSchema;
      const payload = MEANING_PAYLOADS[ref as keyof typeof PAYLOAD_SOURCES];
      expect(payload).toBeDefined();
      const content =
        Array.isArray(payload) && schema.properties && 'items' in schema.properties
          ? { items: payload }
          : payload;
      expect(validateWithSchema(schema, content)).toEqual([]);
    });
  }
});
