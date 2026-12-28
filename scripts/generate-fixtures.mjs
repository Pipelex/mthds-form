#!/usr/bin/env node
/**
 * Generate the story fixtures: `.mthds` structures in, typed wire artifacts out.
 *
 * The rule this script exists to enforce is that **no fixture is ever written by
 * hand**. A hand-authored `input_form` is self-consistent by construction, so
 * nothing in this repo could catch it getting the standard's field taxonomy
 * subtly wrong - and a story built on one would then assert the wrong thing
 * confidently. Every fixture here is a projection of a real bundle, produced by
 * the same builders the hosted `/validate` calls.
 *
 * ## What an author writes, and what this writes
 *
 * An author writes exactly two files per case, both in `src/__stories__/_structures/`:
 *
 *   <case>.mthds        concepts and structures ONLY - no `[pipe.*]` table
 *   <case>.slots.json   the input SLOTS to project, grouped into carrier pipes
 *
 * The pipes are synthesized here. That split is the point: a structure declares
 * what a concept IS, but every axis the catalog has to vary - presence marker,
 * multiplicity, whether the slot gates the run - is a property of a *slot*, and
 * a slot only exists on a pipe. Asking an author to write the pipe too would be
 * asking them to write boilerplate that has three non-obvious rules attached,
 * all three of which the engine rejects rather than ignores:
 *
 *   1. every declared input must be REFERENCED in the prompt;
 *   2. a `@slot` sigil must stand ALONE on its line (inline is `$slot`);
 *   3. an optional slot must be referenced GUARDED, as `@?slot`.
 *
 * None of that is interesting to a story, and all of it is easy to get wrong.
 * So `synthesizeCarrier` owns it, and the author's file stays about structures.
 *
 * What a method says about one slot (MTHDS `9.2.0`: its description, hints,
 * options and contract facts) is a fact of the slot too, so the slot spec
 * states it beside the slot's concept and the carrier declares that slot in
 * the expanded slot form - see `SLOT_FACT_KEYS` and `slotDeclaration`.
 *
 * ## The other kind of case: an AUTHORED method
 *
 * A structures case exists to vary the axes of a slot. An authored case is the
 * opposite: a method somebody actually wrote, taken in as it is so that the
 * chain is read on a bundle nobody tuned a brief for. It is a directory:
 *
 *   data/methods/<name>/bundle.mthds   the bundle, verbatim, under a header
 *                                      comment naming where it came from
 *   data/methods/<name>/case.json      { origin, license, title, heroes }
 *
 * Nothing is synthesized: the pipes are the author's, the bundle is loaded as
 * it is, and the same builders project it. `heroes` names the pipe codes the
 * stories are about (normally the main pipe alone), and each is listed in
 * `heroes.ts` with no summary of its own - the brief opens with the pipe's own
 * description, which the projection prints beside the artifacts because that
 * is what the author wrote and what a host would have. An authored case has no
 * `run` block: its runs leave the page, not this script.
 *
 * ## The passes, and which of them cost anything
 *
 *   make fixtures        the DESCRIPTORS - what each pipe DECLARES
 *   make fixtures-runs   the PAYLOADS    - what running it actually produced
 *   --read-run           a payload read from a run's saved results, not re-run
 *   make briefs          the BRIEFS      - what a producer is handed
 *   make fixtures-specs  the SPECS       - what the designer method laid out
 *   make prompt-hash     the PROMPT PIN  - moved to the method as it is now
 *   --capture            a spec another producer wrote, validated the same way
 *   --reemit             every committed specs and payloads module, written
 *                        again from itself
 *   --prune-stale        every stored layout stamped with an older prompt
 *                        hash, dropped once a sweep has designed the corpus
 *                        again
 *
 * The first is offline and free: `pipe_io_contracts`, `input_form` and the
 * output half are all projections of a declaration, so they need no run, no
 * model deck and no network.
 *
 * The second RUNS the pipes, on the hosted API through `@pipelex/sdk`, and
 * writes what came back. It costs inference budget every time, which is why it
 * is a separate target you ask for rather than a step `make fixtures` drags
 * along. It exists because a payload is the one artifact no projection can
 * produce: the only way to know what a run returns is to run it. That is not
 * pedantry - two shapes in this corpus are invisible from every descriptor and
 * were both got wrong by hand before a real run corrected them. Which shape
 * arrives depends on whether the runner could HYDRATE the content - a native
 * concept it can, a structure the bundle defines the hosted worker cannot, and
 * renders raw instead: hydrated, a `date` inside a structure arrives in the
 * serializer's typed envelope and a plural result in the `{items}` envelope;
 * raw, the date is a plain ISO string and the plural a bare array. Only a run
 * shows which, and the corpus holds both.
 *
 * The rest are about the GENERATIVE layer rather than the descriptors. Briefs
 * are free - built as data from what the first two passes committed and laid
 * out by the designer method's own template, through the local runtime - and
 * so is the re-emit, which rewrites a specs module from its own fixtures. The
 * specs pass is the second that costs: it runs the designer method over each
 * brief, and a spec is a payload's twin, the other artifact no projection can
 * produce. `--capture` takes in a spec some other producer wrote, validated
 * exactly as the method's is.
 *
 * ## Requirements
 *
 * Dev-time only - the emitted `.ts` files are committed, so `make storybook`
 * needs nothing but node. Each pass asserts what IT reaches for, up front,
 * because a machine can have one and not the other and finding out halfway
 * through a paid sweep is the wrong time:
 *
 *   descriptors  PIPELEX_PYTHON  the sibling `../pipelex` checkout's venv
 *   briefs                       INTERPRETER - `dump-validate-views.py` imports
 *                                pipelex as a library, since no CLI surfaces
 *                                those views yet, and `render-briefs.py` runs
 *                                the method's template stage through it, so
 *                                the brief on record is the runtime's own
 *                                rendering and nobody's imitation of it
 *   payloads     PIPELEX_API_KEY the HOSTED API, through `@pipelex/sdk`: no
 *   specs                        checkout, no CLI, nothing to install beyond
 *                                this repo's own devDependencies, and the run is
 *                                billed to the key's organisation rather than to
 *                                a local gateway key. PIPELEX_BASE_URL points it
 *                                at another deployment
 *
 * No pass runs a pipelex CLI. The two that run pipes reach the runtime the way
 * a host does - over the API - so a fixture records what a product receives,
 * and there is no sibling checkout to be missing when it is time to run them.
 * The designer is reached through ONE typed call, `scripts/pipelex/layout-design.ts`,
 * written by /pipelex-integrate over the types codegen projected from the
 * bundle into `src/generated/layout-design/`; `make codegen-check` is what says
 * those types still match the bundle.
 *
 * The briefs, the specs and the re-emit also import this repo's TypeScript
 * straight from `src/`, which node cannot resolve on its own - the imports are
 * extensionless - so their targets run under tsx.
 */

// The runtime's typed errors, for naming a failed run. The client itself is
// `scripts/pipelex/client.ts`, imported by the passes that run pipes; the SDK is
// a devDependency that ships in nothing and is banned from `src/` by lint
// (docs/dependency-budget.md).
import { ApiResponseError, RunFailedError, RunTimeoutError, summarizeUsage } from '@pipelex/sdk';

import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STRUCTURES_DIR = path.join(REPO, 'src/__stories__/_structures');
const METHODS_DIR = path.join(REPO, 'data/methods');
const OUT_DIR = path.join(REPO, 'src/__stories__/_generated');

/**
 * The interpreter, not the CLI. `dump-validate-views.py` imports pipelex as a
 * LIBRARY, so what matters is a venv with pipelex installed - a `pipelex`
 * executable on PATH says nothing about that.
 */
const PIPELEX_PYTHON =
  process.env.PIPELEX_PYTHON ?? path.resolve(REPO, '..', 'pipelex', '.venv', 'bin', 'python');

/**
 * The oldest engine the corpus projects on. The structures state MTHDS `9.2.0`
 * facts (a slot's `unit` and `examples`, options with words, `role` and `part`
 * hints), which an older engine refuses in a `.mthds` file or projects without,
 * so a fixture generated on one would silently lose them. Raise it when the
 * corpus starts using what a newer engine adds; the refusal names both versions.
 */
const MIN_PIPELEX_VERSION = '0.122.0';

/**
 * The runtime's home for the passes that boot pipelex as a library. An authored
 * method that pins a model handle loads only when an enabled backend of the
 * deck serves it (`design_slides` pins an image model, the verdict carriers
 * name the judgment deck), and the sibling checkout's own `.pipelex` directory
 * is the deck that does. `PIPELEX_HOME` in the environment wins; without it,
 * that directory is used when it exists, so a machine's personal deck does not
 * decide whether the corpus loads.
 */
const PIPELEX_HOME =
  process.env.PIPELEX_HOME ??
  (existsSync(path.resolve(REPO, '..', 'pipelex', '.pipelex'))
    ? path.resolve(REPO, '..', 'pipelex', '.pipelex')
    : undefined);

/** The environment every library-booting pass runs the interpreter in. */
function pythonEnv(extra = {}) {
  return { ...process.env, ...(PIPELEX_HOME ? { PIPELEX_HOME } : {}), ...extra };
}

/** The carrier types whose declaration carries a `prompt`. See `synthesizeCarrier`. */
const PROMPTED_PIPE_TYPES = new Set(['PipeLLM', 'PipeImgGen', 'PipeJudge', 'PipeSearch']);

const MULTIPLICITIES = new Set(['single', 'variable', 'fixed']);
const PRESENCES = new Set(['plain', 'optional', 'force']);
const PRESENCE_SUFFIX = { plain: '', optional: '?', force: '!' };

/**
 * What a slot may state about itself beyond its concept, written into the
 * carrier's expanded slot form (`name = { concept = "Number", unit = "EUR" }`)
 * exactly as given: the slot's own `description`, its `hints` (`intent`,
 * `role`), the options of a text-valued slot, and the contract facts of its
 * value. The list is the language's, and it is closed here so a misspelt key
 * fails against the slot spec the author wrote rather than as a TOML error in
 * a bundle they never saw. Whether a fact APPLIES to the slot - a `unit` on a
 * text, a fact on a structured concept - is the engine's to judge, and it
 * refuses one that does not as `contract_fact_invalid`. `aggregate` is not
 * here: it describes a column of records, which a slot never is.
 */
const SLOT_FACT_KEYS = [
  'description',
  'hints',
  'choices',
  'minimum',
  'maximum',
  'exclusive_minimum',
  'exclusive_maximum',
  'min_length',
  'max_length',
  'pattern',
  'format',
  'unit',
  'examples',
  'file_formats',
];
const SLOT_KEYS = new Set([
  'name',
  'concept',
  'multiplicity',
  'presence',
  'itemCount',
  ...SLOT_FACT_KEYS,
]);

function die(message) {
  process.stderr.write(`generate-fixtures: ${message}\n`);
  process.exit(1);
}

/** `0.122.0` against `0.121.1`: -1, 0 or 1, by the release numbers alone. */
function compareVersions(a, b) {
  const parts = (version) =>
    version
      .split(/[.+-]/)
      .slice(0, 3)
      .map((n) => Number.parseInt(n, 10) || 0);
  const [left, right] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] < right[i] ? -1 : 1;
  }
  return 0;
}

let pythonChecked = false;

