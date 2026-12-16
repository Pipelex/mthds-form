# The file and example sources

Beside the upload ([upload-seam.md](upload-seam.md)), a form has two more optional ways to take a value from its host, and like the upload the package performs neither itself:

- **A file source** is the host's own picker of the files it already stores. Every empty file field then offers "Choose from your team's files", which opens it, and the file chosen is written into the field exactly as an upload's result is.
- **An example source** lists saved examples of the method. The form then offers "Fill with an example", which sets every value at once and never starts a run.

The kernel states the shapes (`src/core/sources.ts`, exported from `.` and re-exported as types from `./react`) and applies the answers; the controls are `./react`'s, and so are `FilePickerSource`, the host's picker, which the host draws whole, and `ExamplePickerSource`, an example source with the line its rows draw under each example's name, since a rendering has no place in the headless core. Neither knows any platform's routes, records or permissions. A host that gives neither seam gets the form it had before, with nothing added.

```tsx
import {
  MethodForm,
  useMethodForm,
  type ExampleSource,
  type FilePickerSource,
} from '@pipelex/mthds-form/react';

function RunForm({ descriptor, contract, methodId, canEdit }: RunFormProps) {
  const fileSource: FilePickerSource = {
    // The host's own list of its files, drawn where the host wants it.
    renderPicker: (request) => <HostFilePicker request={request} />,
  };

  const exampleSource: ExampleSource = {
    list: async ({ cursor, signal }) => {
      const page = await host.listExamples(methodId, { cursor }, { signal });
      return { examples: page.items, nextCursor: page.next_cursor };
    },
    // Shows the example in the host's own surface, whose "Fill the form" calls `fill`.
    open: canEdit ? (example, fill) => host.showExample(example, fill) : undefined,
    // Given only to a person allowed to change the method's examples.
    rename: canEdit ? (example, name) => host.renameExample(example.id, name) : undefined,
    delete: canEdit ? (example) => host.deleteExample(example.id) : undefined,
    hideWhenEmpty: !canEdit,
  };

  const form = useMethodForm({ descriptor, contract, uploadFile, fileSource, exampleSource });
  return <MethodForm form={form} />;
}
```

Both are read on every render, so a host may build them inline. A file source's `renderPicker` is called only while its picker is open. An example source's `list` is called only when its sheet asks for a page, except under `hideWhenEmpty`: the form then also reads the first page in the background, as it mounts and again each time the examples close, to learn whether there is an example to offer (see "The example source" below).

## The file source

```ts
interface FilePickerSource {
  renderPicker(request: FilePickerRequest): ReactNode;
}

interface FilePickerRequest {
  label: string; // the field's label as the form shows it
  formats: readonly FileFormat[]; // what the field accepts
  mediaTypes: readonly string[]; // those formats' canonical MIME types, each once
  images: boolean; // whether every format is a picture
  recordings: boolean; // whether every format is a recording's
  multiple: boolean; // a list's picker: several files at once
  fits: (files: readonly SourceFile[]) => boolean; // whether a choice fits the list's room
  onUse: (files: SourceFile[]) => void; // writes the choice, then closes
  onClose: () => void; // closes, writing nothing
  onUpload?: () => void; // the field's own upload, where it can upload
}
```

The kernel draws no list of files. Which files exist, how they are searched, filtered, counted and paged, how a row looks, and where on the page the picker sits are all the host's: a host lists its files with the same list it shows everywhere else, and draws the picker inside its own frame (an app window, a panel) rather than over the whole page if that is where it belongs. The kernel decides when the picker is open, closes it when the field is disabled or a file is arriving, writes what `onUse` hands back, and returns focus.

