'use client';

/**
 * The controls' i18n seam. The field controls are kernel code - they cannot
 * import `next-intl` - so every user-visible string they render comes through
 * this typed contract, with English defaults baked in. A host app injects its
 * own values (a next-intl host bridges them in its own `field-strings-intl.tsx`)
 * by mounting `FieldStringsProvider` above the form; stories and tests run on
 * the defaults.
 *
 * Count-bearing messages are FUNCTIONS, not templates: the default English
 * pluralization lives here, and an injecting host applies its own locale's
 * rules (ICU plurals under next-intl, for instance).
 */
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AbsenceStrings } from '../core';
import type { FieldTypeWord } from './field-type';
import { EN_FIELD_STRINGS } from './locales/en';
import { fieldStringsFor } from './locales';

/** What an app's drop zone takes: the input's file kind, and whether several. */
export interface DropZoneWhat {
  kind: 'document' | 'image' | 'audio';
  many: boolean;
}

/** An app drop zone's headline, split around its browse link. See `dropZoneLine`. */
export interface DropZoneLine {
  before: string;
  link: string;
  after: string;
}

/** The words of a missing result (`absenceLabel` and the rest) are {@link AbsenceStrings}'. */
export interface FieldStrings extends AbsenceStrings {
  /** Badge on an optional field's header row. */
  optionalBadge: string;
  selectPlaceholder: string;
  typeValuePlaceholder: string;
  writeHerePlaceholder: string;
  /** Helper under the raw-JSON escape hatch. */
  jsonHint: string;
  decrease: string;
  increase: string;
  noItemsYet: string;
  addItem: string;
  removeItemAria: (index: number) => string;
  itemsCount: (count: number) => string;
  /** The same badge for a list the method gave an exact count (`Concept[N]`). */
  itemsCountOf: (count: number, total: number) => string;
  /** What a record's table cell says when none of its fields can name it. */
  fieldsCount: (count: number) => string;
  uploading: string;
  dropToUpload: string;
  dropOrBrowse: string;
  pasteUrlInstead: string;
  /**
   * What a file field says in place of its dropzone when its host has no way to
   * store a file, so a link is the only way in. The field's format hint follows
   * it, because the link still has to point at a file the runtime can read.
   */
  uploadUnavailable: string;
  /**
   * What a file field says when no file this form can take fits it and no link
   * may be pasted: the formats its method states (`file_formats`, MTHDS
   * 11.2.0) and the ones the host takes share none, so the field has no way in.
   */
  noAcceptedFormat: string;
  /**
   * The placeholder in the URL a person may paste instead of uploading. It names
   * the web's own scheme only: a host whose runner also takes its own storage
   * references can say so by overriding it, and no default shows an end user a
   * platform's storage scheme.
   */
  urlPlaceholder: string;
  /**
   * The accessible name of that URL input, given the field's label as the form
   * shows it. The field's label is bound to the file input, so without this the
   * placeholder was the only thing a screen reader announced here.
   *
   * The label is EMPTY inside a list row: the list drops each row's label, and
   * the row number it shows instead is a bare glyph tied to no control. So every
   * row's input currently carries the same generic name, and giving rows
   * distinct names is a separate piece of work on the list control.
   */
  fileUrlAria: (label: string) => string;
  /**
   * The title of an attached file's card when the value carries no filename.
   * True of a pasted link as well as of an upload, which "Uploaded file" was not.
   */
  uploadedFile: string;
  /**
   * What names a file carried INSIDE its own URL (a `data:` URL), where a
   * reference would otherwise be printed: its format and its decoded size. The
   * string itself is forty thousand characters of base64 and says nothing.
   */
  encodedFileSummary: (format: string, bytes: number) => string;
  preview: string;
  removeFileAria: string;
  previewUnavailablePdf: string;
  /**
   * Said in a result, in place of a PDF's frame, where the browser draws no PDF
   * in a page (Android's browsers, a headless browser): above the actions that
   * open the file in a new tab and save it.
   */
  pdfViewerUnavailable: string;
  /** The link that opens a file in a new tab, where it cannot be shown in the page. */
  openInNewTab: string;
  /** An `app` file line's button that opens a picture shown as its link, at its address. */
  openLink: string;
  /** Said in a document's preview while the host makes a PDF of it. */
  documentPdfPreparing: string;
  /** Said in a document's preview when the host could not make a PDF of it and gives no reason. */
  documentPdfFailed: string;
  /** Said in a document's preview when the host has no PDF of it to offer. */
  documentPdfUnavailable: string;
  /** Said in place of one page of a PDF the view draws itself, when that page could not be drawn. */
  pdfPageNotDrawn: string;
  /**
   * Said below the last page of a PDF the view draws itself, when the document has more pages
   * than the view lays out; the document's link follows it.
   */
  pdfPagesContinue: (shown: number, total: number) => string;
  /**
   * What a result slot the run resolved as an absence SHOWS — a dash, not a
   * sentence. Beside forty values in a grid, "not provided" repeated is louder
   * than the data; a dash reads as the blank it is.
   */
  resultAbsent: string;
  /**
   * What that dash SAYS, to a screen reader.
   *
   * The two are separate because a glyph and a sentence are answers to different
   * questions. A table column of dashes read aloud is "dash, dash, dash",
   * which is noise rather than information — so the dash is `aria-hidden` and
   * this rides beside it, visually hidden.
   */
  resultAbsentDescription: string;
  /**
   * Shown above the raw value when a result cannot be laid out because the
   * artifacts describing it are absent. It names the CAUSE — the descriptor,
   * not the data — because the value is right there underneath and a reader
   * who is not told why will assume the view is broken.
   */
  resultUndescribed: string;
  /** The control that opens a result table row to show the rest of the record. */
  toggleRowDetails: (index: number) => string;
  /** The (visually hidden) header of the column those controls sit in. */
  rowDetailsColumn: string;
  /** The control that puts a file's whole URL on the clipboard. */
  copyUrl: string;
  /** The copy control beside any text value, markdown or not. */
  copyText: string;
  /** The download control's label. */
  download: string;
  /** Announced while the files are being fetched. */
  downloading: string;
  /**
   * What the whole-result download says when some files did not arrive: the
   * ones no URL could be found for, and the ones the delivery reported. Takes
   * the names the files would have been saved under.
   */
  downloadIncomplete: (names: readonly string[]) => string;
  /**
   * The button beside each file that saves that one file, given the name it
   * saves under: a gallery of buttons all called "Download" would leave a
   * screen-reader user unable to tell which file each one saves.
   */
  downloadFile: (name: string) => string;
  /** What that button says when the file did not arrive. */
  downloadFileFailed: string;
  /** The control on an HTML page that saves it as a PDF, in one click. */
  downloadPdf: string;
  /** What that control says while the PDF is being made. */
  downloadPdfBusy: string;
  /** What that control says when the PDF could not be made or saved. */
  downloadPdfFailed: string;
  /**
   * Shown in place of an HTML page for the moment the stored pictures it names
   * are being resolved through the host.
   */
  pageLoading: string;
  /**
   * Shown in place of an HTML page whose frame was moved off it twice: the
   * page tried to leave its frame, and is not put back a second time.
   */
  pageLeftFrame: string;
  /**
   * The page's own HTML download, beside "Download PDF" on a result that is
   * one page, where a bare "Download" would not say which of the two it saves.
   */
  downloadHtml: string;
  /**
   * The dialog that asks for a download's name, when the host turns
   * `downloads.askFileName` on: its title, which also names the field, and its
   * two buttons.
   */
  fileNameTitle: string;
  fileNameCancel: string;
  fileNameConfirm: string;
  /** The result panel's two views, and the control that copies the payload. */
  viewRendered: string;
  viewJson: string;
  copyJson: string;
  resultViewGroup: string;
  yes: string;
  no: string;
  /**
   * The line under a yes or no verdict, in `app`, given the probability its
   * producer reported that the answer is yes, from 0 to 1. It states the
   * probability of yes whichever way the verdict went, which is what the
   * producer measured: a "no" decided against a threshold can still carry a
   * probability of yes above a half.
   */
  yesProbability: (share: number) => string;
  /** The line under a rating or a choice, in `app`, given the producer's confidence, from 0 to 1. */
  verdictConfidence: (share: number) => string;
  /**
   * A rating's verdict when its scale names no levels, given the level's
   * position counted from one: the payload's `level` is an index from zero.
   */
  ratingLevel: (position: number) => string;
  /** The caption over each page of an extracted document with several, counted from one. */
  pageNumber: (position: number) => string;
  /** What names a table read out of an extracted page when the table has no caption of its own. */
  extractedTable: string;
  /**
   * The toggles a result's own view carries beside its formatted reading
   * (docs/result-view.md, "A view and its source"): a picture and its data,
   * a text holding HTML and its source, pages and their data. Each reads what
   * a press shows, so the formatted view's toggle names the raw one and back.
   */
  showJson: string;
  showPicture: string;
  showSource: string;
  showFormatted: string;
  showPages: string;
  /** The heading over each text of a list of texts holding HTML, counted from one: "Text 1". */
  textNumber: (position: number) => string;
  /** A figure in a text holding HTML, given its caption (empty when it has none): "Figure: Company stamp". */
  htmlFigure: (caption: string) => string;
  /** The caption under a page's picture of itself, beside its text. */
  pageView: string;
  /** The heading over a page's text and the pictures found on it. */
  textAndImages: string;
  /** The label of the pictures found on a page. */
  pageImages: string;
  /** Said where a picture could not be loaded, over its data shown in its place. */
  imageNotShown: string;
  /**
   * The heading over a search result's sources, in `app`: the web pages its
   * answer was written from, listed after the answer.
   */
  searchSources: string;

