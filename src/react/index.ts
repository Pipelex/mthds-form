/**
 * The control set - the package's `./react` entry, and its whole public
 * surface. Deep paths, including the vendored `ui/` primitives, are internal
 * and not stable.
 */

export type { FieldEnv, FieldRendererProps } from './field-renderer';
export type { AllowUrl, FileKind } from './allow-url';
export type { PictureOrigins } from './picture-origins';
export type { RowMove } from './row-moves';
export { FieldRenderer } from './field-renderer';

export { BooleanField } from './boolean-field';
export { DateField } from './date-field';
export { EnumField } from './enum-field';
// A file field takes the result view's file settings (`loadBytes`, `pdfWorker`,
// `openExternal`, typed below with the result view's seam) and a resolver of
// either shape (`FormResolveUrl`). See docs/upload-seam.md.
export type { FileValue, FormResolveUrl, LoadFileSize, UploadedFile } from './file-field';
export { AudioField, DocumentField, ImageField } from './file-field';
// The one player for a recording, shared by the audio input and the result
// view: play, a progress bar, the clock and the speed, with a handle to seek
// and read the position, which a transcript follows. See docs/result-view.md,
// "The audio player".
export type { AudioPlayerHandle, AudioPlayerProps } from './audio-player';
export { AudioPlayer } from './audio-player';
// A transcript beside the player of its recording, which the result view draws
// for a `native.Transcript` result; exported for a host that draws one
// elsewhere. The recording comes from the host (`TranscriptRecording`), on the
// result view through `ResultEnvProvider`'s `transcriptRecording`. See
// docs/result-view.md, "A transcript".
export type { TranscriptViewProps } from './transcript-view';
export { TranscriptView } from './transcript-view';
export { ListField } from './list-field';
export { NumberField } from './number-field';
export { ObjectField } from './object-field';
export { ProseField, TextField } from './text-field';
export { UnknownField } from './unknown-field';

// The one line for a file over the upload limit, which every file field and a
// list of files' drop area show under their drop zone when the form is given
// `maxFileBytes`; exported for a host that refuses a file elsewhere (a prompt's
// attachment, a toast) in the same words. See docs/upload-seam.md, "A file
// over the upload limit".
export type { OversizedFile } from './file-too-large';
export { FileTooLarge, isOverLimit } from './file-too-large';

// The whole input form of one method: `useMethodForm` holds its state (the
// seed, the uploads, the gate, the run inputs) and `MethodForm` renders its
// fields. The host keeps its panel, its run button and its history. See
// docs/method-form.md.
export type {
  MethodFormController,
  MethodFormProps,
  MethodFormState,
  MethodFormUploadContext,
  MethodFormValues,
  UseMethodFormOptions,
} from './method-form';
export { InputCard, MethodForm, useMethodForm } from './method-form';
export { InputsFillingProvider } from './inputs-filling';

// The two optional host seams beside the upload, as controls. A form given a
// file source offers the team's files on every file field (`FieldEnv.fileSource`
// carries it to each), and one given an example source offers "Fill with an
// example". `MethodForm` mounts both from `useMethodForm`'s options; these are
// for a host that renders its own form around `FieldRenderer`. The seams'
// shapes are re-exported from the core entry, where a host's server reads them
// too; `FilePickerSource` and `ExamplePickerSource` are the two shapes of the
// control set's own, the host's file picker, which it draws itself, and an
// example source with the line under each row's name, since a rendering has no
// place in the headless core. See docs/sources.md.
export type {
  ExampleSource,
  ExampleSourcePage,
  ExampleSourceQuery,
  FormExample,
  SourceFile,
} from '../core';
export type {
  FilePickerEntryProps,
  FilePickerProps,
  FilePickerRequest,
  FilePickerSource,
} from './file-picker';
export { FilePicker, FilePickerEntry } from './file-picker';
export type { ExamplePickerSource, FillWithExampleProps } from './example-fill';
export { FillWithExample } from './example-fill';

export type { ResultFieldProps } from './result-field';
export { ResultField } from './result-field';