function requirePython() {
  if (pythonChecked) return;
  if (!existsSync(PIPELEX_PYTHON)) {
    die(
      `cannot find the pipelex venv interpreter at ${PIPELEX_PYTHON}.\n` +
        `  These fixtures are projections of real bundles, so generating them needs pipelex\n` +
        `  as a LIBRARY - a 'pipelex' on PATH is not enough. Either check out the pipelex\n` +
        `  repo beside this one and create its venv, or set PIPELEX_PYTHON to an interpreter\n` +
        `  that has pipelex installed. Regenerating is dev-only: the committed .ts fixtures\n` +
        `  are what the stories read, so this is never needed just to run Storybook.`,
    );
  }
  let version;
  try {
    version = execFileSync(
      PIPELEX_PYTHON,
      ['-c', "import importlib.metadata as m; print(m.version('pipelex'))"],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
  } catch (error) {
    die(
      `the interpreter at ${PIPELEX_PYTHON} has no pipelex installed.` +
        (error.stderr ? `\n${error.stderr}` : ''),
    );
  }
  if (compareVersions(version, MIN_PIPELEX_VERSION) < 0) {
    die(
      `the interpreter at ${PIPELEX_PYTHON} runs pipelex ${version}; the corpus needs ` +
        `${MIN_PIPELEX_VERSION} or later.\n` +
        `  The structures state facts an older engine refuses or projects without, so a\n` +
        `  fixture generated on it would lose them. Update the sibling checkout and its venv\n` +
        `  (or point PIPELEX_PYTHON at a newer one).`,
    );
  }
  pythonChecked = true;
}

/**
 * The client both paid passes run through: the hosted API, not a CLI.
 *
 * The pipes this script runs are run the way a HOST runs them - over the API,
 * through the runtime's own SDK - so a fixture records what a product receives
 * rather than what a command on one laptop wrote to disk. What that buys is
 * not only that nothing has to be installed: a run started here is a run in
 * the org's history, on the deck the product routes to, priced the way the
 * product is priced, which is what makes a comparative pass mean something for
 * the product rather than for one machine.
 *
 * The credentials are the client's own: `PIPELEX_API_KEY` for the key,
 * `PIPELEX_BASE_URL` for the deployment. A base URL with no key is allowed
 * because a bare runner takes none, and asking for one would refuse a local
 * stack for no reason; the hosted default with no key cannot work, so it is
 * refused here rather than by a 403 on the first pipe. `pass` names the caller
 * in the refusal.
 */
async function hostedApi(pass) {
  if (!process.env.PIPELEX_API_KEY && !process.env.PIPELEX_BASE_URL) {
    die(
      `no PIPELEX_API_KEY in the environment.\n` +
        `  The ${pass} pass runs pipes on the hosted API through @pipelex/sdk, so what it\n` +
        `  needs is a Pipelex API key rather than a checkout: mint one in the app and export\n` +
        `  PIPELEX_API_KEY. Set PIPELEX_BASE_URL instead to run against a deployment of your\n` +
        `  own - a local stack, or a bare runner, which needs no key at all. Asserted up\n` +
        `  front because halfway through a paid sweep is the wrong time to learn the\n` +
        `  credentials are missing.`,
    );
  }
  const { getPipelexClient } = await import('./pipelex/client.ts');
  return getPipelexClient();
}

/** What went wrong with a run, in one line: the SDK's typed failures, then anything else. */
function describeRunError(error) {
  if (error instanceof RunFailedError) return `the run failed (${error.runId}): ${error.message}`;
  if (error instanceof RunTimeoutError) {
    return `the run timed out (${error.runId}): ${error.message}`;
  }
  if (error instanceof ApiResponseError) {
    return `the API answered ${error.status}: ${error.serverMessage ?? error.message}`;
  }
  return error instanceof Error ? error.message : String(error);
}

/** Every `<case>.slots.json` in the corpus, as case names, sorted. */
function discoverCases() {
  if (!existsSync(STRUCTURES_DIR)) return [];
  return readdirSync(STRUCTURES_DIR)
    .filter((f) => f.endsWith('.slots.json'))
    .map((f) => f.slice(0, -'.slots.json'.length))
    .sort();
}

/** Every `data/methods/<name>/case.json`, as case names, sorted. */
function discoverMethodCases() {
  if (!existsSync(METHODS_DIR)) return [];
  return readdirSync(METHODS_DIR)
    .filter((name) => existsSync(path.join(METHODS_DIR, name, 'case.json')))
    .sort();
}

/**
 * The repo-relative path of a case's authored source - what every emitted
 * module names in its header, so a reader can go from a fixture to the file
 * it was projected from. The two kinds of case live in two directories, and a
 * name is one or the other, never both (the corpus test says so).
 */
function sourcePathOf(caseName) {
  if (existsSync(path.join(METHODS_DIR, caseName, 'case.json'))) {
    return `data/methods/${caseName}/bundle.mthds`;
  }
  return `src/__stories__/_structures/${caseName}.mthds`;
}

/**
 * An authored method, read as it is.
 *
 * The bundle is taken verbatim; the only thing checked about its text is that
 * it declares a domain, since the projection is keyed by `<domain>.<code>` and
 * the heroes are named by code alone. `case.json` is validated the way a slot
 * spec is: a slip is reported against the file the author wrote.
 */
function readMethodCase(caseName) {
  const dir = path.join(METHODS_DIR, caseName);
  const bundlePath = path.join(dir, 'bundle.mthds');
  const casePath = path.join(dir, 'case.json');
  if (!existsSync(bundlePath)) die(`${caseName}: no bundle.mthds beside case.json.`);

  let spec;
  try {
    spec = JSON.parse(readFileSync(casePath, 'utf8'));
  } catch (error) {
    die(`${caseName}/case.json is not valid JSON: ${error.message}`);
  }
  const where = `data/methods/${caseName}/case.json`;
  if (typeof spec.origin !== 'string' || !/^https?:\/\//.test(spec.origin)) {
    die(`${where}: 'origin' must be the URL the bundle was copied from.`);
  }
  if (typeof spec.license !== 'string' || spec.license.length === 0) {
    die(`${where}: 'license' must name the licence the bundle is copied under.`);
  }
  if (typeof spec.title !== 'string' || spec.title.length === 0) {
    die(`${where}: 'title' must be the sidebar name of the method.`);
  }
  if (!Array.isArray(spec.heroes) || spec.heroes.length === 0) {
    die(`${where}: 'heroes' must name at least one pipe code.`);
  }
  for (const code of spec.heroes) {
    if (typeof code !== 'string' || !/^[a-z][a-z0-9_]*$/.test(code)) {
      die(`${where}: hero '${code}' is not a snake_case pipe code.`);
    }
  }

  const bundle = readFileSync(bundlePath, 'utf8');
  if (!bundle.includes(spec.origin)) {
    die(`${caseName}/bundle.mthds does not name its origin (${spec.origin}) in its header.`);
  }
  const domain = /^\s*domain\s*=\s*"([^"]+)"/m.exec(bundle)?.[1];
  if (!domain) die(`${caseName}/bundle.mthds declares no domain.`);
  for (const code of spec.heroes) {
    if (!new RegExp(`^\\s*\\[pipe\\.${code}\\]`, 'm').test(bundle)) {
      die(`${where}: hero '${code}' is not a pipe of the bundle.`);
    }
  }

  return {
    caseName,
    source: 'methods',
    domain,
    bundlePath,
    description: `${spec.title}, an authored method. Copied verbatim from ${spec.origin} (${spec.license}).`,
    heroes: spec.heroes,
    // No carriers and no run blocks: the payload pass skips it.
    pipes: [],
  };
}

/** Either kind of case by name. */
function readAnyCase(caseName) {
  return existsSync(path.join(METHODS_DIR, caseName, 'case.json'))
    ? readMethodCase(caseName)
    : readCase(caseName);
}

/**
 * Reject a slot spec the standard forbids, at AUTHORING time.
 *
 * The pairing rules are the standard's, stated in `PipeInputContract`: a marker
 * may not be combined with multiplicity (so a plural slot is always `plain`),
 * and a fixed count is always at least two, because `Concept[1]` is a way of
 * writing `Concept`. They are checked here rather than left to the engine
 * because the failure otherwise arrives as a parser error against a file the
 * author never wrote.
 */
function validateSlot(caseName, pipeCode, slot, seen) {
  const where = `${caseName}: pipe '${pipeCode}', slot '${slot.name ?? '<unnamed>'}'`;
  if (typeof slot.name !== 'string' || !/^[a-z][a-z0-9_]*$/.test(slot.name)) {
    die(`${where}: 'name' must be a snake_case identifier.`);
  }
  if (seen.has(slot.name)) die(`${where}: duplicate slot name on the same pipe.`);
  seen.add(slot.name);
  if (typeof slot.concept !== 'string' || slot.concept.length === 0) {
    die(`${where}: 'concept' must name a concept, e.g. "Text" or "Invoice".`);
  }
  if (/[[\]?!]/.test(slot.concept)) {
    die(
      `${where}: 'concept' carries a suffix (${slot.concept}). State plurality with ` +
        `'multiplicity' and a marker with 'presence'; the suffix is built from those.`,
    );
  }

  const multiplicity = slot.multiplicity ?? 'single';
  if (!MULTIPLICITIES.has(multiplicity)) {
    die(`${where}: unknown multiplicity '${multiplicity}'. One of single, variable, fixed.`);
  }
  const presence = slot.presence ?? 'plain';
  if (!PRESENCES.has(presence)) {
    die(`${where}: unknown presence '${presence}'. One of plain, optional, force.`);
  }
  if (multiplicity !== 'single' && presence !== 'plain') {
    die(
      `${where}: presence '${presence}' on a ${multiplicity} slot. The standard forbids ` +
        `combining a marker with multiplicity - a plural slot is always 'plain'.`,
    );
  }
  if (multiplicity === 'fixed') {
    if (!Number.isInteger(slot.itemCount) || slot.itemCount < 2) {
      die(
        `${where}: a fixed slot needs an integer 'itemCount' of at least 2 (got ${slot.itemCount}).`,
      );
    }
  } else if (slot.itemCount !== undefined) {
    die(`${where}: 'itemCount' applies only to a fixed slot.`);
  }
  for (const key of Object.keys(slot)) {
    if (!SLOT_KEYS.has(key)) {
      die(
        `${where}: unknown key '${key}'. A slot states its name, concept, multiplicity, ` +
          `presence and itemCount, and beside them ${SLOT_FACT_KEYS.join(', ')}.`,
      );
    }
  }
  return { ...slot, multiplicity, presence };
}

/** `Invoice`, `Invoice?`, `Invoice[]`, `Invoice[3]` - the authored slot type. */
function slotTypeExpression(slot) {
  if (slot.multiplicity === 'variable') return `${slot.concept}[]`;
  if (slot.multiplicity === 'fixed') return `${slot.concept}[${slot.itemCount}]`;
  return `${slot.concept}${PRESENCE_SUFFIX[slot.presence]}`;
}

/**
 * A slot as the carrier declares it: the plain form `"Invoice?"` when the slot
 * states nothing beyond its concept, else the expanded form, a table carrying
 * the same concept expression and the slot's facts in the order the author
 * wrote them. The two forms are the same slot when the table holds nothing
 * else, so a slot spec with no facts writes exactly what it always did.
 */
function slotDeclaration(slot) {
  const facts = Object.entries(slot).filter(([key]) => SLOT_FACT_KEYS.includes(key));
  if (facts.length === 0) return `"${slotTypeExpression(slot)}"`;
  return tomlValue({ concept: slotTypeExpression(slot), ...Object.fromEntries(facts) });
}

/**
 * The carrier pipe for one slot group.
 *
 * `PipeLLM` is the carrier because it is the pipe type whose declaration is
 * purely its inputs - nothing here is ever RUN, so the prompt is only there to
 * satisfy the reference rules, and the output is `Text` for every case because
 * no story reads it. See the three rules in this file's header.
 */
/**
 * A JSON value as TOML, inline: a scalar, an array, or an inline table.
 *
 * Most options are a flag or a number, but some operators declare their setup
 * as tables: a judge's `criteria` and `options` are maps, its `levels` a list
 * of tables, and a parallel's `branches` a list of tables naming the pipes it
 * runs. They are written inline because an option is one line of the carrier;
 * a key that is not a bare TOML key is quoted.
 */
