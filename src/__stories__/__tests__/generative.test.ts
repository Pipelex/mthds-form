import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Spec } from '@json-render/core';
import { describe, expect, it } from 'vitest';
import type { InputForm, OutputForm, PipeIOContracts } from '../../core';
import {
  buildResultField,
  buildRunFields,
  getPipeIOContract,
  getPipeInputForm,
  getPipeOutputForm,
} from '../../core';
import { inputBrief, isDelegatedResult, resultBrief } from '../../generative/brief';
import { layoutCheckProblems } from '../../generative/designer-run';
import { fixtureId } from '../../generative/fixture';
import {
  absoluteHatchPath,
  inputFieldAtPath,
  repeatBasePathOf,
  resultFieldAtPath,
} from '../../generative/paths';
import { PROMPT_HASH } from '../../generative/prompt-hash';
import { METHOD_WIP } from './method-wip';
import { payloadToState } from '../../generative/state';
import { seedInputs } from '../../core/seed';
import { specFromJsonl } from '../../generative/stream';
import { formatProblems, validateAgainstCatalog } from '../../generative/validate';
import * as designSlides from '../_generated/design_slides';
import { SPECS as SLIDES_SPECS } from '../_generated/design_slides.specs';
import * as extractInvoice from '../_generated/extract_invoice';
import { SPECS as INVOICE_SPECS } from '../_generated/extract_invoice.specs';
import * as planTrip from '../_generated/plan_trip';
import { SPECS as PLANNER_SPECS } from '../_generated/plan_trip.specs';
import * as files from '../_generated/files';
import * as lists from '../_generated/lists';
import * as meaning from '../_generated/meaning';
import { SPECS as MEANING_SPECS } from '../_generated/meaning.specs';
import { PAYLOADS as LIST_PAYLOADS } from '../_generated/lists.payloads';
import * as results from '../_generated/results';
import { PAYLOADS } from '../_generated/results.payloads';
import { SPECS as RESULT_SPECS } from '../_generated/results.specs';
import * as scalars from '../_generated/scalars';
import * as slideDirections from '../_generated/slide_directions';
import { SPECS as DIRECTIONS_SPECS } from '../_generated/slide_directions.specs';
import * as states from '../_generated/states';
import * as structured from '../_generated/structured';
import { SPECS as STRUCTURED_SPECS } from '../_generated/structured.specs';
import * as summarizePeople from '../_generated/summarize_people';
import { SPECS as PEOPLE_SPECS } from '../_generated/summarize_people.specs';
import * as trips from '../_generated/trips';
import { SPECS as TRIP_SPECS } from '../_generated/trips.specs';
import {
  HEROES,
  briefKey,
  framesOf,
  heroOfCapture,
  pipeRefOf,
  variantsOf,
  type Hero,
} from '../heroes';

/**
 * The layer against the corpus: the briefs a model is handed, the state a run
 * loads, the paths a hatch resolves to, and every layout we have captured.
 *
 * This suite is the acceptance proof of the port. The unit suites beside the
 * entry (`src/generative/__tests__/`) state the rules on the smallest shape
 * that trips each one; this one states them on real methods and on layouts a
 * model actually wrote, which is the only thing that can catch a rule that is
 * right in the small and wrong on a page.
 *
 * It never touches React - the stories are where a layout is rendered.
 */

const REPO = path.resolve(__dirname, '../../..');
/** Where `make briefs` writes what a producer was handed - a fixture's `brief` points here. */
const BRIEFS_DIR = path.join(REPO, 'data/briefs');

interface CaseModule {
  PIPE_REFS: readonly string[];
  CONTRACTS: PipeIOContracts;
  INPUT_FORM: InputForm;
  OUTPUT_FORM: OutputForm;
}

const CASES: Record<string, CaseModule> = {
  files,
  lists,
  meaning,
  results,
  scalars,
  states,
  structured,
  trips,
  extract_invoice: extractInvoice,
  design_slides: designSlides,
  summarize_people: summarizePeople,
  plan_trip: planTrip,
  slide_directions: slideDirections,
};