// The panel a host mounts: the header, the Result/JSON switch, and the field
// tree beneath them. `ResultField` stays exported for a host composing its own.
export type { StuffViewerProps, StuffViewerView } from './stuff-viewer';
export { JsonView, StuffViewer } from './stuff-viewer';
// A result that is missing, as the view draws it: a gap's line, card or frame,
// and a whole output's. For a host that draws a list of its own, with the
// reading and the words of the core entry (`readListEntries`, `absenceWords`,
// `outputAbsenceWords`). `ReadAbsenceReason` is what `ResultEnvProvider` asks
// for a reader who is not shown every reason. See docs/missing-results.md.
export type { MissingItemForm, MissingItemProps } from './missing-item';
export { MissingItem } from './missing-item';
export type { ReadAbsenceReason } from '../core';
// The default delivery for a planned save: fetch each URL and save the bytes in
// this browser tab. What a host gets when it supplies no `saveFiles`, exported
// for one that falls back to it. The plan itself is the core entry's
// (`planStuffSave`).
export { saveInBrowser } from './save-in-browser';
// The host's seam for turning a stored reference into a fetchable URL. Without
// it a result view paints whatever `public_url` the payload carries, which on a
// hosted platform is a presigned URL that expires — see result-env.tsx. The same
// provider takes the host's save function, which download controls to draw, and
// whether a table too wide for its box scrolls or stacks its rows, and the
// host's own PDF maker for an HTML page. `resolveRendition` is the host's
// smaller copy of a picture, for a gallery's tiles and a cell's thumbnail, and
// `resolveDocumentPdf` the host's PDF of a document the browser cannot render.
// `resolveAudioCopy` is the host's other source of a recording the browser
// refused to play; a host drawing `AudioPlayer` itself hands it an `askCopy`.
// `loadBytes` and `pdfWorker` let the view draw a PDF it cannot frame itself,
// with pdf.js, and `openExternal` is how the links inside it leave the view.
export type {
  AskAudioCopy,
  AskDocumentPdf,
  AudioCopyAnswer,
  AudioCopyAsk,
  AudioCopyRequest,
  BytesRequest,
  DocumentPdfAnswer,
  DocumentPdfRequest,
  DownloadDisplay,
  DownloadFileKind,
  LoadBytes,
  OpenExternal,
  PdfPage,
  PdfWorkerConfig,
  PdfWorkerSource,
  ProseImages,
  RenderPdf,
  RenditionRequest,
  ResolveAudioCopy,
  ResolveDocumentPdf,
  ResolveRendition,
  ResolveShareUrl,
  ResolveUrl,
  ResolveUrls,
  TableLayout,
  TranscriptRecording,
  TranscriptRecordingFor,
} from './result-env';
// `loadText` reads a stored text (`{url, size, mime_type, preview}`) for the
// result view and the form. Its shape is the core entry's, where a host's
// server can name it too. See docs/stored-values.md.
export type { LoadText, StoredReferenceView } from '../core';
export {
  ResultEnvProvider,
  useLoadBytes,
  useLoadText,
  useOpenExternal,
  usePdfWorker,
  useProseImages,
  useResolveAudioCopy,
  useResolveDocumentPdf,
  useResolveRendition,
  useResolveShareUrl,
  useResolveUrl,
  useResolvedUrl,
} from './result-env';

// The bounds of a PDF the view draws itself: the largest file it draws, and the
// largest image pdf.js decodes on a page. See docs/result-view.md.
export { PDF_PAGES_MAX_BYTES, PDF_PAGES_MAX_IMAGE_PIXELS, PDF_PAGES_MAX_PAGES } from './pdf-pages';

// The markup arm of the result view, exported on its own for a host that renders
// a `native.Html` value outside a result tree. It is a sandboxed frame rather
// than an innerHTML write - see the module header for what the sandbox stops.
export type { HtmlPreviewProps } from './html-preview';
export { HtmlPreview } from './html-preview';
// Make a PDF of an HTML page in the browser, from a script-free copy laid out
// with its print rules, and save it in one click. The result view draws the
// control on every page; these are for a host drawing its own. The libraries
// that paint and assemble the PDF load on first use, never with this entry.
export type { HtmlPdf, HtmlPdfOptions } from './html-pdf';
export { renderHtmlPdf } from './html-pdf';
export type { PdfDownloadButtonProps } from './pdf-download-button';
export { PdfDownloadButton } from './pdf-download-button';
// The stored pictures an HTML page names, resolved through a host's resolvers:
// what the result view does before it frames, rasterises or saves a page, for a
// host calling `renderHtmlPdf` or saving a page on its own.
export type { MarkupResolvers } from './markup-storage';
export { resolveHtmlStorageUrls } from './markup-storage';
// How every `prose` result is typeset. Exported because a host rendering its
// own summary of a run wants the same typesetting the panel uses, and because
// re-deriving it is how two markdown renderings on one page start to disagree.
export type { MarkdownCitation, MarkdownProps } from './markdown';
export { Markdown } from './markdown';

export { FieldShell } from './field-shell';
export { ConceptPill } from './concept-pill';
export { OptionalToggle } from './optional-toggle';
export { fieldControlClass } from './field-styles';

export type { DropZoneLine, DropZoneWhat, FieldStrings } from './field-strings';
// What `FieldStrings.typeName` words, for a host translating it.
export type { FieldTypeWord } from './field-type';
export { DEFAULT_FIELD_STRINGS, FieldStringsProvider, useFieldStrings } from './field-strings';
// A complete French `FieldStrings`, for a host with no catalogue of its own.
export { EN_FIELD_STRINGS } from './locales/en';
export { FR_FIELD_STRINGS } from './locales/fr';
export { FIELD_STRINGS_BY_LOCALE, SUPPORTED_LOCALES, fieldStringsFor } from './locales';

export { FieldDomIdProvider, useFieldDomId } from './field-dom-id';

export type { FieldPresentation } from './field-presentation';
export { FieldPresentationProvider, useFieldPresentation } from './field-presentation';
// The kernel's wording of an identifier, re-exported beside the presentation
// that applies it so a host labelling its own control in `app` needs one
// import. Its home is the core entry, with the enum value's wording beside it.
export { humanizeFieldName } from '../core/humanize';