  // A picture's viewer (docs/result-view.md, "A picture opens in a viewer").
  /**
   * The accessible name of a result's picture, which opens it in the viewer,
   * given the picture's name: a gallery's tile in `app` shows no name, so this
   * is what tells one tile from the next to a screen reader.
   */
  viewImage: (name: string) => string;
  /** Where the viewer stands in a list of pictures, counted from one: "3 of 6". */
  imagePosition: (position: number, count: number) => string;
  /** The viewer's two buttons that move to the picture before or after this one. */
  previousImage: string;
  nextImage: string;
  /** The viewer's link that opens the whole picture in a tab of its own. */
  openOriginal: string;
  /**
   * Shown when a picked file is not a format this slot accepts. Takes the
   * slot's own formats as the hint names them (`PNG, JPG`), after any narrowing
   * a host applied, so the message names what WOULD have worked - "not
   * accepted" on its own leaves the user guessing at the list they just failed.
   */
  unsupportedFileType: (formats: string) => string;

  // A list of files takes several files at once (docs/upload-seam.md, "A list
  // of files takes several files at once").
  /** What a list of files' drop area says, under its rows. */
  dropFilesOrBrowse: string;
  /** What it says while files are dragged over it. */
  dropFilesToAdd: string;
  /**
   * The accessible name of the file input inside that area, given the list's
   * label as the form shows it, so it says which list the files go to.
   */
  addFilesAria: (label: string) => string;
  /** Announced, visually hidden, once a batch is placed: how many files went in. */
  filesAdded: (count: number) => string;
  /**
   * The files of a batch the list did not take because the slot does not accept
   * their type: the first few names, how many more there were, and the slot's
   * formats as the hint names them (`PDF, JPG, PNG`).
   */
  filesRefused: (names: readonly string[], more: number, formats: string) => string;
  /**
   * The files of a batch a bounded list had no room for: the first few names,
   * how many more there were, and how many of the batch did fit.
   */
  filesLeftOut: (names: readonly string[], more: number, fitted: number) => string;
  /** What a single file field says when several files are dropped on it at once. */
  oneFileOnly: string;
  /** The same, on a row of a list that has a drop area for several files. */
  oneFileOnlyInList: string;

