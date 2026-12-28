# Missing results

A run can finish with a result missing. A method that declares a list `Concept?[]` keeps the place of an item it could not make, and a method that declares an output `Concept?` may leave the whole output out. What stands in the place of the value is an **absence document**, `{_absent: true, kind, reason, …}` (MTHDS 14.0.0, "The Absence Document"). This page says how the result view reads one, in which words it tells it, and what a host takes from this package rather than write itself.

The rule behind every choice below: **a missing item keeps its place and says why, and it is never a value and never an alert.** The run finished, and a gap is one of the things it says. So it is drawn with a quiet line or a dashed outline, in muted ink with one neutral icon, never in a colour of failure and never as the document's own fields.

## What is an absence

`src/core/absence.ts` decides, and nothing else does.

- **`_absent: true` alone decides.** The kind, the reason and the rest are read afterwards, so a document with a kind this version does not know is still an absence.
- **A list has gaps only where the method allows them.** `isMissingItem(field, item)` answers `true` only for a list whose descriptor states `optional_items: true` (`ListRunField.optionalItems`). Every item of any other list is a value, whatever it holds. A `native.Composite` declares no members, and the standard says that a list inside one keeps its gaps, so there `_absent` is read with no descriptor to ask.
- **The older form is still read.** Results stored before `_absent` hold `absent: true` with a `variable_name` and a `reason`, and `isAbsence(value, field)` accepts all three together. A concept may declare a field named `absent`, so where the descriptor declares one, the record stays a record. A record with a field named `reason` is never at risk, since nothing is decided by that name.

**The first cause is what is told.** An absence of kind `skipped` says only that something before it was missing, and names it in `upstream`. `readAbsence` follows that chain to the first absence that is not a skipped one, and the words and the reason are that one's. The chain is followed through a loop safely, and a skipped absence that names no cause is told as "Missing" with its own reason.

## The words

| First cause's `kind` | An item                                                              | A whole output                                                   |
| -------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `failed`             | **Could not be made**, then the reason                               | "The run finished, but this result is missing.", then the reason |
| `not_attempted`      | **Not started**, then the reason                                     | the same                                                         |
| `declared_absent`    | **Nothing to show** "This item has no result, and that is expected." | "This result has nothing to show.", with no reason               |
| `not_provided`       | **Not given**, then the reason                                       | the same as `declared_absent`                                    |
| any other kind       | **Missing**, then the reason                                         | the same as `failed`                                             |

An absence whose document holds no reason says "No reason was given." An output with nothing to show that is the run's only one reads "The run finished with nothing to show.": a host says so with `StuffViewer`'s `onlyOutput`.

The words are keys of `FieldStrings`, in every language pack, so a host rewords them as it rewords any other ([i18n.md](i18n.md)). The core reads them through `AbsenceStrings`, the part of `FieldStrings` they are, so `absenceWords(readAbsence(document), strings)` writes the same sentence outside the view. The packs are exported by `./react`, a client entry: a React Server Components server cannot call them, and hands the core an `AbsenceStrings` of its own.

## In a list

**Every item shows its position as soon as one is missing**, counted from 1 and over the missing ones too, so "the third" is the third of what went in. With nothing missing no position is drawn, and the list is exactly what it was before lists had gaps.

**Neighbours missing for the same reason are one entry**: "5–20", "16 not started", and the reason once. Same means the same words and the same reason as this reader sees them, and an item that is there always separates two entries.

**A gap is never a result.** A list's count reads "3 results · 17 missing". A total, an average and a count are made over the items the list holds, and the foot of the table says so: "Total · 2 missing".