function tomlValue(value) {
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(tomlValue).join(', ')}]`;
  if (value !== null && typeof value === 'object') {
    const members = Object.entries(value).map(
      ([key, member]) =>
        `${/^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key)} = ${tomlValue(member)}`,
    );
    return `{ ${members.join(', ')} }`;
  }
  die(
    `unsupported option value ${JSON.stringify(value)}: options are booleans, numbers, ` +
      `strings, arrays or tables of them.`,
  );
}

/**
 * The pipes a carrier runs as its branches - a `PipeParallel`'s `branches`,
 * read off its options. A controller is how a case reaches a result no single
 * operator produces, a `native.Composite` of several parts above all, and the
 * branches it names are carriers of the same case.
 */
function branchCodes(pipe) {
  const branches = pipe.options?.branches;
  if (!Array.isArray(branches)) return [];
  return branches.map((branch) => branch?.pipe).filter((code) => typeof code === 'string');
}

function synthesizeCarrier(pipe) {
  // A carrier's OUTPUT is `Text` unless the case names one. It matters now that
  // the fixtures describe outputs too: a corpus whose every pipe resolves to
  // `Text` can only ever produce one output descriptor, which describes nothing.
  const output = pipe.output ?? 'Text';
  const type = pipe.type ?? 'PipeLLM';
  const inputs = pipe.slots.map((slot) => `${slot.name} = ${slotDeclaration(slot)}`).join(', ');
  // An authored prompt is for a case that needs the pipe to DO something
  // specific when the payload pass runs it - an image generator has nothing to
  // reference, and a synthesized wall of `@slot` lines is not an instruction.
  // Everything else keeps the reference block, which is only there to satisfy
  // the three rules in this file's header.
  const prompt =
    pipe.prompt ??
    pipe.slots
      .map((slot) => (slot.presence === 'optional' ? `@?${slot.name}` : `@${slot.name}`))
      .join('\n');
  return [
    `[pipe.${pipe.code}]`,
    `type        = "${type}"`,
    `description = "Carrier pipe, synthesized by scripts/generate-fixtures.mjs - not authored."`,
    ...(inputs ? [`inputs      = { ${inputs} }`] : []),
    `output      = "${output}"`,
    // Operator options, verbatim. A carrier occasionally needs one to produce the
    // shape a story is about - `page_views = true` is what makes an extractor
    // render the page images its concept declares, which are null without it, so
    // the richest result shape in the standard would otherwise capture as half
    // empty. Kept a passthrough rather than a table: the options belong to the
    // operator, and this script has no business knowing them.
    ...Object.entries(pipe.options ?? {}).map(([key, value]) => `${key} = ${tomlValue(value)}`),
    // Only the operators that HAVE a prompt get one. An extractor reads its
    // document slot and declares none, and the pipe types are closed shapes -
    // handing one a member it does not define is a parse error, not an ignored
    // extra. The set is small and explicit rather than inferred, because
    // guessing wrong fails at capture time with a message about TOML.
    ...(PROMPTED_PIPE_TYPES.has(type) ? [`prompt      = """`, prompt, `"""`] : []),
    '',
  ].join('\n');
}

function readCase(caseName) {
  const bundlePath = path.join(STRUCTURES_DIR, `${caseName}.mthds`);
  const slotsPath = path.join(STRUCTURES_DIR, `${caseName}.slots.json`);
  if (!existsSync(bundlePath)) die(`${caseName}: no ${caseName}.mthds beside the slot spec.`);

  const structures = readFileSync(bundlePath, 'utf8');
  if (/^\s*\[pipe\./m.test(structures)) {
    die(
      `${caseName}.mthds declares a pipe. Authored bundles carry structures ONLY - ` +
        `the carrier pipes are synthesized from ${caseName}.slots.json.`,
    );
  }

  let spec;
  try {
    spec = JSON.parse(readFileSync(slotsPath, 'utf8'));
  } catch (error) {
    die(`${caseName}.slots.json is not valid JSON: ${error.message}`);
  }
  if (!Array.isArray(spec.pipes) || spec.pipes.length === 0) {
    die(`${caseName}.slots.json needs a non-empty 'pipes' array.`);
  }

  const pipes = spec.pipes.map((pipe) => {
    if (typeof pipe.code !== 'string' || !/^[a-z][a-z0-9_]*$/.test(pipe.code)) {
      die(`${caseName}: every pipe needs a snake_case 'code'.`);
    }
    const slots = Array.isArray(pipe.slots) ? pipe.slots : [];
    // A carrier normally exists to hold slots, so an empty list is an authoring
    // slip - EXCEPT for a pipe that states its own prompt, which is how a case
    // reaches an operator that takes no input at all (`PipeImgGen` is the one in
    // the corpus), and a controller that names the branches it runs, whose
    // input is whatever those branches take. Requiring one or the other is
    // what keeps the exception narrow.
    if (slots.length === 0 && typeof pipe.prompt !== 'string' && branchCodes(pipe).length === 0) {
      die(
        `${caseName}: pipe '${pipe.code}' has no slots. A pipe may only be slotless if it ` +
          `states its own 'prompt' or names the 'branches' it runs.`,
      );
    }
    if (pipe.type !== undefined && typeof pipe.type !== 'string') {
      die(`${caseName}: pipe '${pipe.code}': 'type' must be a pipe type name, e.g. "PipeImgGen".`);
    }
    if (pipe.run !== undefined && (typeof pipe.run !== 'object' || pipe.run === null)) {
      die(`${caseName}: pipe '${pipe.code}': 'run' must be an object of input values.`);
    }
    const seen = new Set();
    const validated = slots.map((slot) => validateSlot(caseName, pipe.code, slot, seen));
    for (const name of Object.keys(pipe.run ?? {})) {
      if (!seen.has(name)) {
        die(
          `${caseName}: pipe '${pipe.code}': 'run' names '${name}', which is not one of its slots.`,
        );
      }
    }
    return { ...pipe, slots: validated };
  });

  // A branch names a carrier of the same case, and a name that is not one is a
  // slip the engine would report against a file the author never wrote.
  const codes = new Set(pipes.map((pipe) => pipe.code));
  for (const pipe of pipes) {
    for (const code of branchCodes(pipe)) {
      if (!codes.has(code)) {
        die(`${caseName}: pipe '${pipe.code}' runs '${code}', which is not a pipe of the case.`);
      }
    }
  }

  // The domain the bundle declares - the first half of every `pipe_ref` the
  // builders key by, and the only way the payload pass can name its runs the
  // same way the descriptor pass names its pipes.
  const domain = /^\s*domain\s*=\s*"([^"]+)"/m.exec(structures)?.[1];
  if (!domain) die(`${caseName}.mthds declares no domain.`);

  return {
    caseName,
    source: 'structures',
    domain,
    structures,
    description: spec.description,
    pipes,
  };
}

/** Structures as authored, plus one synthesized carrier per slot group. */
function composeBundle(entry) {
  const carriers = entry.pipes.map(synthesizeCarrier).join('\n');
  return `${entry.structures.trimEnd()}\n\n${carriers}`;
}

/**
 * Project one bundle through the builders. A structures case is composed into
 * a scratch file first; an authored method is projected from its own file,
 * exactly as committed, which is the whole point of that kind of case.
 */
function dumpViews(entry) {
  const authored = entry.source === 'methods';
  const scratch = path.join(OUT_DIR, `.${entry.caseName}.composed.mthds`);
  const bundlePath = authored ? entry.bundlePath : scratch;
  if (!authored) writeFileSync(scratch, composeBundle(entry));
  try {
    const stdout = execFileSync(
      PIPELEX_PYTHON,
      [path.join(REPO, 'scripts/dump-validate-views.py'), bundlePath],
      {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: pythonEnv(),
      },
    );
    return JSON.parse(stdout);
  } catch (error) {
    const detail = error.stderr ? `\n${error.stderr}` : '';
    die(
      `${entry.caseName}: dump-validate-views.py failed on ${path.relative(REPO, bundlePath)}.${detail}` +
        (authored ? '' : `\n  The composed bundle was left there for inspection.`),
    );
  } finally {
    // Kept only on the failure path above, which exits before this runs.
    if (!authored && existsSync(scratch)) {
      try {
        execFileSync('rm', ['-f', scratch]);
      } catch {
        /* best effort */
      }
    }
  }
}

/**
 * The emitted module names the two maps and nothing else.
 *
 * A story looks its pipe up with the kernel's own `getPipeIOContract` /
 * `getPipeInputForm`, which is exactly what a consumer does - so the lookup path
 * is exercised by every story rather than bypassed by a pre-resolved export.
 *
 * The consts are ANNOTATED, not cast. A cast through `unknown` would let a
 * fixture drift out of the standard's shape silently, which is the one thing
 * generating them was supposed to prevent; an annotation makes the same drift a
 * compile error.
 */
function emitModule(entry, views) {
  const pipeRefs = Object.keys(views.input_form).sort();
  const authored = entry.source === 'methods';
  const header = [
    '/**',
    ` * Generated from ${sourcePathOf(entry.caseName)} - DO NOT EDIT.`,
    ' *',
    entry.description ? ` * ${entry.description}` : null,
    entry.description ? ' *' : null,
    ...(authored
      ? [
          " * Regenerate with `make fixtures`. The pipes below are the author's own,",
          ' * projected from the bundle exactly as committed: nothing is synthesized.',
          ' * See scripts/generate-fixtures.mjs.',
        ]
      : [
          ' * Regenerate with `make fixtures`. The pipes below are synthesized carriers:',
          ' * the authored bundle declares structures only. See scripts/generate-fixtures.mjs.',
        ]),
    ' */',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const body = [
    header,
    "import type { InputForm, OutputForm } from 'mthds/protocol';",
    "import type { PipeIOContracts } from '../../core';",
    '',
    `/** Every pipe_ref this case projects, in sorted order. */`,
    `export const PIPE_REFS = ${JSON.stringify(pipeRefs)} as const;`,
    '',
    `export const CONTRACTS: PipeIOContracts = ${JSON.stringify(views.pipe_io_contracts, null, 2)};`,
    '',
    `export const INPUT_FORM: InputForm = ${JSON.stringify(views.input_form, null, 2)};`,
    '',
    '/**',
    ' * The output half - a standard artifact, keyed by the same pipe_ref set as the',
    ' * two above because all three builders iterate one pipe sequence. The payload',
    ' * SCHEMA is not here: it rides `CONTRACTS[ref].output.json_schema`, where the',
    ' * standard puts it, beside the input schemas.',
    ' */',
    `export const OUTPUT_FORM: OutputForm = ${JSON.stringify(views.output_form, null, 2)};`,
    '',
    '/**',
    ' * What the author wrote about each pipe - its `description` - and about the',
    " * bundle. No validate artifact carries either, and an authored method's brief",
    " * opens with the pipe's: it is what a host would have. On a structures case",
    " * every entry is the synthesized carrier's line, and the hero states its own.",
    ' */',
    `export const PIPE_DESCRIPTIONS: Record<string, string> = ${JSON.stringify(views.pipe_descriptions, null, 2)};`,
    '',
    `export const DOMAIN_DESCRIPTION: string | null = ${JSON.stringify(views.domain_description ?? null)};`,
    '',
  ].join('\n');

  return body;
}

/**
 * A resolver's URL, dropped; an address the content came in with, kept.
 *
 * A file-bearing result carries two URLs: `url`, the durable one, and
 * `public_url`, which is whatever the storage behind the run answered when
 * asked for a link to it AT THAT MOMENT. When `url` is a `pipelex-storage://`
 * reference, that answer is a fact about one deployment on one day rather than
 * about the run - a presigned link that expires, naming the deployment's
 * bucket; on a laptop, an absolute path into somebody's home directory - and it
 * resolves nowhere else, so it is dropped. What remains is the reference, which
 * is exactly what a host with no storage resolver sees, and that is what makes
 * the redaction honest rather than merely tidy.
 *
 * When `url` is itself an `http(s)` address - a document the pipe was handed,
 * or one a search found - `public_url` restates it, and it is kept as it came.
 */
function redactResolvedUrls(value) {
  if (Array.isArray(value)) return value.map(redactResolvedUrls);
  if (value === null || typeof value !== 'object') return value;
  const addressed = typeof value.url === 'string' && /^https?:/i.test(value.url);
  const out = {};
  for (const [key, member] of Object.entries(value)) {
    out[key] =
      key === 'public_url' && typeof member === 'string' && !addressed
        ? null
        : redactResolvedUrls(member);
  }
  return out;
}

