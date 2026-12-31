/**
 * The headless core - the package's `.` entry, and its whole public surface.
 *
 * Deep paths are internal and not stable: what is not re-exported here can
 * change without a breaking release, which is exactly what keeps the
 * derivation swappable (docs/derivation-swap.md). No React lives behind this
 * file - see docs/dependency-budget.md.
 */

// The consumer-facing currency: the RunField descriptor.
export type {
  BooleanRunField,
  ConceptCategory,
  DateRunField,
  EnumRunField,
  FileRunField,
  ListRunField,
  NumberRunField,
  ObjectRunField,
  ProseRunField,
  RunField,
  RunFieldCommon,
  RunFieldKind,
  TextConstraints,
  TextRunField,
  JsonType,
  UnknownRunField,
} from './descriptor';
export { conceptCategory, isFileField } from './descriptor';

// What a person reads in place of an identifier. The descriptor carries an
// enum's values and no display label, and the standard is not asked for one:
// a choice's label is derived from its value, by this rule, wherever it is
// drawn - the control set's form and result view, the generative layer's
// choice controls, and a host's own. What a control stores stays the code.
export { enumValueLabeler, humanizeEnumValue, humanizeFieldName } from './humanize';

// The method's meaning, read by name (MTHDS 9.2.0): the intent, role and part
// hints this build knows, the words and tone of a choice's options, the role
// layout of a form, the problems a value's contract facts find, and a number
// written in its unit. Every reader answers from the descriptor, never from a
// value, and ignores a word it does not know. See docs/method-form.md and
// docs/result-view.md.
export type {
  ChoiceOption,
  ContractFormat,
  IntentWord,
  OptionTone,
  PartWord,
  RoleWord,
} from 'mthds/protocol';
export {
  INTENT_WORDS,
  OPTION_TONES,
  PART_WORDS,
  ROLE_WORDS,
  hasOptionDescriptions,
  hasTones,
  intentOf,
  memberWithPart,
  optionDetail,
  optionTone,
  partOf,
  roleOf,
} from './hints';
export type { FormGroup } from './field-roles';
export { effectiveRole, formGroupOf, formHasRoles, orderByRole } from './field-roles';
export type { LocatedProblem, ValueCheckOptions, ValueProblem } from './value-checks';
export { codePointLength, firstValueProblem, valueProblem } from './value-checks';
export {
  FALLBACK_NUMBER_LOCALE,
  amountsHaveCents,
  canonicalNumberLocale,
  currencyAffix,
  formatFieldNumber,
  isCurrencyUnit,
  unitSymbol,
} from './number-format';

// The ONE derivation function - the wire input-form descriptor mapped
// structurally onto RunField, with the contract beside it for the two
// schema-derived facts (contentKey, nested list bounds). The wire types are
// the standard's, re-exported so a host can type the artifacts it passes in;
// `getPipeInputForm` is `getPipeIOContract`'s twin for the sibling artifact.
// The descriptor and the NODE type it holds. The node is exported beside it
// because a consumer that builds a descriptor - a test fixture, a host
// synthesising one slot - needs to name the thing inside, and reaching past
// this barrel into `mthds/protocol` to get it is a phantom import for anyone
// who consumes this package through `@pipelex/mthds-ui`.
export type { InputForm, InputFormTopLevelField, PipeInputFormDescriptor } from 'mthds/protocol';
export { buildResultField, buildRunFields, getPipeInputForm } from './derive';

// The output half - a standard artifact since the version that grew `output_form`
// and put a `json_schema` on the output contract. The types are the standard's,
// re-exported beside the lookup; see ./output-form.
export type { OutputForm, PipeOutputFormDescriptor } from './output-form';
export { getPipeOutputForm } from './output-form';
export { collectStuffFiles } from './stuff-files';
export type { StuffFile, StuffFileKind } from './stuff-files';
// What saving a result means, planned with no DOM: the files, their names and
// types, and the URL the gate admitted or the inline text for each. Exported
// for a host that renders results its own way and still wants the same
// downloads; the browser delivery is `./react`'s. See ./save-plan.
export type {
  SaveFailure,
  SaveFile,
  SaveFileKind,
  SaveFiles,
  SavePlan,
  SavePlanOptions,
  SaveResult,
  UnavailableFile,
} from './save-plan';
export { planFileSave, planStuffSave } from './save-plan';

// What a `document`, `image` or `audio` slot accepts - a mirror of the runtime's format
// table, exported because a host that uploads files needs the same answer the
// control uses. The helpers take a format LIST (a field's `formats`), and
// `narrowFileFormats` narrows a whole field tree to the MIME types a host's
// server takes, so the form and the server hold one list. `formatsForSite`
// gives the formats a site's standard tokens name (`file_formats`, MTHDS
// 11.2.0), looked up among every format a kind can take
// (`everyFormatForKind`), which is what `buildRunFields` stamps. See
// ./file-formats and ./narrow-file-formats.
export type { FileFormat, FileFormatToken } from './file-formats';
export {
  AUDIO_FORMATS,
  DOCUMENT_FORMATS,
  IMAGE_FORMATS,
  acceptLabel,
  acceptMap,
  everyFormatForKind,
  formatsForKind,
  formatsForSite,
  isAcceptedFile,
} from './file-formats';
export { narrowFileFormats } from './narrow-file-formats';
// Which file inputs the file control offers its camera on: a document or an
// image input whose formats accept the file its photos make. See ./photo-file
// and docs/camera.md.
export { takesPhotos } from './photo-file';