  /** The optional-entries disclosure ("field" inside a concept, "input" at top level). */
  hideOptionalFields: string;
  hideOptionalInputs: string;
  optionalFieldsCount: (count: number) => string;
  optionalInputsCount: (count: number) => string;
  /**
   * The mark `MethodForm` puts on an input the run needs and does not have,
   * once the person has tried to run.
   */
  requiredField: string;
  /**
   * The mark on an optional input that was started but is not complete, once
   * the person has tried to run: a started structure owes its concept every
   * required field.
   */
  incompleteField: string;
  /**
   * What a composer's action row says beside its run button while inputs the
   * run needs are still empty or incomplete: the first few inputs' labels, and
   * how many more there are.
   */
  runWaitsFor: (names: readonly string[], more: number) => string;
  /** What a file field says when the host's `uploadFile` rejected its file. */
  uploadFailed: string;

  // The camera (docs/camera.md): a touch screen's way to photograph a paper
  // document page by page into a document or image input.
  /** The button under an empty input's dropzone that opens the back camera. */
  takePhoto: string;
  /**
   * That button's accessible name, given the field's label as the form shows
   * it, so each input's button says which input it fills. It must contain the
   * button's visible words, which a voice-control user says to press it.
   */
  takePhotoAria: (label: string) => string;
  /** The tile after a document's pages that takes one more. */
  addPage: string;
  /** A document's page, by its place in the order taken: "Page 3". */
  photoPage: (number: number) => string;
  /**
   * An image input's one photo, which is not numbered, and the name of the
   * file an unlabelled image input's photo makes (a list's row shows no label).
   */
  photoImage: string;
  /** The name of the file an unlabelled document input's pages make, and of its chip. */
  photoDocument: string;
  /** A page's menu: take it again, in its place, or take it out. */
  retakePhoto: string;
  removePhoto: string;
  /** Said by a page that is still being read, for a screen reader. */
  readingPhoto: string;
  /**
   * A photo the browser could not decode: it never became a page. The photo
   * came from the camera, so the remedy is a setting of the camera's or a file.
   */
  photoUndecodable: string;
  /** A photo whose read failed on our side: it never became a page. */
  photoNotKept: string;
  /**
   * What the stored file the pages made is called on its chip, given the
   * input's label and the number of pages: "Purchase order · 3 pages".
   */
  photoPagesChip: (name: string, count: number) => string;
  /** The same for an image input's one photo: "Receipt · photo". */
  photoChip: (name: string) => string;