| Layout                            | The gap                                                                                                                                                                                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A table                           | A "#" column comes first, and the gap is one line across the other columns. In a table that scrolls sideways its words stay in view. A stacked table ([result-view.md](result-view.md#a-table-that-never-scrolls-sideways-when-the-host-asks)) draws it as a block of its own. |
| Records as cards                  | A dashed card with its position.                                                                                                                                                                                                                                               |
| Pictures                          | A dashed frame the size of a picture, with the position under it, and every picture is named by its position and its file: "1 · stairwell". A reason longer than the frame scrolls inside it, from the keyboard too.                                                           |
| Files                             | A row in its place, without a file's controls.                                                                                                                                                                                                                                 |
| Texts, numbers and other values   | One numbered line each.                                                                                                                                                                                                                                                        |
| A generative layout's `DataTable` | As a table.                                                                                                                                                                                                                                                                    |

A list whose every item is missing keeps its layout: a table keeps its headers and drops its foot, and a gallery shows frames.

**A generative layout names what it shows, and only its `DataTable` and the parts it hands to the result view read a gap.** A repeat, a `TextList` or a `ProportionBar` over a list with gaps would draw an empty item or leave one out without a word, so a host shows the plain result view in place of the layout when `readListEntries` finds an item missing or `isAbsence` accepts the output. `readListEntries` takes the array, which a native list holds under its descriptor's `contentKey` (`{items: […]}`).

## A whole output

`StuffViewer` draws an absent output as its title and the sentence above, with nothing to save, to copy or to switch to, since there is no result behind any of them. `ResultField` mounted on its own draws the same sentence.

## What is saved and copied

**The data keeps the full document.** Copy, the JSON file and a composed page's data hold each gap exactly as the run wrote it, in its place, because a program reads them. Only the view of the data folds a gap to one line, "missing · Could not be made: …", in place of its inner fields. A host that mounts `JsonView` on its own hands it the `field` that describes the value, which is what says where a gap may stand; without it the value is printed as it is. `collectStuffFiles`, `loadStoredValues` and `planStuffSave` step over a gap, and a file is still named by its item's own place in the list, so the third picture stays the third after the second went missing.

## What the person may read: `readAbsenceReason`

A reason is the run's sentence, and it may name the method's inner parts. That helps whoever builds the method and tells nothing to someone who only runs it. Which reader is in front of the page, and which reasons they may read, is the host's to know, so the host answers:

```tsx
<ResultEnvProvider readAbsenceReason={(reason) => (namesInnerParts(reason) ? undefined : reason)}>
  <StuffViewer field={field} value={value} name="Findings" />
</ResultEnvProvider>
```

The function gets the first cause's reason and its kind, and returns what to show: the reason, a part of it, or `undefined`, which leaves the words alone ("Could not be made"). Without it every reason is shown. It is one function on purpose, so that a host passes the same rule it already reads a failed run with. It changes what is drawn and never what is copied or saved. A host that must keep a reason from a reader altogether removes it on its server.

## What a host reuses

A host that draws its own list, a line about a run or a file of its own takes the reading from here, so that every surface says the same thing.

| Export                                                 | From      | What it answers                                                                                                  |
| ------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------- |
| `isAbsence(value, field?)`                             | `.`       | whether a whole output is absent                                                                                 |
| `isMissingItem(field, item)`                           | `.`       | whether an item of a list is a gap                                                                               |
| `readAbsence(document, readReason?)`                   | `.`       | the first cause: its `word`, `kind` and `reason`, and the `cause` itself, for a host that reads its `problem`    |
| `readListEntries(field, items, readReason?)`           | `.`       | the list as drawn, `entries` with their positions and folded gaps, with the items `held` and the count `missing` |
| `absenceWords(absence, strings, count?)`               | `.`       | the label and the reason of an item, or of a fold                                                                |
| `outputAbsenceWords(absence, strings, { onlyOutput })` | `.`       | the same for a whole output                                                                                      |
| `absenceLine(absence, strings)`                        | `.`       | the one line of a data view                                                                                      |
| `MissingItem`                                          | `./react` | the drawing, in the `form` of its place: `row`, `card`, `tile`, `panel` (where a file would open) or `whole`     |

`strings.resultsCount(held, missing)` and `strings.missingCount(missing)` write the counts.

## Fixtures

The `gaps` case and `Outputs/Missing results` show every layout and every kind, in both presentations, wide and at a phone's width, in French, and with a reason kept from its reader. See [storybook.md](storybook.md#the-gaps-corpus).