// ...and how to READ what one comes back as. The result side's twin of that
// table: the pinned content models of `native.Document`, `native.Image`,
// `native.Audio`, `native.Date`, `native.Page`, the verdicts (yes/no, rating, choice) and a
// search's answer with its sources, read by the kind or the concept the
// descriptor STATES. It lives in core rather
// than beside the control that renders it for the same reason the format table
// does - a host showing a result its own way needs the same answer, and two
// copies of an answer is two places for it to drift. See ./native-content.
export type {
  AudioContentView,
  ChoiceContentView,
  CitationSegment,
  CompositeMember,
  DataUrlView,
  DateContentView,
  DocumentContentView,
  HtmlContentView,
  ImageContentView,
  PageContentView,
  RatingContentView,
  SearchResultContentView,
  SearchSourceView,
  YesNoContentView,
} from './native-content';
export {
  NATIVE_CHOICE_CONCEPT_REF,
  NATIVE_COMPOSITE_CONCEPT_REF,
  NATIVE_DATE_CONCEPT_REF,
  NATIVE_HTML_CONCEPT_REF,
  NATIVE_PAGE_CONCEPT_REF,
  NATIVE_RATING_CONCEPT_REF,
  NATIVE_SEARCH_RESULT_CONCEPT_REF,
  NATIVE_YES_NO_CONCEPT_REF,
  TYPED_SCALAR_MARKERS,
  citedSource,
  formatDateContent,
  hasTypedScalarMarkers,
  isNativeCompositeNode,
  isNativeDateNode,
  isNativeHtmlNode,
  isNativePageNode,
  isNativeSearchResultNode,
  isViewableUrl,
  nativeVerdictOf,
  readAudioContent,
  readChoiceContent,
  readCompositeContent,
  readDataUrl,
  readDateContent,
  readDocumentContent,
  readHtmlContent,
  readImageContent,
  readPageContent,
  readRatingContent,
  readSearchResultContent,
  readYesNoContent,
  splitCitations,
  viewableUrl,
} from './native-content';
// A transcript (`native.Transcript`), keyed by its concept: read, laid out from
// its segments (turns when they name speakers, times when every one has one),
// and written out as the `.txt` and the subtitles its view downloads, for a
// host that draws or saves a transcript its own way. See ./transcript and
// docs/result-view.md, "A transcript".
export type {
  SubtitleFormat,
  SubtitleOptions,
  TranscriptContentView,
  TranscriptLine,
  TranscriptSegmentView,
  TranscriptShape,
  TranscriptTurn,
} from './transcript';
export { NATIVE_TRANSCRIPT_CONCEPT_REF, isNativeTranscriptNode } from './native-content';
export {
  LAST_CUE_SECONDS,
  TRANSCRIPT_MEDIA_TYPES,
  readTranscriptContent,
  transcriptClock,
  transcriptCopyText,
  transcriptIsEmpty,
  transcriptLineAt,
  transcriptPlainText,
  transcriptShape,
  transcriptSpeakerCount,
  transcriptSubtitles,
  transcriptTurns,
} from './transcript';

// The natives whose value may live in storage (`Text`, `Markdown`, `Html`,
// `JSON`, and every concept refining one), read by concept: which property
// holds the value inline, the reference a stored one carries instead, and the
// inline form once its text is loaded. Loading is the host's (`LoadText`).
// See ./stored-value and docs/stored-values.md.
export type { LoadText, StoredReferenceView } from './stored-value';
export {
  STORED_REFERENCE_MEMBERS,
  STORED_VALUE_KEYS,
  inlineStoredValue,
  isStoredValueNode,
  loadStoredValues,
  readStoredReference,
  storedValueKeyOf,
} from './stored-value';

// Readiness - what the Run button gates on.
//
// `computeReadiness` is the answer for a form; `gateRunInputs` (below) is the
// answer for a server, and it is built from these same predicates so the two
// cannot disagree. The three underneath it are exported for the cases that are
// genuinely neither:
//   - `isFilled` is the LEAF predicate - "is there anything here?" - and the one
//     to reach for outside gating entirely, such as deciding whether an optional
//     section starts folded.
//   - `fieldFilled` applies it to one descriptor, honouring what that field's
//     concept demands inside it (required children, a declared item count).
//   - `mustBeFilled` answers whether a field gates at all.
// Do not assemble a server gate out of them by hand: `gateRunInputs` exists
// because the near-miss pair is easy to pick and impossible to test for without
// a structured concept.
export type { GateRefusal, PatternBreach, Readiness } from './readiness';
export {
  breachWithin,
  computeReadiness,
  patternBreaches,
  standingBreaches,
  fieldFilled,
  gateRefusal,
  anyOptionalStructureOpen,
  foldsBehindOptionalDisclosure,
  isFilled,
  isFoldedOptional,
  isOptionalStructure,
  mustBeFilled,
  optionalStructureOpen,
  refusedValue,
  shownAsOptional,
} from './readiness';