  // The file source (docs/sources.md): the row under a file field's controls
  // that opens the host's picker.
  /** The row under a file field's own controls that opens the team's files. */
  chooseFromSource: string;
  /**
   * That row's accessible name, given the field's label as the form shows it,
   * so each file field's row says which field it fills. It must contain the
   * row's visible words, which a voice-control user says to press it.
   */
  chooseFromSourceAria: (label: string) => string;
  /** A file's size: `340 KB`. */
  fileSize: (bytes: number) => string;
  /** How many pages a held PDF has, on the line under its name: `24 pages`. */
  pageCount: (count: number) => string;

  // The example source (docs/sources.md): "Fill with an example" and its list.
  /** The control that opens the method's examples. */
  fillWithExample: string;
  /** The examples sheet's title, and the line under it. */
  examplesTitle: string;
  examplesHint: string;
  /** Announced while the first page is read. */
  examplesLoading: string;
  /** The examples could not be read. Try again follows it. */
  examplesFailed: string;
  /** The method has no example yet. */
  examplesNone: string;
  /** Announced once rows are shown: how many. */
  examplesShown: (count: number) => string;
  /** The question asked before an example replaces what the person entered. */
  replaceEnteredTitle: string;
  /** What it says under the question, given the example's name. */
  replaceEnteredDescription: (name: string) => string;
  replaceEnteredConfirm: string;
  /** The accessible name of an example row's menu, given the example's name. */
  exampleActions: (name: string) => string;
  /** The row menu's items, in its order: Open, offered when the source opens examples, then Rename and Delete. */
  openExample: string;
  renameExample: string;
  deleteExample: string;
  /** The rename dialog: its title, the name field's label, and its button while it works. */
  renameExampleTitle: string;
  exampleName: string;
  renaming: string;
  /** The rename failed; the dialog stays open with the new name, and Save becomes Try again. */
  renameFailed: string;
  /** The question asked before deleting, given the example's name, and what it says under it. */
  deleteExampleTitle: (name: string) => string;
  deleteExampleDescription: string;
  deleting: string;
  /** The delete failed; the question stays open, and Delete becomes Try again. */
  deleteFailed: string;

