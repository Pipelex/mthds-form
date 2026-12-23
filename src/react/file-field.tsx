'use client';

import { shownAsOptional } from '../core/readiness';
import {
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { useDropzone } from 'react-dropzone';
import {
  AudioLines,
  Camera,
  ClipboardPaste,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  ImageOff,
  Link2,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { AudioPlayer } from './audio-player';
import { DropZoneLine } from './drop-zone-line';
import { ZoneLink } from './zone-link';
import { EMPTY_LINK_DRAFT, LinkEntry, type LinkDraft } from './link-entry';
import { givenLink, linkFacts, looksLikeLink } from './file-link';
import { fileSizeOf, InputFillContext, ListRowContext, useChosenFileSizes } from './field-context';
import { FileTooLarge, isOverLimit, type OversizedFile } from './file-too-large';
import {
  borderStrongClass,
  focusOutlineClass,
  focusVisibleFileInputOutlineClass,
  focusWithinOutlineClass,
  linkBorderClass,
  linkHoverBorderClass,
  linkTextClass,
  linkTintFillClass,
} from './role-tokens';
import { cn, isThenable, storedUrlOf } from './utils';
import type { FileRunField } from '../core';
// Value imports come from the specific module, never the `../core` barrel - the
// barrel reaches the gate and the gate reaches its validator. See docs/dependency-budget.md.
import { acceptMap, formatOfFilename, isAcceptedFile, type FileFormat } from '../core/file-formats';
import { readDataUrl, stripUrlWhitespace, viewableUrl } from '../core/native-content';
import { withAcceptedType } from './accepted-file';
import { takesPhotos } from '../core/photo-file';
import { sourceFileValue } from '../core/sources';
import { FieldShell } from './field-shell';
import { encodedFileSummary } from './encoded-file';
import { fieldLabel, useFieldPresentation, type FieldPresentation } from './field-presentation';
import { audioZoneHint, formatsLine } from './formats-line';
import { useFieldStrings, type FieldStrings } from './field-strings';
import {
  appMiniButtonClass,
  fieldControlClass,
  quietToggleClass,
  rowActionClass,
  smallPrintClass,
} from './field-styles';
import { intentOf } from '../core/hints';
import { useFieldDomId } from './field-dom-id';
import { FilePicker, FilePickerEntry, type FilePickerSource } from './file-picker';
import { useListDropArea } from './list-drop-area';
import { dataUrlBytes, imagePreviewDataUrl } from './local-file-preview';
import { countPdfPages, hasPdfWorker, PdfPages } from './pdf-pages';
import { CameraInput, TakePhotoButton } from './photo-camera';
import { PhotoPageStrip } from './photo-page-strip';
import { usePhotoPages } from './photo-pages';
import { measureRecording, type AudioProbe } from './recording-length';
import { usePageBase, usePageOrigin } from './page-origin';
import { paintsDirectly, type PictureOrigins } from './picture-origins';
import type {
  BytesRequest,
  LoadBytes,
  OpenExternal,
  PdfWorkerConfig,
  ResolveUrl,
} from './result-env';

/**
 * What the control refused: a file of a type the slot does not accept, or a
 * batch of several files dropped on a field that takes one. `over` is the
 * value's URL when it was refused, so a refusal describes that value only: a
 * file another writer puts in the field is a newer answer, and the refusal is
 * not shown beside it even for the one frame before an effect forgets it.
 */
type Refusal = ({ kind: 'type'; name: string } | { kind: 'batch' }) & {
  over: string | undefined;
};

/** The serializable value of a file field. URL is what the runner sends. */
export interface FileValue {
  url?: string;
  filename?: string;
  /**
   * The type the run declares for the file, sent as its `mime_type`: written
   * only for a file chosen from the host's files that its store recorded under
   * another type its format answers to (`sourceFileValue`).
   */
  mime_type?: string;
  /** The stored file's size in bytes, when the value carries it, as a stored reference does. */
  size?: number;
}

/** What a host's upload resolves to: the stored file's URL, or its URL and name. */
export type UploadedFile = string | { url: string; filename?: string };

/**
 * How the form turns a stored reference into a URL a preview can load.
 *
 * Either the result view's own {@link ResolveUrl}, synchronous, so a host
 * hands the form and the results one function, or an asynchronous one, for a
 * host that presigns per file. Either answers `null` or `undefined` for a
 * reference it cannot resolve, and an asynchronous one may reject. Its answer
 * passes the URL gate before anything paints it. See docs/upload-seam.md,
 * "`resolveUrl`, and when it is not needed".
 */
export type FormResolveUrl = ResolveUrl | ((uri: string) => PromiseLike<string | null | undefined>);

/**
 * The size in bytes of a file the host stores, by its reference, at once or
 * later. `null`, `undefined` or a rejection is a size the host cannot tell,
 * and the file is then shown without one. See docs/upload-seam.md, "An audio
 * input".
 */
export type LoadFileSize = (
  uri: string,
) => number | null | undefined | PromiseLike<number | null | undefined>;

interface FileFieldProps {
  field: FileRunField;
  value: FileValue | undefined;
  /**
   * Called when a file is dropped/picked - the parent uploads and sets value.
   *
   * It may return the upload: a promise of what it stored, whose URL is the
   * one the host writes into the value. The control then knows its upload's
   * own result by that URL, so the dropped file's preview is kept for it
   * whichever render the host writes it in, and a rejection retires the
   * preview at once. Returning nothing leaves the control to judge the upload
   * by when its value lands (docs/upload-seam.md).
   *
   * Absent means the host cannot store a file, and the control then offers no
   * dropzone and no picker: the link input is open from the start, with a line
   * saying a file cannot be uploaded here.
   */
  onDropFile?: (file: File) => void | PromiseLike<UploadedFile | void>;
  /**
   * Whether the link input is offered, `true` when absent. `false` removes the
   * "Paste a link instead" toggle and the input behind it, and says nothing about
   * which values are valid. With no `onDropFile` either, the control throws.
   */
  allowUrl?: boolean;
  /**
   * The web origins, beside the page's own, the field paints a picture from
   * straight from its address. Absent, every web address is painted; a list
   * (`[]` for the page's own origin alone) shows a picture at any other
   * origin as a link to open instead, so a host whose content policy keeps
   * `img-src` to its own origin never has the field load a third party's
   * picture. See docs/upload-seam.md, "Which addresses a field paints as a
   * picture".
   */
  pictureOrigins?: PictureOrigins;
  /**
   * Called when the field starts making a file from photos it has not yet
   * handed to `onDropFile`, and the function it returns is called once it has,
   * once nothing is left to make, or when the field unmounts: meanwhile the
   * field holds pages its value does not reflect yet, and a run started then
   * would send a stale file. A host counts it as an upload in flight. Absent,
   * the field writes its value empty the moment its pages change. See
   * docs/camera.md and docs/upload-seam.md.
   */
  onPreparingFile?: () => () => void;
  /** Manual URL paste / clear flows through here too. */
  onChange: (value: FileValue | undefined) => void;
  id: string;
  /** Parent-driven async state. */
  uploading?: boolean;
  /**
   * Why the host's upload of this field's file failed. Shown in the alert slot
   * a refused format uses, until the host removes it. A clear or a typed link
   * hides it until the host sends a different message or removes it; a refused
   * pick shows its refusal in its place.
   */
  uploadError?: string;
  /** Resolve a `pipelex-storage://` URI to a viewable URL (stored-file preview). */
  resolveUrl?: FormResolveUrl;
  /**
   * A stored file's bytes, from which a stored PDF's pages are drawn. The
   * result view's own seam: the same function a host hands `ResultEnvProvider`.
   * Takes effect only with `pdfWorker`. See docs/upload-seam.md, "What a
   * file's preview paints from".
   */
  loadBytes?: LoadBytes;
  /**
   * A stored file's size, which a recording's card shows when the field did
   * not take the file itself: one brought back from an earlier run or an
   * example, or chosen from the host's files without a `size`.
   */
  loadFileSize?: LoadFileSize;
  /**
   * pdf.js's worker, which turns the page renderer on: a PDF the field holds,
   * dropped or stored, is then drawn page by page onto canvases. Without it a
   * PDF's preview is a compact card. The result view's own setting.
   */
  pdfWorker?: PdfWorkerConfig;
  /** How the host opens a link to another page, as in the result view. */
  openExternal?: OpenExternal;
  /**
   * Where the field can take a file the host already stores. When given, the
   * empty field offers "Choose from your team's files" under its own controls,
   * and the chosen file is written through `onChange` as `{ url, filename }`,
   * the value an upload writes. See docs/sources.md.
   */
  fileSource?: FilePickerSource;
  /**
   * The upload limit in bytes. A file over it is refused in the browser before
   * anything is sent, and the field says so in the one over-the-limit line
   * (`FileTooLarge`). Absent, no limit is checked here; the host's upload
   * still enforces its own.
   */
  maxFileBytes?: number;
  /** Where the over-the-limit line's "Upgrade plan" goes. Absent, the line has no link. */
  upgradeHref?: string;
  error?: string;
  disabled?: boolean;
}

const IMAGE_EXT_RE = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|$)/i;
const PDF_EXT_RE = /\.pdf(\?|$)/i;
const DATA_URL_MIME_RE = /^data:([^;,]+)/i;
/** `http:` or `https:` - a link the person can read, and may have pasted. */
const WEB_URL_RE = /^\s*https?:\/\//i;
/** Any URL scheme at the start of the value: `pipelex-storage:`, `data:`, `blob:`, `ftp:`… */
const URL_SCHEME_RE = /^\s*[a-z][a-z0-9+.-]*:/i;

/**
 * Whether a file value's URL may be shown to an end user as it is: a web link,
 * or text with no scheme at all (`example.com/brief.pdf`), which is a link a
 * person typed rather than an address a host minted. Anything else carries a
 * scheme only the host can resolve - a `pipelex-storage://` reference above
 * all - and is not shown in `app`.
 *
 * The scheme-less half matters after a remount: the control no longer knows
 * what it typed, and a link typed without a scheme would otherwise be stored,
 * submitted and visible nowhere - blanked in the link input, and absent from
 * the card, whose title is only "Attached file" when there is no filename.
 *
 * Accepted limit: a scheme-less value with a port (`localhost:3000/x`,
 * `example.com:8080/x`) reads as having a scheme, since `localhost:` and
 * `example.com:` are valid scheme syntax, so it stays hidden until the person
 * types it again or adds `https://`.
 */
function isReadableLink(url: string): boolean {
  return WEB_URL_RE.test(url) || !URL_SCHEME_RE.test(url);
}

/**
 * The address the link input writes for the text in it: trimmed, since a link
 * pasted with a space around it is the same link, and with its scheme in
 * lower case (`Https://` is `https://`, RFC 3986 § 3.1), since a phone that
 * capitalized the first letter typed the same address. A platform that
 * accepts a URL only by an exact, case-sensitive prefix refuses the text as
 * typed after Run; written this way, the value is the address the person
 * meant. Nothing else is touched: the rest of a URL can be case-sensitive.
 */
export function typedLinkValue(text: string): string {
  return text.trim().replace(URL_SCHEME_RE, (scheme) => scheme.toLowerCase());
}

/*
 * This control reads the kernel's URL gate directly - `viewableUrl` from core,
 * the same function the result view paints through.
 *
 * The gate moved to core when the result side needed the same answer: an input
 * control deciding whether to fetch a preview and a result view deciding whether
 * to paint an `<img>` are the same question, and answering it twice is how the
 * two drift. `data:` is the arm that used to be missing here, and its absence
 * cost a preview rather than a fetch: any URL that was not `http` got treated as
 * a stored URI needing `resolveUrl`, so a host with no resolver saw a spinner
 * that never stopped over a value the browser could have rendered immediately.
 *
 * It is the VALUE form and not the guard, deliberately. The guard answers the
 * question without handing back the string it judged, so a caller that then
 * paints the raw member paints something the gate never saw.
 */

/** The MIME type a `data:` URL declares, which is the only type it carries. */
function dataUrlMime(url: string): string | undefined {
  return DATA_URL_MIME_RE.exec(url)?.[1]?.toLowerCase();
}

/**
 * A preview of the file this control's own dropzone just took, held until the
 * host writes the uploaded value back.
 *
 * The file itself is the only way to show it the moment it is dropped: the
 * value the host writes is a `pipelex-storage://` URI the browser cannot
 * render. It is shown from its own bytes and never through a `blob:` URL,
 * which a chat host's view frame refuses (`./local-file-preview`). What it
 * must NOT do is outlive the value it belongs to, and that is what `boundUrl`
 * is for - it used to win over `value` unconditionally and was cleared only by
 * this control's own clear button, so a host writing a different file at the
 * same path got a chip naming B over a preview showing A.
 */
interface LocalPreview {
  /** The file, whose bytes a PDF's pages are drawn from. */
  file: File;
  /** Which drop this is, so a renderer keyed by it starts again for the next one. */
  id: number;
  type: string;
  /**
   * A picture's `data:` URL, once read (`imagePreviewDataUrl`): `undefined`
   * while it is being read and for a file that is not a picture, `null` when
   * none could be had or it would not paint. A picture with none is shown as
   * the stored file instead, once its upload has landed.
   */
  dataUrl?: string | null;
  /**
   * Whether the host's `onDropFile` handed back its upload and that promise
   * has not settled yet. While it has not, the control waits for its answer
   * rather than judging the upload by when a value lands.
   */
  awaitingUpload: boolean;
  /**
   * The URL the upload answered it stored the file at: the value this
   * preview's upload writes, whichever render the host writes it in. Absent
   * until the answer, and for good when the host handed back no upload or one
   * that named no URL.
   */
  storedUrl?: string;
  /**
   * The `value.url` this preview is the preview OF, or `undefined` while the
   * upload it came from has not landed yet. The control cannot know the URL at
   * drop time - the host assigns it. When the upload answers with it
   * (`storedUrl`), the value holding that URL is adopted, and only that one.
   * When it does not, the first value that appears after the upload stops
   * being in flight is adopted instead. Either way any later change to a
   * different one retires it. An upload that ends without one, by failing or
   * by being forgotten, retires it too: nothing will arrive for it to
   * describe, and the next file written here by anyone else (a pick from a
   * list's sheet, an example) must not be painted with it. So does an upload
   * with no answer that stops under a value someone else wrote while it was in
   * flight (see `urlInFlight`).
   */
  boundUrl?: string;
}

/**
 * Whether a local preview describes the value whose URL is `url`: the value it
 * was adopted for, the one its upload answered it stored, or, while an upload
 * with no answer to give has not landed, whatever arrives.
 */
function describesValue(local: LocalPreview, url: string | undefined): boolean {
  if (local.boundUrl !== undefined) return local.boundUrl === url;
  if (local.storedUrl !== undefined) return local.storedUrl === url;
  return !local.awaitingUpload;
}

/** Document variant: a file shown as a PDF preview (or chip for other docs). */
export function DocumentField(props: FileFieldProps) {
  return <FileField {...props} category="document" />;
}

/** Image variant: a file shown as a real image preview. */
export function ImageField(props: FileFieldProps) {
  return <FileField {...props} category="image" />;
}

/**
 * Audio variant, the canvas's `InputAudio`: a recording taken as a file. Its
 * drop zone asks for a recording; once one is given it shows its name, its
 * length and its size, and the shared `AudioPlayer` under them when the
 * browser plays its address. It reads the audio table of formats, offers no
 * camera and draws no preview, whatever its file's name or address says, and
 * a recording over the upload limit is refused in the recording's own words.
 * See docs/upload-seam.md, "An audio input".
 */
export function AudioField(props: FileFieldProps) {
  return <FileField {...props} category="audio" />;
}

function FileField({
  field,
  value,
  onDropFile: hostDropFile,
  allowUrl = true,
  pictureOrigins,
  onPreparingFile,
  onChange,
  id,
  uploading,
  uploadError,
  resolveUrl,
  loadBytes,
  loadFileSize,
  pdfWorker,
  openExternal,
  fileSource: hostFileSource,
  maxFileBytes,
  upgradeHref,
  error,
  disabled,
  category,
}: FileFieldProps & { category: 'document' | 'image' | 'audio' }) {
  // In an app, a file in a list's row is one line of that list (a document)
  // or one picture of its grid (an image); the list draws the remove cross.
  const inRow = use(ListRowContext);
  // In an app's grid, an empty file input beside a neighbour fills its cell.
  const fill = use(InputFillContext);
  // Files over the upload limit, from the latest pick, until it is dismissed
  // or the next pick replaces it.
  const [tooLarge, setTooLarge] = useState<OversizedFile[] | null>(null);
  // The app picture whose source failed to load, which then shows the glyph.
  const [brokenPicture, setBrokenPicture] = useState<string | null>(null);
  const s = useFieldStrings();
  const presentation = useFieldPresentation();
  const isApp = presentation === 'app';
  const domId = useFieldDomId(id);
  const [showUrl, setShowUrl] = useState(false);
  // An app's link input beside an upload (`linkEntryMode`): what it holds
  // while it is open, and `null` while it is shut. It gives its address on
  // Add or Enter only.
  const [linkDraft, setLinkDraft] = useState<LinkDraft | null>(null);
  // Whether the person opened the upload a web page field folds behind its
  // link input. See `linkFirst`.
  const [showUpload, setShowUpload] = useState(false);
  // Set by the click on "Upload a file instead" and spent by the focus it
  // moves into the drop zone it opened: once, never again when the zone
  // remounts, as it does when an address typed and then cleared hands it back.
  const focusZoneOnOpen = useRef(false);
  // The last text the link input itself wrote into the value. See `urlText`.
  const [typedUrl, setTypedUrl] = useState<string | null>(null);
  // The preview is open by default: a reader who attached a file wants to see it.
  // The "Preview" button folds it away and opens it again.
  const [previewOpen, setPreviewOpen] = useState(true);
  // A fold belongs to the file it folded. Another file reaching the field, from
  // the picker, a clear, or a host's write, opens again, adjusted during render
  // so the new file never paints a frame closed.
  const fileKey = value?.url ?? null;
  const [previewFileKey, setPreviewFileKey] = useState(fileKey);
  if (previewFileKey !== fileKey) {
    setPreviewFileKey(fileKey);
    setPreviewOpen(true);
  }
  const [localPreview, setLocalPreview] = useState<LocalPreview | null>(null);
  // How a preview whose upload gave no answer (`storedUrl`) tells the upload's
  // own result from another writer's file: by when the value lands. This is the
  // value's URL as last seen while the upload was in flight, and whether it was
  // seen in flight at all. Such an upload's result is taken to land as the
  // upload stops, so a URL that was already there before it stopped, and is
  // still there after, was written by someone else while the file was arriving
  // - a host's `setValues`, say - and the upload has nothing for the preview to
  // describe. Without this the preview of a failed file was adopted as that
  // other file's, once its failure stopped being reported over a file that
  // replaced it. It is also why a host that hands back no upload must write
  // its result in the render it ends the flight: a render early, the result
  // reads as another writer's file; a render late, as an upload that stopped
  // with nothing. An upload that answers needs none of this.
  const urlInFlight = useRef<string | undefined>(undefined);
  const flightSeen = useRef(false);
  // Which local preview is current, counted by every change `setLocal` makes:
  // an upload's answer that arrives after its preview was replaced, cleared or
  // retired is about a preview that no longer exists, and touches nothing.
  const localGeneration = useRef(0);
  // Resolved while the preview is open, which it is from the start, so a field
  // its reader folded away fetches no presigned URL. Keyed by the URI it was resolved FROM, the
  // way `LocalPreview` is bound to the value it is the preview OF - a cached
  // source with no record of its provenance is painted under whatever name the
  // value carries next. A `src` of `null` is the resolver's answer that it has
  // no URL for that URI - declined or failed - which is an answer, not a wait.
  const [resolved, setResolved] = useState<{ uri: string; src: string | null } | null>(null);
  // Counts the drops, so each local preview has an id no other ever shares.
  const localIds = useRef(0);
  // The PDF whose pages will not be drawn, by the renderer's key, which shows
  // the compact card from then on: a renderer that failed must never leave a
  // blank frame behind.
  const [pagesRefusedFor, setPagesRefusedFor] = useState<string | null>(null);
  // The PDF whose bytes did not come, in a way that may pass, while it has a
  // link a reader can open: the card stands in with that link until the
  // preview is opened again, which tries again.
  const [pagesFailedFor, setPagesFailedFor] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const chosenSizes = useChosenFileSizes();
  const keepSizes = chosenSizes.keep;
  // The attached file's card, where focus goes after a file is chosen, and the
  // row that opened the sheet, where it goes back otherwise.
  const cardRef = useRef<HTMLDivElement>(null);
  const pickerEntryRef = useRef<HTMLButtonElement>(null);

  const setLocal = useCallback((next: LocalPreview | null) => {
    localGeneration.current += 1;
    setLocalPreview(next);
  }, []);

  /**
   * What the control refused, held locally until the next pick: a file the slot
   * does not accept, by its name, or a batch of several files dropped on a
   * field that takes one.
   *
   * Local rather than raised to the host, and that is the distinction to keep:
   * the host's `error` prop carries the GATE's verdict about a value, while this
   * is the control refusing to produce a value at all. Nothing is uploaded, so
   * there is nothing for a host to be told about yet.
   */
  const [rejected, setRejected] = useState<Refusal | null>(null);
  // The drop area of the list this field is a row of: where a batch goes, and
  // where a file it placed here comes from.
  const dropArea = useListDropArea();

  /**
   * The host's upload failure the user has since moved past without uploading,
   * by the message it carried.
   *
   * The slot shows whichever of a refusal and a failure came from the user's
   * latest action; the two never both belong to the current file, since a
   * refused file never reaches the host. A clear or a typed link leaves the
   * upload behind, so it sets this to the message on screen, which hides it
   * until the host sends a different one or removes it.
   *
   * A file handed to the host is the opposite case: a new attempt, whose
   * outcome only the host knows. So it forgets the dismissal and leaves the map
   * as the truth. Hiding the message there instead, by its text, could not tell
   * the old failure from an identical new one - a host that overwrites the
   * entry on each failure, or whose removal on the drop and re-send on a quick
   * failure land in one render, got a retry that failed in silence. A host
   * removes its entry when the next file is dropped, and the slot is shut while
   * the field is uploading anyway.
   */
  const [dismissedUploadError, setDismissedUploadError] = useState<string | null>(null);
  useEffect(() => {
    if (uploadError === undefined) setDismissedUploadError(null);
    // A failure arriving after a refusal is the newer answer, so it takes the
    // slot rather than sitting behind a refusal the user has seen.
    else setRejected(null);
  }, [uploadError]);
  const dismissUploadError = useCallback(() => {
    setDismissedUploadError(uploadError ?? null);
  }, [uploadError]);
  const failure =
    uploadError !== undefined && uploadError !== dismissedUploadError ? uploadError : null;

  // The field's own list, read three times below: the hint, the OS picker's
  // filter and the check in `handleFile`. All three used to be computed apart -
  // the hint from a label on the field, the filter and the check from the
  // kind's table - so a host that rewrote the label moved the hint alone, and
  // the picker went on offering files its server would refuse.
  const formats = field.formats;
  // A site whose formats a host's narrowing shares none of (a host taking PDF
  // alone, a method stating only `xlsx` in `file_formats`, MTHDS 11.2.0) is
  // left with no format at all. Nothing this form can take fits it, so no file
  // is taken in: no drop zone,
  // no picker, no camera and no stored file, each of which would only refuse
  // what it offered. A link stays where the host allows one, since what an
  // address returns is the runtime's to judge.
  const takesNoFile = formats.length === 0;
  const onDropFile = takesNoFile ? undefined : hostDropFile;
  const fileSource = takesNoFile ? undefined : hostFileSource;
  // A site the host's narrowing left with no format to upload still takes a
  // link, which the runtime judges against the method's own list: the hint
  // names that list, what the link must point to.
  const hint = formatsLine(
    takesNoFile && field.statedFormats ? field.statedFormats : formats,
    s.numberLocale,
  );
  // What a drop zone says it takes. An audio input names the formats a person
  // knows first, where its whole list would run to a paragraph; a refusal
  // still names the whole list.
  // A site whose method stated its formats names them all: they are at most the
  // standard's four, and "other audio files" would promise any recording.
  const zoneHint =
    category === 'audio' && !field.statedFormats
      ? audioZoneHint(formats, s.numberLocale, s.otherAudioFormats)
      : hint;
  const accept = useMemo(() => acceptMap(formats), [formats]);

  // The two ways into the value, each offered exactly when the host can honour
  // it. The callback's presence is the upload capability; there is no second
  // flag to keep in agreement with it.
  const canUpload = onDropFile !== undefined;

  // A file on its way to the host, from the moment it is handed over: its local
  // preview, and the watch on what its upload answers. `heldUrl` is the URL the
  // value held when the file was handed over, which is what a URL already there
  // as the upload stops is told apart from (see `urlInFlight`).
  const track = useCallback(
    (file: File, upload: unknown, heldUrl: string | undefined) => {
      const awaitingUpload = isThenable(upload);
      localIds.current += 1;
      setLocal({ file, id: localIds.current, type: file.type, awaitingUpload });
      urlInFlight.current = heldUrl;
      flightSeen.current = false;
      const generation = localGeneration.current;
      // A picture is read into the `data:` URL its preview paints at once, so
      // it is ready by the time the upload lands and the card shows. A
      // recording has no preview, so nothing of it is read.
      if (
        category !== 'audio' &&
        (category === 'image' || file.type.startsWith('image/') || IMAGE_EXT_RE.test(file.name))
      ) {
        const painted = (dataUrl: string | null) => {
          if (localGeneration.current !== generation) return;
          setLocalPreview((current) => (current ? { ...current, dataUrl } : current));
        };
        imagePreviewDataUrl(file).then(painted, () => painted(null));
      }
      if (!awaitingUpload) return;
      // The upload's own word on what it stored, which is what tells its result
      // from another writer's file whichever render the host writes it in. A
      // rejection is an upload that will write nothing, so its preview goes
      // now, rather than waiting for a failure the host may never report: one
      // whose place another file took meanwhile is not marked as failed.
      Promise.resolve(upload).then(
        (stored) => {
          if (localGeneration.current !== generation) return;
          const storedUrl = storedUrlOf(stored);
          setLocalPreview((current) =>
            current ? { ...current, awaitingUpload: false, storedUrl } : current,
          );
        },
        () => {
          if (localGeneration.current === generation) setLocal(null);
        },
      );
    },
    [category, setLocal],
  );

  // Hands a file to the host and answers its upload: a file dropped or picked
  // here, and the file the camera's pages make, which goes the same way so
  // that its format check, its upload's tracking and its failure are every
  // other file's.
  const storeFile = useCallback(
    (file: File): unknown => {
      // Unreachable while the dropzone is disabled below, and kept so that a
      // file can never be taken with nowhere to go - the bug this guards is a
      // picked file handed to a callback that did nothing, in silence.
      if (!onDropFile) return undefined;
      if (!isAcceptedFile(formats, file)) {
        // Refuse BEFORE the object URL and before `onDropFile`: a host's
        // uploader is a network call and often a billed one, and a file the
        // runtime cannot decode has no business reaching it.
        setRejected({ kind: 'type', name: file.name, over: value?.url });
        setTooLarge(null);
        return undefined;
      }
      // Over the upload limit: refused here, before anything is sent, so the
      // person waits for nothing. The line under the zone says by how much.
      if (isOverLimit(file, maxFileBytes)) {
        setRejected(null);
        setTooLarge([{ name: file.name, size: file.size }]);
        return undefined;
      }
      setTooLarge(null);
      setRejected(null);
      setDismissedUploadError(null);
      // A file taken shuts an app's link row: its draft is not left to come
      // back, with its focus, once the file is removed. A refused file, by
      // the dropzone or by the checks above, keeps what the person typed.
      setLinkDraft(null);
      // The host gets the file under the type the form accepted it as, which
      // is the type the runtime judges it by.
      const accepted = withAcceptedType(formats, file);
      const upload = onDropFile(accepted);
      track(accepted, upload, value?.url);
      return upload;
    },
    [formats, maxFileBytes, onDropFile, track, value?.url],
  );

  // The camera: a touch screen's way to photograph a paper document page by
  // page into this input, offered exactly when the host stores files and the
  // input accepts the file the photos make. The pages live here, and the file
  // they make is stored through `storeFile` whenever they settle, so the value
  // is always an ordinary stored file. See docs/camera.md.
  const photoKind = takesPhotos(field) ? field.kind : null;
  const camera = canUpload && photoKind !== null;
  // One label for the camera's button, the page strip, the file it makes, the
  // PDF's title and the chip: the field's, as the form shows it. A list's row
  // shows none, so its file is named for what it is.
  const label = fieldLabel(field.title, field.name, presentation);
  // The drop zone's own words, its file input's name where no label names it.
  const zoneName = category === 'audio' ? s.dropRecordingOrBrowse : s.dropOrBrowse;
  const photoName = label || (field.kind === 'document' ? s.photoDocument : s.photoImage);
  const photos = usePhotoPages({
    kind: photoKind,
    label: photoName,
    valueUrl: value?.url || undefined,
    uploadFailure: failure,
    store: storeFile,
    clear: () => onChange(undefined),
    onPreparing: onPreparingFile,
  });
  const cameraRef = useRef<HTMLInputElement>(null);
  // The page the camera is open for, or `null` for a new one.
  const retakeOf = useRef<string | null>(null);
  const openCamera = useCallback((replaces: string | null) => {
    retakeOf.current = replaces;
    cameraRef.current?.click();
  }, []);
  // What the paste button last found: no picture on the clipboard, or a
  // browser that would not let the page read it. Any later way in - a drop,
  // a pick, a photo, a paste, a file chosen from the host's, a typed link -
  // answers the field anew, so each clears it; and the note is kept with the
  // file the field held when it was written, so a file the host writes there
  // ends it too.
  const [pasteNoteState, setPasteNoteState] = useState<{
    text: string;
    over: string | undefined;
  } | null>(null);
  const setPasteNote = useCallback(
    (text: string | null) => setPasteNoteState(text === null ? null : { text, over: value?.url }),
    [value?.url],
  );
  const pasteNote =
    pasteNoteState && pasteNoteState.over === value?.url ? pasteNoteState.text : null;
  const takePhoto = (photo: File) => {
    const replaces = retakeOf.current;
    retakeOf.current = null;
    setRejected(null);
    setPasteNote(null);
    photos.take(photo, replaces);
  };

  // A file the person drops or picks here: the latest action on the input, so a
  // photo it refused before is no longer what the alert slot is about.
  const { forgetRefusal: forgetPhotoRefusal } = photos;
  const handleFile = useCallback(
    (file: File) => {
      forgetPhotoRefusal();
      setPasteNote(null);
      storeFile(file);
    },
    [forgetPhotoRefusal, setPasteNote, storeFile],
  );

  // A file the list's drop area placed in this row: handed to the host by the
  // list, and from here on the row's own, as if it had been dropped on it. The
  // row held no file when it was handed over, since the area fills only a row
  // that holds none, and that is what the watch is given: by the time this
  // effect runs, a host that writes as it is handed the file has already
  // written, and the URL the row holds now is the upload's own result.
  useEffect(() => {
    const placed = dropArea?.takePlaced(id);
    if (!placed) return;
    setRejected(null);
    setDismissedUploadError(null);
    track(placed.file, placed.upload, undefined);
  }, [dropArea, id, track]);

  const busy = disabled || uploading;

  // What the method says the picture is (MTHDS 9.2.0 intent words): a `photo`
  // or a `scan` offers the camera FIRST, above the drop zone, a scan worded as
  // the page-by-page capture it is; a `screenshot` takes a paste from the
  // clipboard, through a button and through Ctrl+V or Cmd+V anywhere in the
  // drop zone. A `webpage` document (a page on the web, given by its address)
  // opens the link input first, with the upload folded behind "Upload a file
  // instead" (`linkFirst`, below). A word a field does not have changes
  // nothing.
  const intent = intentOf(field);
  const cameraFirst = intent === 'photo' || intent === 'scan';
  const pasteable = canUpload && intent === 'screenshot';
  // A web page is asked for by its address, which only a link input can take:
  // where the host switched a document's link off, the word has nothing to
  // change. That is also what keeps an app list of web pages without links a
  // list of files, its rows upload-first: the list draws them as files only
  // then (`webpageList` in `list-field.tsx`).
  const webpage = allowUrl && field.kind === 'document' && intent === 'webpage';
  const takePasted = useCallback(
    (blob: Blob | undefined) => {
      if (!blob) {
        setPasteNote(s.pasteNoImage);
        return;
      }
      handleFile(new File([blob], pastedFileName(label, blob.type), { type: blob.type }));
    },
    [handleFile, label, s.pasteNoImage, setPasteNote],
  );
  const pasteFromClipboard = useCallback(async () => {
    let image: Blob | undefined;
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((candidate) => candidate.startsWith('image/'));
        if (type) {
          // Inside the guard as the read is: a browser may list a type and
          // then refuse its bytes, and that refusal must not escape the
          // click as an unhandled rejection.
          image = await item.getType(type);
          break;
        }
      }
    } catch {
      // A browser that refuses clipboard reads, or a person who declined, is
      // not an empty clipboard, and is said as what it is: the keyboard paste
      // into the drop zone still works, and the note says so.
      setPasteNote(s.pasteUnavailable);
      return;
    }
    takePasted(image);
  }, [takePasted, s.pasteUnavailable, setPasteNote]);
  const onPaste = (event: React.ClipboardEvent) => {
    if (!pasteable || busy) return;
    const file = [...event.clipboardData.files].find((candidate) =>
      candidate.type.startsWith('image/'),
    );
    if (file) {
      event.preventDefault();
      takePasted(file);
    }
  };

  const {
    getRootProps,
    getInputProps,
    inputRef: zoneInputRef,
    isDragActive,
    open: openFileDialog,
  } = useDropzone({
    maxFiles: 1,
    multiple: false,
    // Disabled, not merely unrendered, when there is no upload path: the hook
    // cannot be skipped, and nothing may open a picker through it.
    disabled: busy || !canUpload,
    // Filters the OS picker so a wrong file is hard to choose in the first
    // place. It is NOT the enforcement: a drag-and-drop bypasses the picker
    // entirely, and a browser reporting an empty `File.type` slips through
    // react-dropzone's own matcher. `handleFile` is where the answer is
    // decided; this is the affordance in front of it.
    accept,
    // The tab stop belongs on the INPUT, not on this div - see the root element
    // below. Without this, react-dropzone puts `tabIndex: 0` and its own key
    // handlers on a `role="presentation"` div, and the element a keyboard or
    // voice-control user lands on is a generic with no role and no name.
    noKeyboard: true,
    // Every drop and pick lands here, the files react-dropzone's own matcher
    // refused included. Those must be answered: left alone, a wrong drop is
    // silently swallowed, which reads as a broken dropzone rather than a
    // refused file.
    onDrop: (accepted, rejections) => {
      setPasteNote(null);
      // Every pick replaces the last one's answer, a refusal for its size
      // included: `storeFile` sets it again when this pick is over the limit.
      setTooLarge(null);
      // Several files at once are refused as a batch, whatever their types,
      // and none reaches the host. react-dropzone rejects a batch of
      // acceptable files as `too-many-files`, which used to be reported as
      // the first file's type being unsupported, and it takes the one
      // acceptable file out of a batch whose others it refuses by type, which
      // uploaded one file of a batch with nothing said about the choice.
      if (accepted.length + rejections.length > 1) {
        setRejected({ kind: 'batch', over: value?.url });
        return;
      }
      const file = accepted[0];
      if (file) {
        handleFile(file);
        return;
      }
      const name = rejections[0]?.file.name;
      if (name) setRejected({ kind: 'type', name, over: value?.url });
    },
  });
  // Focus follows the click on "Upload a file instead" into the drop zone it
  // opened, as it follows "Paste a link instead" into the link input.
  useEffect(() => {
    if (!showUpload || !focusZoneOnOpen.current) return;
    focusZoneOnOpen.current = false;
    zoneInputRef.current?.focus();
  }, [showUpload, zoneInputRef]);

  const { discard: discardPhotos } = photos;
  const clear = useCallback(() => {
    discardPhotos();
    setLocal(null);
    setResolved(null);
    setRejected(null);
    setTooLarge(null);
    dismissUploadError();
    setLinkDraft(null);
    onChange(undefined);
  }, [discardPhotos, setLocal, onChange, dismissUploadError]);

  // A link given in an app's link input, or pasted on its drop zone: written
  // as the field's file, `{ url }`, leaving any earlier upload behind as a
  // chosen file does, and shutting the input.
  const giveLink = useCallback(
    (url: string) => {
      forgetPhotoRefusal();
      setPasteNote(null);
      setLocal(null);
      setResolved(null);
      setRejected(null);
      setTooLarge(null);
      dismissUploadError();
      setTypedUrl(null);
      setLinkDraft(null);
      onChange({ url });
    },
    [forgetPhotoRefusal, setPasteNote, setLocal, onChange, dismissUploadError],
  );

  // A file chosen from the host's files is written as an upload's result is,
  // and like a typed link it leaves any earlier upload behind: the preview of a
  // dropped file, a refusal, a failure on screen.
  const chooseFromSource = useCallback(
    (file: Parameters<typeof sourceFileValue>[0]) => {
      forgetPhotoRefusal();
      setPasteNote(null);
      setLocal(null);
      setResolved(null);
      setRejected(null);
      setTooLarge(null);
      dismissUploadError();
      setLinkDraft(null);
      keepSizes([file]);
      onChange(sourceFileValue(file, formats));
    },
    [forgetPhotoRefusal, setPasteNote, setLocal, onChange, dismissUploadError, formats, keepSizes],
  );

  // Whether the local preview still describes the value on screen. Computed in
  // render rather than left to the effect below, so the frame in which the host
  // writes a different file does not show the old one.
  const localIsCurrent = !!localPreview && describesValue(localPreview, value?.url);

  // An upload the host says failed: nothing will arrive for the preview.
  useEffect(() => {
    if (!localPreview || localPreview.boundUrl !== undefined) return;
    if (failure !== null) setLocal(null);
  }, [failure, localPreview, setLocal]);

  // The refusal on screen: only over the value it was made for. See `Refusal`.
  const refusal = rejected !== null && rejected.over === value?.url ? rejected : null;

  // A file written into the value after a failure or a refusal is a newer
  // answer than either, whoever wrote it: the list's sheet or its drop area
  // filling this row, an example filling the form. The field's own ways in
  // dismiss both themselves; this is the same for every other writer. A
  // refusal used to stay, and once the new file was in, it read as that file
  // being unsupported. Forgotten here rather than only hidden by `refusal`, so
  // a writer that empties the field again does not bring it back.
  const lastUrl = useRef(value?.url);
  useEffect(() => {
    if (lastUrl.current === value?.url) return;
    lastUrl.current = value?.url;
    if (uploadError !== undefined) setDismissedUploadError(uploadError);
    setRejected(null);
  }, [value?.url, uploadError]);

  // Binds the preview of drop `id` to the value at `url`, as an update of the
  // preview as it is then, so a picture's read landing meanwhile is kept.
  const bind = useCallback((id: number, url: string) => {
    setLocalPreview((current) => (current?.id === id ? { ...current, boundUrl: url } : current));
  }, []);
  useEffect(() => {
    if (!localPreview) return;
    if (localPreview.boundUrl !== undefined) {
      if (value?.url !== localPreview.boundUrl) setLocal(null);
      return;
    }
    if (uploading) {
      urlInFlight.current = value?.url;
      flightSeen.current = true;
    }
    // The upload said where it stored the file, so its result is the value
    // holding that URL, whenever the host writes it: before the flight ends,
    // in the same render, or after. Nothing else is adopted, and until it
    // lands the preview describes nothing on screen.
    if (localPreview.storedUrl !== undefined) {
      if (value?.url === localPreview.storedUrl) bind(localPreview.id, localPreview.storedUrl);
      return;
    }
    // Still waiting: on the upload's answer, or on the host's write, for which
    // `uploading` is the honest signal. A host that reports neither falls back
    // to "the first URL to appear", which for the ordinary case - an empty
    // field the user drops into - is the same moment.
    if (uploading || localPreview.awaitingUpload) return;
    // No answer to match, so the upload's result is told by when it lands.
    if (!value?.url) {
      // An upload over without a value: it failed, or the form forgot it.
      if (flightSeen.current) setLocal(null);
      return;
    }
    // Someone else's file, written while the upload was in flight, and left
    // standing as it stopped: not this upload's result.
    if (value.url === urlInFlight.current) {
      setLocal(null);
      return;
    }
    bind(localPreview.id, value.url);
  }, [localPreview, value?.url, uploading, setLocal, bind]);

  const hasFile = !!value?.url;
  const localType = localIsCurrent ? localPreview?.type : undefined;
  // Sniffed SEPARATELY, because they used to be concatenated into one string
  // and tested with `/\.pdf(\?|$)/i` - so a filename's extension was always
  // followed by a space and could never match. Only a URL that carried its own
  // extension was ever previewable; a `data:` URL or an opaque storage id with
  // a perfectly good filename beside it was not offered a preview at all.
  const filename = value?.filename ?? '';
  // The value's URL as the gate reads it, stripped of what the URL parser
  // strips, so the type a `data:` URL declares, the extension sniffed below and
  // the bytes a `data:` PDF is drawn from are all read off the string
  // `viewableUrl` judged. Read off the raw member, a `data:` URL with a leading
  // space was painted by the gate and yet routed to the host as a reference.
  const url = value?.url ? stripUrlWhitespace(value.url) : '';
  const urlMime = dataUrlMime(url);

  // A recording is never previewed as a picture or a PDF, whatever its name,
  // its address or a `data:` URL's type say: an audio field holds a recording,
  // and a link ending in `.png` pasted into one is still no picture to draw.
  const previewable = category !== 'audio';
  const isImage =
    previewable &&
    (category === 'image' ||
      localType?.startsWith('image/') === true ||
      urlMime?.startsWith('image/') === true ||
      IMAGE_EXT_RE.test(filename) ||
      IMAGE_EXT_RE.test(url));
  const isPdf =
    previewable &&
    (localType === 'application/pdf' ||
      urlMime === 'application/pdf' ||
      PDF_EXT_RE.test(filename) ||
      PDF_EXT_RE.test(url));
  const canPreview = isImage || isPdf;

  // The gate's own string, not a yes-or-no over the raw member: what is judged
  // is what is painted, here as everywhere else the package touches a URL.
  const directSrc = viewableUrl(value?.url);
  // What of it is painted as a picture: a web address on an origin the host
  // does not paint pictures from (`pictureOrigins`) is not, and is shown as a
  // link to open instead. A recording's player is no picture, and plays it.
  const pageOrigin = usePageOrigin();
  const pageBase = usePageBase();
  const directPicture =
    directSrc !== undefined && paintsDirectly(directSrc, pictureOrigins, pageOrigin, pageBase)
      ? directSrc
      : undefined;
  // A reference the browser cannot render, for the host's resolver to turn into
  // one. Keyed on the value being a REFERENCE rather than on "the gate said no":
  // a `data:` URL carries its own bytes, so no resolver can resolve one, and a
  // refused one is refused rather than pending. Routing it here is what turned
  // an allow-list miss into the spinner that never stops - the exact failure the
  // note above the `data:` arm says was fixed.
  const storageUri = value?.url && !directSrc && urlMime === undefined ? value.url : null;
  // The dropped file's preview, while it describes the value on screen and
  // has something to show: a picture whose `data:` URL could not be had gives
  // way to the stored file, resolved like any other.
  const local = localIsCurrent && localPreview?.dataUrl !== null ? localPreview : null;
  const hasLocal = local !== null;
  // A recording is resolved whenever it is held, dropped here or not: the
  // player plays the stored file's address, never the dropped file's bytes.
  const isAudio = category === 'audio';
  // A recording given as a link in an app, an `https://` or
  // `pipelex-storage://` address with no file name: the canvas draws it as the
  // link's line, fetched or read when the run starts, so nothing of it is
  // resolved, measured, sized or played before then (`givenLinkLine`).
  const recordingLink = isApp && isAudio ? givenLinkLine(value, s) : undefined;
  const wantsAddress = (isAudio && !recordingLink) || (previewOpen && canPreview && !hasLocal);
  // A recording's address, once held, stays while its player plays it: a
  // resolver whose identity changes on a host's re-render (an inline one, or
  // one that presigns per call) would hand back a new URL, and a new address
  // is a new recording to the player, back at its start and paused. So the
  // resolver is asked again only for another reference, or when the player
  // failed on the address it was given (`addressRefresh`, at most once per
  // reference: a signed URL that expired while the form stood open).
  const holdsAddress = isAudio && resolved?.uri === storageUri && !!resolved?.src;
  const [addressRefresh, setAddressRefresh] = useState(0);
  const answeredRefresh = useRef(0);
  const refreshedFor = useRef<string | null>(null);
  const refreshAddress = useCallback(() => {
    if (!storageUri || !resolveUrl || refreshedFor.current === storageUri) return;
    refreshedFor.current = storageUri;
    setAddressRefresh((n) => n + 1);
  }, [storageUri, resolveUrl]);
  useEffect(() => {
    // Only a file the control can paint or play is resolved: a signed URL for
    // a Word file would be asked for and never used.
    if (!wantsAddress || !storageUri || !resolveUrl) return;
    if (holdsAddress && answeredRefresh.current === addressRefresh) return;
    let cancelled = false;
    // Either shape of resolver: the result view's synchronous one, or one that
    // answers later. A throw is a rejection, caught below.
    void Promise.resolve()
      .then(() => resolveUrl(storageUri))
      .then((src) => {
        // A resolver that ANSWERS with nothing is the same outcome as one that
        // rejects, and it has to be recorded as one. Skipping `setResolved` on
        // an empty answer left the previous resolution standing, and it was not
        // even stale by URI - reopening the SAME file after its signed URL
        // expired kept painting the dead URL under a resolver that had just
        // said it had none. It is recorded against the URI, like a URL, because
        // recording it as no answer at all kept the preview pending forever.
        if (cancelled) return;
        answeredRefresh.current = addressRefresh;
        setResolved({ uri: storageUri, src: src || null });
      })
      .catch(() => {
        // A resolution that failed must leave the placeholder, not the file
        // before it - and must not escape as an unhandled rejection into the
        // host's app. `resolveUrl` is a network call; rejecting is ordinary.
        if (cancelled) return;
        answeredRefresh.current = addressRefresh;
        setResolved({ uri: storageUri, src: null });
      });
    return () => {
      cancelled = true;
    };
  }, [wantsAddress, storageUri, resolveUrl, holdsAddress, addressRefresh]);

  // A browser-viewable source for a picture: a directly-viewable URL, or a
  // resolved presigned URL for a stored file. The dropped file's own preview
  // is painted apart, from its `data:` URL (`local`). The resolution counts only while
  // it still belongs to the value on screen, which is what makes staleness
  // impossible rather than merely brief: clearing it from an effect would still
  // paint one frame of the old file, exactly as `localIsCurrent` above is
  // computed in render for the same reason.
  //
  // A resolver's answer is judged by the same gate as any payload member. The
  // resolver is trusted to know where a host's objects live, not to be a way
  // past the URL policy - and this is the sink the seam's contract documents, so
  // it has to be the sink that keeps it.
  const resolvedSrc =
    resolved && resolved.uri === storageUri ? viewableUrl(resolved.src ?? undefined) : undefined;
  // Whether the value is what the link input wrote for the text it holds, which
  // the input then shows as typed, spaces and capital included, so the caret
  // stays where the person put it while the value is the address they meant.
  const urlValue = value?.url ?? '';
  const typedHere = typedUrl !== null && urlValue === typedLinkValue(typedUrl);
  // A picture of an address being typed is painted once the typing pauses,
  // never on each keystroke: `https://e` on its way to `https://example.com`
  // is a request to a host nobody meant, and under a host's content policy
  // each one a violation of its own. A recording waits likewise, in the probe
  // that reads its length (`measureRecording`).
  const directSink = isAudio ? directSrc : directPicture;
  const paintedSrc = useSettled(directSink, typedHere && !isAudio, TYPED_PREVIEW_PAUSE_MS);
  const previewSrc = paintedSrc ?? resolvedSrc;
  // Whether anything can still arrive: there is a reference to resolve, a
  // resolver to resolve it, and no answer has landed FOR IT yet. Without this
  // the "nothing to show" case and the "still waiting" case rendered the same
  // spinner, so a refusal read as a load that never finished. The resolver is
  // part of the question because the effect above never starts without one, so
  // with no resolver nothing is on its way. Keyed by URI for the same reason
  // `resolvedSrc` is: an answer belonging to the previous value is not an answer
  // about this one.
  // A typed address waiting out its pause is on its way too, and shows as
  // such rather than as the broken picture a refusal draws.
  const settlingTyped = directSink !== undefined && paintedSrc === undefined;
  // A picture at a web address the host does not paint pictures from: the
  // link card the field draws for a PDF it cannot read stands in for it, in a
  // studio, and the file's line, as a document's, in an app.
  const unpaintedPicture =
    isImage && !local && directSrc !== undefined && directPicture === undefined;
  const previewPending =
    settlingTyped ||
    (!local && !previewSrc && !!storageUri && !!resolveUrl && resolved?.uri !== storageUri);

  // A recording's length and whether the player is offered, read once it is
  // held and its address, when the host's resolver is asked for one, has come:
  // the address the player would play, and the dropped file while the field
  // still holds it, which gives the length when the address does not, and the
  // size. See `measureRecording`.
  const addressPending = !!storageUri && !!resolveUrl && resolved?.uri !== storageUri;
  const recordingFile = isAudio && localIsCurrent ? localPreview?.file : undefined;
  const recording = useRecordingFacts(
    isAudio && !recordingLink && hasFile && !uploading && !addressPending,
    recordingFile,
    isAudio ? previewSrc : undefined,
    isAudio ? value?.url : undefined,
    refreshAddress,
  );

  // Its size: the dropped file's, the value's own where it carries one, as a
  // stored reference does, what the picker said of the file it chose, or the
  // host's answer for a file it stores.
  const valueSize =
    typeof value?.size === 'number' && Number.isFinite(value.size) ? value.size : undefined;
  const statedSize = !isAudio
    ? undefined
    : (recordingFile?.size ?? valueSize ?? chosenSizes.sizeOf(urlValue));
  // Asked only once no dropped file is left to describe the value: between an
  // upload's write and its answer, the field still holds the file itself.
  const sizeAsked =
    isAudio && !recordingLink && statedSize === undefined && localPreview === null && !uploading
      ? storageUri
      : null;
  const storedSize = useStoredFileSize(
    useSettled(sizeAsked, typedHere, TYPED_PREVIEW_PAUSE_MS) ?? null,
    loadFileSize,
  );
  const recordingBytes = statedSize ?? storedSize;

  // Where a reader may open the file outside the form: a web link or the
  // resolver's answer, never a `data:` URL, which a browser refuses to open
  // as a page.
  const openHref = [directSrc, resolvedSrc].find(
    (candidate) => candidate !== undefined && !/^data:/i.test(candidate),
  );

  // Where a PDF's pages are drawn from, and the renderer's key for it: the
  // dropped file's own bytes, a `data:` URL's, or the host's `loadBytes` for
  // any other URL - a stored reference or a pasted web link alike, since only
  // the host knows which URLs it stores, and its contract is to reject the
  // rest. The kernel fetches no URL itself: what a URL holds is the host's to
  // read, under the contract `LoadBytes` states.
  //
  // The two the control reads itself honour the renderer's request as a host
  // must: a file over `maxBytes` is answered with no bytes, which the renderer
  // reads as final, before a byte of it is read into memory.
  const pdfSource: { key: string; load: LoadBytes } | undefined = local
    ? { key: `local-file:${local.id}`, load: (_url, request) => droppedBytes(local.file, request) }
    : value?.url && urlMime !== undefined
      ? { key: value.url, load: async (_url, request) => encodedBytes(url, request) }
      : value?.url && loadBytes
        ? { key: value.url, load: loadBytes }
        : undefined;
  const drawPages =
    isPdf &&
    hasPdfWorker(pdfWorker) &&
    pdfSource !== undefined &&
    pagesRefusedFor !== pdfSource.key &&
    pagesFailedFor !== pdfSource.key;
  // A held PDF's pages, counted for the line under its name in an app, once
  // it has landed: the worker that draws its pages reads how many there are.
  // A PDF whose pages were refused or failed is not asked for again.
  const pageCount = usePdfPageCount(
    isApp && !uploading && drawPages ? pdfSource : undefined,
    pdfWorker,
  );
  // What a PDF's card says over its line: the dropped file's format and
  // size. A stored file's card above already names its format, and a `data:`
  // URL's its size.
  const pdfSummary = local ? s.encodedFileSummary('PDF', local.file.size) : undefined;

  const togglePreview = () => {
    // Opening the preview asks the resolver again, so a refusal it gave last
    // time must not stand in for the answer now on its way: forgetting it lets
    // the retry read as pending. A URL it gave is kept and painted until the
    // fresh one lands, as before.
    if (!previewOpen) setResolved((r) => (r?.src === null ? null : r));
    // And a download that failed is asked for again.
    if (!previewOpen) setPagesFailedFor(null);
    setPreviewOpen((v) => !v);
  };

  // What the link input shows. In `app` it must not print a reference only the
  // host can resolve: the input can be open while a stored file is the value -
  // opened after the file was attached, left open through an upload, or written
  // into by the host - and it used to show the `pipelex-storage://` address in
  // full. So it shows a readable link (a web link, or text with no scheme) and
  // the text it typed itself, and nothing else. The typed-text clause is what
  // keeps typing intact, since every keystroke IS that text - `https:` on its
  // way to `https://…` carries a scheme and is not a web link yet. `studio`
  // shows the value as it is, as its card does.
  const urlText = typedHere
    ? typedUrl
    : presentation === 'studio' || isReadableLink(urlValue)
      ? urlValue
      : '';

  // A host that offers neither way in has made a configuration error, and it is
  // reported the way `narrowFileFormats` reports a slot left accepting nothing:
  // loudly, where the host can see it, naming the path it would write back to.
  // Rendering a field that can never be filled instead would ship a developer's
  // message to an end user and, on a required field, keep the run shut in
  // silence - the failure this rule exists to remove. It fires per rendered
  // file field, so a host that switches links off and never uploads can still
  // render every method with no file input. A file source is a way in of its
  // own: a host may offer only the files it already stores.
  const canChoose = fileSource !== undefined;
  // A host that offered a way in that this input's formats closed has made no
  // error, since no host knows every method it renders: the line below says no
  // file fits, rather than a throw that would take the whole form down over
  // one method's input.
  const hostOfferedWayIn = hostDropFile !== undefined || hostFileSource !== undefined;
  if (!canUpload && !allowUrl && !canChoose && !(takesNoFile && hostOfferedWayIn)) {
    throw new Error(
      `The file field at "${id}" has no way in: the form's environment supplies no onDropFile and no fileSource, and its allowUrl offers no link on its kind, "${category}". Supply onDropFile so the file can be uploaded, let allowUrl offer a link on this kind (leave it unset, or list "${category}") so a link can be pasted, or supply a fileSource so a stored file can be chosen.`,
    );
  }

  // Open from the start when a link is the only way in, or the first one, on a
  // web page; behind the toggle when it is the second way beside an upload;
  // never when the host switched it off.
  // In an app beside an upload, the link is given in a link input of its
  // own, with Add (`LinkEntry`), opened by "or paste a link" inside the drop
  // zone or "Paste a link instead" under a file held: its address is written
  // on Add only, and only an `https://` or `pipelex-storage://` one. A link
  // that is the only way in, a web page's, and every studio input keep the
  // input that writes as it is typed.
  const linkEntryMode = isApp && allowUrl && canUpload && !webpage;
  const linkOpen = allowUrl && (!canUpload || webpage || (showUrl && !linkEntryMode));
  // A web page field beside an upload: the link input leads, and the upload -
  // the drop zone, the camera and the team's files it holds - waits behind
  // "Upload a file instead" until the person opens it, the mirror of "Paste a
  // link instead". Only the empty field's ways in fold: a file it holds, from
  // whichever way it came, shows as ever.
  const linkFirst = webpage && canUpload;
  const uploadFolded = linkFirst && !showUpload;
  // The drop zone itself folds only while nothing is arriving: a file on its
  // way - a Replace from the card, a file the list's drop area placed in this
  // row - shows its progress where the zone stands, as on any field.
  const zoneFolded = uploadFolded && !uploading;
  // Whether the drop zone, and the file input the field's label names in it,
  // is on the page: not while it is folded, nor while a held file's card or
  // the camera's pages stand in its place.
  const zoneShown = canUpload && !zoneFolded && !(hasFile && !uploading) && !photos.held;
  // Whether an app's drop zone holds the way in by address: "or paste a link"
  // under its formats, where the host takes links, in place of the toggle
  // under the zone. Only the big zone of an empty field, never a list's row or
  // a web page's link-first field, and only until the link input is open.
  const linkInZone =
    isApp && allowUrl && !linkFirst && !inRow && !linkOpen && zoneShown && !uploading;
  // The link input, open, as `LinkEntry` draws it: inside the zone when the
  // zone holds the link, under the field otherwise.
  const linkEntry = linkEntryMode && linkDraft !== null && (
    <LinkEntry
      ariaLabel={s.fileUrlAria(fieldLabel(field.title, field.name, presentation))}
      draft={linkDraft}
      onDraft={setLinkDraft}
      onAdd={giveLink}
      onCancel={() => setLinkDraft(null)}
      disabled={!!busy}
      autoFocus
      centered={linkInZone}
    />
  );
  // A link pasted on an app's drop zone is given at once, as Add gives it; an
  // address of another kind opens the link input holding it, with the
  // refusal. Text that is not an address, and a picture, are left to the
  // zone's own paste.
  const onZonePaste = (event: React.ClipboardEvent) => {
    onPaste(event);
    if (event.defaultPrevented || !linkEntryMode || busy) return;
    const text = event.clipboardData.getData('text');
    if (!looksLikeLink(text)) return;
    event.preventDefault();
    const url = givenLink(text);
    if (url === null) setLinkDraft({ text: text.trim(), refused: true });
    else giveLink(url);
  };
  // Whether the link input is the control the field's label names: when there
  // is no file input, or, on a web page, whenever the drop zone is not shown.
  const linkNamed = !canUpload || (webpage && !zoneShown);
  // Whether the value is the text the open link input typed itself.
  const typingLink = linkOpen && hasFile && typedHere;
  // The line that stands where the dropzone would, for as long as it would. It
  // says a link may be pasted instead, so it stands only where one may be.
  const noUploadLineShown = !canUpload && allowUrl && !hasFile && !uploading;
  // The line that stands there instead when no file this form can take fits
  // the input and no link may be pasted: the field has no way in, and says why.
  const noFormatLineShown = takesNoFile && !allowUrl && !hasFile && !uploading;
  // With neither an upload nor a link, the team's files are the only way in,
  // and the field's label names their row.
  const choosingOnly = !canUpload && !allowUrl;
  const noUploadLineId = `${domId}-no-upload`;

  const cameraBits = (
    <>
      {/* "Take photo", under the dropzone and before the team's files, while
      the input is empty: on a touch screen only, which CSS decides. */}
      {camera && !cameraFirst && !photos.held && !hasFile && (
        <TakePhotoButton label={label} disabled={busy} onTake={() => openCamera(null)} />
      )}
      {pasteable && !hasFile && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void pasteFromClipboard()}
          data-paste-screenshot=""
          className={cn(rowActionClass, focusOutlineClass)}
        >
          <ClipboardPaste className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          {s.pasteScreenshot}
        </button>
      )}
      {pasteNote && (
        <p role="status" className="text-[12px] text-muted-foreground">
          {pasteNote}
        </p>
      )}
      {camera && <CameraInput ref={cameraRef} disabled={disabled} onPhoto={takePhoto} />}
    </>
  );
  const alerts = (
    <>
      {/* The refusal, or the host's upload failure: one slot, holding whichever
      came from the user's latest action. `role="alert"` because it appears
      in response to something the user just did and is the only feedback
      that the action had no effect - a screen-reader user who drops a .zip
      otherwise gets silence. A refusal names the file so the message is
      about the thing they picked, not a generic complaint; a failure is the
      host's own words, shown on the field that took the file. */}
      {photos.refusal ? (
        // A photo that never became a page. It blocks nothing: the pages
        // already held, and the file they made, stand.
        <p role="alert" className="text-[12px] text-destructive">
          {photos.refusal === 'undecodable' ? s.photoUndecodable : s.photoNotKept}
        </p>
      ) : (
        !busy &&
        (refusal ? (
          <p role="alert" className="text-[12px] text-destructive">
            {refusal.kind === 'type' ? (
              <>
                <span className={isApp ? 'font-medium' : 'font-mono'}>{refusal.name}</span> —{' '}
                {s.unsupportedFileType(hint)}
              </>
            ) : dropArea?.open ? (
              // Pointed to only while it takes files: a full list's area is
              // shut, and would refuse the very drop this sends there.
              s.oneFileOnlyInList
            ) : (
              s.oneFileOnly
            )}
          </p>
        ) : (
          failure && (
            <p role="alert" className="text-[12px] text-destructive">
              {failure}
            </p>
          )
        ))
      )}
    </>
  );
  // The quiet text actions that open a folded way in: "Paste a link instead"
  // under a drop zone, "Upload a file instead" under a web page's link.
  const quietToggle = cn(focusOutlineClass, quietToggleClass(isApp));
  const quietToggleIconClass = cn('shrink-0', isApp ? 'h-3.5 w-3.5' : 'h-3 w-3');
  const linkBits = (
    <>
      {/* URL escape hatch - collapsed by default to keep the happy path clean.
      It reads `busy`, not `disabled`: an upload is a door into this value
      like any other, and leaving these two live while the dropzone was shut
      let a user paste a URL over a file that was still arriving - or, on the
      host side, abandon a started and billed run client-side. The seam
      promises the control is disabled while its id is uploading, and that
      has to mean every way in. With no upload path it is not an escape
      hatch but the only way in, so it is open from the start; with
      `allowUrl` off it is not offered at all. */}
      {linkOpen ? (
        <input
          type="text"
          // With no file input, or with it folded away behind a web page's
          // link, this is the control the field's label names.
          id={linkNamed ? domId : undefined}
          // Focus follows the click that opened it. Rendered from the start, the
          // same attribute would pull focus into the form on page load - and on
          // a form with several file fields, the last one would win.
          autoFocus={showUrl}
          value={urlText}
          disabled={busy}
          // A name of its own. In the upload case the field's label is bound to
          // the file input, so without this the placeholder was the only thing
          // a screen reader announced here - and the placeholder used to name a
          // storage scheme. With no upload, it still says what the input is for.
          aria-label={(webpage ? s.webpageUrlAria : s.fileUrlAria)(
            fieldLabel(field.title, field.name, presentation),
          )}
          aria-describedby={noUploadLineShown ? noUploadLineId : undefined}
          aria-invalid={linkNamed ? !!error : undefined}
          placeholder={s.urlPlaceholder}
          // An address, not a sentence: a phone keyboard with the keys an
          // address needs, and no capital, correction or spelling mark on it.
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => {
            forgetPhotoRefusal();
            setPasteNote(null);
            setLocal(null);
            // A link typed after a failed upload is the user moving past it.
            dismissUploadError();
            setTypedUrl(e.target.value);
            const url = typedLinkValue(e.target.value);
            onChange(url ? { url } : undefined);
          }}
          className={cn(
            fieldControlClass,
            // In an app, a control of the field family like any other; in a
            // studio, a reference set as code, under the field's mono name.
            isApp ? 'h-11 px-3' : 'h-9 px-3 font-mono text-[12px]',
          )}
        />
      ) : linkEntry && !linkInZone ? (
        linkEntry
      ) : (
        allowUrl && (
          <button
            type="button"
            disabled={busy}
            onClick={() => (linkEntryMode ? setLinkDraft(EMPTY_LINK_DRAFT) : setShowUrl(true))}
            className={quietToggle}
          >
            <Link2 className={quietToggleIconClass} aria-hidden="true" />
            {s.pasteUrlInstead}
          </button>
        )
      )}
      {/* The upload a web page's link input leads, folded until it is asked
      for, while the field holds nothing and nothing is on its way. Focus
      moves into the drop zone it opens, as it moves into the link input
      "Paste a link instead" opens. */}
      {uploadFolded && !hasFile && !uploading && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            focusZoneOnOpen.current = true;
            setShowUpload(true);
          }}
          className={quietToggle}
        >
          <Upload className={quietToggleIconClass} aria-hidden="true" />
          {s.uploadFileInstead}
        </button>
      )}
    </>
  );
  const pickerSheet = (
    <>
      {fileSource && (
        <FilePicker
          source={fileSource}
          label={label}
          formats={formats}
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onUse={(files) => {
            const file = files[0];
            if (file) chooseFromSource(file);
          }}
          onUpload={canUpload ? openFileDialog : undefined}
          disabled={busy}
          returnFocusTo={pickerEntryRef}
          // The row that opened the sheet is gone once a file is chosen, so
          // focus lands on the card that replaced it rather than on nothing.
          onCloseAutoFocus={(event) => {
            if (!cardRef.current) return;
            event.preventDefault();
            cardRef.current.focus();
          }}
        />
      )}
    </>
  );

  // The app's input, as the Pipelex Studio canvas draws it: one big dashed
  // drop zone while it is empty, with Pick from your team's files inside it;
  // one file as a line with Replace and Remove; one picture filling the card.
  // In a list's row, a file is one line of the list or one picture of its
  // grid. The studio keeps its own control, below.
  // A held recording's card, in either presentation: its line, its length and
  // size, and the player when the browser plays it.
  const recordingCard = (actions?: ReactNode) => (
    <RecordingCard
      name={value?.filename ?? s.uploadedFile}
      {...(recordingBytes !== undefined ? { bytes: recordingBytes } : {})}
      fallbackMeta={fileChipSubtitle(value?.url, value?.filename, formats, presentation, s)}
      facts={recording.facts}
      onPlayerReady={recording.playerReady}
      onPlayerUnplayable={recording.playerUnplayable}
      src={previewSrc}
      actions={actions}
      presentation={presentation}
      cardRef={cardRef}
      {...(recordingLink ? { link: recordingLink } : {})}
    />
  );

  function appBody() {
    // A picture shown as its link is named by its address, so two of a list's
    // tiles, each a link, are told apart.
    const shownName =
      value?.filename ??
      (unpaintedPicture && directSrc ? addressName(directSrc) : undefined) ??
      s.uploadedFile;
    // A stored file says its size, as the canvas's file lines do.
    const storedSize =
      typeof value?.size === 'number' && Number.isFinite(value.size) ? value.size : undefined;
    // A `data:` URL carries its own bytes, so its size is read from it.
    const encodedSize = value?.url ? readDataUrl(value.url)?.bytes : undefined;
    const size = local
      ? s.fileSize(local.file.size)
      : storedSize !== undefined
        ? s.fileSize(storedSize)
        : pageCount !== undefined && encodedSize !== undefined
          ? s.fileSize(encodedSize)
          : undefined;
    // A PDF says how many pages it has before its size, as the canvas's
    // document lines do: "24 pages · 1.3 MB".
    const subtitle =
      pageCount !== undefined
        ? [s.pageCount(pageCount), size].filter(Boolean).join(' · ')
        : (size ?? fileChipSubtitle(value?.url, value?.filename, formats, presentation, s));
    // The badge is the file's extension when it names one of the slot's own
    // formats; the line under the name says what the badge does not.
    const badge =
      value?.filename && formatOfFilename(formats, value.filename)
        ? extensionOf(value.filename)
        : 'FILE';
    const meta = subtitle && subtitle.toUpperCase() !== badge ? subtitle : undefined;
    const link = givenLinkLine(value, s);
    const imageSrc = local?.dataUrl ?? previewSrc;
    const uploadingLine = (
      <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        {s.uploading}
      </p>
    );
    const picture = (className: string) =>
      imageSrc && brokenPicture !== imageSrc ? (
        <img
          src={imageSrc}
          alt={shownName}
          referrerPolicy="no-referrer"
          className={cn('absolute inset-0 size-full object-cover', className)}
          // A picture that does not load shows the broken-image glyph, never
          // its alt text over the card.
          onError={() => setBrokenPicture(imageSrc)}
        />
      ) : previewPending || (local && !local.dataUrl) ? (
        <span className="absolute inset-0 grid place-items-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
        </span>
      ) : unpaintedPicture && openHref ? (
        // A picture at an address the host does not paint pictures from: a
        // tile of a list's grid is a link to it, named as the picture, its
        // address in its title, opened outside the form.
        <ExternalLink
          href={openHref}
          openExternal={openExternal}
          title={directSrc}
          className={cn(
            'absolute inset-0 grid place-items-center text-muted-foreground hover:text-foreground',
            focusOutlineClass,
            'focus-visible:outline-offset-[-2px]',
          )}
          data-link-picture=""
        >
          <Link2 className="size-5" aria-hidden="true" />
          <span className="sr-only">{shownName}</span>
        </ExternalLink>
      ) : (
        <span className="absolute inset-0 grid place-items-center">
          <ImageOff className="size-5 text-muted-foreground" aria-hidden="true" />
        </span>
      );
    const nameTag = (
      <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate rounded-[5px] bg-black/60 px-[5px] py-px font-mono text-[10px] leading-[14px] font-medium text-white">
        {stripExtension(shownName)}
      </span>
    );

    // An empty picture of the list's grid, with nothing on its way into it: a
    // row "Take photo" added, or one whose upload failed. It offers the ways
    // in a tile has room for, browsing and, on a touch screen, the camera,
    // rather than a spinner for an upload that is not coming.
    if (
      inRow &&
      !photos.held &&
      field.kind === 'image' &&
      !hasFile &&
      !uploading &&
      localPreview === null
    ) {
      const tileButtonClass = cn(
        'grid size-9 place-items-center rounded-lg disabled:cursor-not-allowed disabled:opacity-50',
        linkTintFillClass,
        linkTextClass,
        focusOutlineClass,
      );
      return (
        <div
          ref={cardRef}
          tabIndex={-1}
          className="absolute inset-0 flex items-center justify-center gap-1.5 outline-none"
          data-file-tile=""
          data-empty-tile=""
        >
          {canUpload && (
            <>
              <input {...getInputProps()} id={domId} disabled={busy} aria-label={s.dropOrBrowse} />
              <button
                type="button"
                disabled={busy}
                onClick={openFileDialog}
                aria-label={s.dropOrBrowse}
                title={s.dropOrBrowse}
                className={tileButtonClass}
              >
                <Upload className="size-4" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </>
          )}
          {camera && (
            <>
              <CameraInput ref={cameraRef} disabled={disabled} onPhoto={takePhoto} />
              <button
                type="button"
                disabled={busy}
                onClick={() => openCamera(null)}
                aria-label={s.takePhotoAria(label)}
                title={s.takePhoto}
                data-take-photo=""
                className={tileButtonClass}
              >
                <Camera className="size-4" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </>
          )}
          {alerts}
        </div>
      );
    }

    // A row whose value is a link keeps the row's whole body, with its link
    // input holding the address: while an address is typed into a document or
    // a recording, so the input stays the same element under the cursor and
    // the file's line does not take its place mid-word, and on a web page for
    // a readable link with no file name, so a saved address can be read and
    // edited in place. A named file, uploaded or chosen from the host's, is a
    // file whatever its URL looks like, and keeps its line: its name is what
    // the person knows it by, and the link input writes none, so editing its
    // address there would drop it.
    // A document's row then shows the input alone, the address being all
    // there is to its file; a recording's shows its card and player above the
    // input, as a recording field outside a list does, so the address typed
    // is heard as soon as it plays. A picture's row is its tile, which takes
    // no link.
    const rowLink =
      inRow &&
      (field.kind === 'document' || field.kind === 'audio') &&
      hasFile &&
      !uploading &&
      (typingLink || (webpage && !value?.filename && isReadableLink(urlValue)));
    if (inRow && !photos.held && !rowLink && (hasFile || uploading || field.kind === 'image')) {
      if (field.kind === 'image') {
        // One picture of the list's grid, named.
        return (
          <div
            ref={cardRef}
            tabIndex={-1}
            className="absolute inset-0 outline-none"
            data-file-tile=""
          >
            {uploading || !hasFile ? (
              <span className="absolute inset-0 grid place-items-center">
                <Loader2
                  className="size-5 animate-spin text-muted-foreground"
                  aria-label={s.uploading}
                />
              </span>
            ) : (
              <>
                {picture('')}
                {nameTag}
              </>
            )}
            {alerts}
          </div>
        );
      }
      if (isAudio && hasFile && !uploading) {
        // One recording of the list, with its player; the list draws its cross.
        return (
          <div className="min-w-0">
            {recordingCard()}
            {alerts}
          </div>
        );
      }
      return (
        <div ref={cardRef} tabIndex={-1} className="min-w-0 outline-none">
          {uploading ? (
            uploadingLine
          ) : (
            <FileLine name={shownName} badge={badge} meta={meta} link={link} />
          )}
          {alerts}
        </div>
      );
    }

    let content;
    if (photos.held && photoKind) {
      content = (
        <div role="group" aria-label={label || undefined} className="space-y-2" data-photo-pages="">
          <PhotoPageStrip
            kind={photoKind}
            pages={photos.pages}
            reading={photos.reading}
            disabled={disabled}
            canRemoveLast={!uploading}
            onAddPage={() => openCamera(null)}
            onRetake={openCamera}
            onRemove={(pageId) => {
              setRejected(null);
              photos.remove(pageId);
            }}
          />
          {photos.handedOver && hasFile && !uploading ? (
            <div className="flex min-h-12 flex-wrap items-center gap-2.5 rounded-[9px] bg-input py-1.5 pr-1.5 pl-2">
              <FileLine
                name={
                  field.kind === 'image'
                    ? s.photoChip(photoName)
                    : s.photoPagesChip(photoName, photos.pages.length)
                }
                badge={badge}
                meta={meta}
              />
              {/* Empties the input, pages and all. A list's row has its own cross. */}
              {!inRow && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={clear}
                  className={cn(appMiniButtonClass, focusOutlineClass)}
                >
                  {s.removeFile}
                </button>
              )}
            </div>
          ) : (
            (uploading ||
              (photos.reading.length === 0 && !photos.handedOver && photos.refusal === null)) &&
            uploadingLine
          )}
        </div>
      );
    } else if (rowLink) {
      // The link input holds the value; a row's own cross removes it.
      content = isAudio ? recordingCard() : null;
    } else if (hasFile && !uploading) {
      const replace = () => (fileSource ? setPickerOpen(true) : openFileDialog());
      const actions = (
        <span className="flex shrink-0 gap-1.5">
          {/* A picture shown as its link opens at its address, outside the
              form, as the link card a studio draws offers. */}
          {unpaintedPicture && openHref && (
            <ExternalLink
              href={openHref}
              openExternal={openExternal}
              className={cn(appMiniButtonClass, focusOutlineClass)}
            >
              {s.openLink}
            </ExternalLink>
          )}
          {/* The file dialog Replace (and the host picker's upload) opens: the
              drop zone that holds it is gone once the input is filled. */}
          {canUpload && <input {...getInputProps()} disabled={busy} aria-label={s.replaceFile} />}
          <button
            type="button"
            disabled={busy || (!fileSource && !canUpload)}
            aria-haspopup={fileSource ? 'dialog' : undefined}
            onClick={replace}
            className={cn(appMiniButtonClass, focusOutlineClass)}
          >
            {s.replaceFile}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={clear}
            className={cn(appMiniButtonClass, focusOutlineClass)}
          >
            {s.removeFile}
          </button>
        </span>
      );
      content = isAudio ? (
        recordingCard(actions)
      ) : field.kind === 'image' && !unpaintedPicture ? (
        <div ref={cardRef} tabIndex={-1} className="flex flex-col gap-3 outline-none">
          <div className="relative h-[180px] overflow-hidden rounded-lg bg-input shadow-[inset_0_0_0_1px_var(--border,hsl(240_5.9%_90%))]">
            {picture('')}
            {nameTag}
          </div>
          {actions}
        </div>
      ) : (
        <div
          ref={cardRef}
          tabIndex={-1}
          className="flex min-h-12 flex-wrap items-center gap-2.5 rounded-[9px] bg-input py-1.5 pr-1.5 pl-2 outline-none"
        >
          <FileLine name={shownName} badge={badge} meta={meta} link={link} />
          {actions}
        </div>
      );
    } else if (!canUpload) {
      content = (
        <div className="space-y-0.5">
          {uploading ? (
            uploadingLine
          ) : (
            <>
              {noUploadLineShown && (
                <p id={noUploadLineId} className="text-[12px] text-muted-foreground">
                  {s.uploadUnavailable}
                </p>
              )}
              {noFormatLineShown && (
                <p className="text-[12px] text-muted-foreground">{s.noAcceptedFormat}</p>
              )}
              {zoneHint && <p className={smallPrintClass(true)}>{zoneHint}</p>}
            </>
          )}
        </div>
      );
    } else if (zoneFolded) {
      // A web page's empty field: its link input, above, is the way in.
      content = null;
    } else {
      // The big drop zone: a click anywhere in it browses, a file dragged over
      // it turns its edge to the accent, and over the limit its edge is red.
      content = (
        <div
          {...getRootProps({ onPaste: onZonePaste })}
          data-drop-zone=""
          data-over-limit={tooLarge ? '' : undefined}
          className={cn(
            'flex w-full flex-auto flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed p-3.5 text-center',
            'cursor-pointer select-none bg-[color-mix(in_oklab,var(--input,hsl(240_4.8%_95.9%))_55%,transparent)] transition-colors',
            inRow ? 'min-h-0 py-4' : fill ? 'min-h-[136px]' : 'min-h-[200px]',
            focusVisibleFileInputOutlineClass,
            tooLarge
              ? 'border-destructive'
              : isDragActive
                ? linkBorderClass
                : [borderStrongClass, linkHoverBorderClass],
            busy && 'cursor-not-allowed opacity-60',
          )}
        >
          <input
            {...getInputProps({ tabIndex: 0 })}
            id={domId}
            // A list's row draws no label of its own, so its file input says
            // what it is for itself, as an empty picture tile's does.
            aria-label={label ? undefined : zoneName}
            disabled={busy}
            aria-invalid={!!error}
          />
          {uploading ? (
            <>
              <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
              <p className="text-[13px] text-muted-foreground">{s.uploading}</p>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-xl',
                  linkTintFillClass,
                  linkTextClass,
                )}
              >
                <Upload className="size-5" strokeWidth={1.7} />
              </span>
              <span className="flex min-w-0 flex-col items-center gap-[3px] pt-1">
                <b className="text-[15px] leading-[21px] font-semibold text-foreground">
                  {isDragActive ? (
                    s.dropToUpload
                  ) : (
                    <DropZoneLine what={{ kind: category, many: false }} />
                  )}
                </b>
                {zoneHint && (
                  <span className="text-[13px] leading-[18px] text-muted-foreground">
                    {zoneHint}
                  </span>
                )}
              </span>
              {/* "or paste a link", under the formats and before the team's
                  files, where the host takes links: it opens the link input
                  with Add in its place, inside the zone. */}
              {linkInZone &&
                (linkEntry || (
                  <ZoneLink disabled={!!busy} onOpen={() => setLinkDraft(EMPTY_LINK_DRAFT)} />
                ))}
              {fileSource && !photos.held && (
                <span className="pt-1.5">
                  <FilePickerEntry
                    ref={pickerEntryRef}
                    label={label}
                    disabled={busy}
                    onOpen={() => setPickerOpen(true)}
                    inZone
                  />
                </span>
              )}
            </>
          )}
        </div>
      );
    }

    return (
      <FieldShell
        name={field.name}
        title={field.title}
        conceptRef={field.conceptRef}
        category={category}
        description={field.description}
        required={!shownAsOptional(field)}
        error={error}
        htmlFor={domId}
        className="flex-1"
      >
        <div className="flex min-h-full flex-1 flex-col gap-3">
          {/* A photo or a scan offers the camera first, above the drop zone,
              while the input is empty: on a touch screen only, as ever. */}
          {camera && cameraFirst && !photos.held && !hasFile && (
            <TakePhotoButton
              label={label}
              scan={intent === 'scan'}
              disabled={busy}
              onTake={() => openCamera(null)}
            />
          )}
          {/* A web page's link leads, above the upload it folds. */}
          {linkFirst && linkBits}
          {content}
          {tooLarge && maxFileBytes !== undefined && (
            <FileTooLarge
              files={tooLarge}
              limit={maxFileBytes}
              upgradeHref={upgradeHref}
              recording={isAudio}
              onDismiss={() => setTooLarge(null)}
            />
          )}
          {!uploadFolded && cameraBits}
          {alerts}
          {/* In app a held file offers Replace and Remove only, as the boards draw it. */}
          {!linkFirst && !linkInZone && !(isApp && hasFile && !linkOpen) && linkBits}
          {/* With no upload, the team's files are a row of their own. */}
          {fileSource && !hasFile && !photos.held && !canUpload && (
            <FilePickerEntry
              ref={pickerEntryRef}
              id={choosingOnly ? domId : undefined}
              label={label}
              disabled={busy}
              onOpen={() => setPickerOpen(true)}
            />
          )}
          {pickerSheet}
        </div>
      </FieldShell>
    );
  }

  if (isApp) return appBody();

  return (
    <FieldShell
      name={field.name}
      title={field.title}
      conceptRef={field.conceptRef}
      category={category}
      description={field.description}
      required={!shownAsOptional(field)}
      error={error}
      // Names the file input, the way every other control in the set names its
      // own - or the link input, when there is no upload and so no file input.
      // Without it `FieldShell` renders the title as a `<div>` bound to nothing
      // and the input's accessible name computes to the empty string.
      htmlFor={domId}
    >
      {/* A photo or a scan offers the camera first, above the drop zone,
          while the input is empty: on a touch screen only, as ever. */}
      {camera && cameraFirst && !photos.held && !hasFile && (
        <TakePhotoButton
          label={label}
          scan={intent === 'scan'}
          disabled={busy}
          onTake={() => openCamera(null)}
        />
      )}
      {/* A web page's link leads, above the upload it folds. */}
      {linkFirst && linkBits}
      {photos.held && photoKind ? (
        // The pages in place of the dropzone, and under them the file they
        // made once it is stored, or its upload while it is on its way.
        <div role="group" aria-label={label || undefined} className="space-y-2" data-photo-pages="">
          <PhotoPageStrip
            kind={photoKind}
            pages={photos.pages}
            reading={photos.reading}
            disabled={disabled}
            canRemoveLast={!uploading}
            onAddPage={() => openCamera(null)}
            onRetake={openCamera}
            onRemove={(pageId) => {
              setRejected(null);
              photos.remove(pageId);
            }}
          />
          {photos.handedOver && hasFile && !uploading ? (
            <FileChip
              value={{
                url: value?.url,
                filename:
                  field.kind === 'image'
                    ? s.photoChip(photoName)
                    : s.photoPagesChip(photoName, photos.pages.length),
              }}
              formats={formats}
              presentation={presentation}
              disabled={disabled}
              onClear={clear}
            />
          ) : (
            (uploading ||
              (photos.reading.length === 0 && !photos.handedOver && photos.refusal === null)) && (
              <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                {s.uploading}
              </p>
            )
          )}
        </div>
      ) : hasFile && !uploading && isAudio ? (
        recordingCard(
          <span className="ml-auto flex shrink-0 items-center">
            <ClearButton disabled={disabled} onClick={clear} />
          </span>,
        )
      ) : hasFile && !uploading ? (
        <div ref={cardRef} tabIndex={-1} className="space-y-2 outline-none">
          <FileChip
            value={value}
            formats={formats}
            presentation={presentation}
            disabled={disabled}
            onClear={clear}
            canPreview={canPreview}
            previewOpen={previewOpen}
            onTogglePreview={togglePreview}
          />
          {/* No frame for a file the control cannot paint: it has no Preview
              button either, so a placeholder there could never be folded. */}
          {previewOpen &&
            canPreview &&
            (isImage ? (
              local ? (
                // The dropped picture, from its own bytes. A `data:` URL that
                // does not paint (a format only the upload's server reads)
                // gives way to the stored file.
                <div data-local-preview="">
                  {local.dataUrl ? (
                    <ImagePreview
                      key={local.id}
                      src={local.dataUrl}
                      filename={value?.filename}
                      onBroken={() =>
                        setLocalPreview((current) =>
                          current?.id === local.id ? { ...current, dataUrl: null } : current,
                        )
                      }
                    />
                  ) : (
                    <PreviewLoading />
                  )}
                </div>
              ) : previewSrc ? (
                <ImagePreview key={previewSrc} src={previewSrc} filename={value?.filename} />
              ) : previewPending ? (
                <PreviewLoading />
              ) : unpaintedPicture ? (
                // A picture at an address the host does not paint pictures
                // from: the card a PDF the field cannot read gets, with the
                // address to open.
                <PdfCard summary={undefined} href={openHref} openExternal={openExternal} picture />
              ) : (
                // Nothing to show and nothing on its way: a reference the gate
                // refuses, or a stored one with no resolver behind it. A spinner
                // here said "loading" about something that was never going to
                // load, which is the one thing a refusal must not look like.
                <div className="flex h-24 items-center justify-center rounded-md border border-border bg-muted">
                  <ImageOff className="h-5 w-5 text-muted-foreground" />
                </div>
              )
            ) : drawPages && pdfSource && pdfWorker ? (
              <div data-local-preview={local ? '' : undefined}>
                <PdfPages
                  key={pdfSource.key}
                  url={pdfSource.key}
                  name={value?.filename ?? s.uploadedFile}
                  href={openHref}
                  sizeClass={FORM_PDF_FRAME}
                  loadBytes={pdfSource.load}
                  worker={pdfWorker}
                  openExternal={openExternal}
                  onUnavailable={(failure) => {
                    // A failure that may pass leaves the card with its link
                    // when there is one a reader can open, and folds the
                    // preview when there is none; opening it again tries
                    // again. Folding with a link to offer hid the one way to
                    // the file: a pasted web link the host does not store is
                    // rejected by `loadBytes` on every attempt, so it folded
                    // at every reopen and never showed "Open in a new tab".
                    // Any other failure leaves the card for good.
                    if (failure === 'final') setPagesRefusedFor(pdfSource.key);
                    else if (openHref) setPagesFailedFor(pdfSource.key);
                    else setPreviewOpen(false);
                  }}
                />
              </div>
            ) : previewPending ? (
              <PreviewLoading />
            ) : (
              <div data-local-preview={local ? '' : undefined}>
                <PdfCard summary={pdfSummary} href={openHref} openExternal={openExternal} />
              </div>
            ))}
        </div>
      ) : !canUpload ? (
        // No upload path, so no dropzone and no picker: a control that takes a
        // file with nowhere to send it drops the file without a word. The line
        // says why the link input below is the way in, and the hint says what
        // that link has to point at.
        <div className="space-y-0.5">
          {uploading ? (
            <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {s.uploading}
            </p>
          ) : (
            <>
              {noUploadLineShown && (
                <p id={noUploadLineId} className="text-[12px] text-muted-foreground">
                  {s.uploadUnavailable}
                </p>
              )}
              {noFormatLineShown && (
                <p className="text-[12px] text-muted-foreground">{s.noAcceptedFormat}</p>
              )}
              {zoneHint && <p className={smallPrintClass(isApp)}>{zoneHint}</p>}
            </>
          )}
        </div>
      ) : zoneFolded ? null : (
        // `role="presentation"` and no tab stop: this div is the drop TARGET and
        // the visual affordance, and the control inside it is a real
        // `<input type="file">`, which already has the right role and now has a
        // name. Giving the div a `role="button"` of its own would put a second
        // named control in the accessibility tree for one value. The focus
        // outline is `focus-within` because the element that takes focus is
        // clip-hidden.
        <div
          {...getRootProps({ onPaste })}
          className={cn(
            'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center',
            'cursor-pointer select-none transition-colors',
            focusWithinOutlineClass,
            isDragActive
              ? 'border-primary/60 bg-primary/5'
              : 'border-border bg-input hover:border-border hover:bg-muted',
            busy && 'cursor-not-allowed opacity-60',
          )}
        >
          <input
            {...getInputProps({ tabIndex: 0 })}
            id={domId}
            // A list's row draws no label of its own, so its file input says
            // what it is for itself, as an empty picture tile's does.
            aria-label={label ? undefined : zoneName}
            disabled={busy}
            aria-invalid={!!error}
          />
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              <p className="text-[12px] text-muted-foreground">{s.uploading}</p>
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-muted-foreground" strokeWidth={1.75} />
              <div className="space-y-0.5">
                <p className="text-[13px] text-foreground">
                  {isDragActive
                    ? s.dropToUpload
                    : isAudio
                      ? s.dropRecordingOrBrowse
                      : s.dropOrBrowse}
                </p>
                {zoneHint && <p className={smallPrintClass(isApp)}>{zoneHint}</p>}
              </div>
            </>
          )}
        </div>
      )}

      {!uploadFolded && cameraBits}
      {tooLarge && maxFileBytes !== undefined && (
        <FileTooLarge
          files={tooLarge}
          limit={maxFileBytes}
          upgradeHref={upgradeHref}
          recording={isAudio}
          onDismiss={() => setTooLarge(null)}
        />
      )}
      {alerts}
      {!linkFirst && !(isApp && hasFile && !linkOpen) && linkBits}
      {/* The host's files: a way in beside the upload and the link, offered
          while the field holds no file, as the dropzone is, and shut while a
          file is arriving, as every other way in is. A web page folds them
          with the upload. */}
      {fileSource && !hasFile && !photos.held && !uploadFolded && (
        <FilePickerEntry
          ref={pickerEntryRef}
          id={choosingOnly ? domId : undefined}
          label={fieldLabel(field.title, field.name, presentation)}
          disabled={busy}
          onOpen={() => setPickerOpen(true)}
        />
      )}
      {pickerSheet}
    </FieldShell>
  );
}

