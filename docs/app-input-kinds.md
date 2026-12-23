# App presentation: input kinds

The `app` presentation (`presentation="app"` on `MethodForm`, or a `FieldPresentationProvider`) draws each input the way the Pipelex Studio canvas draws it on its input gallery: one board per kind, every board built on the same input field. This page is the contract between those boards and the kernel. For each kind it names the board the kernel follows, each state the board labels and what the kernel draws for it, the rules that decide the drawing, and the Storybook story that renders that state with the board's own data.

The `studio` presentation is not covered here: it keeps its own controls, the designed ones included (a rating's scale, a bounded number's slider, a date-time picker, a segmented choice inside a structure).

## How the stories line up with the boards

Every state below is a story under **App inputs** in Storybook, named after its board: `App inputs/InputDate/Empty`, `App inputs/InputDate/Filled`, `App inputs/InputDate/Date with time`. The stories live in `src/__stories__/app-inputs/`, one file per board. Their data is the `boards` case, `src/__stories__/_structures/boards.mthds` and `boards.slots.json`, which carries each board's own labels, descriptions, options and bounds, with one carrier pipe per board; the values a state shows are set through `initialValues`. Each story draws its input alone, in a card as wide as the board's (two or three to a row), wearing Pipelex's own palette set on the kernel's tokens (`canvas-board.tsx`), so a story and its board compare one to one in both themes.

A slot in `boards.slots.json` may state its `file_formats`, as a method's input can, so InputDocument's inputs take "PDF, Word or Excel" as the board says.