  // What both lists share.
  /** Closes a sheet or a dialog. */
  close: string;
  cancel: string;
  save: string;
  tryAgain: string;
  /** Reads the next page of a list. */
  showMore: string;
  /** Said beside the wait for the next page. */
  loadingMore: string;
  /** The next page could not be read; the rows already shown stay. Try again follows it. */
  loadMoreFailed: string;

  // A stored text (docs/stored-values.md): a `Text`, `Markdown`, `Html` or
  // `JSON` value a run kept in its storage, shown by its start until it loads.
  // Each takes the value's size in bytes, when the reference states it.
  /** Under the start of a stored text while the host loads the rest. */
  storedTextLoading: (bytes: number | undefined) => string;
  /** Under the start of a stored text when the host offers no way to load it. */
  storedTextStart: (bytes: number | undefined) => string;
  /** Over the start of a stored text the host could not load. */
  storedTextUnloaded: (bytes: number | undefined) => string;
  /** An input holding a stored text: what the field says it holds. */
  storedTextHeld: (bytes: number | undefined) => string;
  /** Loads a stored input's text into the field, to edit it. */
  storedTextEdit: string;
  /** Clears a stored input, to type or drop another value. */
  storedTextReplace: string;
  /** Under a stored input whose text could not be loaded for editing. */
  storedTextEditFailed: string;
  /**
   * Under the whole-result download when some stored texts could not be
   * loaded, so the file holds their links instead. Takes how many.
   */
  storedTextsNotLoaded: (count: number) => string;
  /** "Generated", with a sparkle, on an input a host's synthetic inputs filled. */
  generatedMark: string;
  /** The two sides of a structure's or a list's switch: "Form" and "Paste JSON". */
  formMode: string;
  pasteJsonMode: string;
  /** The switch's accessible name: "How to fill Property". */
  fillModeGroup: (label: string) => string;
  /** The line under a raw JSON value: "Valid JSON", "Not valid JSON yet". */
  validJson: string;
  notValidJsonYet: string;
  /** Under a box that takes any value, once it holds words that are not JSON: they are sent as text. */
  jsonSentAsText: string;
  /** Paste JSON's line for a structure: "Valid JSON · 2 of 3 fields match". */
  validJsonFields: (matched: number, total: number) => string;
  /** Paste JSON's line for a list: "Valid JSON · 3 items". */
  validJsonItems: (count: number) => string;
  /** Paste JSON's line for a list when the JSON is valid but not a list. */
  validJsonNotList: string;
  /** Paste JSON's line when a value inside the JSON is not of its input's shape, named by its path. */
  validJsonMisshapen: (path: string) => string;
  useThisJson: string;
  /** After a drop zone's formats, for an input that takes several files: "as many as you like". */
  asManyAsYouLike: string;
  /** A file input's buttons once it holds a file: "Replace" and "Remove". */
  replaceFile: string;
  removeFile: string;
  /** A file row's remove cross, named after its file: "Remove nda.pdf". */
  removeNamedFile: (name: string) => string;
  /** Under the first four files of several: "+ 1 more · 5 files in all". */
  moreFiles: (more: number, total: number) => string;
  /** The last cell of a grid of pictures past seven: "+4 more". */
  moreImages: (more: number) => string;
  addMoreFiles: string;
  addMoreImages: string;
  /** A file's size over the upload limit, always with one decimal: "73.4 MB". */
  fileSizeExact: (bytes: number) => string;
  /** The upload limit, in whole units: "50 MB". */
  uploadLimit: (bytes: number) => string;
  /** After the refused file's name: " is 73.4 MB, over your plan's 50 MB limit." */
  fileTooLarge: (size: string, limit: string) => string;
  /** Several files refused at once: "3 files", then " are over your plan's 50 MB limit, the largest 120.0 MB." */
  filesTooLargeCount: (count: number) => string;
  filesTooLarge: (limit: string, largest: string) => string;
  upgradePlan: string;
  dismiss: string;
  // A transcript in a result (docs/result-view.md, "A transcript").
  /** What a transcript says of a recording that held no speech. */
  transcriptNoSpeech: string;
  /** The language a transcript states, a BCP 47 tag, in words: "English", "French". */
  transcriptLanguage: (tag: string) => string;
  /** How many speakers a transcript names: "1 speaker", "3 speakers". */
  transcriptSpeakers: (count: number) => string;
  /** The transcript's copy button, and what it says once it has copied. */
  transcriptCopy: string;
  transcriptCopied: string;
  /** The accessible name of the copy button. */
  transcriptCopyAria: string;
  /** The text download's button: "Text (.txt)". */
  transcriptText: string;
  /** The subtitle downloads' buttons, given the extension: "Subtitles (.srt)". */
  transcriptSubtitles: (extension: string) => string;
  /** The text download's accessible name and tooltip. */
  transcriptDownloadText: string;
  /** A subtitle download's accessible name and tooltip, given the extension. */
  transcriptDownloadSubtitles: (extension: string) => string;
  /** A line that plays its moment, given the moment as a clock: "Play from 0:38". */
  transcriptPlayFrom: (at: string) => string;
  /** The accessible name of the transcript's text. */
  transcriptLabel: string;
  // The audio input and the player (docs/upload-seam.md, "An audio input", and
  // docs/result-view.md, "The audio player").
  /** An audio input's drop zone: "Choose a recording or drop it here". */
  dropRecordingOrBrowse: string;
  /**
   * An audio input's formats when they are many: the three a person knows
   * first, then "and other audio files". `formats` is the three labels, in order.
   */
  otherAudioFormats: (formats: readonly string[]) => string;
  /** A recording over the upload limit, which names no file: "This recording is too large: the limit is 50 MB. …" */
  recordingTooLarge: (limit: string) => string;
  /** A recording's length as people say it: "47 min", "1 min 34 s", "1 h 05", "12 s". */
  recordingLength: (seconds: number) => string;
  /** The player's name, after its recording: "Player for weekly-sales-meeting.m4a". */
  playerFor: (name: string) => string;
  /** The player's name when its recording has none. */
  playerForRecording: string;
  play: string;
  pause: string;
  /** The player's progress bar. */
  playerPosition: string;
  /** What the progress bar says of where it is: "12:04 of 47:12". */
  playerPositionText: (position: string, length: string) => string;
  /** The player's speed buttons, and each one's name: "Speed 1.5×". */
  playerSpeed: string;
  playerSpeedOption: (label: string) => string;
  /** Said in the player's place while the host prepares a source the browser can play. */
  audioCopyPreparing: string;
  /** Said in the player's place when no other source came, or one stopped arriving, and the host gives no reason. */
  audioCopyFailed: string;
  /** Said in the player's place when the browser cannot play the recording and the host has no other source. */
  audioCopyUnavailable: string;
  // A spoken result (docs/result-view.md, "A spoken result").
  /** Under the player of an audio the method generated from a text: "Voice generated by AI". */
  voiceGeneratedByAi: string;
  /** The toggle that opens and folds the text a generated speech read: "Text read aloud". */
  textReadAloud: string;
  /** The button beside the opened text, which copies it, and what it says once it has. */
  copyTextReadAloud: string;
  copiedTextReadAloud: string;
  // The method's meaning (MTHDS 9.2.0, docs/method-form.md and
  // docs/result-view.md): what a value's contract facts refuse, the length
  // counter, the examples, the role layout's folded group, and a result's
  // totals, counts and meters.
  /**
   * The BCP 47 locale a number, an amount and a percentage are written in, in
   * the form's amount control and in the result view (`formatFieldNumber`). A
   * tag `Intl` refuses falls back to `en-GB`.
   */
  numberLocale: string;
  /** A number under its minimum; the limit as the field writes it. */
  problemBelowMinimum: (limit: string) => string;
  /** A number over its maximum. */
  problemAboveMaximum: (limit: string) => string;
  /** A number at or under an exclusive minimum. */
  problemNotAbove: (limit: string) => string;
  /** A number at or over an exclusive maximum. */
  problemNotBelow: (limit: string) => string;
  /** A fraction in a whole-number field. */
  problemNotInteger: string;
  /** A number that is not finite (NaN, or an infinity such as a typed `1e999`), which JSON cannot carry. */
  problemNotFinite: string;
  /** A text shorter than its minimum length, in characters. */
  problemTooShort: (limit: number) => string;
  /** A text longer than its maximum length, in characters. */
  problemTooLong: (limit: number) => string;
  /** A text that does not match the method's pattern. */
  problemPattern: string;
  /** A text that is not of its format, given the standard's format name (`email`, `uri`, …). */
  problemFormat: (format: string) => string;
  /** A box of JSON whose text is not JSON. */
  problemNotJson: string;
  /** A box of JSON holding JSON of another type, given the types it takes, as JSON Schema names them. */
  problemJsonType: (types: readonly string[]) => string;
  /** Under a text with a maximum length: how many characters it holds, of how many. */
  lengthCounter: (count: number, max: number) => string;
  /** What a screen reader hears of that counter: how many are left, or how many too many. */
  lengthCounterAria: (count: number, max: number) => string;
  /** Before the chips that fill a field with one of the method's examples. */
  examplesLabel: string;
  /** The accessible name of one example chip, given the example as the chip shows it. */
  useExampleAria: (example: string) => string;
  /**
   * The placeholder of a text field the method gives a format, given the
   * format's name; `undefined` keeps the field's ordinary placeholder.
   */
  formatPlaceholder: (format: string) => string | undefined;
  /** The placeholder of a question's composer box (`intent = "question"`). */
  questionPlaceholder: string;
  /** The accessible name of one step of a rating scale: the value, of the scale's top. */
  scaleStepAria: (value: string, max: string) => string;
  /** The disclosure over the references and settings a role layout folds, given how many. */
  foldedGroupShow: (count: number) => string;
  /** The same disclosure, open. */
  foldedGroupHide: string;
  /** The button that pastes a picture from the clipboard into a screenshot field. */
  pasteScreenshot: string;
  /** The clipboard held no picture when a screenshot was pasted. */
  pasteNoImage: string;
  /** The camera action of a scan field (`intent = "scan"`), in place of `takePhoto`. */
  scanPages: string;
  /**
   * The quiet action under a web page field's link input (`intent =
   * "webpage"`), which opens the upload that link-first field folds away: the
   * mirror of `pasteUrlInstead`.
   */
  uploadFileInstead: string;
  /**
   * The accessible name of a web page field's link input, given the field's
   * label as the form shows it, in place of `fileUrlAria`: the address it asks
   * for is the page's, not a file's. Empty inside a list row, as there.
   */
  webpageUrlAria: (label: string) => string;
  /**
   * The accessible name of an app list of files' own link input, under its
   * drop area, given the list's label: the address typed there is added to
   * the list as a file of its own.
   */
  listUrlAria: (label: string) => string;
  /**
   * The button beside an app's link input that gives the address typed there:
   * to a list as a file of its own, or to a single file input as its file.
   */
  addLink: string;
  /**
   * The headline of an app's drop zone, in three parts: the words before the
   * browse link, the link's own words, drawn underlined in the accent, and the
   * words after it (`{ before: 'Drop images or ', link: 'browse', after: '' }`).
   * It says what the input takes, one or several of its kind, as the Pipelex
   * Studio canvas's Input field does. The whole zone browses on a click, so the
   * link is a mark of where to click, not a control of its own.
   */
  dropZoneLine: (what: DropZoneWhat) => DropZoneLine;
  /**
   * The quiet link inside an app's empty drop zone, under its formats, that
   * opens the input's link input, where the host takes links: "or paste a link".
   */
  orPasteALink: string;
  /**
   * The placeholder of an app's link input, opened by "or paste a link" or
   * "Paste a link": the two kinds of address it takes.
   */
  givenLinkPlaceholder: string;
  /** Under that input, when Add is given an address of any other kind. */
  linkRefused: string;
  /** The accessible name of the quiet cross beside that input's Add, which shuts it. */
  cancelLink: string;
  /** An app list of files' second way in, beside "Add more files": it opens the link input. */
  pasteALink: string;
  /** Under the name of a file given as an `https://` link, given the link's host. */
  linkFetchedAtRun: (host: string) => string;
  /** Under the name of a file given as a `pipelex-storage://` link. */
  linkReadFromStorage: string;
  /** A result table's total row; before the number's name where a list is drawn as cards. */
  aggregateSum: string;
  /** A result table's average row. */
  aggregateAverage: string;
  /** The header of the column of positions a table gains when one of its items is missing. */
  positionColumn: string;
  /** A column's type, in the tooltip of a result table's header: "Text", "Integer". */
  typeName: (type: FieldTypeWord) => string;
  /** The type of a column holding a list, given its item's type: "List · Text". */
  typeList: (item: string) => string;
  /** The line over a list of records counting them by verdict, as its accessible name. */
  verdictCountsAria: string;
  /** The disclosure on a record's card that holds the fields its head does not show. */
  recordDetails: string;
  /** A meter's accessible value: the value as written, between its bounds. */
  meterValueText: (value: string, min: string, max: string) => string;
  /** What a screen reader hears of a bounded number's slider before it is set. */
  sliderUnset: string;
  /** The accessible name of a scan field's camera action, given the field's label. */
  scanPagesAria: (label: string) => string;
  /** The browser refused, or cannot do, a clipboard read from the paste button. */
  pasteUnavailable: string;
  /** A local date and time the clocks skip on that day in the reader's time zone. */
  problemNonexistentTime: string;
  /** A list's refused item: its position, from 1, and what is wrong with it. */
  problemInItem: (position: number, problem: string) => string;
  /**
   * A composer's action row when an input holds a value its facts refuse: the
   * field's label, what is wrong with it, and how many more inputs hold a
   * refused value when nothing is left to fill (`0` otherwise: those are
   * counted in `runWaitsFor`'s "N more").
   */
  runWaitsToFix: (name: string, problem: string, more: number) => string;
}

/** The English strings, which every control falls back to. Kept under this name for existing hosts. */
export const DEFAULT_FIELD_STRINGS: FieldStrings = EN_FIELD_STRINGS;

const FieldStringsContext = createContext<FieldStrings>(DEFAULT_FIELD_STRINGS);

/**
 * Set the strings every control below speaks. `locale` picks a language pack by its code (`fr`,
 * `fr-FR`, `en-GB`…; an unknown one falls back to English), and `strings` overrides single keys
 * on top of it. Both are optional: with neither, the controls speak English.
 */
export function FieldStringsProvider({
  locale,
  strings,
  children,
}: {
  locale?: string;
  strings?: Partial<FieldStrings>;
  children: ReactNode;
}) {
  const merged = useMemo(() => ({ ...fieldStringsFor(locale), ...strings }), [locale, strings]);
  return <FieldStringsContext.Provider value={merged}>{children}</FieldStringsContext.Provider>;
}

/** The strings the nearest provider supplies (English defaults when none does). */
export function useFieldStrings(): FieldStrings {
  return useContext(FieldStringsContext);
}