/**
 * Refuse a file input the runtime cannot reach, at authoring time.
 *
 * The run happens on the hosted API, which cannot read this machine's disk,
 * so a file-bearing input is authored as an ADDRESS the runtime can fetch -
 * `{"url": "https://..."}` on a public host, as the corpus's own extraction
 * PDF is. A bare relative path (`data/inputs/thing.pdf`) was the spelling when
 * the pipes ran through a local CLI, and it would now fail on the runner with
 * a message about a file it never had; better to say so here, before a paid
 * sweep starts. Anything carrying a scheme (`https:`, `pipelex-storage:`,
 * `data:`) is already an address and is passed through untouched.
 */
function assertAddressableInputs(pipeRef, value, at = 'inputs') {
  if (Array.isArray(value)) {
    value.forEach((member, index) => assertAddressableInputs(pipeRef, member, `${at}[${index}]`));
    return;
  }
  if (value === null || typeof value !== 'object') return;
  for (const [key, member] of Object.entries(value)) {
    if (key === 'url' && typeof member === 'string' && !/^[a-z][a-z0-9+.-]*:/i.test(member)) {
      die(
        `${pipeRef}: ${at}.url is '${member}', a local path. The payload pass runs on the\n` +
          `  hosted API, which cannot read this machine's disk: author a URL the runtime can\n` +
          `  fetch - a public https address - the way the corpus's own extraction PDF is.`,
      );
    }
    assertAddressableInputs(pipeRef, member, `${at}.${key}`);
  }
}

/**
 * The poll heartbeat: the first poll says the run was accepted; the rest are
 * a heartbeat, and a line per poll over a minute of running is a wall of them.
 */
function heartbeat({ attempt, elapsedMs }) {
  if (attempt === 1 || attempt % 5 === 0) {
    process.stdout.write(`    running, ${Math.round(elapsedMs / 1000)}s…\n`);
  }
}

/**
 * One run on the API: the bundle and the inputs out, the run's results back.
 *
 * `startAndWaitForResult` picks the path from the server's own `/v1/version`
 * handshake: the durable start-and-poll against the hosted API, the blocking
 * execute against a bare runner. The durable one is what these passes need -
 * extracting a document or designing a page takes tens of seconds and the
 * hosted gateway closes a synchronous request long before that - and it is
 * the path a product takes for the same reason. A failure is fatal, named by
 * the SDK's typed errors, because a sweep that skipped a pipe would commit a
 * module with a hole in it.
 */
async function runOnApi(api, label, request) {
  try {
    return await api.startAndWaitForResult(request, { onPoll: heartbeat });
  } catch (error) {
    die(`${label}: ${describeRunError(error)}`);
  }
}

/**
 * Run one pipe for real and return what it produced.
 *
 * `main_stuff` is the run's own answer - the runner's `main_stuff.json`,
 * relayed by the hosted results route exactly as the runtime wrote it, not a
 * re-serialization of it by this script. Reading what the runtime wrote is
 * what keeps the fixture a record of the shipped behaviour: if the runtime
 * changes how it serializes a date, the next sweep says so.
 */
async function runPipe(api, entry, bundle, pipe) {
  const pipeRef = `${entry.domain}.${pipe.code}`;
  const inputs = pipe.run && Object.keys(pipe.run).length > 0 ? pipe.run : undefined;
  if (inputs) assertAddressableInputs(pipeRef, inputs);
  const results = await runOnApi(api, pipeRef, {
    mthds_contents: [bundle],
    pipe_code: pipe.code,
    ...(inputs ? { inputs } : {}),
  });
  if (results.main_stuff === undefined || results.main_stuff === null) {
    die(`${pipeRef}: the run came back with no main_stuff (run ${results.pipeline_run_id}).`);
  }
  return {
    payload: redactResolvedUrls(results.main_stuff),
    runId: results.pipeline_run_id,
    cost: runCost(results),
  };
}

/**
 * The payload module for one case: `pipe_ref` -> what that pipe produced.
 *
 * `readFrom` names the payloads this pass did not buy: `pipe_ref` -> the run
 * each was read from and what that run was, taken in by `--read-run`. It is
 * written into the module, so a re-emit and a sweep carry it, and a re-run of
 * the pipe by name (`--pipe`) drops its entry.
 */
function emitPayloads(entry, payloads, readFrom = {}) {
  const pipeRefs = Object.keys(payloads).sort();
  const read = Object.keys(readFrom)
    .filter((pipeRef) => pipeRef in payloads)
    .sort();
  const readNote =
    read.length === 0
      ? []
      : [
          ' *',
          ' * **Read, not run.** The payloads `READ_FROM` names were not bought by this',
          " * pass: each is the `main_stuff` of a run made elsewhere, read from that run's",
          ' * saved results with the `--read-run` command of scripts/generate-fixtures.mjs',
          ' * and taken in through the same edit. `READ_FROM` says which run, and what it',
          ' * was. A sweep keeps them as they are: only `make fixtures-runs ONLY=<case>',
          ' * PIPE=<code>` buys the pipe again, and drops its entry.',
        ];
  const readExport =
    read.length === 0
      ? []
      : [
          '/** The payloads read from a run rather than run by this pass: the run, and what it was. */',
          `export const READ_FROM: Record<string, { run: string; note: string }> = ${JSON.stringify(
            Object.fromEntries(read.map((pipeRef) => [pipeRef, readFrom[pipeRef]])),
            null,
            2,
          )};`,
          '',
        ];
  return [
    '/**',
    ` * Real payloads from real runs of ${sourcePathOf(entry.caseName)} - DO NOT EDIT.`,
    ' *',
    ' * Regenerate with `make fixtures-runs`, which runs each pipe on the hosted API',
    ' * through `@pipelex/sdk` and copies back the `main_stuff` the run returned. This',
    ' * costs inference budget, which is why it is its own target.',
    ' *',
    ' * **A payload is the one fixture no projection can produce.** Everything else',
    ' * in `_generated/` is derived from what a pipe DECLARES; this is derived from',
    ' * what running it returned, and the difference is not academic. Two shapes here',
    ' * are invisible from every descriptor and were both written wrong by hand',
    ' * before a real run corrected them. Which shape arrives depends on whether the',
    ' * runner could HYDRATE the content - a native concept it can, a structure the',
    ' * bundle defines the hosted worker cannot, and renders raw instead: hydrated, a',
    " * `date` inside a structure arrives in the serializer's typed envelope",
    ' * (`{date, __class__, __module__}`) and a plural result in the `{items}`',
    ' * envelope; raw, the date is a plain ISO string and the plural a bare array.',
    ' * Only a run shows which, and the corpus holds both.',
    ' *',
    " * The one edit the generator makes is to drop a storage reference's `public_url`:",
    ' * that is the link one deployment answered on one day - presigned, expiring,',
    ' * naming its bucket - and it resolves nowhere else. See `redactResolvedUrls` in',
    ' * the generator.',
    ...readNote,
    ' */',
    '',
    `/** Every pipe_ref that was run for this case, in sorted order. */`,
    `export const RUN_PIPE_REFS = ${JSON.stringify(pipeRefs)} as const;`,
    '',
    ...readExport,
    `export const PAYLOADS: Record<string, unknown> = ${JSON.stringify(payloads, null, 2)};`,
    '',
  ].join('\n');
}

/**
 * The pipes of a case the payload pass runs: each with a `run` block, a prompt
 * of its own or branches it names, less the branches a controller runs.
 */
function runnablePipes(entry) {
  // A branch runs through the controller that names it, and running it on
  // its own as well would buy a payload no story reads; the controller runs
  // with no inputs of its own, as a slotless operator with a prompt does.
  const branches = new Set(entry.pipes.flatMap(branchCodes));
  return entry.pipes.filter(
    (pipe) =>
      (pipe.run !== undefined || pipe.prompt || branchCodes(pipe).length > 0) &&
      !branches.has(pipe.code),
  );
}

/** A committed payloads module's payloads and its `READ_FROM`, or none. */
async function loadPayloadsModule(outPath) {
  if (!existsSync(outPath)) return { payloads: {}, readFrom: {} };
  // Under tsx, which is what lets a pass import a committed module.
  const loaded = await import(pathToFileURL(outPath).href);
  return { payloads: { ...loaded.PAYLOADS }, readFrom: { ...(loaded.READ_FROM ?? {}) } };
}

/**
 * The READ-RUN command: one pipe's payload taken from a run's saved results
 * rather than bought again.
 *
 * A run made elsewhere (a carrier run by hand on the hosted API, a run a review
 * walked) may already hold the payload a story wants, and buying it again would
 * spend inference on an answer that is on disk. `<results.json>` is the hosted
 * results route's answer as it was saved, `pipeline_run_id` and `main_stuff`
 * among it; its `main_stuff` goes into the case's module through the same edit
 * a sweep makes, merged as `--pipe` merges, and `--note` says what the run was,
 * which the module keeps in `READ_FROM` beside the run's id. The pipe has to be
 * one the payload pass would run, so the module never carries a pipe the case
 * does not run. Nothing is run, and nothing is spent.
 */
async function readRunPayload(args) {
  const option = (name) => {
    const at = args.indexOf(name);
    return at === -1 ? undefined : args[at + 1];
  };
  const file = option('--read-run');
  const caseName = option('--only');
  const pipeCode = option('--pipe');
  const note = option('--note')?.trim();
  if (!file || !caseName || !pipeCode || !note) {
    die('--read-run needs <results.json> --only <case> --pipe <code> --note "<what the run was>".');
  }
  if (!existsSync(file)) die(`no such file: ${file}`);
  const entry = readAnyCase(caseName);
  // An authored method runs nowhere in this pass - its runs leave the page,
  // through the hosted API - so a run of one of its heroes is read in rather
  // than bought: the one way an authored method's result page gets a payload.
  const readable =
    entry.source === 'methods' ? entry.heroes : runnablePipes(entry).map((pipe) => pipe.code);
  if (!readable.includes(pipeCode)) {
    die(`no runnable pipe or hero '${pipeCode}' in ${caseName}.`);
  }
  let results;
  try {
    results = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    die(`${file} is not JSON: ${error?.message ?? error}`);
  }
  const run = results?.pipeline_run_id;
  if (typeof run !== 'string' || run === '') {
    die(`${file} names no pipeline_run_id: it is not a run's saved results.`);
  }
  if (results.main_stuff === undefined || results.main_stuff === null) {
    die(`${file} holds no main_stuff (run ${run}).`);
  }
  const outPath = path.join(OUT_DIR, `${caseName}.payloads.ts`);
  const { payloads, readFrom } = await loadPayloadsModule(outPath);
  const pipeRef = `${entry.domain}.${pipeCode}`;
  payloads[pipeRef] = redactResolvedUrls(results.main_stuff);
  readFrom[pipeRef] = { run, note };
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(outPath, emitPayloads(entry, payloads, readFrom));
  execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'ignore', cwd: REPO });
  process.stdout.write(
    `  ${caseName}: ${pipeCode} read from run ${run} -> ${path.relative(REPO, outPath)}\n`,
  );
}

/**
 * The payload pass: run every pipe that declares a `run` block, per case.
 *
 * `--pipe <code>` narrows a case to ONE pipe and merges what came back into the
 * case's committed module, in place of that pipe's previous payload and
 * nothing else. It exists because a sweep is sequential and fatal on the first
 * failure: a run that hangs on the tenth pipe of a case would otherwise cost
 * the nine before it a second time, and a payload that came back odd can be
 * re-bought alone. That only holds because the module is written after EVERY
 * run rather than after the case: a failure exits the process, and a payload
 * held in memory alone would be gone with it - which is exactly what an
 * earlier version of this pass did, so the recovery it advertised had nothing
 * to recover from. The module has to exist already - a first capture is the
 * whole case, so the module never carries a pipe the case does not run.
 *
 * **A sweep never buys a payload that was read.** A pipe the case's
 * `READ_FROM` names holds a run chosen for what it shows, taken in by
 * `--read-run`, and a sweep that bought it again would replace that run with
 * whatever the provider answers that day - which need not show it any more
 * (the search case's page listed twice, once the runtime deduplicates a
 * search's sources), turning the tests and stories built on it red. So a sweep,
 * with or without `--only`, passes over such a pipe, says so and keeps its
 * payload and its note; only `--pipe` naming it buys it again, and drops the
 * note.
 *
 * `dryRun` lists what the pass would run and what it would keep, and stops
 * there: it asks for no credentials, contacts nothing and writes nothing.
 */