/** The half of a hero's descriptor its layouts bind, as a host derives it. */
function descriptorOf(hero: Hero) {
  const mod = CASES[hero.caseName]!;
  const contract = getPipeIOContract(mod.CONTRACTS, hero.domain, hero.pipeCode)!;
  if (hero.side === 'input') {
    return {
      inputs: buildRunFields(
        getPipeInputForm(mod.INPUT_FORM, hero.domain, hero.pipeCode)!,
        contract.inputs,
      ),
    };
  }
  return {
    result: buildResultField(
      getPipeOutputForm(mod.OUTPUT_FORM, hero.domain, hero.pipeCode)!,
      contract.output.json_schema,
    ),
  };
}

describe('the result loader', () => {
  const contract = getPipeIOContract(results.CONTRACTS, 'results', 'nested_result')!;
  const field = buildResultField(
    getPipeOutputForm(results.OUTPUT_FORM, 'results', 'nested_result')!,
    contract.output.json_schema,
  );
  const state = payloadToState(field, PAYLOADS['results.nested_result']) as Record<string, unknown>;

  it('turns the typed date envelope into the ISO string', () => {
    expect(state.issued_on).toBe('2026-03-14');
  });

  it('keeps the list an array of loaded items and the scalars as they came', () => {
    expect(Array.isArray(state.lines)).toBe(true);
    expect((state.lines as unknown[]).length).toBeGreaterThan(0);
    expect(state.reference).toBe(
      (PAYLOADS['results.nested_result'] as { reference: string }).reference,
    );
  });

  it('unwraps the plural envelope', () => {
    const plural = getPipeIOContract(results.CONTRACTS, 'results', 'plural_result')!;
    const pluralField = buildResultField(
      getPipeOutputForm(results.OUTPUT_FORM, 'results', 'plural_result')!,
      plural.output.json_schema,
    );
    expect(Array.isArray(payloadToState(pluralField, PAYLOADS['results.plural_result']))).toBe(
      true,
    );
  });

  it('loads a list of native.Date as a list, passing each date through whole', () => {
    // A plural node carries its element's concept, so the native passthrough
    // used to take the whole list for ONE date and hand it on unloaded. The
    // list is a list: unwrapped to an array, and each item - which IS a date -
    // passed through for the escape hatch to render.
    const dates = buildResultField(
      getPipeOutputForm(lists.OUTPUT_FORM, 'lists', 'dates')!,
      getPipeIOContract(lists.CONTRACTS, 'lists', 'dates')!.output.json_schema,
    );
    const payload = LIST_PAYLOADS['lists.dates'] as { items: unknown[] };
    expect(payloadToState(dates, payload)).toEqual(payload.items);
    // And the brief delegates the list whole, so the escape hatch at /result
    // is handed exactly this array - the one shape the kernel renders.
    expect(isDelegatedResult(dates)).toBe(true);
    expect(dates.kind === 'list' && isDelegatedResult(dates.item)).toBe(true);
  });

  it('seeds only authored defaults', () => {
    const contractWithDefault = getPipeIOContract(
      structured.CONTRACTS,
      'structured',
      'flat_object',
    )!;
    const fields = buildRunFields(
      getPipeInputForm(structured.INPUT_FORM, 'structured', 'flat_object')!,
      contractWithDefault.inputs,
    );
    expect(seedInputs(fields)).toEqual({});
    expect(
      seedInputs([
        { kind: 'text', name: 'a', required: false, defaultValue: 'x' },
        { kind: 'text', name: 'b', required: true },
      ]),
    ).toEqual({ a: 'x' });
  });
});