**The picker must offer only the files the field accepts, which `isAcceptedFile(request.formats, { name: file.name, type: file.mediaType ?? '' })` answers** for each stored file. The field writes the choice without inspecting it, and a field that refuses a dropped file of another type must not be handed one this way. `mediaTypes` holds each format's canonical type alone, so it is a complete filter only for a store that records every file under its canonical type, which it may then query on: a store that keeps the type a browser reported holds recordings as `audio/x-m4a`, `audio/x-wav` or `audio/x-flac` and Word files as `application/zip`, which `mediaTypes` does not name and the field accepts beside their extension. Such a host filters with `isAcceptedFile`, which takes those types beside the format's extension, reads `application/octet-stream` or no type as the extension's, and refuses a `.zip` archive or a `.txt` file that only shares a type with an accepted format. The aliases are not added to `mediaTypes` for that reason: a picker filtering on them alone would offer every archive and text file the team stores to a document field.

`images` and `recordings` say what the field takes when it takes one family of files alone, so a host words its picker as it words its own lists: "Images your team has added", "Your team has no recordings yet". Both are false for a document field.

`onUse` takes `SourceFile`s, `{ id, url, name, mediaType?, size? }`: the stored file's address is written into the field as its `url` and its name as its `filename`. `size`, in bytes, is what a chosen recording's card shows beside its length, and a host that lists its files with their size passes it along; it is kept by the form while the form is open and is never written into the value. A form opened again on that value asks the host for the size instead ([upload-seam.md](upload-seam.md#an-audio-input), `loadFileSize`). For a list, a host holds its Add (or equivalent) shut while `fits(choice)` is false: `fits` counts a choice in the files it would add, against the list's room, as `chosenFilesAdded` does, so a file the list already holds takes none of it. A single file field's `fits` is always true.

### Where the form offers it

- **An empty file field** shows "Choose from your team's files" as a full-width row under its own controls, the dropzone and the link (inside an app's drop zone, `inZone`, it is a small link under the zone's words). Like the dropzone it is there only while the field holds no file, and it is shut while a file is arriving. Its accessible name carries the field's label. In `app`, Replace on a field holding a file opens the picker too, and the list's "Add more files" or "Add more images" does; without a file source Replace opens the field's own file dialog.
- **A field whose only way in is the team's files.** A file source is a way into a file value of its own, so a host may offer only the files it stores: no `onDropFile` and `allowUrl` set to `false`. The field then shows its format hint and the row, which its label names, and nothing about uploading or pasting. Without a file source, that configuration is still a host's error, and the field throws ([upload-seam.md](upload-seam.md)).
- **A list of files** (a list whose item is a document, an image or a recording, other than a list of web pages in `app` with a document's link offered, whose rows each offer their own under "Upload a file instead", [upload-seam.md](upload-seam.md#which-ways-into-a-file-value-a-host-offers)) also shows the row under Add item, and its picker is asked for several files (`multiple`). The files fill the rows the person added and left empty first, then follow the last row, so a bounded list's room is its bound less the files it holds (`roomForChosenFiles`), not less its rows. A choice spends that room only on the files it adds (`chosenFilesAdded`, which `fits` applies): a file the list already holds, chosen again, takes none, and neither does a second row naming a file already chosen. The row is shut while a file is arriving anywhere in the list, as the remove buttons are. Each empty row of the list still offers its own, which fills that row with whatever is chosen. A list of structures that hold files has no list-level row, because a file is not a structure: each nested file field offers its own. When the host can upload, a list of files also offers a drop area for several files from the person's device, beside this row ([upload-seam.md](upload-seam.md#a-list-of-files-takes-several-files-at-once)).
- **`onUpload`** is given only where the field can upload, so a list-level picker, which has no single field to upload into, never has one. Calling it closes the picker and opens the field's own file dialog.

### Closing and focus

Only `onUse` writes. `onClose`, or the field being disabled while the picker is open, closes it and changes nothing. As it closes, focus goes back to the row that opened it, which `FilePicker` takes as `returnFocusTo` (without it, to whatever held focus as the picker opened). After a file is used in a single field, focus moves to the file's card instead, since the row is gone with the empty state; after a list's choice fills its last room, to the row the last file was written into.

### What a choice writes

A single field is written `{ url, filename }` through its own `onChange`, the value an upload's result writes, and a typed link or the preview of an earlier dropped file is left behind as it would be by an upload. A list takes one row per chosen file through `addChosenFiles`: its empty rows first, in order, then new rows after the last. It never writes an address the list already holds and never writes one address twice. These functions are the kernel's (`sourceFileValue`, `addChosenFiles`, `roomForChosenFiles`, `chosenFilesAdded`), so the rules are tested in node and a host rendering its own control can apply the same ones.

**A file its store recorded under another type of its format declares the format's own.** `isAcceptedFile` takes a `sales.csv` a store recorded as `text/plain`, or a `notes.md` so recorded, because the CSV and Markdown formats answer to that type on their extension ([upload-seam.md](upload-seam.md)). The runtime judges a stored file by the type its value declares before the type its store recorded, and would read `text/plain` as a `txt`, refusing the run on a site stating `csv` or `md`. So `sourceFileValue(file, formats)` and `addChosenFiles(held, chosen, formats)`, given the field's formats as the control set gives them, write `mime_type` with the canonical type of the format the file was taken as (`{ url, filename, mime_type: "text/csv" }`), and the run sends it as the file's declared type. A file recorded under its canonical type, under none or as `application/octet-stream` declares nothing, and neither does a call without `formats`.

## The example source

```ts
interface ExampleSource {
  list: (query: { cursor?: string; signal: AbortSignal }) => Promise<{ examples: FormExample[]; nextCursor?: string | null }>;
  open?(example: FormExample, fill: () => void): void;
  rename?(example: FormExample, name: string): Promise<FormExample | void>;
  delete?(example: FormExample): Promise<void>;
  hideWhenEmpty?: boolean;
}

interface FormExample {
  id: string;
  name: string;
  inputs: Record<string, unknown>; // the run-input shape
}
```

An example's `inputs` are a run's inputs: each `{ concept, content }`, an optional input left out, an empty plural input a bare `[]`, which is what `form.inputs` holds. So a host saves an example from the inputs a run was started with and hands it back as it stored it. `runValuesFromInputs(inputs, fields)` reads them back into the controls' shape; an input no field takes is ignored, and a field the example says nothing of is left empty.

A host may carry its own fields on the examples its `list` answers with, such as the revision an example's inputs were listed at, and every handler receives each example exactly as `list` returned it. `open`, `rename` and `delete` are declared as methods, as `renderDetail` is, because TypeScript compares a method's parameter in both directions, so a handler typed over the host's own example (`open: (example: HostExample, fill) => …`) is accepted without a cast. Declared as function-typed properties, they would refuse that handler under `strictFunctionTypes`. The control calls every handler on its source, so a source written as a class whose methods read `this` works as an object literal does.

`ExamplePickerSource`, exported from `./react`, is the kernel's `ExampleSource` with one more optional member, `renderDetail(example, fields)`, which draws the line under a row's name (see "The examples list" below). Every `ExampleSource` is one, so a host that describes no row passes its source as it is, and `useMethodForm`'s `exampleSource` and `FillWithExample`'s `source` both take one.

```ts
interface ExamplePickerSource extends ExampleSource {
  renderDetail?(example: FormExample, fields: readonly RunField[]): ReactNode;
}
```

### Filling the form

A host that prefills the form itself (a past run's inputs, a value it knows) gives those values through `initialValues` or `reset`, never `setValues`: the form counts what arrives through `setValues` as the person's own work, and would ask before an example replaced it.

"Fill with an example" sits above the fields and opens the examples as a sheet below 1280px and a dialog from 1280px. Choosing one fills the form and closes the list. Filling replaces every value, as `reset` does, and like `reset` it forgets the attempt and any upload in flight; it never starts a run.

A form held shut (`disabled`, as a host holds it while a run is in flight) shuts every surface the sources opened: an open examples list, the question before a replace, a rename or a delete, and an open sheet of the team's files all close, writing nothing. The sheets are modal, so this only matters when a host disables the form by itself, but nothing in them writes to the form once it is, and neither does the `fill` a host was handed by Open.

A form the person has worked on is asked first: "Replace what you entered?", with Replace and Cancel. Cancel leaves the form exactly as it was and the list open. The form counts as worked on when it holds a value that would send a different run from the one it was last given (its initial values, or the last `reset` or fill), or while a file is arriving; a value typed and erased again does not count, nor does an optional structure opened and left empty, because neither changes the run. `useMethodForm` reports this as `touched`, through `sameRunValues`, and a host holding its own values can compare them the same way.

### The examples list

The list is read again each time it opens, since an example may have been saved since. The rows are in the order the host gives them. When deletes empty the rows read so far while the host has more, the next page is read at once, so the list says it has none only once it has been read to its end.

A row is the example's name on one line, cut short when it is long. A host that gives `renderDetail` draws a second line under it: what the example holds, say, or that it no longer fits the form and needs new inputs. It receives the example as `list` returned it and the fields the control reads examples back against, the form's own, so a host can word either from what it already has without reading anything more. What it returns is drawn inside the row's button, in the list's small muted type unless it styles itself, so it is read with the name as the row's accessible name ("Paris office 1 rue de la Paix, Paris"); it must therefore be phrasing content with nothing interactive in it, such as text, a `<span>` or a decorative icon. It wraps within the row and never widens it, a word too long for the line included; a host that wants one line truncates its own element. A return that React draws nothing for (`null`, `undefined`, a boolean, an empty string, or an array of nothing but those, an empty one included) leaves the row the one line of its name, so a `cond && <Line />` whose condition is false falls back as it reads. The kernel computes neither a summary nor a fit itself, because a host already words both in its own terms, and the kernel's theme has no warning role to draw a misfit with. `renderDetail` is declared as a method, so a source whose `renderDetail` takes the host's own example type, the type its `list` answers with, is still accepted.

`open`, `rename` and `delete` are capabilities: each is offered on a row's menu only when given, in that order, and a source with any one of them has the menu, so a source with `open` alone offers Open alone.

Open is for a host that shows an example in a surface of its own: what it holds, what it last produced, how to change it. Choosing it closes the list and gives focus back to "Fill with an example", and only then calls `open(example, fill)`, once, so a dialog the host opens from there returns focus to the control as it closes, where the list's own close puts it. `fill` is the row's own choice of that example, made at the moment the host calls it rather than when the example was opened: the example's inputs are read back against the form's fields as they are then, a form holding the person's own values is asked "Replace what you entered?" first, and while the form is held shut, or once the control is gone, whether its form unmounted or `hideWhenEmpty` took it away, it does nothing; a question it had asked goes with the control and does not come back when the control is drawn again. It fills through `onFill`, as a row's choice does, so a host's "Fill the form" fills the form by the path the form already has rather than setting values itself. A host may call it any number of times, or never.

Rename opens a dialog on the example's name; Save is disabled while the name is empty once trimmed, reads "Renaming…" while the host works, and a failure keeps the dialog open with the new name, says so, and turns Save into Try again. Resolving to the example as stored replaces the row, matched by the id it had, so a host that answers a renamed example under a new id still updates it; resolving to nothing keeps it under the new name. Delete asks first, and only Delete in that question calls the host; a failure keeps the question open with Try again, and success removes the row.

With no example, the list says how to make one: "No examples yet. Run it, then save the run as an example." That suits a person who can save one. For a person who cannot, a host sets `hideWhenEmpty`: the form then reads the list as it mounts, following it past empty pages, and offers "Fill with an example" only once the method is known to have one. It reads the list again each time the examples close, so a delete that took the last one takes the control with it, and while that read is under way the control keeps its last answer rather than blinking out. The open list never vanishes under the person, whatever they delete in it. A failure to read still offers the control, so the failure is shown rather than hidden. When the list closes on the method's last example, the control goes as the list closes, and focus moves on to what follows it on the page, the form's first field as a rule.

Focus goes back where the person was. Closing the examples returns it to "Fill with an example", and so does choosing Open, before the host is called; keeping what was entered at "Replace what you entered?" returns it to the example that asked; cancelling a rename or a delete returns it to that row's menu button, a rename to the renamed row's, and a delete to the row that took the deleted one's place, or to the close button when none is left.

## The states

The examples list has one polite status line (`role="status"`) that announces what it shows, read once per change rather than once per row. A file picker's states are the host's, since the host draws its list.

| State | The examples |
| --- | --- |
| Loading the first page | Dim placeholder rows; the status says it is loading. |
| The first page failed | "Couldn't load the examples." with Try again. |
| Nothing at all | "No examples yet. Run it, then save the run as an example.", or no control at all under `hideWhenEmpty`. |
| More to come | "Show more" under the rows. |
| A later page failed | The rows stay; under them "Couldn't load more." with Try again. |
| The end of the list | Nothing under the last row. |

## Overlays on screen

Every overlay the kernel draws (the examples sheet, the questions before a replace or a delete, the rename and download-name dialogs, the picture viewer) sits in the part of the viewport on screen. On a page the viewport is the screen, and nothing changes there. A chat host's frame is not on a page: an MCP Apps host sizes a view's frame to the view's whole height (the MCP Apps SDK reports the document's height, and the host sets the frame to it), so the frame's viewport is as tall as the view and the conversation shows a slice of it. Laid out against that viewport, a sheet would be as tall as the whole view, its head above the screen and its buttons below it. A frame cannot read where its host has scrolled it, but an `IntersectionObserver` with no root reports how much of a target the screen shows through every frame and clipping scroller around it, a cross-origin host's included, so `src/react/ui/frame-in-view.ts` covers the viewport with hidden `fixed` bands, each as wide as the viewport so that a host clipping one column of the frame still leaves the rest of every band to intersect, observes them, and hands each overlay the part on screen as two insets, `--mthds-frame-top` and `--mthds-frame-bottom`. A bottom sheet runs from 1.5rem under the slice's top to its bottom, a dialog is centred in the slice, and from 1280px a sheet's dialog is at most 720px tall and 4rem shorter than the slice. Bands rather than one probe because the observer reports only when a target's visible share crosses a threshold: one probe taller than the screen keeps the same share while the conversation scrolls across its middle. A slice thinner than 480px grows around its middle to that height, inside the viewport, so a frame scrolled almost out of sight still gives the sheet room. Where nothing is measured (a browser with no observer, a server render, a frame entirely off screen) both insets fall back to `0px`, the viewport's own edges. A dialog's root starts the watch when it mounts, shut or open, so the panel opens where it belongs rather than moving there a frame later; the file-name dialog has no root and may settle one frame after it opens.

## A host rendering its own form

`MethodForm` mounts both from `useMethodForm`'s options. A host that renders the fields itself, around `FieldRenderer` and its own values, threads them through the same pieces:

- **`FieldEnv.fileSource`** carries the file source, a `FilePickerSource`, to every file field and list `FieldRenderer` renders, as `onDropFile` carries the upload.
- **`<FillWithExample source fields touched onFill />`** is the example control on its own, its `source` an `ExamplePickerSource` when the host draws a line under each name. `onFill(values, example)` receives the example's values already in the controls' shape; the host sets its values to them, and passes `touched` from its own comparison (`!sameRunValues(values, lastGiven, fields)`).
- **`FilePicker` and `FilePickerEntry`** are the picker's slot and its row, for a host drawing a file control of its own.

## What stays the host's

Which files and examples exist and who may see them, the whole file picker (its list, search, filters, counts, pages, rows and place on the page), what a row says under an example's name, what opening an example shows, how pages are cut, saving an example (from a run's inputs) and who may open, rename or delete one. The package writes and asks, and lists the examples; it never fetches, stores or decides who may.