async function generatePayloads(cases, pipeCode, { dryRun = false } = {}) {
  const api = dryRun ? undefined : await hostedApi('payload');
  if (dryRun) {
    process.stdout.write(
      'generate-fixtures: a dry run of the payload pass - nothing is run or written.\n',
    );
  }
  let matched = false;
  for (const caseName of cases) {
    // An authored method has no carriers and no `run` block - its runs leave
    // the page, through the hosted API - so it falls out here on its own.
    const entry = readAnyCase(caseName);
    const runnable = runnablePipes(entry).filter((pipe) => !pipeCode || pipe.code === pipeCode);
    if (runnable.length === 0) continue;
    matched = true;

    const outPath = path.join(OUT_DIR, `${caseName}.payloads.ts`);
    const committed = await loadPayloadsModule(outPath);
    const refOf = (pipe) => `${entry.domain}.${pipe.code}`;
    // Read rather than run, and not named: kept as committed.
    const kept = pipeCode ? [] : runnable.filter((pipe) => refOf(pipe) in committed.readFrom);
    const toRun = runnable.filter((pipe) => !kept.includes(pipe));
    let payloads = {};
    // A payload read from a run, by `--read-run`, keeps its note until `--pipe`
    // buys that pipe again; a sweep keeps both (see above).
    let readFrom = {};
    if (pipeCode) {
      if (!existsSync(outPath)) {
        die(
          `${caseName}: no ${path.relative(REPO, outPath)} to put ${pipeCode} into. A first\n` +
            `  capture is the whole case - run it without --pipe.`,
        );
      }
      ({ payloads, readFrom } = committed);
    }
    for (const pipe of kept) {
      payloads[refOf(pipe)] = committed.payloads[refOf(pipe)];
      readFrom[refOf(pipe)] = committed.readFrom[refOf(pipe)];
      process.stdout.write(
        `  ${caseName}: keeping ${pipe.code}, read from run ${committed.readFrom[refOf(pipe)].run}` +
          ` - ONLY=${caseName} PIPE=${pipe.code} buys it again\n`,
      );
    }
    if (dryRun) {
      for (const pipe of toRun) process.stdout.write(`  ${caseName}: would run ${pipe.code}\n`);
      continue;
    }
    // Nothing left to buy: the module stays as it is.
    if (toRun.length === 0) continue;

    // The bundle travels as TEXT, so nothing is written to disk on the way: no
    // temporary directory, no inputs file, no run directory to read back.
    const bundle = composeBundle(entry);
    const costs = [];
    for (const pipe of toRun) {
      process.stdout.write(`  ${caseName}: running ${pipe.code}…\n`);
      const { payload, runId, cost } = await runPipe(api, entry, bundle, pipe);
      payloads[`${entry.domain}.${pipe.code}`] = payload;
      delete readFrom[`${entry.domain}.${pipe.code}`];
      costs.push(cost);
      // On disk as soon as it is paid for: the next pipe may die, and it
      // takes the process with it. Formatted on the way out, like every other
      // emitted module: the format gate reads these files and the emitter
      // writes JSON, not prettier's TS.
      writeFileSync(outPath, emitPayloads(entry, payloads, readFrom));
      execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'ignore', cwd: REPO });
      process.stdout.write(
        `    ${pipe.code}${cost === undefined ? '' : ` - $${cost.toFixed(4)}`} - run ${runId}\n`,
      );
    }
    // A case total only when every run was priced: an unpriced run is not a
    // free one, and a sum that silently counted it as $0 would say it was.
    const spent = costs.every((cost) => typeof cost === 'number')
      ? ` - $${costs.reduce((total, cost) => total + cost, 0).toFixed(4)}`
      : '';
    process.stdout.write(
      `  ${caseName}: ${toRun.length} run${toRun.length === 1 ? '' : 's'}${spent} -> ` +
        `${path.relative(REPO, outPath)}\n`,
    );
  }
  if (pipeCode && !matched) {
    die(`no runnable pipe '${pipeCode}' in ${cases.join(', ')}.`);
  }
}

/**
 * ## The generative passes: briefs, specs, and taking in another producer's spec
 *
 * The three below are about the GENERATIVE layer rather than the descriptors,
 * and they import TypeScript straight from `src/` - which node cannot resolve
 * on its own, since those imports are extensionless - so the Makefile runs
 * them under tsx.
 */

/** The generative layer's modules, imported once for either pass. Runs under tsx. */
async function loadGenerative() {
  const [
    heroes,
    brief,
    catalog,
    designer,
    hash,
    state,
    stream,
    validate,
    fixture,
    core,
    run,
    fits,
  ] = await Promise.all([
    import('../src/__stories__/heroes.ts'),
    import('../src/generative/brief.ts'),
    import('../src/generative/catalog.ts'),
    import('../src/generative/designer-catalog.ts'),
    import('../src/generative/prompt-hash.ts'),
    import('../src/generative/state.ts'),
    import('../src/generative/stream.ts'),
    import('../src/generative/validate.ts'),
    import('../src/generative/fixture.ts'),
    import('../src/core/index.ts'),
    import('../src/generative/designer-run.ts'),
    import('../src/generative/layout-fits.ts'),
  ]);
  return {
    ...run,
    ...fits,
    ...heroes,
    ...brief,
    ...catalog,
    ...designer,
    ...hash,
    ...state,
    ...stream,
    ...validate,
    ...fixture,
    core,
  };
}

/** The first twelve hex digits of the SHA-256 of the prompt's subject - what a fixture is stamped with. */
function promptHashOf(subject) {
  return createHash('sha256').update(subject, 'utf8').digest('hex').slice(0, 12);
}

/**
 * The prompt every pass here writes against - the designer method's text and
 * the catalog it is handed as data - with its hash, checked against the pin
 * the entry ships.
 *
 * The pin is what a host compares a stored layout with, and it is a constant
 * rather than a computation so the entry stays importable from a browser. That
 * makes it something a prompt change can leave behind - and a pass that
 * stamped fixtures with a freshly computed hash while the entry still shipped
 * the old one would write a corpus the entry then refuses to render. So the
 * disagreement is fatal here rather than silent: run the unit suite, take the
 * hash it reports, and update the pin.
 */
function currentPrompt(g) {
  const method = readFileSync(DESIGNER_BUNDLE, 'utf8');
  const hash = promptHashOf(g.promptHashSubject(method));
  if (hash !== g.PROMPT_HASH) {
    die(
      `the method and the catalog hash to ${hash}, and src/generative/prompt-hash.ts pins ${g.PROMPT_HASH}.\n` +
        `  Update the pin to ${hash} with \`make prompt-hash\`, then run this pass again - a fixture\n` +
        `  stamped with a hash the entry does not ship is one no host will render.`,
    );
  }
  return { method, hash };
}

/**
 * The PROMPT PIN pass: move `PROMPT_HASH` to what the method and the catalog
 * hash to now.
 *
 * The pin is a derived fact the entry has to carry as a constant - it stays
 * importable from a browser, so it can hash nothing itself - and every edit to
 * the method's text moves it. Doing that by hand between two edits of a prompt
 * is busywork, so this pass reads the method, builds the catalog, hashes the
 * pair and rewrites the one line. Free and offline; it runs under tsx only
 * because the catalog is built from `src/`.
 *
 * It touches no fixture, so it cannot make a stale capture look current: the
 * corpus test still holds every stamp to the pin, and `METHOD_WIP=1` is what
 * lets that wait while the method is being worked on.
 */
async function pinPromptHash() {
  const g = await loadGenerative();
  const method = readFileSync(DESIGNER_BUNDLE, 'utf8');
  const hash = promptHashOf(g.promptHashSubject(method));
  const file = path.join(REPO, 'src/generative/prompt-hash.ts');
  const source = readFileSync(file, 'utf8');
  const PIN = /^export const PROMPT_HASH = '([0-9a-f]{12})';$/m;
  const found = PIN.exec(source);
  if (!found) {
    die(`src/generative/prompt-hash.ts: no \`export const PROMPT_HASH = '…'\` line to move.`);
  }
  if (found[1] === hash) {
    process.stdout.write(`  PROMPT_HASH is current at ${hash}\n`);
    return;
  }
  writeFileSync(file, source.replace(PIN, `export const PROMPT_HASH = '${hash}';`));
  process.stdout.write(`  PROMPT_HASH ${found[1]} -> ${hash}  (src/generative/prompt-hash.ts)\n`);
  process.stdout.write(
    '  The captured layouts are stamped with the older hash until `make fixtures-specs` re-runs\n' +
      '  them. Until it does, `METHOD_WIP=1 npx vitest run src/__stories__/__tests__/generative.test.ts`\n' +
      '  says so instead of failing on it.\n',
  );
}

/**
 * The variants of a hero this pass designs (`variantsOf`): each of its frames,
 * a whole product page with no shell, and a moment of a host's
 * compose-then-result app in the corpus shell. One brief file and one capture
 * per variant; `FRAME=` narrows a pass to some of them, as `selectVariants`
 * reads it, and a frame that is not one stops the pass before anything is
 * spent.
 */
function variantsOf(hero, g) {
  try {
    return g.selectVariants(g.variantsOf(hero), {
      frame: process.env.FRAME,
    });
  } catch (error) {
    die(error.message);
  }
}

/**
 * One hero's brief, as DATA: the `generative.Brief` value the designer method
 * takes, built from the committed descriptors and, on the result side, the
 * committed payload loaded into the result tree. The method lays it out
 * itself (its `render_brief` stage); nothing here writes a sentence of it.
 */
async function heroBrief(hero, g, variant = { frame: 'page' }) {
  const pipeRef = g.pipeRefOf(hero);
  const fixtures = await import(`../src/__stories__/_generated/${hero.caseName}.ts`);
  const contract = g.core.getPipeIOContract(fixtures.CONTRACTS, hero.domain, hero.pipeCode);
  if (!contract)
    throw new Error(
      `${pipeRef}: no contract in the generated fixtures. Run \`make fixtures\` first.`,
    );
  // The hero's own summary, or - on an authored method - the pipe's description
  // as the author wrote it, off the generated module.
  const description = g.heroSummary(hero, fixtures);
  if (hero.side === 'input') {
    const descriptor = g.core.getPipeInputForm(fixtures.INPUT_FORM, hero.domain, hero.pipeCode);
    if (!descriptor) throw new Error(`${pipeRef}: no input descriptor.`);
    const fields = g.core.buildRunFields(descriptor, contract.inputs);
    // An authored method has a name a host would list it by - the case's
    // title; a synthesized carrier has none, and its brief names no product.
    const name = hero.source === 'methods' ? hero.title : undefined;
    // A composer says what one run gives back, read off the result's descriptor.
    const output = g.core.getPipeOutputForm(fixtures.OUTPUT_FORM ?? {}, hero.domain, hero.pipeCode);
    const result = output
      ? g.core.buildResultField(output, contract.output.json_schema)
      : undefined;
    return g.inputBrief({ pipeRef, description, name }, fields, {
      frame: variant.frame,
      shell: variant.shell,
      result,
    });
  }
  const descriptor = g.core.getPipeOutputForm(fixtures.OUTPUT_FORM, hero.domain, hero.pipeCode);
  if (!descriptor) throw new Error(`${pipeRef}: no output descriptor.`);
  const field = g.core.buildResultField(descriptor, contract.output.json_schema);
  const { PAYLOADS } = await import(`../src/__stories__/_generated/${hero.caseName}.payloads.ts`);
  if (!(pipeRef in PAYLOADS))
    throw new Error(`${pipeRef}: no payload. Run \`make fixtures-runs\` first.`);
  return g.resultBrief(
    { pipeRef, description },
    field,
    g.payloadToState(field, PAYLOADS[pipeRef]),
    {
      frame: variant.frame,
      shell: variant.shell,
    },
  );
}