describe('the briefs', () => {
  it("are on disk for every hero's variant, against the prompt the package ships", () => {
    for (const hero of HEROES) {
      for (const variant of variantsOf(hero)) {
        const key = briefKey(hero, variant);
        const briefPath = path.join(BRIEFS_DIR, `${key}.md`);
        expect(existsSync(briefPath), key).toBe(true);
        expect(readFileSync(briefPath, 'utf8').split('\n')[0]).toContain(PROMPT_HASH);
      }
    }
  });

  it("name the shell a moment of a host's app is drawn in, and a whole page none", () => {
    for (const hero of HEROES) {
      for (const variant of variantsOf(hero)) {
        const text = readFileSync(path.join(BRIEFS_DIR, `${briefKey(hero, variant)}.md`), 'utf8');
        const laidOut = text.slice(0, text.indexOf('<!-- The laid-out brief ends here.'));
        if (variant.frame === 'page') expect(laidOut).not.toContain('\n## Shell\n');
        else
          expect(laidOut, briefKey(hero, variant)).toMatch(
            new RegExp(`\\n## Shell\\n\\nThe host draws this app in its ${variant.shell} shell `),
          );
      }
    }
  });

  it('name every hero pipe in the corpus', () => {
    for (const hero of HEROES) {
      const mod = CASES[hero.caseName]!;
      expect(mod.PIPE_REFS, pipeRefOf(hero)).toContain(pipeRefOf(hero));
    }
  });

  it('mark the file, the date and the list as delegated on the input hero', () => {
    const contract = getPipeIOContract(structured.CONTRACTS, 'structured', 'invoice_with_source')!;
    const fields = buildRunFields(
      getPipeInputForm(structured.INPUT_FORM, 'structured', 'invoice_with_source')!,
      contract.inputs,
    );
    const brief = inputBrief({ pipeRef: 'structured.invoice_with_source' }, fields);
    const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);
    expect(entry('/inputs/source')).toMatchObject({ kind: 'document (a file)', delegated: true });
    expect(entry('/inputs/invoice/issued_on')).toMatchObject({ kind: 'date', delegated: true });
    expect(entry('/inputs/invoice/lines')?.kind).toMatch(/^list of /);
    expect(entry('/inputs/invoice/lines')?.delegated).toBe(true);
    expect(entry('/inputs/invoice/reference')).toMatchObject({
      kind: 'text',
      required: true,
      delegated: false,
    });
    expect(brief.run_control).toBe('Cta');
    expect(JSON.stringify(brief)).not.toContain('json_schema');
  });

  it('carry one loaded run beside the result paths', () => {
    const contract = getPipeIOContract(results.CONTRACTS, 'results', 'nested_result')!;
    const field = buildResultField(
      getPipeOutputForm(results.OUTPUT_FORM, 'results', 'nested_result')!,
      contract.output.json_schema,
    );
    const brief = resultBrief(
      { pipeRef: 'results.nested_result' },
      field,
      payloadToState(field, PAYLOADS['results.nested_result']),
    );
    const entry = (path: string) => brief.paths.find((candidate) => candidate.path === path);
    expect(entry('/result/lines')).toMatchObject({
      kind: 'list of structure results.LineItem',
      item_kind: 'structure results.LineItem',
      item_laid_out: true,
    });
    expect(entry('unit_price')).toMatchObject({ kind: 'number', relative: true, depth: 3 });
    expect(brief.sample_state).toContain('"issued_on": "2026-03-14"');
    expect(brief.sample_state).not.toContain('__class__');
  });

  describe('delegate a list of native dates whole', () => {
    // A list of `native.Date` is a list, so the native predicates refuse it -
    // but no catalog component reads a date's `{date, time}` either, so the
    // brief hands the whole list to the kernel rather than offering its items
    // to a repeat.
    const contract = getPipeIOContract(lists.CONTRACTS, 'lists', 'dates')!;
    const field = buildResultField(
      getPipeOutputForm(lists.OUTPUT_FORM, 'lists', 'dates')!,
      contract.output.json_schema,
    );
    const state = payloadToState(field, LIST_PAYLOADS['lists.dates']);
    const brief = resultBrief({ pipeRef: 'lists.dates' }, field, state);

    it('as one delegated entry at the root, named a list of dates', () => {
      expect(brief.paths).toEqual([
        expect.objectContaining({
          depth: 0,
          path: '/result',
          kind: 'list of date (native.Date)',
          delegated: true,
        }),
      ]);
    });

    it('with no item for a repeat to lay out', () => {
      const [root] = brief.paths;
      expect(root?.item_laid_out).toBeUndefined();
      expect(root?.item_kind).toBeUndefined();
      expect(brief.paths.some((entry) => entry.relative)).toBe(false);
    });

    it('beside the state the escape hatch then renders: every date, whole', () => {
      expect(Array.isArray(state)).toBe(true);
      expect(JSON.parse(brief.sample_state ?? 'null')).toEqual(state);
    });
  });
});