/**
 * The height of a PDF's drawn pages in the form: a frame that scrolls through
 * them, tall enough to recognise the file and short enough to leave the rest
 * of the form in view, as a result nested in a record has.
 */
const FORM_PDF_FRAME = 'h-112 w-full';

/** No bytes: what the page renderer reads as final, so the card stands for good. */
const NO_BYTES = new Uint8Array(0);

/**
 * A dropped file's bytes, for the page renderer: none for a file over the
 * renderer's ceiling, which is told from its size before anything is read, and
 * none read for a renderer that no longer wants them.
 */
async function droppedBytes(file: Blob, request: BytesRequest): Promise<Uint8Array | ArrayBuffer> {
  if (file.size > request.maxBytes) return NO_BYTES;
  request.signal.throwIfAborted();
  return file.arrayBuffer();
}

/**
 * A `data:` URL's bytes, for the page renderer: none for a URL whose decoded
 * size, counted without decoding, is over the renderer's ceiling, and none for
 * one that carries nothing readable (no comma, a broken base64 payload). Both
 * are final: the same URL carries the same bytes at every attempt, so a
 * rejection, which the renderer reads as a failure that may pass, would fold
 * the preview and fail again at every reopen.
 */
function encodedBytes(url: string, request: BytesRequest): Uint8Array {
  const declared = readDataUrl(url);
  if (declared && declared.bytes > request.maxBytes) return NO_BYTES;
  return dataUrlBytes(url) ?? NO_BYTES;
}