/** What a hero's layouts are checked against: its side's half of the descriptor. */
async function heroDescriptor(hero, g) {
  const fixtures = await import(`../src/__stories__/_generated/${hero.caseName}.ts`);
  const contract = g.core.getPipeIOContract(fixtures.CONTRACTS, hero.domain, hero.pipeCode);
  if (hero.side === 'input') {
    const descriptor = g.core.getPipeInputForm(fixtures.INPUT_FORM, hero.domain, hero.pipeCode);
    return { inputs: g.core.buildRunFields(descriptor, contract.inputs) };
  }
  const descriptor = g.core.getPipeOutputForm(fixtures.OUTPUT_FORM, hero.domain, hero.pipeCode);
  return { result: g.core.buildResultField(descriptor, contract.output.json_schema) };
}

const BRIEFS_DIR = path.join(REPO, 'data/briefs');

/**
 * `data/briefs/<key>.md`, repo-relative - the provenance a spec fixture names:
 * `<pipeRef>.md` for a whole page, `<pipeRef>.<frame>.md` for a moment of a
 * host's app (`briefKey`).
 */
function briefRelPath(key) {
  return path.relative(REPO, path.join(BRIEFS_DIR, `${key}.md`));
}

/**
 * The line that ends the laid-out brief in a brief file; the data follows it.
 * An HTML comment and not a Markdown rule, because the text above it is the
 * template's rendering of what the descriptor states - a description flows
 * into its path line as written, newlines and all - so a bare `---` is a line
 * the brief itself can hold, and the record was once cut short at the first
 * one. The data below it is JSON, whose strings escape their newlines, so no
 * line after the separator can spell it: the LAST such line is the separator.
 */
const BRIEF_DATA_SEPARATOR =
  '<!-- The laid-out brief ends here. Below: the data it was rendered from. -->';

/**
 * The briefs laid out by the method's own `render_brief` stage, offline: one
 * boot of pipelex as a library, the bundle loaded once, the template run once
 * per brief. The brief a model reads is the METHOD'S rendering of the data
 * this repo builds - the wording is in `methods/layout-design.mthds` and
 * nowhere here - so the record on disk has to be that rendering and not an
 * imitation of it, which is why this goes through the runtime's own
 * preprocessor and Jinja2 environment, and why `make briefs` needs the
 * sibling checkout's interpreter as the descriptor pass does. Keyed by pipe
 * ref in and out; calls no model.
 */
function renderBriefs(briefs) {
  requirePython();
  try {
    const stdout = execFileSync(
      PIPELEX_PYTHON,
      [path.join(REPO, 'scripts/render-briefs.py'), DESIGNER_BUNDLE_DIR],
      {
        input: JSON.stringify(briefs),
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['pipe', 'pipe', 'pipe'],
        env: pythonEnv({ PIPELEX_NO_DECK_NOTICE: '1' }),
      },
    );
    return JSON.parse(stdout);
  } catch (error) {
    const detail = error.stderr ? `\n${error.stderr}` : '';
    die(`render-briefs.py failed over ${path.relative(REPO, DESIGNER_BUNDLE_DIR)}.${detail}`);
  }
}

/**
 * One brief file: the hero's brief as the method laid it out, then the brief
 * as data and the catalog as data - the two structured inputs the designer
 * method was handed, verbatim - and the hash of the method with the catalog.
 * The method's text is not copied in - it is the committed file the header
 * names, and the prompt a producer reads is that file over this data.
 */
function writeBrief(key, text, brief, catalog, hash) {
  const outPath = path.join(BRIEFS_DIR, `${key}.md`);
  const method = path.relative(REPO, DESIGNER_BUNDLE);
  writeFileSync(
    outPath,
    [
      `<!-- Generated by \`make briefs\` from the committed fixtures - DO NOT EDIT. Prompt hash: ${hash} -->`,
      '',
      text.trimEnd(),
      '',
      BRIEF_DATA_SEPARATOR,
      '',
      `# Brief (prompt hash \`${hash}\`)`,
      '',
      `The \`brief\` input the designer method receives, verbatim, as \`inputBrief\` or \`resultBrief\` builds it from the descriptor. The text above is the method's own \`render_brief\` stage laid over this data - every sentence of it is in \`${method}\`, which is the prompt; the hash covers the method with the catalog.`,
      '',
      '```json',
      JSON.stringify(brief, null, 2),
      '```',
      '',
      `# Catalog (prompt hash \`${hash}\`)`,
      '',
      `The \`catalog\` input the designer method receives, verbatim, as \`designerCatalog({ frame })\` builds it for this brief's frame. The method lays this data out too; the hash covers the method with every frame's catalog.`,
      '',
      '```json',
      JSON.stringify(catalog, null, 2),
      '```',
      '',
    ].join('\n'),
  );
  process.stdout.write(`  ${key} -> ${path.relative(REPO, outPath)}\n`);
}

/**
 * The brief on disk, as `make briefs` wrote it: the hash its header carries,
 * and the text the method laid out, up to the separator the data follows.
 * The specs pass reads it before a run, to refuse a sweep over a stale
 * record, and after one, to hold the record to what the model actually saw.
 */
function committedBrief(key) {
  const file = path.join(BRIEFS_DIR, `${key}.md`);
  if (!existsSync(file)) return undefined;
  const source = readFileSync(file, 'utf8');
  const hash = /Prompt hash: ([0-9a-f]{12})/.exec(source.split('\n')[0])?.[1];
  const start = source.indexOf('\n\n') + 2;
  const end = source.lastIndexOf(`\n${BRIEF_DATA_SEPARATOR}\n`);
  if (end < start) {
    die(
      `${path.relative(REPO, file)} has no line separating the brief from its data.\n` +
        '  Run `make briefs`: the record is read up to that line, and a file without one was not written by it.',
    );
  }
  return { hash, text: source.slice(start, end).trimEnd() };
}

/**
 * The BRIEFS pass: the generative layer's view of each hero, written down.
 *
 * For each hero, the brief is built as data from the committed descriptors
 * (and, on the result side, the committed payload loaded into the result
 * tree), laid out by the method's own template through the local runtime,
 * and written under `data/briefs/` beside that data, the catalog
 * data and the prompt hash. That file, with the method it names, is the
 * record of exactly what a producer was given - the artifacts every spec is
 * produced from - and it is what the `brief` field of a spec fixture points at.
 *
 * The pass is free: it reads committed files and calls no model. It needs the
 * sibling checkout's interpreter, as the descriptor pass does, because the
 * template is run by the runtime and imitated by nothing.
 */
async function generateBriefs() {
  const g = await loadGenerative();
  const { hash } = currentPrompt(g);
  const briefs = {};
  const frameOf = {};
  for (const hero of g.HEROES) {
    for (const variant of variantsOf(hero, g)) {
      const key = g.briefKey(hero, variant);
      if (key in briefs) die(`${key}: two heroes share a brief; give one of them its own frames.`);
      briefs[key] = await heroBrief(hero, g, variant).catch((error) => die(error.message));
      frameOf[key] = variant.frame;
    }
  }
  const rendered = renderBriefs(briefs);
  mkdirSync(BRIEFS_DIR, { recursive: true });
  for (const key of Object.keys(briefs)) {
    if (typeof rendered[key] !== 'string') die(`${key}: the method laid out no brief.`);
    writeBrief(key, rendered[key], briefs[key], g.designerCatalog({ frame: frameOf[key] }), hash);
  }
}

const DESIGNER_BUNDLE = path.join(REPO, 'methods/layout-design.mthds');
/** The bundle's directory - its whole closure, which is what the call site and the renderer load. */
const DESIGNER_BUNDLE_DIR = path.join(REPO, 'methods');

/** Who may be recorded as a spec's producer. Mirrors `Producer` in src/generative/fixture.ts. */
const PRODUCERS = new Set(['pipelex-method', 'claude-code-subagent', 'claude-code-session']);

/** A creative seed: random, and long enough to have runs, rare characters and numbers to read. */
function randomSeed() {
  return randomBytes(30).toString('base64url').replace(/[-_]/g, '').slice(0, 32);
}

/** The committed fixtures of one case, as a list; empty when the module does not exist yet. */
async function loadSpecs(caseName) {
  if (!existsSync(path.join(OUT_DIR, `${caseName}.specs.ts`))) return [];
  const mod = await import(`../src/__stories__/_generated/${caseName}.specs.ts`);
  return Array.isArray(mod.SPECS) ? [...mod.SPECS] : [];
}

/** Replace the fixture with the same pipe ref and id, or add it. */
function storeFixture(g, list, fixture) {
  const id = g.fixtureId(fixture);
  const kept = list.filter(
    (entry) => !(entry.pipeRef === fixture.pipeRef && g.fixtureId(entry) === id),
  );
  return [...kept, fixture];
}

/** Where a refused text is kept for reading, beside the briefs: never in the fixture. */
function keepRejected(key, id, jsonl, suffix = 'rejected') {
  mkdirSync(BRIEFS_DIR, { recursive: true });
  const rejectedPath = path.join(BRIEFS_DIR, `${key}.${id}.${suffix}.jsonl`);
  writeFileSync(rejectedPath, jsonl);
  return path.relative(REPO, rejectedPath);
}

/**
 * Everything the checks find wrong with a layout written for `frame` over
 * `descriptor`: the frame catalog's verdict, then the fit (`layoutCheck`), and
 * whether the checks themselves failed on it. A text that does not even
 * compile is one problem, in the parser's words.
 */
function checkProblems(g, jsonl, check) {
  let spec;
  try {
    spec = g.specFromJsonl(jsonl);
  } catch (error) {
    return {
      problems: [`the text does not compile to a spec: ${error.message}`],
      checksFailed: false,
    };
  }
  return { spec, ...g.layoutCheck(spec, check) };
}

/**
 * Compile and validate JSONL from any producer, and fail loudly with the
 * problems and a copy of the rejected text. The repair is to the prompt, the
 * method or the producer's procedure - never to the fixture.
 */
function compileOrDie(g, key, id, jsonl, check) {
  const { spec, problems } = checkProblems(g, jsonl, check);
  if (problems.length > 0) {
    const rejected = keepRejected(key, id, jsonl);
    die(
      `${key} (${id}): the spec does not pass the checks for its frame.\n` +
        `${problems.map((line) => `  - ${line}`).join('\n')}\n` +
        `  The rejected text is at ${rejected}. Repair the prompt, the\n` +
        `  method or the producer's procedure, never the fixture, and run the pass again.`,
    );
  }
  return spec;
}

/** Write one case's specs module, prettier-formatted. */
function writeSpecsModule(caseName, specs) {
  const outPath = path.join(OUT_DIR, `${caseName}.specs.ts`);
  writeFileSync(outPath, emitSpecs(caseName, specs));
  execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'ignore', cwd: REPO });
  process.stdout.write(
    `  ${caseName}: ${specs.length} spec${specs.length === 1 ? '' : 's'} -> ${path.relative(REPO, outPath)}\n`,
  );
}

/**
 * The SPECS pass: the designer method, run for real over each hero's briefs.
 *
 * The third pass, and the second that costs anything. For each hero and each
 * of its variants - a whole product page, and the moment of a host's app it is
 * (`composer` or `result`) in the corpus shell - it builds the brief as data
 * exactly as the briefs pass does, hands it and that frame's catalog (and,
 * with `SEED=`, a creative seed) to `methods/layout-design.mthds` on the
 * HOSTED API through `@pipelex/sdk`, compiles the text that came back as JSONL
 * patches and holds the spec to the checks a host holds it to
 * (`layoutCheck`): the frame catalog - structure, every element type, every
 * prop, one panel per tab or step - and the fit to the descriptor.
 *
 * A layout the checks refuse goes to the method's `repair_layout` entry with
 * the problems in words, up to `REPAIR_ATTEMPTS` times, exactly as a host's
 * producer does; the fixture records how many passes it took. When
 * `layoutCheck` says the checks themselves failed on the layout
 * (`checksFailed`), no repair can fix it, so it skips the repair passes
 * altogether. One still refused after them, or refused that way, is kept
 * under `data/briefs/` with its problems, stored nowhere, and fails the pass
 * at the end - the other variants of the sweep are not thrown away for it. A repair of the method is a change committed
 * to the method; never a hand edit of the fixture.
 *
 * `MODEL=<id>` overrides the pin of every stage in the bundle; `TEMPERATURE=<n>`
 * overrides every pin's temperature, for a model that fixes its own;
 * `SEED=1` generates a fresh seed per variant and `SEED=<string>` hands that
 * one over, and the fixture records it. Every fixture records the model that
 * produced it, its frame and its shell, and a run with the same provenance
 * REPLACES the earlier one; the other fixtures of the case are carried over.
 * `ONLY=<pipe code or case>` narrows the pass to some heroes, `FRAME=` to some
 * variants, and `CONCURRENCY=<n>` (default 4) runs that many
 * variants at once.
 *
 * The record is held to the run at both ends. Before a variant runs, its brief
 * file must be on disk and stamped with the current prompt hash - a sweep
 * over a stale record is refused before it spends anything, and the remedy
 * is `make briefs`. After the run, the brief the method laid out on the
 * hosted runtime (read back from the run's working memory) must be the text
 * that file carries: the file is the record of what the model saw, and a
 * difference means the template rendered differently there than here, which
 * is a fact to read, never one to store over.
 *
 * `dryRun` (`DRY=1`) checks every variant exactly as a sweep does, then lists
 * what it would design with which model and stops there: it asks for no
 * credentials, starts no run and writes nothing. It used to be ignored by this
 * pass, so a sweep meant as a dry run designed for real and spent.
 */