describe('a hatch path inside a repeat', () => {
  const spec: Spec = {
    root: 'page',
    elements: {
      page: { type: 'Stack', props: {}, children: ['division'] },
      division: {
        type: 'Card',
        props: {},
        repeat: { statePath: '/result/divisions', key: 'name' },
        children: ['teams', 'team'],
      },
      teams: { type: 'MthdsResult', props: { path: 'teams' }, children: [] },
      team: {
        type: 'Collapsible',
        props: { title: 'x' },
        repeat: { statePath: { $item: 'teams' }, key: 'name' },
        children: ['members', 'founded'],
      },
      members: { type: 'MthdsResult', props: { path: 'members' }, children: [] },
      founded: { type: 'MthdsResult', props: { path: '/result/founded_on' }, children: [] },
    },
  };

  it('resolves against the chain of repeats above it, first item at each level', () => {
    expect(repeatBasePathOf(spec, 'page')).toBeUndefined();
    expect(repeatBasePathOf(spec, 'teams')).toBe('/result/divisions/0');
    expect(repeatBasePathOf(spec, 'members')).toBe('/result/divisions/0/teams/0');
    expect(absoluteHatchPath(spec, 'teams', 'teams')).toBe('/result/divisions/0/teams');
    expect(absoluteHatchPath(spec, 'members', 'members')).toBe(
      '/result/divisions/0/teams/0/members',
    );
  });

  it('leaves an absolute path alone, and a relative one outside a repeat unresolved', () => {
    expect(absoluteHatchPath(spec, 'founded', '/result/founded_on')).toBe('/result/founded_on');
    expect(absoluteHatchPath(spec, 'page', 'name')).toBeUndefined();
  });

  it('names the descriptor node through the list indexes', () => {
    const hero = HEROES.find((candidate) => pipeRefOf(candidate) === 'results.deep_result')!;
    const contract = getPipeIOContract(results.CONTRACTS, hero.domain, hero.pipeCode)!;
    const field = buildResultField(
      getPipeOutputForm(results.OUTPUT_FORM, hero.domain, hero.pipeCode)!,
      contract.output.json_schema,
    );
    expect(resultFieldAtPath(field, '/result/divisions/0/teams')?.kind).toBe('list');
    expect(resultFieldAtPath(field, '/result/divisions/0/teams/0/members')?.kind).toBe('list');
  });

  it('is what the validator demands of a hatch: a literal string, never an expression', () => {
    const verdict = validateAgainstCatalog({
      root: 'page',
      elements: {
        page: {
          type: 'Stack',
          props: {},
          repeat: { statePath: '/result/divisions', key: 'name' },
          children: ['teams'],
        },
        teams: { type: 'MthdsResult', props: { path: { $item: 'teams' } }, children: [] },
      },
    });
    expect(verdict.ok).toBe(false);
    expect(formatProblems(verdict.problems)).toMatch(/MthdsResult\.path must be a literal string/);
  });
});