/** Where a preview is on its way: the dropped picture being read, a reference being resolved. */
function PreviewLoading() {
  return (
    <div className="flex h-24 items-center justify-center rounded-md border border-border bg-muted">
      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
    </div>
  );
}

function ImagePreview({
  src,
  filename,
  onBroken,
}: {
  src: string;
  filename?: string;
  /** Called when the picture does not paint; without it, the field shows that it cannot. */
  onBroken?: () => void;
}) {
  const s = useFieldStrings();
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <div className="flex h-28 items-center justify-center rounded-md border border-border bg-muted">
        <ImageOff className="h-5 w-5 text-muted-foreground" />
      </div>
    );
  }
  return (
    <div className="flex max-h-[640px] justify-center overflow-auto rounded-md border border-border bg-muted">
      <img
        src={src}
        alt={filename ?? s.preview}
        // Same rule as the result view's images: nothing this package paints
        // tells a third party which page it was painted on.
        referrerPolicy="no-referrer"
        className="h-auto w-full max-w-full object-contain"
        onError={() => (onBroken ? onBroken() : setBroken(true))}
      />
    </div>
  );
}

/** `http:`, `https:` or `mailto:`: a link the host's `openExternal` is handed. */
const EXTERNAL_LINK_RE = /^(https?|mailto):/i;