async function generateSpecs(only, { dryRun = false } = {}) {
  if (!dryRun) await hostedApi('specs');
  const { designerModel, designLayout, repairLayout } = await import('./pipelex/layout-design.ts');
  const g = await loadGenerative();
  const { hash } = currentPrompt(g);
  const today = new Date().toISOString().slice(0, 10);

  // The typed call site (scripts/pipelex/layout-design.ts) owns the bundle and
  // its pins; this pass only names the overrides. The model is resolved once,
  // up front, because it is printed before every run and recorded on every
  // fixture - and a bundle whose stages pin different models is refused there,
  // before the sweep spends anything.
  const overrides = {};
  if (process.env.MODEL) overrides.model = process.env.MODEL;
  if (process.env.TEMPERATURE) {
    overrides.temperature = Number(process.env.TEMPERATURE);
    if (Number.isNaN(overrides.temperature)) {
      die(`TEMPERATURE=${process.env.TEMPERATURE} is not a number.`);
    }
  }
  const model = await designerModel(overrides).catch((error) => die(error.message));
  const seedSetting = process.env.SEED || '';
  const concurrency = Number(process.env.CONCURRENCY || 4);
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    die(`CONCURRENCY=${process.env.CONCURRENCY} is not a whole number of at least 1.`);
  }

  const heroes = g.HEROES.filter(
    (hero) => !only || hero.pipeCode === only || hero.caseName === only,
  );
  if (heroes.length === 0) die(`no hero named '${only}'.`);

  // Every variant is checked before anything is spent: its brief on disk,
  // stamped with the prompt the sweep runs.
  const jobs = [];
  for (const hero of heroes) {
    const pipeRef = g.pipeRefOf(hero);
    const descriptor = await heroDescriptor(hero, g);
    for (const variant of variantsOf(hero, g)) {
      const key = g.briefKey(hero, variant);
      const committed = committedBrief(key);
      if (!committed || committed.hash !== hash) {
        die(
          `${key}: ${briefRelPath(key)} is ${committed ? `stamped ${committed.hash} while the prompt hashes to ${hash}` : 'missing'}.\n` +
            '  Run `make briefs` first: the file a fixture points at must be the brief this run is given.',
        );
      }
      jobs.push({ hero, pipeRef, variant, key, committed, descriptor });
    }
  }
  if (jobs.length === 0) die('no variant left to design after FRAME=.');
  if (dryRun) {
    process.stdout.write(
      'generate-fixtures: a dry run of the specs pass - nothing is run or written.\n',
    );
    for (const { key } of jobs) process.stdout.write(`  ${key}: would design with ${model}\n`);
    return;
  }

  // One module per case, carrying over what the pass does not regenerate.
  const byCase = new Map();
  for (const hero of heroes) {
    if (!byCase.has(hero.caseName)) byCase.set(hero.caseName, await loadSpecs(hero.caseName));
  }

  let spent = 0;
  let unpriced = false;
  const tally = (cost) => {
    if (cost === undefined) unpriced = true;
    else spent += cost;
  };
  const refused = [];

  async function designVariant({ hero, pipeRef, variant, key, committed, descriptor }) {
    const seed = seedSetting === '1' ? randomSeed() : seedSetting || undefined;
    const frame = variant.frame === 'page' ? undefined : variant.frame;
    const provenance = {
      producer: 'pipelex-method',
      model,
      seed,
      ...(frame ? { frame, shell: variant.shell } : {}),
    };
    const id = g.fixtureId(provenance);
    const catalog = g.designerCatalog({ frame: variant.frame });
    const brief = await heroBrief(hero, g, variant);
    const check = { frame: variant.frame, descriptor };
    process.stdout.write(`  ${key}: designing with ${model}${seed ? ` (seed ${seed})` : ''}…\n`);
    const {
      jsonl: designed,
      brief: briefText,
      plan,
      results,
    } = await designPage(key, () =>
      designLayout(
        { catalog, brief, ...(seed ? { seed: g.seedLine(seed) } : {}) },
        { ...overrides, onPoll: heartbeat },
      ),
    );
    const runs = [results.pipeline_run_id];
    let cost = runCost(results);
    tally(cost);
    if (briefText.trimEnd() !== committed.text) {
      const seenPath = path.join(BRIEFS_DIR, `${key}.${id}.as-run.md`);
      writeFileSync(seenPath, briefText);
      throw new Error(
        `${key} (${id}): the brief the run laid out is not the one on disk (run ${runs[0]}).\n` +
          `  The run's text is at ${path.relative(REPO, seenPath)}; the record is ${briefRelPath(key)}.\n` +
          "  The method's template rendered differently on the hosted runtime than through `make briefs`;\n" +
          '  read the diff before storing anything.',
      );
    }

    let jsonl = designed;
    let { spec, problems, checksFailed } = checkProblems(g, jsonl, check);
    let repairs = 0;
    // A failure of the checks themselves is no slip of the layout's, and no
    // repair pass can fix it, so none is paid for.
    while (problems.length > 0 && !checksFailed && repairs < g.REPAIR_ATTEMPTS) {
      repairs += 1;
      process.stdout.write(
        `  ${key} (${id}): ${problems.length} problem${problems.length === 1 ? '' : 's'}, repair ${repairs}…\n` +
          problems.map((line) => `      - ${line}\n`).join(''),
      );
      keepRejected(key, id, jsonl, `before-repair-${repairs}`);
      const repaired = await designPage(key, () =>
        repairLayout(
          { catalog, brief, page: jsonl, problems: problems.join('\n') },
          { ...overrides, onPoll: heartbeat },
        ),
      );
      runs.push(repaired.results.pipeline_run_id);
      const repairCost = runCost(repaired.results);
      tally(repairCost);
      cost = cost === undefined || repairCost === undefined ? undefined : cost + repairCost;
      jsonl = repaired.jsonl;
      ({ spec, problems, checksFailed } = checkProblems(g, jsonl, check));
    }
    const price = cost === undefined ? '' : ` - $${cost.toFixed(4)}`;
    if (problems.length > 0) {
      const rejected = keepRejected(key, id, jsonl);
      refused.push(`${key} (${id}): still refused after ${repairs} repairs, kept at ${rejected}`);
      process.stdout.write(
        `  ${key} (${id}): REFUSED after ${repairs} repairs${price} - runs ${runs.join(', ')}\n` +
          problems.map((line) => `      - ${line}\n`).join(''),
      );
      return;
    }
    byCase.set(
      hero.caseName,
      storeFixture(g, byCase.get(hero.caseName), {
        pipeRef,
        ...provenance,
        ...(repairs > 0 ? { repairs } : {}),
        promptHash: hash,
        date: today,
        brief: briefRelPath(key),
        jsonl,
        spec,
        plan,
      }),
    );
    process.stdout.write(
      `  ${key} (${id}): ${Object.keys(spec.elements).length} elements, valid` +
        `${repairs ? ` after ${repairs} repair${repairs === 1 ? '' : 's'}` : ''}${price} - runs ${runs.join(', ')}\n`,
    );
    // Written after every variant and not after the sweep, as the payload pass
    // writes its case after every run: a `die` on the tenth would otherwise
    // throw away the variants before it, which were paid for.
    writeSpecsModule(hero.caseName, byCase.get(hero.caseName));
  }

  // A variant that fails throws rather than exiting, so the variants still
  // running finish and are stored: they were paid for. The failures are
  // named together once the pool is done, and the pass still fails.
  const queue = [...jobs];
  const failed = [];
  await Promise.all(
    Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
      while (queue.length > 0) {
        try {
          await designVariant(queue.shift());
        } catch (error) {
          failed.push(error instanceof Error ? error.message : String(error));
        }
      }
    }),
  );
  process.stdout.write(
    `  ${jobs.length - refused.length - failed.length} of ${jobs.length} variant${jobs.length === 1 ? '' : 's'} designed - $${spent.toFixed(4)}` +
      `${unpriced ? ' priced, and some runs reported no price' : ''}\n`,
  );
  const lost = [
    ...refused.map((line) => `refused: ${line}`),
    ...failed.map((line) => `failed: ${line}`),
  ];
  if (lost.length > 0) {
    die(
      `${lost.length} variant${lost.length === 1 ? ' was' : 's were'} stored nowhere:\n` +
        lost.map((line) => `  ${line}`).join('\n'),
    );
  }
}

/**
 * One designer run through the typed call site - `scripts/pipelex/layout-design.ts`,
 * written by /pipelex-integrate over the method's signature and the types
 * codegen projected from the bundle - with this pass's failure policy around
 * it: a run that fails is fatal, named by the SDK's typed errors, because a
 * sweep that skipped a hero would commit a module with a hole in it; and an
 * EMPTY page is refused here rather than compiled into nothing.
 *
 * The cost comes back with the run, which is the one thing a CLI could not
 * hand this script: the command printed a cost table to a stdout the pass
 * swallowed. A pass that spends money should say what it spent, and comparing
 * two models on the same brief is not a comparison until it does.
 */
async function designPage(pipeRef, run) {
  let designed;
  try {
    designed = await run();
  } catch (error) {
    throw new Error(`${pipeRef}: ${describeRunError(error)}`);
  }
  if (designed.jsonl.trim() === '') {
    throw new Error(
      `${pipeRef}: the run came back with an EMPTY text (run ${designed.results.pipeline_run_id}). On\n` +
        `  this runtime that is what a completion truncated at the model's output cap looks\n` +
        `  like; raise max_tokens in the designer's model pin, or read the run's token counts\n` +
        `  off its tokens_usages.`,
    );
  }
  return designed;
}

/**
 * What the run cost, in dollars, or `undefined` when any of it went unpriced
 * or the run relayed no usage at all.
 *
 * A `null` cost on a record and a `0` are different facts - no rate table at
 * all, against a table that priced the call at zero - so a run with an
 * unpriced record reports no figure rather than a confident sum of the rest:
 * the designer is two calls, and a total that priced the planner alone would
 * read as the run's. It is the rule the case total applies to its runs,
 * applied one level down. The fold is the SDK's `summarizeUsage`, which keeps
 * the same distinction: its total is `null` when no call was priced and
 * `cost_partial` when only some were, and a run that made no inference call
 * totals `0`, which is what it cost.
 */
function runCost(results) {
  const { total_cost_usd: total, cost_partial: partial } = summarizeUsage(results);
  return total === null || partial ? undefined : total;
}

/**
 * The CAPTURE command: a spec another producer wrote, taken in under the same
 * discipline as the method's.
 *
 *   --capture <file.jsonl> --pipe <pipeRef> --producer <producer> --model <id>
 *             [--frame composer|result [--shell <name>]] [--seed <string>]
 *             [--critic <model>:<rounds>] [--check]
 *
 * `--check` validates and reports without storing anything - for a producer
 * whose text is in hand while another pass still holds the case module.
 *
 * A coding agent given the prompt and the brief writes its JSONL to a file;
 * this validates it exactly as the specs pass validates the method's text,
 * stamps it with the current prompt hash and the provenance named on the
 * command line, and stores it in the hero's case module beside the others. It
 * never edits the text: a spec that does not validate is refused with its
 * problems, and the producer runs again.
 */
