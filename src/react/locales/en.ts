/**
 * The controls' strings in English: the package's defaults, and the pack every unknown or missing
 * locale falls back to (see `fieldStringsFor` in `./index.ts`).
 */
import type { AbsenceWord } from '../../core';
import type { DropZoneWhat, FieldStrings } from '../field-strings';
import type { FieldTypeWord } from '../field-type';

/**
 * What an app's drop zone asks for, one and several of each file kind, as the
 * Pipelex Studio canvas's Input field words it: "Drop a file or browse",
 * "Drop images or browse".
 */
const DROP_WHAT: Record<DropZoneWhat['kind'], readonly [string, string]> = {
  document: ['a file', 'files'],
  image: ['an image', 'images'],
  audio: ['a recording', 'recordings'],
};

/** `512 bytes`, `36 KB`, `1.4 MB` — binary multiples, as a file manager counts them. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes === 1 ? '1 byte' : `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * A recording's length as people say it, never as a clock: "1 h 05" from an
 * hour, "47 min" from five minutes, "1 min 34 s" under five, "12 s" under one.
 * The French pack writes the same units.
 */
export function recordingLength(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = whole % 60;
  if (hours > 0) return `${hours} h ${minutes < 10 ? '0' : ''}${minutes}`;
  if (minutes >= 5) return `${minutes} min`;
  if (minutes > 0) return rest > 0 ? `${minutes} min ${rest} s` : `${minutes} min`;
  return `${rest} s`;
}

/**
 * A language's name in `locale`, from its BCP 47 tag ("fr" is "French" in
 * English, "français" in French), through the platform's `Intl`. A tag `Intl`
 * cannot name is shown as written. The French pack names languages the same way.
 */
export function languageName(tag: string, locale: string): string {
  try {
    const name = new Intl.DisplayNames([locale], { type: 'language', fallback: 'none' }).of(tag);
    return name ? name.charAt(0).toLocaleUpperCase(locale) + name.slice(1) : tag;
  } catch {
    return tag;
  }
}

// Lists and percentages come from the platform's `Intl`, in British English.
const AND = new Intl.ListFormat('en-GB', { type: 'conjunction' });
/** A verdict's measure as a whole percentage: `96%`. */
const PERCENT = new Intl.NumberFormat('en-GB', { style: 'percent', maximumFractionDigits: 0 });

/** `a.pdf, b.pdf and c.pdf`, or `a.pdf, b.pdf, c.pdf and 4 more` when some are not named. */
function someNames(names: readonly string[], more: number): string {
  return AND.format(more > 0 ? [...names, `${more} more`] : names);
}

const OR = new Intl.ListFormat('en', { type: 'disjunction' });

/** The JSON types, as a refusal names them. */
const JSON_TYPES: Readonly<Record<string, string>> = {
  boolean: 'true or false',
  integer: 'a whole number',
  number: 'a number',
  string: 'a text',
  array: 'a list',
  object: 'an object',
};

/** What a text the method gives a format must be, by the standard's format name. */
const FORMAT_PROBLEMS: Readonly<Record<string, string>> = {
  email: 'Must be an email address.',
  uri: 'Must be a full web address, such as https://example.com.',
  'date-time': 'Must be a date and a time.',
  uuid: 'Must be a UUID.',
  hostname: 'Must be a host name, such as example.com.',
  ipv4: 'Must be an IPv4 address, such as 192.0.2.1.',
  ipv6: 'Must be an IPv6 address, such as 2001:db8::1.',
  time: 'Must be a time of day.',
};

/** The placeholder of a text the method gives a format: a value of that form. */
const FORMAT_PLACEHOLDERS: Readonly<Record<string, string>> = {
  email: 'name@example.com',
  uri: 'https://',
  uuid: '00000000-0000-0000-0000-000000000000',
  hostname: 'example.com',
  ipv4: '192.0.2.1',
  ipv6: '2001:db8::1',
};

/** A value's type, as a table's header names it to a person who has not seen the method. */
const TYPE_NAMES: Readonly<Record<FieldTypeWord, string>> = {
  text: 'Text',
  number: 'Number',
  integer: 'Integer',
  boolean: 'Yes or no',
  date: 'Date',
  enum: 'Choice',
  document: 'Document',
  image: 'Image',
  audio: 'Audio',
  object: 'Record',
  unknown: 'Data',
};

/** What happened to a missing item, for one and after a count of several. */
const ABSENCE_LABELS: Record<AbsenceWord, readonly [string, string]> = {
  failed: ['Could not be made', 'could not be made'],
  not_attempted: ['Not started', 'not started'],
  declared_absent: ['Nothing to show', 'with nothing to show'],
  not_provided: ['Not given', 'not given'],
  missing: ['Missing', 'missing'],
};