Three things a board shows cannot come from a method, and the stories do not fake them: a placeholder the method wrote (the wire carries none, so the kernel's own placeholder shows), a label's capital in the middle of a sentence ("The NDA" is the slot `the_nda`, which reads "The nda"), and a default on an input of the pipe itself (a default is a fact of a structure's field, so InputOptional's "Language" shows its badge where the board shows none; the structure's defaulted "Payment terms" shows the rule). InputImage's board also names HEIC, which the runtime does not take, so the kernel lists the image formats it does take.

## The rules every kind follows

- **Label and description stack above a full-width well.** A card's label is the input's name in words, its description under it, and the control under both. The two-column row (label on the left, control on the right) is only for a structure's fields, and it stacks too once the card is narrower than 520 pixels.
- **The description shows only when it says more than the label.** A description that repeats the label ("The city." under "City") is hidden. The kernel stems the words and also counts the words the control itself says, so it hides a little more than the board does.
- **"Optional" sits beside the label** of an input the run can go without. An optional input with a default is pre-filled and carries no badge.
- **Paste JSON is offered on a structure and on a list of anything but files.** A list of files is one file input that takes several, and it has no switch. It counts nothing beside its label, except "N of M" for a list of an exact number of files, and its zone says "as many as you like" only where the list has no maximum.
- **A hint never changes the drawing.** `intent = rating`, `quantity`, `label` and the rest steer the studio's designed controls; in an app every number has its steppers and every text its well.

## The kinds

### Text — `InputText`

| State on the board | What the kernel draws | Story |
| --- | --- | --- |
| Required | Label, description, one-line well reading "Type a value…" | `App inputs/InputText/Required` |
| Optional, no placeholder | The same, with "Optional" beside the label | `App inputs/InputText/Optional, no placeholder` |
| Description hidden | "City" with no description: it only repeats the label | `App inputs/InputText/Description hidden` |
| Filled | The well holding "Nordwind Logistik GmbH" | `App inputs/InputText/Filled` |
| Time | The browser's own time picker, themed and short (240 pixels), in the app's well | `App inputs/InputText/Time` |
| intent = label | A one-line well, as any short text | `App inputs/InputText/Intent label` |

The board's Time card draws a text input; the kernel draws the themed time picker InputDate uses for a day, which takes the same space and refuses what is not a time.

### Long text — `InputProse`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Native Text, required | A well of several lines that grows with the text, reading "Write here…" | `App inputs/InputProse/Native Text, required` |
| Markdown, optional | The same, "Optional" beside the label | `App inputs/InputProse/Markdown, optional` |
| Filled | The well holding the text, its lines kept | `App inputs/InputProse/Filled` |

### Number — `InputNumber`

| State | What the kernel draws | Story |
| --- | --- | --- |
| No range | The well, right-aligned, with − and + beside it | `App inputs/InputNumber/No range` |
| Integer with a range | The same, and "1 – 5" under it | `App inputs/InputNumber/Integer with a range` |
| Lower bound only | The same, and "1 – ∞" under it | `App inputs/InputNumber/Lower bound only` |
| Intent rating | Drawn the same: steppers and "1 – 5"; the form reads no hint | `App inputs/InputNumber/Intent rating` |

The range line shows only on an input's own card: a structure's row says what its label and description say. The empty well's placeholder is the first value the input accepts (`1` for a range from 1), where the board writes `0`: a placeholder the input would refuse is not offered.

### Yes or no — `InputYesNo`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Off | One row: label and description on the left, the switch on the right | `App inputs/InputYesNo/Off` |
| On | The same, the switch on | `App inputs/InputYesNo/On` |
| Optional, no description | The label, "Optional", and the switch | `App inputs/InputYesNo/Optional, no description` |

### Date — `InputDate`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Empty | The browser's own date picker, themed, 240 pixels wide, its pattern muted | `App inputs/InputDate/Empty` |
| Filled | The picker holding the day; a filled optional date stays where it stands and opens no "Hide optional inputs" | `App inputs/InputDate/Filled` |
| Date with time | The same day picker: a date with time asks for the day only and stores it at midnight UTC; a time the value already holds is kept, with its offset, when another day is picked | `App inputs/InputDate/Date with time` |

A `native.Date` is a structure on the wire (its day and an optional time), but an app draws it as one picker, never as a structure: it takes a small input's room on the grid, an optional one stands with the other inputs rather than folding as a closed structure, and a list of dates numbers pickers rather than structures. A text with `format: date-time` is drawn the same way in an app; the studio keeps its date-time picker.

### Choice — `InputChoice`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Three short options | A row of buttons, the chosen one pressed | `App inputs/InputChoice/Three short options` |
| Long labels | A select reading "Select…" | `App inputs/InputChoice/Long labels` |
| Seven options | A select | `App inputs/InputChoice/Seven options` |
| Nothing chosen yet | A select reading "Select…" | `App inputs/InputChoice/Nothing chosen yet` |

On its own card a choice of up to four options, each at most sixteen characters, is a row of buttons; anything else is a select. In a structure's row a choice is always a select. Codes written in snake_case are shown in words ("Third party fire theft").

### Image — `InputImage`

| State | What the kernel draws | Story |
| --- | --- | --- |
| One, empty | The drop zone: "Drop an image or browse", the formats, "or paste a link" | `App inputs/InputImage/One, empty` |
| One, given | The picture filling the card, Replace and Remove, and no link under it | `App inputs/InputImage/One, given` |
| Several, empty | The drop zone, for several | `App inputs/InputImage/Several, empty` |
| Several, given | The pictures as a grid, an "Add more images" cell | `App inputs/InputImage/Several, given` |
| Ten, given | The same grid, ten pictures | `App inputs/InputImage/Ten, given` |

### Document — `InputDocument`

| State | What the kernel draws | Story |
| --- | --- | --- |
| One, empty | The drop zone: "Drop a file or browse", the formats as "PDF, Word or Excel", "or paste a link" | `App inputs/InputDocument/One, empty` |
| One, given | The file's line: its extension badge (PDF red, Word blue, Excel green), name and size, Replace and Remove, and no link under it (a held file is replaced, or removed and then given as a link) | `App inputs/InputDocument/One, given` |
| Several, empty | The drop zone, for several | `App inputs/InputDocument/Several, empty` |
| Several, given | The first four lines, "+ 1 more · 5 files in all", then "Add more files" and "Paste a link" | `App inputs/InputDocument/Several, given` |
| A file over the limit | The notice naming the file, its size and the plan's limit, with "Upgrade plan" | `App inputs/InputDocument/A file over the limit` |

### Audio — `InputAudio`

| State | What the kernel draws | Story |
| --- | --- | --- |
| One, empty | The drop zone: "Drop a recording or browse" | `App inputs/InputAudio/One, empty` |
| One, given | The recording's line with its length and size, and the player under it | `App inputs/InputAudio/One, given` |
| Several, empty | The drop zone for several, its formats said as for one recording | `App inputs/InputAudio/Several, empty` |
| Several, given | One recording per line, each with its player across the line's whole width and its remove cross on its name's line, then "Add more files" and "Paste a link" | `App inputs/InputAudio/Several, given` |
| A recording over the limit | The notice, as for a document | `App inputs/InputAudio/A recording over the limit` |

A single recording and a list of recordings name their formats the same way: the three a person knows first and "and other audio files", unless the method states its own formats, which are then all named. The list of recordings is the `input_audio_many` carrier, a batch of the transcription over `voice_notes`, since a transcription takes one recording at a time.

### A file given as a link — `InputLinks`

Every file input takes a link as well as a drop or browse, where the host allows links (`allowUrl`). "or paste a link" in the drop zone opens a field with Add; pasting a link on the drop zone adds it at once. Only `https://` and `pipelex-storage://` links are taken, and any other is refused with "Use an https:// or pipelex-storage:// link." A link shows as a file line with a link icon, named after its last segment or its host, the full link in its tooltip, and under it "the host · fetched when the run starts" or "Pipelex storage · read when the run starts". See [upload-seam.md](upload-seam.md), "A link inside the drop zone".

### List — `InputList`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Text[]: any count, empty | "Add item" | `App inputs/InputList/Text[]: any count, empty` |
| Text[]: filled | Numbered rows, each removable, "Add item" under them | `App inputs/InputList/Text[]: filled` |
| A fixed count | "2 of 3 items" beside the label, numbered structure rows | `App inputs/InputList/A fixed count` |
| A list of structures | Numbered rows, each a structure's fields | `App inputs/InputList/A list of structures` |

### Structure — `InputObject`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Easy: a few fields | The fields one under the other, Form and Paste JSON in the header | `App inputs/InputObject/Easy: a few fields` |
| Empty, an optional field folded | The required fields, the optional one behind "1 optional field" | `App inputs/InputObject/Empty, an optional field folded` |
| Paste JSON | The JSON editor holding the value | `App inputs/InputObject/Paste JSON` |

### Nested structures — `InputNested`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Property | A structure in a structure hanging from a rule, numbers, a choice as a select, a switch, a list of structures | `App inputs/InputNested/Property` |
| Claim record | Structures in structures, two lists, a time, a dict, optional fields folded | `App inputs/InputNested/Claim record` |

### Required and optional — `InputOptional`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Required | No badge | `App inputs/InputOptional/Required` |
| Optional, empty | "Optional" beside the label | `App inputs/InputOptional/Optional, empty` |
| Optional with a default | The choice pre-filled; the story keeps the "Optional" badge, since a pipe's own input carries no default (see above) | `App inputs/InputOptional/Optional with a default` |
| Inside a structure | Defaulted fields filled, the empty optional ones folded | `App inputs/InputOptional/Inside a structure` |

The Input boards draw every input of a state; a whole form folds its empty optional inputs behind "+ N optional inputs" (`foldOptional`, on by default), which is what the App boards draw. The stories turn the fold off to match the Input boards.

### Any value — `InputUnknown`

| State | What the kernel draws | Story |
| --- | --- | --- |
| Empty | The JSON editor, empty, "Optional" beside the label, and the hint "Enter this value as raw JSON." | `App inputs/InputUnknown/Empty` |
| Filled | The JSON editor holding the value | `App inputs/InputUnknown/Filled` |

## The App boards

The App boards draw whole method apps. Where they draw an input, the kernel draws it by the rules above: AppImageInput, AppImagesFilled, AppFileTooLarge, AppPasteJson, AppLinkStorage and the input of AppRecording, AppRecordingGiven, AppRecordingTooLarge, AppSpeech, AppVoiceNote and AppVoiceNotePhone. The rest is the host's: the team's files sheet in AppTeamFiles is the host's picker (`fileSource.renderPicker`), and AppLink404, AppLinkDenied and the AppRecording boards for a long, unreadable, silent or running recording are messages a run returns after Run.

`App inputs/App boards` holds the lines an App board draws of a whole form, each story asserting its line in both themes:

| Story | Board | What the kernel draws |
| --- | --- | --- |
| `Supplier due diligence` | AppSupplier | A list of files weighs as a file: beside a stack of small inputs it takes half the row. The optional inputs' toggle is in 14px words beside a 16px chevron, 22px under the grid and 14px over the optional inputs once open. |
| `Contract clause extractor` | AppShellSpotlight, AppShellConsole | "A document" under "Contract" stays, since a document's drop zone says "file" and its formats, never "document". |
| `A held document` | AppSpeech | A held PDF says its pages before its size, "24 pages · 1.3 MB", where the host gives `pdfWorker` ([upload-seam.md](upload-seam.md#what-the-card-says-under-a-files-name)). |
| `A held recording` | AppRecordingGiven, AppVoiceNote, AppVoiceNotePhoneGiven | A held recording says the size its value carries beside its length. |
| `An empty drop zone` | every App board with an empty file input, and InputDocument | The zone's edge is outlined only while its file input has the keyboard's focus; "or paste a link" stands 8px under the formats line and 6px over the team's files. |
| `A line of text` | AppShellLetterhead | Kept from Input · Text: at most 560px wide, "Type a value…" while empty. |

Two lines stay as the Input boards and the contract have them where an App board draws them otherwise. A line of text keeps Input · Text's 560px and its "Type a value…": AppShellLetterhead's sketch draws a full-width box with no placeholder, and the two boards cannot both hold. And an off switch keeps the contract's track (`--muted-foreground`), where AppSupplier draws its line colour, which reaches about 1.35:1 on the card in either theme, under the 3:1 a control's edge needs (WCAG 1.4.11).