// Seeding from the method's authored defaults. `seedInputs` seeds a whole form
// and leaves every optional structure closed unless it carries an authored
// default of its own; `seedObjectValue` is what one optional structure holds
// the moment it is opened. A "+ N optional" disclosure opens and closes the
// optional structures it folds with `openOptionalStructures` and
// `closeOptionalStructures` - the calls the object control makes, exported for
// a host that renders the top-level disclosure itself. See ./seed.
export {
  closeOptionalStructures,
  openOptionalStructures,
  seedInputs,
  seedObjectValue,
} from './seed';

// The typed pipe_io_contracts mirror and its gating predicates.
export type {
  InputPresence,
  IOMultiplicity,
  PipeIOContract,
  PipeIOContracts,
  PipeInputContract,
  PipeOutputContract,
} from './contracts';
export {
  buildPipeRef,
  getPipeIOContract,
  inputMustBeFilled,
  isFixedCountInput,
  isOptionalInput,
  isPluralInput,
} from './contracts';

// A result that is missing: a gap in a list declared `X?[]`, or a whole output
// the run left absent. The one place that says what is an absence, what its
// first cause is, what it is told as and how neighbours fold, for a host that
// draws or counts results its own way. The words come from a `./react` language
// pack (`fieldStringsFor`). See ./absence and docs/missing-results.md.
export type {
  AbsenceStrings,
  AbsenceView,
  AbsenceWord,
  AbsenceWords,
  ListEntries,
  ListEntry,
  ListGapEntry,
  ListItemEntry,
  ReadAbsenceReason,
} from './absence';
export {
  absenceLine,
  absenceWords,
  isAbsence,
  isMissingItem,
  outputAbsenceWords,
  readAbsence,
  readListEntries,
} from './absence';

// The run gate. `gateRunInputs` is the whole chain as one call and is what a
// SERVER should use - it re-applies the Run button's own emptiness rule, which
// is the step hosts got wrong when they assembled the four themselves. The four
// stay exported for a host that renders its own panel and needs the schema or
// the verdict on its own.
export type { RunInputsGateResult, RunInputsVerdict } from './gate';
export {
  apiInputsFromSchemaData,
  buildRunInputsSchema,
  gateRunInputs,
  prepareRunInputs,
  validateRunInputs,
} from './gate';
export type { RunInputError } from './gate-validator';
export { validateRunInputsSchema } from './gate-validator';

// Store/wire value conversions.
export type { OutputEntry } from './values';
export {
  apiInputsFromRunValues,
  fieldsForContract,
  inputDataFromWorkingMemory,
  loadedRunValue,
  outputsFromPipeOutput,
  rjsfDataFromRunValues,
  runValuesFromInputs,
  runValuesFromStore,
  sameRunValues,
  setValueAtPath,
  storeInputDataFromRunValues,
} from './values';

// The two optional host seams beside the upload: where a file field takes a
// file the host already stores, and where a form takes a saved example. The
// shapes a host answers with, and the rules that write an answer into a value.
// The controls are `./react`'s. See ./sources and docs/sources.md.
export type {
  ExampleSource,
  ExampleSourcePage,
  ExampleSourceQuery,
  FormExample,
  SourceFile,
} from './sources';
export { addChosenFiles, chosenFilesAdded, roomForChosenFiles, sourceFileValue } from './sources';

// Wire format - deflate/inflate and the exactly-one-wrapper invariant.
export {
  deflateAllInputs,
  deflateInput,
  healStringWrappers,
  inflateAllInputs,
  inflateInput,
  pruneEmptyOptionals,
  resolveConceptCode,
} from './wire-format';

// JSON whose integers keep every digit, past `Number.MAX_SAFE_INTEGER` as a
// `bigint`: how a box of JSON is read, and what a host writes the form's inputs
// with, since `JSON.stringify` throws on one. See docs/stored-values.md.
export { parseJsonExactly, stringifyJsonExactly } from './exact-json';

// Date leniency (pydantic-parity) and display helpers.
export {
  asCalendarDate,
  dayWithinDateTime,
  isAcceptableDate,
  isAcceptableDateTime,
  toDateInputValue,
  toStoredDateValue,
} from './date-format';

// Validation-error presentation.
export type { Translate, ValidationMessageKey } from './validation-message';
export { describeValidationError, displayValue, valueAtProperty } from './validation-message';

// Schema utilities - the ONE anyOf collapse and the ONE $defs walker.
export type { CollectDefsOptions, JsonSchema } from './schema-utils';
export {
  collapseNullable,
  collectSchemaDefs,
  derefSchema,
  flattenAnyOf,
  hoistDefsToRoot,
  resolveSchemaIndirection,
  schemaTypeOf,
} from './schema-utils';

// RJSF-shaped schema preparation (consumed by the gate, and by hosts still
// rendering an RJSF panel).
export { normalizeSchemaForRjsf, prepareSchemaForRjsf } from './normalize-schema';