async function captureSpec(args) {
  const g = await loadGenerative();
  const { hash } = currentPrompt(g);
  const option = (name) => {
    const at = args.indexOf(name);
    return at === -1 ? undefined : args[at + 1];
  };
  const file = option('--capture');
  const pipeRef = option('--pipe');
  const producer = option('--producer');
  const model = option('--model');
  const seed = option('--seed');
  const criticText = option('--critic');
  if (!file || !pipeRef || !producer || !model) {
    die('--capture needs <file.jsonl> --pipe <pipeRef> --producer <producer> --model <id>.');
  }
  if (!PRODUCERS.has(producer))
    die(`unknown producer '${producer}'. One of: ${[...PRODUCERS].join(', ')}.`);
  const frame = option('--frame') ?? 'page';
  const shell = option('--shell') ?? g.CORPUS_SHELL;
  const hero = g.HEROES.find(
    (candidate) => g.pipeRefOf(candidate) === pipeRef && g.framesOf(candidate).includes(frame),
  );
  if (!hero) die(`${pipeRef} is not a hero designed in the ${frame} frame.`);
  const variant = frame === 'page' ? { frame } : { frame, shell };
  const key = g.briefKey(hero, variant);
  let critic;
  if (criticText) {
    const match = /^(.+):(\d+)$/.exec(criticText);
    if (!match) die(`--critic wants <model>:<rounds>, got '${criticText}'.`);
    critic = { model: match[1], rounds: Number(match[2]) };
  }
  if (!existsSync(file)) die(`no such file: ${file}`);
  const jsonl = readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');
  if (!jsonl) die(`${file} is empty.`);

  const provenance = {
    producer,
    model,
    ...(seed ? { seed } : {}),
    ...(critic ? { critic } : {}),
    ...(frame === 'page' ? {} : { frame, shell }),
  };
  const id = g.fixtureId(provenance);
  const spec = compileOrDie(g, key, id, jsonl, {
    frame,
    descriptor: await heroDescriptor(hero, g),
  });
  if (args.includes('--check')) {
    process.stdout.write(
      `  ${pipeRef} (${id}): ${Object.keys(spec.elements).length} elements, valid (not stored)\n`,
    );
    return;
  }
  const specs = storeFixture(g, await loadSpecs(hero.caseName), {
    pipeRef,
    ...provenance,
    promptHash: hash,
    date: new Date().toISOString().slice(0, 10),
    brief: briefRelPath(key),
    jsonl,
    spec,
  });
  process.stdout.write(
    `  ${pipeRef} (${id}): ${Object.keys(spec.elements).length} elements, valid\n`,
  );
  writeSpecsModule(hero.caseName, specs);
}

/**
 * The PRUNE command: drop every stored layout stamped with a prompt hash other
 * than the pin, once a full sweep has designed the corpus again under it. A
 * sweep replaces a capture with the same provenance and carries every other
 * over, so one whose variant no longer exists (a moment once designed in
 * every app style, now in the corpus shell alone) stays behind, stale, and the
 * corpus test then refuses it. Free: it runs nothing, and keeps every capture
 * at the current hash as it is.
 */
async function pruneStale() {
  const g = await loadGenerative();
  const { hash } = currentPrompt(g);
  const modules = existsSync(OUT_DIR)
    ? readdirSync(OUT_DIR)
        .filter((entry) => entry.endsWith('.specs.ts'))
        .map((entry) => entry.slice(0, -'.specs.ts'.length))
        .sort()
    : [];
  for (const caseName of modules) {
    const specs = await loadSpecs(caseName);
    const kept = specs.filter((fixture) => fixture.promptHash === hash);
    if (kept.length === specs.length) continue;
    process.stdout.write(
      `  ${caseName}: dropping ${specs.length - kept.length} layout${specs.length - kept.length === 1 ? '' : 's'} stamped with an older prompt hash\n`,
    );
    writeSpecsModule(caseName, kept);
  }
}

/**
 * The RE-EMIT command: every committed specs module written again from its own
 * fixtures, through the current emitter.
 *
 * A specs module is a projection of its fixture list, and the parts around
 * that list - the header, the derived `brief` path, the ordering - move when
 * this script does. Without this, refreshing them would mean re-running the
 * designer method, which costs inference to reproduce text no model wrote. It
 * touches no fixture's spec, jsonl or provenance: what it recomputes is what
 * was derived in the first place.
 */
async function reemitModules() {
  const committed = (suffix) =>
    existsSync(OUT_DIR)
      ? readdirSync(OUT_DIR)
          .filter((entry) => entry.endsWith(suffix))
          .map((entry) => entry.slice(0, -suffix.length))
          .sort()
      : [];
  const specsModules = committed('.specs.ts');
  const payloadModules = committed('.payloads.ts');
  if (specsModules.length === 0 && payloadModules.length === 0) {
    process.stdout.write('generate-fixtures: no specs or payloads modules to re-emit.\n');
    return;
  }
  const g = specsModules.length > 0 ? await loadGenerative() : undefined;
  // Every module's captures are resolved before any module is written, so a
  // capture that names no hero (one removed from heroes.ts while its capture
  // is still committed, which the generative suite reports as well) stops the
  // re-emit with nothing rewritten, never partway through.
  const resolved = [];
  for (const caseName of specsModules) {
    // Each capture's brief under the key the sweep stored it by, `briefKey`
    // over the hero it was written for and its variant, so the two cannot
    // name a brief differently: a framed capture's by its frame as well, a
    // page capture's by its pipe alone.
    const specs = (await loadSpecs(caseName)).map((fixture) => {
      const hero = g.heroOfCapture(fixture);
      if (!hero) {
        die(
          `${caseName}: a capture of ${fixture.pipeRef} in the ${fixture.frame ?? 'page'} frame names no hero of src/__stories__/heroes.ts.`,
        );
      }
      const variant =
        fixture.frame && fixture.frame !== 'page'
          ? { frame: fixture.frame, shell: fixture.shell }
          : { frame: 'page' };
      return { ...fixture, brief: briefRelPath(g.briefKey(hero, variant)) };
    });
    resolved.push([caseName, specs]);
  }
  for (const [caseName, specs] of resolved) writeSpecsModule(caseName, specs);
  // A payloads module is its fixtures under a header, so it re-emits the same
  // way - which is what lets the header change without a paid sweep. The
  // payloads themselves are copied through untouched: a re-emit never runs.
  for (const caseName of payloadModules) {
    const outPath = path.join(OUT_DIR, `${caseName}.payloads.ts`);
    const { payloads, readFrom } = await loadPayloadsModule(outPath);
    writeFileSync(outPath, emitPayloads(readAnyCase(caseName), payloads, readFrom));
    execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'ignore', cwd: REPO });
    process.stdout.write(`  ${caseName}: re-emitted ${path.relative(REPO, outPath)}\n`);
  }
}

/** The specs module for one case: every captured spec of its heroes, with provenance. */
function emitSpecs(caseName, specs) {
  const ordered = [...specs].sort((a, b) => {
    if (a.pipeRef !== b.pipeRef) return a.pipeRef < b.pipeRef ? -1 : 1;
    const ida = `${a.producer}--${a.model}--${a.seed ? 1 : 0}--${a.critic ? 1 : 0}`;
    const idb = `${b.producer}--${b.model}--${b.seed ? 1 : 0}--${b.critic ? 1 : 0}`;
    return ida < idb ? -1 : ida > idb ? 1 : 0;
  });
  const pipeRefs = [...new Set(ordered.map((entry) => entry.pipeRef))];
  return [
    '/**',
    ` * Specs captured for the heroes of ${sourcePathOf(caseName)} - DO NOT EDIT.`,
    ' *',
    " * Regenerate the designer method's entries with `make fixtures-specs`, which runs",
    ' * `methods/layout-design.mthds` on the hosted API through `@pipelex/sdk` over',
    " * each hero's brief (MODEL=, SEED= and TEMPERATURE= choose the run) and validates",
    " * what came back against the catalog. Take in another producer's JSONL with the",
    ' * `--capture` command of scripts/generate-fixtures.mjs, which validates it the same',
    ' * way. Both cost inference budget, which is why neither is implied by `make fixtures`.',
    ' *',
    " * **A spec is a payload's twin: the one artifact no projection can produce.** Each",
    ' * entry records WHO produced it (the method on the hosted API, a coding agent in a',
    ' * fresh context, or the session working in this repo, by hand), on which model, with',
    ' * which seed and critic loop when there was one, and the hash of the prompt it was',
    ' * produced against - the designer method and the catalog data, together; the corpus',
    ' * test compares that hash with the current one, so a prompt change that invalidates a',
    ' * spec is a failing test rather than a stale page. An entry the method produced also',
    " * carries the planner's `plan`, read from the run's working memory: the intermediate",
    ' * the builder was handed, which is where a page got its shape.',
    ' */',
    "import type { SpecFixture } from '../../generative/fixture';",
    '',
    '/** Every pipe_ref a spec was captured for, in sorted order. */',
    `export const SPEC_PIPE_REFS = ${JSON.stringify(pipeRefs)} as const;`,
    '',
    `export const SPECS: SpecFixture[] = ${JSON.stringify(ordered, null, 2)};`,
    '',
  ].join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const onlyIndex = args.indexOf('--only');
  const only = onlyIndex === -1 ? null : args[onlyIndex + 1];
  const pipeIndex = args.indexOf('--pipe');
  const pipe = pipeIndex === -1 ? null : args[pipeIndex + 1];
  if (args.includes('--prompt-hash')) {
    pinPromptHash().catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--briefs')) {
    generateBriefs().catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--specs')) {
    generateSpecs(only, { dryRun: args.includes('--dry-run') }).catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--capture')) {
    captureSpec(args).catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--prune-stale')) {
    pruneStale().catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--reemit')) {
    reemitModules().catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  if (args.includes('--read-run')) {
    readRunPayload(args).catch((error) => die(error?.stack ?? String(error)));
    return;
  }
  const structures = discoverCases();
  const methods = discoverMethodCases();
  const shared = structures.filter((name) => methods.includes(name));
  if (shared.length > 0) {
    die(
      `a case is one kind or the other, never both - ${shared.join(', ')} is in both ` +
        `src/__stories__/_structures/ and data/methods/, and the two would write the same module.`,
    );
  }
  const cases = [...structures, ...methods].filter((name) => !only || name === only);
  if (only && cases.length === 0) {
    die(`no case named '${only}' in src/__stories__/_structures/ or data/methods/.`);
  }
  if (cases.length === 0) {
    process.stdout.write('generate-fixtures: no cases in data/, nothing to do.\n');
    return;
  }

  mkdirSync(OUT_DIR, { recursive: true });

  // The payload pass is a REPLACEMENT for the descriptor pass, not a step after
  // it: it costs inference budget, so asking for payloads must never silently
  // also re-run (and re-cost) anything else, and re-running the free pass must
  // never silently spend.
  if (args.includes('--runs')) {
    generatePayloads(cases, pipe, { dryRun: args.includes('--dry-run') }).catch((error) =>
      die(error?.stack ?? String(error)),
    );
    return;
  }

  requirePython();

  for (const caseName of cases) {
    const entry = readAnyCase(caseName);
    const views = dumpViews(entry);
    const outPath = path.join(OUT_DIR, `${caseName}.ts`);
    writeFileSync(outPath, emitModule(entry, views));
    // Formatted on the way out, like every other emitted module: the format
    // gate reads these files and the emitter writes JSON, not prettier's TS.
    execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'ignore', cwd: REPO });
    const pipeCount = Object.keys(views.input_form).length;
    process.stdout.write(
      `  ${caseName}: ${pipeCount} pipe${pipeCount === 1 ? '' : 's'} -> ${path.relative(REPO, outPath)}\n`,
    );
  }
}

main();
