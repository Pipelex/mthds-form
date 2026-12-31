# @pipelex/mthds-form

The input form for MTHDS methods, as a library: a headless kernel that maps the method's wire-stated input form and contracts onto a renderable descriptor and gates what may be run, plus a themeable React control set that renders that descriptor.

It exists because "the form" is one problem that keeps being solved separately. A method declares its inputs; something has to decide what widget each input deserves, whether the Run button may light up, what shape the values take on the wire, and what a validation failure says to a person. That logic belongs in one place with tests around it, not copied into each surface that happens to need a form.

## Entry points

```ts
import { buildRunFields, computeReadiness } from '@pipelex/mthds-form'; // headless
import { FieldRenderer } from '@pipelex/mthds-form/react'; // the controls
import { GenerativePage } from '@pipelex/mthds-form/generative'; // a produced layout
import { layoutCheckProblems } from '@pipelex/mthds-form/generative/headless'; // producing and checking one, on a server
```

`.` is the kernel: no React, no design system, no framework. It has no runtime dependency to speak of: the gate validates through the kernel's own JSON Schema interpreter, which generates no code, so it runs in a browser under a Content Security Policy without `'unsafe-eval'`, in Node and in a worker.

`./react` is the control set — one control per field kind behind a single dispatch point, styled with Tailwind classes over standard shadcn/ui tokens. `react` and `react-dom` are optional peer dependencies, so a consumer that only wants the kernel never installs them.

`./generative` renders a **layout** — a data file a model wrote once for a method, naming paths in the same descriptor and restating nothing about what a field is. It and `./generative/headless` are the only entries that carry json-render, and the only ones that carry zod, so a host that renders an ordinary form pays for neither. When there is no layout, or the one on file no longer fits the method, the page falls back to the kernel's own form. See [docs/generative-ui.md](docs/generative-ui.md).

`./generative/headless` is the half of that layer that renders nothing: the designer method's catalog and brief, the prompt pin, the JSONL compiler and the checks a layout is held to. It carries `@json-render/core` and `zod` but no React and no `'use client'` directive, so a host producing layouts calls it on its server, in a server action or a route handler; `./generative` re-exports all of it beside the page.

A brand is the host's: the controls are styled against named tokens, each with a default, and a host or its brand sets them ([docs/theming.md](docs/theming.md)). The package produces and checks no brand.

`mthds` is an ordinary dependency rather than a peer, but it is **types only**: the wire types of `pipe_io_contracts` belong to the MTHDS standard, so this package re-exports the standard's declarations instead of restating them. Every import of it is an `import type` and is erased at build, so it costs an install entry and no shipped bytes. It is not a peer because pnpm does not install an unmet one, and an absent `mthds` degrades the re-exported types silently rather than failing. See [docs/dependency-budget.md](docs/dependency-budget.md).

## The shape of a form

```tsx
import {
  buildRunFields,
  computeReadiness,
  getPipeInputForm,
  getPipeIOContract,
} from '@pipelex/mthds-form';
import { FieldRenderer } from '@pipelex/mthds-form/react';

const contract = getPipeIOContract(method.pipe_io_contracts, method.domain, pipeCode);
const descriptor = getPipeInputForm(method.input_form, method.domain, pipeCode);
const fields = buildRunFields(descriptor, contract.inputs);
const { missing } = computeReadiness(fields, values);
const canRun = missing.length === 0;

return fields.map((field) => (
  <FieldRenderer
    key={field.name}
    field={field}
    id={field.name}
    value={values[field.name]}
    onChange={(next) => setValue(field.name, next)}
  />
));
```

That loop, with the seed, the uploads, the optional disclosure, the required marks and the run inputs around it, is what `useMethodForm` and `MethodForm` already are: a host that renders a method's whole form mounts those and keeps only its panel and its run button. See [docs/method-form.md](docs/method-form.md).

```tsx
import { MethodForm, useMethodForm } from '@pipelex/mthds-form/react';

const form = useMethodForm({ descriptor, contract, uploadFile });
// form.values, form.inputs (what a run takes), form.ready, form.attempt()
return <MethodForm form={form} locale="fr" presentation="app" />;
```

`pipe_io_contracts` is always on a valid validate report; `input_form` is its sibling presentation view, opted into with `views: ["input_form"]` on the validate request. Both lookups take their arguments in wire order — **the map, domain, pipe code** — and the last two are strings, so swapping them typechecks. They resolve anyway against a map keyed by bare pipe code, and fail only against one keyed by namespaced `pipe_ref`, a long way from the call.