/**
 * A link that opens `href` outside the form, in a new tab, or through the
 * host's `openExternal` for a web or mail address when it has one.
 */
function ExternalLink({
  href,
  openExternal,
  className,
  title,
  children,
  ...data
}: {
  href: string;
  openExternal: OpenExternal | undefined;
  className: string;
  title?: string;
  children: ReactNode;
  'data-link-picture'?: string;
}) {
  return (
    <a
      {...data}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={title}
      className={className}
      onClick={(event) => {
        // The resolved URL, as the browser would open it.
        const resolved = event.currentTarget.href;
        if (!openExternal || !EXTERNAL_LINK_RE.test(resolved)) return;
        event.preventDefault();
        openExternal(resolved);
      }}
    >
      {children}
    </a>
  );
}

/**
 * The name an address gives the file it points to: its last path segment,
 * decoded, or its host where the path has none (`https://cdn.example/`), or
 * the address itself where it is not one the browser can read.
 */
function addressName(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  const last = parsed.pathname.split('/').filter(Boolean).pop();
  if (!last) return parsed.hostname || url;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

/**
 * A PDF's preview where its pages are not drawn: the host supplies no
 * `pdfWorker`, has no way to its bytes, or the renderer could not draw it. A
 * compact card, never a frame: the browser's own PDF viewer in an `<object>`
 * or a `blob:` frame is refused by a chat host's view frame (`object-src
 * 'none'`), which left an empty frame most of a screen tall. It says the
 * format and size when they are known, and offers the file in a new tab when
 * there is a link a reader can open.
 */
function PdfCard({
  summary,
  href,
  openExternal,
  picture = false,
}: {
  summary: string | undefined;
  href: string | undefined;
  openExternal: OpenExternal | undefined;
  /** A picture the field does not paint from its address, which the card links to. */
  picture?: boolean;
}) {
  const s = useFieldStrings();
  const Icon = picture ? ImageIcon : FileText;
  return (
    <div
      className="flex items-start gap-3 rounded-md border border-border bg-muted px-3 py-2.5"
      data-link-card={picture ? '' : undefined}
    >
      <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1 space-y-0.5 text-[12px] text-muted-foreground">
        {summary && <p className="text-foreground">{summary}</p>}
        <p>
          {href ? s.previewUnavailablePdf : s.documentPdfUnavailable}
          {href && (
            <>
              {' '}
              <ExternalLink
                href={href}
                openExternal={openExternal}
                className={cn('rounded-sm underline underline-offset-2', focusOutlineClass)}
              >
                {s.openInNewTab}
              </ExternalLink>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * The line under an attached file's name, or `undefined` for none.
 *
 * What the value holds decides it, because each case means something different
 * to the person looking at the card:
 *
 * - A `data:` URL IS the file, so it is named by its format and size rather
 *   than printed as forty thousand characters of base64.
 * - An `http` or `https` URL, or text with no scheme at all, is a link the
 *   person can read, usually one they typed or pasted, so it is shown back to
 *   them as it is (`isReadableLink`).
 * - Any other reference - a `pipelex-storage://` URI above all - is an address
 *   only the host can resolve. In `app` it is replaced by the format the
 *   filename's extension names, when that is one of the slot's formats, and by
 *   nothing otherwise: the person who just chose the file has no use for its
 *   storage address, and printing it is how one reached an end user's screen.
 * - In `studio` that reference stays printed, because a builder may need it.
 */
function fileChipSubtitle(
  url: string | undefined,
  filename: string | undefined,
  formats: readonly FileFormat[],
  presentation: FieldPresentation,
  strings: FieldStrings,
): string | undefined {
  if (url === undefined) return undefined;
  const summary = encodedFileSummary(url, strings);
  if (summary !== undefined) return summary;
  // An app names a named file by its kind, never its address: the address is
  // the host's storage, and a file given as a link has its own line.
  if (presentation === 'studio' || (isReadableLink(url) && !filename)) return url;
  return filename ? formatOfFilename(formats, filename)?.label : undefined;
}

function FileChip({
  value,
  formats,
  presentation,
  disabled,
  onClear,
  canPreview,
  previewOpen,
  onTogglePreview,
}: {
  value: FileValue | undefined;
  formats: readonly FileFormat[];
  presentation: FieldPresentation;
  disabled?: boolean;
  onClear: () => void;
  canPreview?: boolean;
  previewOpen?: boolean;
  onTogglePreview?: () => void;
}) {
  const s = useFieldStrings();
  const url = value?.url;
  const filename = value?.filename;
  // Memoised because a `data:` URL's summary counts the whole payload, and the
  // chip re-renders on every keystroke elsewhere in the form.
  const subtitle = useMemo(
    () => fileChipSubtitle(url, filename, formats, presentation, s),
    [url, filename, formats, presentation, s],
  );
  // The name keeps a readable share of a narrow card. Its block never shrinks
  // below `basis-32` (about eighteen characters before the ellipsis); when the
  // row cannot hold that and the buttons, the buttons wrap under the name and
  // keep to the right, rather than squeezing it to a letter. `contain:
  // inline-size` keeps a long name out of the card's minimum width, so a form
  // laid out in a grid or a flex column does not widen past its page to fit it.
  // On a desktop the row holds all of it, and nothing moves.
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-border bg-input px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <FileText className="h-4 w-4 text-muted-foreground" />
      </span>
      <div className="min-w-0 flex-1 basis-32 [contain:inline-size]">
        <p className="truncate text-[13px] font-medium text-foreground">
          {value?.filename ?? s.uploadedFile}
        </p>
        {subtitle && (
          <p
            className={cn(
              'truncate text-muted-foreground',
              presentation === 'app' ? 'text-[12px]' : 'font-mono text-[10.5px]',
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {canPreview && (
          <button
            type="button"
            onClick={onTogglePreview}
            className={cn(
              'inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-border px-2 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-sm:size-11 max-sm:justify-center max-sm:px-0',
              focusOutlineClass,
            )}
          >
            {previewOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {/* On a phone the word crowded the file's name for a row it did not
                need: the button is its icon, and the word is still its name. */}
            <span className="max-sm:sr-only">{s.preview}</span>
          </button>
        )}
        <ClearButton disabled={disabled} onClick={onClear} />
      </div>
    </div>
  );
}

function ClearButton({ disabled, onClick }: { disabled?: boolean; onClick: () => void }) {
  const s = useFieldStrings();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={s.removeFileAria}
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 max-sm:size-11',
        focusOutlineClass,
      )}
    >
      <X className="h-4 w-4" />
    </button>
  );
}

/** A file's name without its extension, as a picture's tag names it. */
function stripExtension(name: string): string {
  return name.replace(/\.[a-z0-9]+$/i, '');
}

/** A file's extension as its badge reads it: `PDF`, `DOCX`, or `FILE` when it has none. */
function extensionOf(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match?.[1] ? match[1].toUpperCase().slice(0, 4) : 'FILE';
}

/**
 * The colour an app writes a known office format's badge in, as the canvas's
 * file lines do: a PDF red, a Word file blue, a spreadsheet green. Each reads
 * a token of its own (docs/theming.md) with the canvas's value as fallback.
 */
const BADGE_TONE: Readonly<Record<string, string>> = {
  PDF: 'text-[var(--file-pdf,#c0362c)]',
  DOC: 'text-[var(--file-word,#2b5bd7)]',
  DOCX: 'text-[var(--file-word,#2b5bd7)]',
  XLS: 'text-[var(--file-excel,#16794c)]',
  XLSX: 'text-[var(--file-excel,#16794c)]',
  CSV: 'text-[var(--file-excel,#16794c)]',
};

/** One file in an app: its extension badge, its name, and its size or kind under it. */
/**
 * A file given as a link, as its line names it: the link's last segment or
 * its host, the full link as the name's tooltip, and what the run will do
 * with it under the name (`givenLinkLine`).
 */
interface GivenLinkLine {
  url: string;
  name: string;
  meta: string;
}

/**
 * The line of a value given as an `https://` or `pipelex-storage://` link with
 * no file name, as the canvas draws a link: named after its last segment, or
 * its host, and said to be fetched, or read from storage, when the run starts.
 * A named file, uploaded or chosen, is a file whatever its address, and any
 * other address keeps the line it had.
 */
function givenLinkLine(
  value: { url?: string; filename?: string } | undefined,
  s: FieldStrings,
): GivenLinkLine | undefined {
  if (!value?.url || value.filename) return undefined;
  const facts = linkFacts(value.url);
  if (facts === null) return undefined;
  return {
    url: value.url,
    name: facts.name,
    meta: facts.storage ? s.linkReadFromStorage : s.linkFetchedAtRun(facts.host),
  };
}

function FileLine({
  name,
  badge,
  meta,
  link,
}: {
  name: string;
  badge: string;
  meta?: string;
  /** A file given as a link: its badge is the link mark, and its name, tooltip and meta are the link's. */
  link?: GivenLinkLine;
}) {
  const shownName = link ? link.name : name;
  const shownMeta = link ? link.meta : meta;
  return (
    <span className="flex min-w-0 flex-1 basis-40 items-center gap-2.5 [contain:inline-size]">
      <span
        aria-hidden="true"
        className={cn(
          'grid size-[34px] shrink-0 place-items-center rounded-[7px] bg-card font-mono text-[9.5px] leading-none font-semibold tracking-[0.02em] text-muted-foreground shadow-[0_0_0_1px_var(--border,hsl(240_5.9%_90%))]',
          link ? linkTextClass : BADGE_TONE[badge],
        )}
        data-link-badge={link ? '' : undefined}
      >
        {link ? <Link2 className="size-4" strokeWidth={1.8} /> : badge}
      </span>
      <span className="flex min-w-0 flex-col">
        <b
          className="truncate text-[13.5px] leading-[19px] font-medium text-foreground"
          title={link ? link.url : name}
        >
          {shownName}
        </b>
        {shownMeta && (
          <span className="truncate text-[12px] leading-4 text-muted-foreground">{shownMeta}</span>
        )}
      </span>
    </span>
  );
}

/** The extension a pasted picture's type is saved under, where it is not its subtype. */
const PASTED_EXTENSIONS: Readonly<Record<string, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/tiff': 'tif',
  'image/avif': 'avif',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

/**
 * The name a pasted screenshot is stored under: the field's label, with the
 * characters a file name cannot hold (`/`, `\`, `:` and their kind) made
 * dashes, and the extension its picture type is saved with (`svg` for
 * `image/svg+xml`, `jpg` for `image/jpeg`), `png` for a type with none known.
 * Exported for its test, not from the entry.
 */
export function pastedFileName(label: string, mime: string): string {
  const base =
    label
      // eslint-disable-next-line no-control-regex
      .replace(/[/\\:*?"<>|\u0000-\u001f]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^\.+/, '') || 'Screenshot';
  const extension = Object.prototype.hasOwnProperty.call(PASTED_EXTENSIONS, mime.toLowerCase())
    ? PASTED_EXTENSIONS[mime.toLowerCase()]!
    : 'png';
  return `${base}.${extension}`;
}

/** What the audio input knows of the recording it holds. */
interface RecordingFacts {
  /** Still being read: the length and the player are not known yet. */
  reading: boolean;
  /** Its length in seconds, when the browser or its header gives one. */
  seconds?: number;
  /** Whether the browser plays its address. */
  playable: boolean;
  /**
   * The browser gave no answer in time, so whether it plays is unknown: the
   * player is drawn, and its own reading of the address settles it.
   */
  unsure: boolean;
}

/**
 * How long an address with no dropped file behind it waits before it is
 * asked about: a link typed into the input changes with every keystroke, and
 * each partial address that parses would otherwise be a request of its own.
 */
const TYPED_ADDRESS_PAUSE_MS = 300;

/** How long a typed address stands unchanged before its picture is painted. */
const TYPED_PREVIEW_PAUSE_MS = 400;

/**
 * `value`, or, while `settling`, `value` once it has stood unchanged for
 * `delayMs` and `undefined` until then. Read in render, so a value that moves
 * on is never answered by the one before it, not even for a frame, and every
 * change starts the wait again, so an address typed back to one that had
 * settled waits like any other.
 */
function useSettled<T>(value: T, settling: boolean, delayMs: number): T | undefined {
  const [settled, setSettled] = useState<{ value: T } | null>(null);
  // Forgotten in the render the value changes in, before anything is drawn.
  const [seen, setSeen] = useState(value);
  if (!Object.is(seen, value)) {
    setSeen(value);
    setSettled(null);
  }
  useEffect(() => {
    if (!settling) return;
    const timer = setTimeout(() => setSettled({ value }), delayMs);
    return () => clearTimeout(timer);
  }, [value, settling, delayMs]);
  if (!settling) return value;
  return settled !== null && Object.is(settled.value, value) ? value : undefined;
}

/**
 * The size the host's `loadFileSize` answers for the stored file at `uri`,
 * asked once per reference, or `undefined` while it is asked, when it cannot
 * tell, and for no reference. The answer is kept with the reference it is
 * for, so a file that replaced another never shows the other's size.
 */
function useStoredFileSize(
  uri: string | null,
  loadFileSize: LoadFileSize | undefined,
): number | undefined {
  const [answer, setAnswer] = useState<{ uri: string; size: number | undefined } | null>(null);
  // Read without being one of the effect's keys: a loader a host writes inline
  // has a new identity on every render, which must not ask again.
  const load = useRef(loadFileSize);
  useEffect(() => {
    load.current = loadFileSize;
  }, [loadFileSize]);
  const offered = loadFileSize !== undefined;
  useEffect(() => {
    if (uri === null || !offered) return;
    let cancelled = false;
    // A throw and a rejection alike are a size the host cannot tell.
    void Promise.resolve()
      .then(() => load.current?.(uri))
      .catch(() => undefined)
      .then((size) => {
        if (!cancelled) setAnswer({ uri, size: fileSizeOf(size) });
      });
    return () => {
      cancelled = true;
    };
  }, [uri, offered]);
  return answer !== null && answer.uri === uri ? answer.size : undefined;
}

/**
 * The page counts read so far, by the key the pages are drawn from, so a held
 * PDF is read once however often its input mounts. Bounded, oldest first out.
 * Only a stored file's address is kept here: a dropped file's key is its
 * input's own counter, which another input repeats, and a `data:` URL's key is
 * the whole document, so both keep their count with the input that read it.
 */
const PAGE_COUNTS = new Map<string, number>();
const PAGE_COUNTS_KEPT = 64;
const sharedPageCountKey = (key: string) => !/^(local-file:|data:)/i.test(key);

/**
 * How many pages the held PDF has, read with pdf.js (`countPdfPages`) from
 * the bytes its pages would be drawn from, or `undefined` while it is read,
 * when it cannot be, and for no source. The answer is kept with the source it
 * is for, so a file that replaced another never shows the other's count, and
 * a read whose answer is no longer wanted is aborted.
 */
function usePdfPageCount(
  source: { key: string; load: LoadBytes } | undefined,
  worker: PdfWorkerConfig | undefined,
): number | undefined {
  const key = source?.key;
  const [answer, setAnswer] = useState<{ key: string; count: number } | null>(null);
  // Read without being one of the effect's keys: a loader or a worker a host
  // writes inline has a new identity on every render, which must not read again.
  const latest = useRef({ source, worker });
  useEffect(() => {
    latest.current = { source, worker };
  });
  useEffect(() => {
    if (key === undefined || (sharedPageCountKey(key) && PAGE_COUNTS.has(key))) return;
    const { source: from, worker: config } = latest.current;
    if (!from || !config) return;
    const reading = new AbortController();
    void countPdfPages(key, from.load, config, reading.signal).then((count) => {
      if (reading.signal.aborted || count === undefined) return;
      if (sharedPageCountKey(key)) {
        PAGE_COUNTS.set(key, count);
        if (PAGE_COUNTS.size > PAGE_COUNTS_KEPT) {
          PAGE_COUNTS.delete(PAGE_COUNTS.keys().next().value as string);
        }
      }
      setAnswer({ key, count });
    });
    return () => reading.abort();
  }, [key]);
  if (key === undefined) return undefined;
  const shared = sharedPageCountKey(key) ? PAGE_COUNTS.get(key) : undefined;
  return shared ?? (answer?.key === key ? answer.count : undefined);
}

/**
 * Reads a held recording's length and whether its address plays, again for
 * each new file or address, then keeps what the mounted player learns of that
 * address: its length, when the probe gave up waiting, and a failure, which
 * takes the player away and leaves the length and size. An answer is kept
 * with the file and the address it was read for, so a file that replaced
 * another is never described with the other's length, even for the frame
 * before the next answer. A probe whose answer is no longer wanted is
 * aborted, so it stops asking the address.
 *
 * A length, once read, belongs to the recording (`reference`, the value's
 * own URL, and the dropped file) rather than to the address it was read
 * through: an address the resolver hands over again, or fails to, is asked
 * about afresh for whether it plays, and the line keeps the length it knew.
 *
 * `refreshAddress` asks the host's resolver for a fresh address, once per
 * stored reference, when the address fails: the probe's first answer as well
 * as the player's, since a stale signed URL or a dropped request that fails
 * the probe would otherwise leave no player to fail and so nothing to ask.
 */
function useRecordingFacts(
  active: boolean,
  file: Blob | undefined,
  src: string | undefined,
  reference: string | undefined,
  refreshAddress: () => void,
): {
  facts: RecordingFacts;
  playerReady: (seconds: number | undefined) => void;
  playerUnplayable: () => void;
} {
  const [facts, setFacts] = useState<{
    file: Blob | undefined;
    src: string | undefined;
    reference: string | undefined;
    probe: AudioProbe;
  } | null>(null);
  // Read from the measuring effect without being one of its keys: a host's
  // inline resolver gives it a new identity on every render, which must not
  // measure the recording again.
  const refresh = useRef(refreshAddress);
  useEffect(() => {
    refresh.current = refreshAddress;
  }, [refreshAddress]);
  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const { signal } = controller;
    const settle = (probe: AudioProbe) => {
      if (signal.aborted) return;
      setFacts((held) => ({
        file,
        src,
        reference,
        probe: keepLength(held, file, reference, probe),
      }));
      // An address that fails its first question is asked for afresh, as one
      // the player fails on is; the resolver's guard keeps it to once.
      if (src && !probe.playable && !probe.timedOut) refresh.current();
    };
    const measure = () =>
      measureRecording({ file, src, signal }).then(settle, () => settle({ playable: false }));
    const pause = file ? undefined : setTimeout(measure, TYPED_ADDRESS_PAUSE_MS);
    if (!pause) void measure();
    return () => {
      clearTimeout(pause);
      controller.abort();
    };
  }, [active, file, src, reference]);
  const sameRecording = !!facts && facts.file === file && facts.reference === reference;
  const current = active && sameRecording && facts.src === src ? facts.probe : null;
  // The length the recording is known by, while its address is asked about again.
  const knownSeconds = active && sameRecording ? facts.probe.seconds : undefined;
  // What the player learns of the address, kept with it like the probe's answer.
  const learn = useCallback(
    (probe: AudioProbe) =>
      setFacts((held) =>
        held && held.file === file && held.src === src ? { ...held, probe } : held,
      ),
    [file, src],
  );
  const playerReady = useCallback(
    (seconds: number | undefined) => {
      if (!current?.timedOut) return;
      // The browser's length first, as the probe's would have been; with
      // none, the header's; with neither, no length and so no player.
      const length = seconds ?? current.seconds;
      learn(length !== undefined ? { playable: true, seconds: length } : { playable: false });
    },
    [current, learn],
  );
  const playerUnplayable = useCallback(() => {
    // The player goes, and the line keeps the length and size; a fresh
    // address, when the resolver gives one, is a new address, asked about
    // again, which brings the player back if it plays.
    refreshAddress();
    learn({
      playable: false,
      ...(current?.seconds !== undefined ? { seconds: current.seconds } : {}),
    });
  }, [current, learn, refreshAddress]);
  return {
    facts: {
      reading: active && current === null,
      ...(knownSeconds !== undefined ? { seconds: knownSeconds } : {}),
      playable: current?.playable ?? false,
      unsure: current?.timedOut === true,
    },
    playerReady,
    playerUnplayable,
  };
}

/**
 * A probe's answer, with the length the same recording was already known by
 * when this answer reads none: the address changed, or failed, and the
 * recording did not.
 */
function keepLength(
  held: { file: Blob | undefined; reference: string | undefined; probe: AudioProbe } | null,
  file: Blob | undefined,
  reference: string | undefined,
  probe: AudioProbe,
): AudioProbe {
  if (probe.seconds !== undefined || !held || held.file !== file || held.reference !== reference)
    return probe;
  return held.probe.seconds !== undefined ? { ...probe, seconds: held.probe.seconds } : probe;
}

/**
 * A recording once given, as the canvas's `InputAudio` draws it: its line,
 * with the audio glyph, its name and, under it, its length and its size, and
 * the shared player under that, in one well. The player is offered only when
 * the browser plays the address and knows the length: a recording whose
 * length it cannot work out shows its size alone, and one it cannot play but
 * whose header states a length, such as an `.amr` voice memo, its length and
 * size with no player.
 */
function RecordingCard({
  name,
  bytes,
  fallbackMeta,
  facts,
  onPlayerReady,
  onPlayerUnplayable,
  src,
  actions,
  presentation,
  cardRef,
  link,
}: {
  name: string;
  /**
   * A recording given as a link: its badge is the link mark, its name,
   * tooltip and meta are the link's, and no player is drawn, since nothing of
   * it is fetched before the run.
   */
  link?: GivenLinkLine;
  /** The recording's size, when the field or its host knows it. */
  bytes?: number;
  /** What the line says when it knows neither the length nor the size. */
  fallbackMeta?: string;
  facts: RecordingFacts;
  /** The player read the address: its length, when it reads one. */
  onPlayerReady: (seconds: number | undefined) => void;
  /** The player could not play the address. */
  onPlayerUnplayable: () => void;
  src: string | undefined;
  actions?: ReactNode;
  presentation: FieldPresentation;
  cardRef?: Ref<HTMLDivElement>;
}) {
  const s = useFieldStrings();
  const parts = [
    facts.seconds !== undefined ? s.recordingLength(facts.seconds) : undefined,
    bytes !== undefined ? s.fileSize(bytes) : undefined,
  ].filter((part): part is string => part !== undefined);
  const meta = link ? link.meta : parts.length > 0 ? parts.join(' · ') : fallbackMeta;
  const shownName = link ? link.name : name;
  // Drawn when the browser plays the address and a length is known, or while
  // the probe gave up waiting, so the player's own reading can settle it.
  const player =
    !link &&
    src !== undefined &&
    (facts.unsure || (facts.playable && facts.seconds !== undefined)) ? (
      <AudioPlayer
        src={src}
        name={name}
        {...(facts.seconds !== undefined ? { durationSeconds: facts.seconds } : {})}
        inset
        onReady={onPlayerReady}
        onUnplayable={onPlayerUnplayable}
      />
    ) : null;
  const isApp = presentation === 'app';
  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      data-recording=""
      data-recording-link={link ? '' : undefined}
      data-recording-reading={facts.reading ? '' : undefined}
      className={cn(
        'flex flex-col bg-input outline-none',
        isApp ? 'rounded-[10px]' : 'rounded-md border border-border',
      )}
    >
      {/* One row, as the canvas draws it on a phone too: the name gives way to
          Replace and Remove, truncated, rather than pushing them under it. */}
      <div className="flex min-h-12 items-center gap-2.5 py-1.5 pr-1.5 pl-2">
        <span className="flex min-w-0 flex-1 items-center gap-2.5 [contain:inline-size]">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-[34px] shrink-0 place-items-center rounded-[7px] bg-card shadow-[0_0_0_1px_var(--border,hsl(240_5.9%_90%))]',
              linkTextClass,
            )}
            data-link-badge={link ? '' : undefined}
          >
            {link ? (
              <Link2 className="size-4" strokeWidth={1.8} />
            ) : (
              <AudioLines className="size-[18px]" strokeWidth={1.8} />
            )}
          </span>
          <span className="flex min-w-0 flex-col">
            <b
              className="truncate text-[13.5px] leading-[19px] font-medium text-foreground"
              title={link ? link.url : name}
            >
              {shownName}
            </b>
            {meta && (
              <span
                data-recording-meta=""
                className={cn(
                  'truncate leading-4 text-muted-foreground',
                  isApp ? 'text-[12px]' : 'font-mono text-[10.5px]',
                )}
              >
                {meta}
              </span>
            )}
          </span>
        </span>
        {actions}
      </div>
      {player}
    </div>
  );
}