export const EN_FIELD_STRINGS: FieldStrings = {
  optionalBadge: 'Optional',
  selectPlaceholder: 'Select…',
  typeValuePlaceholder: 'Type a value…',
  writeHerePlaceholder: 'Write here…',
  jsonHint: 'Enter this value as raw JSON.',
  decrease: 'Decrease',
  increase: 'Increase',
  noItemsYet: 'No items yet',
  addItem: 'Add item',
  removeItemAria: (index) => `Remove item ${index}`,
  itemsCount: (count) => (count === 1 ? '1 item' : `${count} items`),
  itemsCountOf: (count, total) => `${count} of ${total} ${total === 1 ? 'item' : 'items'}`,
  fieldsCount: (count) => (count === 1 ? '1 field' : `${count} fields`),
  uploading: 'Uploading…',
  dropToUpload: 'Drop to upload',
  dropOrBrowse: 'Choose a file or drop it here',
  pasteUrlInstead: 'Paste a link instead',
  uploadUnavailable: 'Files cannot be uploaded here. Paste a link to the file instead.',
  noAcceptedFormat: 'This form cannot take a file in the formats this input accepts.',
  urlPlaceholder: 'https://…',
  fileUrlAria: (label) => (label ? `Link to the file for ${label}` : 'Link to the file'),
  uploadedFile: 'Attached file',
  encodedFileSummary: (format, bytes) => `${format} · ${formatBytes(bytes)}`,
  preview: 'Preview',
  removeFileAria: 'Remove file',
  previewUnavailablePdf: 'Preview unavailable - open to view.',
  pdfViewerUnavailable: 'This browser cannot show the PDF here.',
  openInNewTab: 'Open in a new tab',
  openLink: 'Open',
  documentPdfPreparing: 'Preparing the preview…',
  documentPdfFailed: 'Couldn’t prepare a preview.',
  documentPdfUnavailable: 'No preview for this file.',
  pdfPageNotDrawn: 'This page could not be drawn',
  pdfPagesContinue: (shown, total) =>
    `The document continues past these first ${shown} of its ${total} pages.`,
  resultAbsent: '—',
  resultAbsentDescription: 'Not provided',
  resultUndescribed: 'No output descriptor for this pipe — showing the raw value.',
  toggleRowDetails: (index) => `Show or hide the details of row ${index}`,
  rowDetailsColumn: 'Details',
  copyUrl: 'Copy the URL',
  copyText: 'Copy the text',
  download: 'Download',
  downloading: 'Downloading…',
  downloadIncomplete: (names) =>
    `${names.length === 1 ? 'One file' : `${names.length} files`} could not be saved: ${names.join(', ')}`,
  downloadFile: (name) => `Download ${name}`,
  downloadFileFailed: 'The file could not be saved',
  downloadPdf: 'Download PDF',
  downloadPdfBusy: 'Preparing the PDF…',
  downloadPdfFailed: 'The PDF could not be made',
  pageLoading: 'Loading the page…',
  pageLeftFrame: 'This page tried to leave its frame, so it is no longer shown here.',
  downloadHtml: 'Download HTML',
  fileNameTitle: 'File name',
  fileNameCancel: 'Cancel',
  fileNameConfirm: 'Download',
  viewRendered: 'Result',
  viewJson: 'JSON',
  copyJson: 'Copy the JSON',
  resultViewGroup: 'Result view',
  yes: 'Yes',
  no: 'No',
  yesProbability: (share) => `Probability of yes: ${PERCENT.format(share)}`,
  verdictConfidence: (share) => `Confidence: ${PERCENT.format(share)}`,
  ratingLevel: (position) => `Level ${position}`,
  pageNumber: (position) => `Page ${position}`,
  extractedTable: 'Table',
  showJson: 'Show JSON',
  showPicture: 'Show picture',
  showSource: 'Show source',
  showFormatted: 'Show formatted',
  showPages: 'Show pages',
  textNumber: (position) => `Text ${position}`,
  htmlFigure: (caption) => (caption ? `Figure: ${caption}` : 'Figure'),
  pageView: 'Page view',
  textAndImages: 'Text and images',
  pageImages: 'Images',
  imageNotShown: 'The picture could not be shown.',
  searchSources: 'Sources',
  viewImage: (name) => `View ${name}`,
  imagePosition: (position, count) => `${position} of ${count}`,
  previousImage: 'Previous picture',
  nextImage: 'Next picture',
  openOriginal: 'Open the original',
  unsupportedFileType: (formats) =>
    `That file type is not supported. Accepted formats: ${formats}.`,
  dropFilesOrBrowse: 'Choose files or drop them here',
  dropFilesToAdd: 'Drop to add the files',
  addFilesAria: (label) => (label ? `Add files to ${label}` : 'Add files'),
  filesAdded: (count) => (count === 1 ? '1 file added' : `${count} files added`),
  filesRefused: (names, more, formats) =>
    `${names.length + more === 1 ? 'Not added, because its' : 'Not added, because their'} file type is not supported: ${someNames(names, more)}. Accepted formats: ${formats}.`,
  filesLeftOut: (names, more, fitted) => {
    const these = names.length + more === 1 ? 'this file was' : 'these files were';
    const room =
      fitted === 0
        ? 'The list is full'
        : `The list had room for ${fitted === 1 ? '1 more file' : `${fitted} more files`}`;
    return `${room}, so ${these} not added: ${someNames(names, more)}.`;
  },
  oneFileOnly: 'This field takes one file.',
  oneFileOnlyInList: "This field takes one file. Drop several files on the list's drop area.",
  hideOptionalFields: 'Hide optional fields',
  hideOptionalInputs: 'Hide optional inputs',
  optionalFieldsCount: (count) => (count === 1 ? '1 optional field' : `${count} optional fields`),
  optionalInputsCount: (count) => (count === 1 ? '1 optional input' : `${count} optional inputs`),
  requiredField: 'Required',
  incompleteField: 'Incomplete: fill in its required fields',
  runWaitsFor: (names, more) => `Fill in ${someNames(names, more)} to run`,
  uploadFailed: 'This file could not be uploaded. Try again.',
  takePhoto: 'Take photo',
  takePhotoAria: (label) => (label ? `Take photo for ${label}` : 'Take photo'),
  addPage: 'Add page',
  photoPage: (number) => `Page ${number}`,
  photoImage: 'Photo',
  photoDocument: 'Document',
  retakePhoto: 'Retake',
  removePhoto: 'Remove',
  readingPhoto: 'Reading the photo…',
  photoUndecodable:
    "This photo's format can't be read here. Set your camera to save photos as JPEG, or choose a file instead.",
  photoNotKept: "This photo couldn't be kept. Take it again or remove it.",
  photoPagesChip: (name, count) => `${name} · ${count === 1 ? '1 page' : `${count} pages`}`,
  photoChip: (name) => `${name} · photo`,
  chooseFromSource: "Pick from your team's files",
  chooseFromSourceAria: (label) =>
    label ? `Pick from your team's files for ${label}` : "Pick from your team's files",
  fileSize: formatBytes,
  pageCount: (count) => (count === 1 ? '1 page' : `${count} pages`),
  fillWithExample: 'Fill with an example',
  examplesTitle: 'Examples',
  examplesHint: 'Choosing one fills the form. Nothing runs until you run it.',
  examplesLoading: 'Loading the examples…',
  examplesFailed: "Couldn't load the examples.",
  examplesNone: 'No examples yet. Run it, then save the run as an example.',
  examplesShown: (count) => (count === 1 ? '1 example' : `${count} examples`),
  replaceEnteredTitle: 'Replace what you entered?',
  replaceEnteredDescription: (name) =>
    `Filling the form with “${name}” replaces every value in it.`,
  replaceEnteredConfirm: 'Replace',
  exampleActions: (name) => `Actions for ${name}`,
  openExample: 'Open',
  renameExample: 'Rename',
  deleteExample: 'Delete',
  renameExampleTitle: 'Rename the example',
  exampleName: 'Name',
  renaming: 'Renaming…',
  renameFailed: "Couldn't rename the example.",
  deleteExampleTitle: (name) => `Delete “${name}”?`,
  deleteExampleDescription: 'This cannot be undone.',
  deleting: 'Deleting…',
  deleteFailed: "Couldn't delete the example.",
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',
  tryAgain: 'Try again',
  showMore: 'Show more',
  loadingMore: 'Loading more…',
  loadMoreFailed: "Couldn't load more.",
  storedTextLoading: (bytes) =>
    bytes === undefined
      ? 'Loading the whole text…'
      : `Loading the whole text (${formatBytes(bytes)})…`,
  storedTextStart: (bytes) =>
    bytes === undefined
      ? 'The start of a stored text'
      : `The start of a stored text of ${formatBytes(bytes)}`,
  storedTextUnloaded: (bytes) =>
    bytes === undefined
      ? 'This stored text could not be loaded. It starts:'
      : `This stored text of ${formatBytes(bytes)} could not be loaded. It starts:`,
  storedTextHeld: (bytes) =>
    bytes === undefined ? 'A stored text' : `A stored text of ${formatBytes(bytes)}`,
  storedTextEdit: 'Edit the text',
  storedTextReplace: 'Replace',
  storedTextEditFailed: 'The text could not be loaded. You can still run with it as it is.',
  storedTextsNotLoaded: (count) =>
    count === 1
      ? 'One stored text could not be loaded; the file holds its link instead.'
      : `${count} stored texts could not be loaded; the file holds their links instead.`,
  generatedMark: 'Generated',
  formMode: 'Form',
  pasteJsonMode: 'Paste JSON',
  fillModeGroup: (label) => `How to fill ${label}`,
  validJson: 'Valid JSON',
  notValidJsonYet: 'Not valid JSON yet',
  jsonSentAsText: 'Sent as text',
  validJsonFields: (matched, total) =>
    `Valid JSON · ${matched} of ${total} ${total === 1 ? 'field matches' : 'fields match'}`,
  validJsonItems: (count) => `Valid JSON · ${count === 1 ? '1 item' : `${count} items`}`,
  validJsonNotList: 'Valid JSON · not a list',
  validJsonMisshapen: (path) => `Valid JSON · ${path} is not of its input's shape`,
  useThisJson: 'Use this JSON',
  asManyAsYouLike: 'as many as you like',
  replaceFile: 'Replace',
  removeFile: 'Remove',
  removeNamedFile: (name) => `Remove ${name}`,
  moreFiles: (more, total) => `+ ${more} more · ${total} files in all`,
  moreImages: (more) => `+${more} more`,
  addMoreFiles: 'Add more files',
  addMoreImages: 'Add more images',
  fileSizeExact: (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`,
  uploadLimit: (bytes) => `${Math.round(bytes / (1024 * 1024))} MB`,
  fileTooLarge: (size, limit) => ` is ${size}, over your plan's ${limit} limit.`,
  filesTooLargeCount: (count) => `${count} files`,
  filesTooLarge: (limit, largest) =>
    ` are over your plan's ${limit} limit, the largest ${largest}.`,
  upgradePlan: 'Upgrade plan',
  dismiss: 'Dismiss',
  transcriptNoSpeech: 'We didn’t hear any speech in this recording.',
  transcriptLanguage: (tag) => languageName(tag, 'en'),
  transcriptSpeakers: (count) => (count === 1 ? '1 speaker' : `${count} speakers`),
  transcriptCopy: 'Copy',
  transcriptCopied: 'Copied',
  transcriptCopyAria: 'Copy the transcript',
  transcriptText: 'Text (.txt)',
  transcriptSubtitles: (extension) => `Subtitles (.${extension})`,
  transcriptDownloadText: 'Download the text as .txt',
  transcriptDownloadSubtitles: (extension) => `Download subtitles as .${extension}`,
  transcriptPlayFrom: (at) => `Play from ${at}`,
  transcriptLabel: 'Transcript',
  dropRecordingOrBrowse: 'Choose a recording or drop it here',
  otherAudioFormats: (formats) => `${formats.join(', ')} and other audio files`,
  recordingTooLarge: (limit) =>
    `This recording is too large: the limit is ${limit}. Save it at a lower quality, or split it in two.`,
  recordingLength,
  playerFor: (name) => `Player for ${name}`,
  playerForRecording: 'Player for the recording',
  play: 'Play',
  pause: 'Pause',
  playerPosition: 'Position in the recording',
  playerPositionText: (position, length) => `${position} of ${length}`,
  playerSpeed: 'Speed',
  playerSpeedOption: (label) => `Speed ${label}`,
  audioCopyPreparing: 'Preparing the recording…',
  audioCopyFailed: 'Couldn’t load the recording.',
  audioCopyUnavailable: 'Your browser can’t play this recording.',
  voiceGeneratedByAi: 'Voice generated by AI',
  textReadAloud: 'Text read aloud',
  copyTextReadAloud: 'Copy',
  copiedTextReadAloud: 'Copied',
  numberLocale: 'en-GB',
  problemBelowMinimum: (limit) => `Must be at least ${limit}.`,
  problemAboveMaximum: (limit) => `Must be at most ${limit}.`,
  problemNotAbove: (limit) => `Must be more than ${limit}.`,
  problemNotBelow: (limit) => `Must be less than ${limit}.`,
  problemNotInteger: 'Must be a whole number.',
  problemNotFinite: 'Must be a finite number.',
  problemTooShort: (limit) =>
    limit === 1 ? 'Must be at least 1 character.' : `Must be at least ${limit} characters.`,
  problemTooLong: (limit) =>
    limit === 1 ? 'Must be at most 1 character.' : `Must be at most ${limit} characters.`,
  problemPattern: 'Is not in the expected form.',
  problemFormat: (format) => FORMAT_PROBLEMS[format] ?? 'Is not in the expected form.',
  problemNotJson: 'This is not valid JSON. Check the quotes, commas and brackets.',
  problemJsonType: (types) => {
    const taken = types.filter((type) => type !== 'null');
    if (taken.length === 1 && taken[0] === 'object')
      return 'Must be a JSON object, written between { and }.';
    if (taken.length === 1 && taken[0] === 'array')
      return 'Must be a JSON list, written between [ and ].';
    return `Must be ${OR.format(taken.map((type) => JSON_TYPES[type] ?? type))}, written as JSON.`;
  },
  lengthCounter: (count, max) => `${count} / ${max}`,
  lengthCounterAria: (count, max) =>
    count <= max
      ? `${max - count} ${max - count === 1 ? 'character' : 'characters'} left`
      : `${count - max} ${count - max === 1 ? 'character' : 'characters'} too many`,
  examplesLabel: 'Examples',
  useExampleAria: (example) => `Use the example: ${example}`,
  formatPlaceholder: (format) => FORMAT_PLACEHOLDERS[format],
  questionPlaceholder: 'Ask your question…',
  scaleStepAria: (value, max) => `${value} out of ${max}`,
  foldedGroupShow: (count) =>
    count === 1 ? 'Show 1 reference or setting' : `Show ${count} references and settings`,
  foldedGroupHide: 'Hide references and settings',
  pasteScreenshot: 'Paste a screenshot',
  pasteNoImage: 'The clipboard holds no picture.',
  scanPages: 'Scan pages',
  uploadFileInstead: 'Upload a file instead',
  webpageUrlAria: (label) =>
    label ? `Address of the web page for ${label}` : 'Address of the web page',
  listUrlAria: (label) => (label ? `Link to a file to add to ${label}` : 'Link to a file to add'),
  addLink: 'Add',
  dropZoneLine: ({ kind, many }) => ({
    before: `Drop ${DROP_WHAT[kind][many ? 1 : 0]} or `,
    link: 'browse',
    after: '',
  }),
  orPasteALink: 'or paste a link',
  givenLinkPlaceholder: 'https://… or pipelex-storage://…',
  linkRefused: 'Use an https:// or pipelex-storage:// link.',
  cancelLink: 'Cancel the link',
  pasteALink: 'Paste a link',
  linkFetchedAtRun: (host) => `${host} · fetched when the run starts`,
  linkReadFromStorage: 'Pipelex storage · read when the run starts',
  aggregateSum: 'Total',
  aggregateAverage: 'Average',
  positionColumn: 'Position',
  absenceLabel: (word, count) => {
    const [one, several] = ABSENCE_LABELS[word];
    return count === 1 ? one : `${count} ${several}`;
  },
  absenceExpected: (count) =>
    count === 1
      ? 'This item has no result, and that is expected.'
      : 'These items have no result, and that is expected.',
  absenceNoReason: 'No reason was given.',
  missingCount: (count) => `${count} missing`,
  resultsCount: (results, missing) =>
    `${results} ${results === 1 ? 'result' : 'results'} · ${missing} missing`,
  outputMissing: 'The run finished, but this result is missing.',
  outputNothing: (onlyOutput) =>
    onlyOutput ? 'The run finished with nothing to show.' : 'This result has nothing to show.',
  absenceInData: (label, reason) => `missing · ${label}${reason ? `: ${reason}` : ''}`,
  typeName: (type) => TYPE_NAMES[type],
  typeList: (item) => `List · ${item}`,
  verdictCountsAria: 'By verdict',
  recordDetails: 'Details',
  meterValueText: (value, min, max) => `${value}, between ${min} and ${max}`,
  sliderUnset: 'Not set',
  scanPagesAria: (label) => (label ? `Scan pages for ${label}` : 'Scan pages'),
  pasteUnavailable:
    'The browser did not let this page read the clipboard. Click the drop zone and press Ctrl+V or ⌘V instead.',
  problemNonexistentTime:
    'This time does not exist on that day where you are: the clocks change. Pick another time.',
  problemInItem: (position, problem) => `Item ${position}: ${problem}`,
  runWaitsToFix: (name, problem, more) =>
    `Fix ${name} to run: ${problem}${more > 0 ? ` ${more === 1 ? '1 more value' : `${more} more values`} to fix.` : ''}`,
};