`computeReadiness` reports `{ total, ready, missing }` — `missing` names the inputs still to fill, so it is both the Run gate and what a form tells the user is left.

The wire descriptor states what each field IS; `buildRunFields` maps it structurally, consulting the contract's `json_schema` only for three facts the wire omits (the scalar wrapper key, nested list bounds and the JSON types a raw-JSON field takes). Everything downstream — rendering, readiness, validation messaging — reads the `RunField` descriptor it returns. That is the load-bearing rule of the package, and [docs/architecture.md](docs/architecture.md) explains what it buys.

Submitting goes through the gate: `buildRunInputsSchema` → `prepareRunInputs` → `validateRunInputs` → `apiInputsFromSchemaData`. The verdict is structured (`RunInputError[]`), and `describeValidationError` renders it for a person.

A file field (`document`, `image` or `audio`) carries `formats`, the formats its slot accepts, and the control's hint, file-picker filter and check all read that one list. A host whose upload path takes fewer types narrows the whole tree once with `narrowFileFormats(fields, mimeTypes)`, and its server checks each upload with the form's own check, `isAcceptedFile(field.formats, { name, type })`, rather than by comparing the reported type with that list: the form also takes a file a browser reports under another type, such as a `.docx` reported as `application/zip`, when its extension is right. [docs/upload-seam.md](docs/upload-seam.md) is everything a file control and its host owe each other.

Two more ways in are optional, and the host answers both: a **file source** lists files it already stores, so every empty file field offers "Choose from your team's files", and an **example source** lists the method's saved examples, so the form offers "Fill with an example". `useMethodForm` takes them beside `uploadFile`. See [docs/sources.md](docs/sources.md).

The controls' own copy comes through `FieldStringsProvider`: `locale` picks a language pack (`fr`, `fr-FR`, `en`…, English when unknown) and `strings` overrides single keys on top. The field labels, helper lines and enum choices come from the method's own names and descriptions, never from the host:

```tsx
<FieldStringsProvider locale="fr">{/* the form over buildRunFields(form, contract) */}</FieldStringsProvider>
```

[docs/i18n.md](docs/i18n.md) has the language packs and the locale switch.

## Theming

The controls carry Tailwind classes over the standard shadcn/ui semantic tokens (`--background`, `--input`, `--border`, `--primary`, …). A host that already defines those tokens gets controls that match its product with no configuration. A host with no Tailwind build loads the prebuilt `@pipelex/mthds-form/styles.css`. Both paths, and the exact token list, are in [docs/theming.md](docs/theming.md).

## Documentation

| | |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | the descriptor currency, the one-function seam, the module map |
| [docs/dependency-budget.md](docs/dependency-budget.md) | what each layer may depend on, and how that is enforced |
| [docs/theming.md](docs/theming.md) | the token contract and host setup |
| [docs/wire-correspondence.md](docs/wire-correspondence.md) | the name-for-name wire ↔ `RunField` mapping |
| [docs/method-form.md](docs/method-form.md) | the whole form of one method: `useMethodForm` and `MethodForm`, what they cover and what stays the host's |
| [docs/app-input-kinds.md](docs/app-input-kinds.md) | the `app` presentation, kind by kind: the canvas board each input follows, its states, its rules and the story of each state |
| [docs/upload-seam.md](docs/upload-seam.md) | what a file control and its host owe each other: accepted formats and narrowing them, write-back paths, previews, the file card |
| [docs/camera.md](docs/camera.md) | the file control's camera on a touch screen: which inputs take photos, the page strip, how the pages become one PDF, when it is stored |
| [docs/stored-values.md](docs/stored-values.md) | a `Text`, `Markdown`, `Html` or `JSON` value kept in the run's storage: read by concept, loaded through the host's `loadText`, shown by its start until then, kept as its reference in the form |
| [docs/missing-results.md](docs/missing-results.md) | a result a run could not make: what an absence is, its words, how each list draws a gap, and what a host reuses |
| [docs/sources.md](docs/sources.md) | the two optional host sources: a team's files, chosen into a file field, and a method's examples, filled into the whole form |
| [docs/i18n.md](docs/i18n.md) | wording a form for its reader: the controls' strings, the French set and the locale switch |
| [docs/derivation-swap.md](docs/derivation-swap.md) | the record of the swap to the wire descriptor — what changed, what survived |

## Development

```bash
make install
make check   # lint + format + typecheck
make test
make build   # every entry point, plus the prebuilt stylesheet
```

MIT licensed.