describe('the captured layouts', () => {
  const fixtures = [
    ...TRIP_SPECS,
    ...STRUCTURED_SPECS,
    ...INVOICE_SPECS,
    ...SLIDES_SPECS,
    ...PEOPLE_SPECS,
    ...PLANNER_SPECS,
    ...RESULT_SPECS,
    ...DIRECTIONS_SPECS,
    ...MEANING_SPECS,
  ];
  /** The model the designer method pins, which every hero's layouts are captured on. */
  const PINNED = 'pipelex-method--gpt-6.1-sol';

  it("have, for every hero's whole page, the designer method's layout on the pinned model", () => {
    for (const hero of HEROES.filter((candidate) => framesOf(candidate).includes('page'))) {
      const ids = fixtures
        .filter((fixture) => fixture.pipeRef === pipeRefOf(hero) && !fixture.frame)
        .map(fixtureId);
      expect(ids, pipeRefOf(hero)).toContain(PINNED);
    }
  });

  it("have, for every moment of a host's app a hero is, a seeded layout in the corpus shell", () => {
    for (const hero of HEROES) {
      for (const variant of variantsOf(hero)) {
        if (variant.frame === 'page') continue;
        const id = `${PINNED}--${variant.frame}--${variant.shell.toLowerCase()}--seeded`;
        const ids = fixtures
          .filter((fixture) => fixture.pipeRef === pipeRefOf(hero))
          .map(fixtureId);
        expect(ids, briefKey(hero, variant)).toContain(id);
      }
    }
  });

  for (const fixture of fixtures) {
    describe(`${fixture.pipeRef} (${fixtureId(fixture)})`, () => {
      const hero = heroOfCapture(fixture)!;
      const frame = fixture.frame ?? 'page';
      const descriptor = descriptorOf(hero);
      const inputs = descriptor.inputs ?? [];

      it('belongs to a hero designed in its frame', () => {
        expect(hero, `${fixture.pipeRef} in the ${frame} frame`).toBeDefined();
      });

      it('names a brief that is on disk', () => {
        expect(existsSync(path.join(REPO, fixture.brief)), fixture.brief).toBe(true);
      });

      // The two stamp assertions, and the only two `METHOD_WIP=1` stands down
      // for - see ./method-wip.ts. Every other assertion here still holds under
      // the hatch, because a prompt edit stales the stamp and nothing else.
      it.skipIf(METHOD_WIP)('was produced against the prompt the package ships', () => {
        expect(fixture.promptHash).toBe(PROMPT_HASH);
      });

      it.skipIf(METHOD_WIP)('names a brief carrying the prompt it was produced against', () => {
        // The brief opens with the hash of the prompt it was written beside, so
        // the fixture and the record it points at cannot drift apart silently.
        const brief = readFileSync(path.join(REPO, fixture.brief), 'utf8');
        expect(brief.split('\n')[0]).toContain(fixture.promptHash);
      });

      it('compiles from its own JSONL to its spec', () => {
        expect(specFromJsonl(fixture.jsonl)).toEqual(fixture.spec);
      });

      it("passes a host's checks: its frame's catalog, and the descriptor in both directions", () => {
        expect(layoutCheckProblems(fixture.spec, { frame, descriptor })).toEqual([]);
      });

      it('never quotes its seed on the page', () => {
        if (!fixture.seed) return;
        expect(fixture.jsonl).not.toContain(fixture.seed);
      });

      /**
       * The method prescribes no composition, so nothing here asks for a bar,
       * a hero, a rail or a footer: a page has whatever shape its planner
       * chose. What every input page must still have is the one control that
       * runs the method - and nothing else that looks like one, since a
       * Button bound to nothing does nothing.
       */
      it('runs the method from exactly one control, and has no other Button', () => {
        const elements = Object.values(fixture.spec.elements);
        expect(elements.filter((element) => element.type === 'Button')).toHaveLength(0);
        // A whole page runs from a Cta; a composer from its own action row.
        const runs = elements.filter((element) => ['Cta', 'Composer'].includes(element.type));
        const brief = readFileSync(path.join(REPO, fixture.brief), 'utf8');
        if (!brief.includes('# Input page:')) {
          expect(runs).toHaveLength(0);
          return;
        }
        expect(runs).toHaveLength(1);
        expect(runs[0]!.type).toBe(frame === 'composer' ? 'Composer' : 'Cta');
        const press = runs[0]!.on?.press;
        const actions = (Array.isArray(press) ? press : [press]).map((binding) => binding?.action);
        expect(actions).toEqual(['validateForm', 'run']);
      });

      /**
       * The method asks for exactly one h1, and a Hero's headline is one. The
       * validator holds a layout to it, counting what the product components
       * render; this is the same fact read off the corpus, so a capture with
       * no title, as the slide designer's once was, is refused twice over.
       */
      it('has exactly one h1, counting a Hero, a Composer, a ResultHeader and a VerdictHeader as one', () => {
        const elements = Object.values(fixture.spec.elements);
        const heroes = elements.filter((element) =>
          ['Hero', 'Composer', 'ResultHeader', 'VerdictHeader'].includes(element.type),
        ).length;
        const headings = elements.filter(
          (element) => element.type === 'Heading' && element.props.level === 'h1',
        ).length;
        expect(heroes + headings).toBe(1);
      });

      // What an input page binds, held to the inputs it binds: a result page's
      // reads are held by the fit, which knows the result's kinds.
      if (hero?.side === 'input') {
        /**
         * A SummaryRow restates a VALUE. One bound to `/inputs/document`, a
         * structure of a url and a filename, rendered `[object Object]`: the
         * path existed, the spec validated, and the renderer stringified what
         * it was handed. The fit gate now refuses it; this reads the same fact
         * off the corpus, in the terms the defect was filed in.
         */
        it('binds a SummaryRow only to scalar paths the descriptor has', () => {
          for (const [key, element] of Object.entries(fixture.spec.elements)) {
            if (element.type !== 'SummaryRow') continue;
            for (const prop of ['value', 'detail'] as const) {
              const bound = (element.props as Record<string, { $state?: unknown }>)[prop]?.$state;
              if (bound === undefined) continue;
              const field = typeof bound === 'string' ? inputFieldAtPath(inputs, bound) : undefined;
              expect(field, `${key}.${prop}`).toBeDefined();
              expect(field!.kind, `${key}.${prop} shows ${String(bound)}`).not.toMatch(
                /^(object|list|document|image)$/,
              );
            }
          }
        });

        /**
         * The rules ask for a `NumberInput` on a number path, so the value
         * arrives as a NUMBER rather than the text an `Input` writes. The trip
         * planner's budget is the path that proved it.
         */
        it('binds every number path through a NumberInput', () => {
          const bound = Object.values(fixture.spec.elements).flatMap((element) => {
            const path = (element.props as { value?: { $bindState?: unknown } }).value?.$bindState;
            return typeof path === 'string' ? [{ element, path }] : [];
          });
          const numbers = bound.filter(
            ({ path }) => inputFieldAtPath(inputs, path)?.kind === 'number',
          );
          for (const { element, path } of numbers) expect(element.type, path).toBe('NumberInput');
          if (fixture.pipeRef === 'trips.plan_trip') {
            expect(numbers.map(({ path }) => path)).toContain('/inputs/request/budget');
          }
        });

        it("lists exactly the brief's choices wherever it offers a choice", () => {
          for (const [key, element] of Object.entries(fixture.spec.elements)) {
            if (!['Segmented', 'Radio', 'Select'].includes(element.type)) continue;
            const props = element.props as { options?: unknown; value?: { $bindState?: string } };
            const path = props.value?.$bindState;
            if (!path) continue;
            const field = inputFieldAtPath(inputs, path);
            expect(field?.kind, `${key} binds ${path}`).toBe('enum');
            if (field?.kind === 'enum') expect(props.options, key).toEqual(field.options);
          }
        });
      }
    });
  }
});
