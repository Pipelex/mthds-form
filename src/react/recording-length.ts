/**
 * A recording's length, and whether the browser can play it: what the audio
 * input shows once a recording is given (docs/upload-seam.md, "An audio
 * input").
 *
 * Two readers, in this order:
 *
 * - **The browser.** An `<audio>` element told to load only the recording's
 *   metadata answers its length when the browser can decode the file, and an
 *   error when it cannot. It is the one reader that knows every format the
 *   browser plays (MP3, Ogg and FLAC carry no length a header states), and the
 *   only judge of whether the address can be played at all.
 * - **The file's own header**, for the formats a browser cannot play but whose
 *   length is written in the file: AMR, the voice memo of many phones, whose
 *   frames each last 20 ms; the MP4 family (M4A, 3GP, 3G2), whose `mvhd` box
 *   states a duration and a time scale; WAV, whose data size and byte rate
 *   give it; and AIFF, whose `COMM` chunk counts its sample frames. This is
 *   how an `.amr` voice memo shows its length with no player: the server
 *   converts it for the AI model, and the browser never plays it.
 *
 * A length that neither reader can give is `undefined`, and the input then
 * shows the recording's size alone and offers no player.
 */

/** What the browser says of one address: whether it plays it, and its length when it reads one. */
export interface AudioProbe {
  playable: boolean;
  /** The length in seconds, when the browser reads a finite one. */
  seconds?: number;
  /**
   * The browser gave no answer in time (a slow link, a long recording whose
   * index sits at its end): whether it plays is unknown, not refused, so the
   * audio input draws the player and lets the player's own reading decide.
   */
  timedOut?: boolean;
}

/** How long a probe waits for the browser's answer before reading it as unknown. */
const PROBE_TIMEOUT_MS = 20_000;

/**
 * Asks the browser whether it can play `url`, and how long the recording is,
 * by loading its metadata only into an `<audio>` element that is never
 * attached to the page. The browser asks the address for the bytes it needs
 * with range requests, so a long recording is not downloaded for this.
 */
export function probeAudio(url: string, signal?: AbortSignal): Promise<AudioProbe> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || signal?.aborted) {
      resolve({ playable: false });
      return;
    }
    const audio = document.createElement('audio');
    let done = false;
    const finish = (answer: AudioProbe) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      audio.removeEventListener('loadedmetadata', onMetadata);
      audio.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
      // Lets the element go: removing `src` alone leaves a fetch in flight
      // running, and loading the empty element is what aborts it, so no
      // more is asked of the address for an answer already given.
      audio.removeAttribute('src');
      audio.load();
      resolve(answer);
    };
    const onMetadata = () => finish({ playable: true, seconds: finiteLength(audio.duration) });
    const onError = () => finish({ playable: false });
    // The one who asked has gone (the input let the recording go, or took
    // another): the answer is read by nobody, and the request stops.
    const onAbort = () => finish({ playable: false });
    const timer = setTimeout(() => finish({ playable: false, timedOut: true }), PROBE_TIMEOUT_MS);
    audio.addEventListener('loadedmetadata', onMetadata);
    audio.addEventListener('error', onError);
    signal?.addEventListener('abort', onAbort);
    audio.preload = 'metadata';
    audio.src = url;
    // Setting `src` starts the load in a browser; the explicit call makes no
    // difference there and is what a test's element answers to.
    audio.load();
  });
}

/** A length the browser reports, when it is one: a stream reports `Infinity`, an unread file `NaN`. */
export function finiteLength(seconds: number | undefined): number | undefined {
  return seconds !== undefined && Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

/**
 * Reads `size` bytes at most from `start`: a slice of a `File`, or of any
 * other source of bytes a test hands in.
 */
export type ReadBytes = (start: number, end: number) => Promise<Uint8Array>;

/** The bytes of a `File` or `Blob`, read a slice at a time. */
export function blobReader(blob: Blob): ReadBytes {
  return async (start, end) => new Uint8Array(await blob.slice(start, end).arrayBuffer());
}

/**
 * The length its header states of a recording `size` bytes long, in seconds,
 * or `undefined` for a format none of the readers below knows, or a file
 * whose header does not say. Never throws: a truncated or corrupt file is a
 * file whose length is unknown.
 */
export async function recordingLengthFromHeader(
  read: ReadBytes,
  size: number,
): Promise<number | undefined> {
  try {
    const head = await read(0, Math.min(size, 64));
    if (startsWith(head, AMR_WB_MAGIC)) return finiteLength(await amrLength(read, size, true));
    if (startsWith(head, AMR_NB_MAGIC)) return finiteLength(await amrLength(read, size, false));
    if (ascii(head, 4, 8) === 'ftyp') return finiteLength(await mp4Length(read, size));
    if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WAVE') {
      return finiteLength(await wavLength(read, size));
    }
    if (ascii(head, 0, 4) === 'FORM' && ['AIFF', 'AIFC'].includes(ascii(head, 8, 12))) {
      return finiteLength(await aiffLength(read, size));
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * How the audio input learns about the recording it holds: its length and
 * whether the player can be offered.
 *
 * `src` is the address the player would play, when the input has one: the
 * browser's answer about it decides whether there is a player. The dropped
 * `file`, when the input still holds it, gives the length when the address
 * does not: through the browser, from the file's own bytes, when there is no
 * address to ask, then from its header.
 */
export async function measureRecording({
  file,
  src,
  probe = probeAudio,
  signal,
}: {
  file?: Blob;
  src?: string;
  probe?: (url: string, signal?: AbortSignal) => Promise<AudioProbe>;
  /** Aborted when the answer is no longer wanted: a probe in flight stops asking. */
  signal?: AbortSignal;
}): Promise<AudioProbe> {
  let playable = false;
  let timedOut = false;
  let seconds: number | undefined;
  if (src) {
    const answer = await probe(src, signal);
    playable = answer.playable;
    timedOut = answer.timedOut === true;
    seconds = answer.seconds;
  }
  if (seconds === undefined && file) {
    if (!src && typeof URL.createObjectURL === 'function') {
      const local = URL.createObjectURL(file);
      try {
        seconds = (await probe(local, signal)).seconds;
      } finally {
        URL.revokeObjectURL(local);
      }
    }
    if (seconds === undefined)
      seconds = await recordingLengthFromHeader(blobReader(file), file.size);
  }
  return {
    playable,
    ...(seconds !== undefined ? { seconds } : {}),
    ...(timedOut ? { timedOut } : {}),
  };
}

const AMR_NB_MAGIC = '#!AMR\n';
const AMR_WB_MAGIC = '#!AMR-WB\n';

/**
 * The bytes of speech that follow each AMR frame's one-byte header, by its
 * frame type (RFC 4867, section 5.3): narrowband's eight modes and its silence
 * descriptor, then wideband's nine and its own. A frame type with no size is
 * a frame with no speech data, or one the file should not hold.
 */
const AMR_NB_FRAME_BYTES = [12, 13, 15, 17, 19, 20, 26, 31, 5, 0, 0, 0, 0, 0, 0, 0];
const AMR_WB_FRAME_BYTES = [17, 23, 32, 36, 40, 46, 50, 58, 60, 5, 0, 0, 0, 0, 0, 0];

/** An AMR file's length: its frames counted, 20 ms each. The whole file is read. */
async function amrLength(read: ReadBytes, size: number, wide: boolean): Promise<number> {
  const bytes = await read(0, size);
  const sizes = wide ? AMR_WB_FRAME_BYTES : AMR_NB_FRAME_BYTES;
  let at = (wide ? AMR_WB_MAGIC : AMR_NB_MAGIC).length;
  let frames = 0;
  while (at < bytes.length) {
    const type = (bytes[at]! >> 3) & 0x0f;
    at += 1 + sizes[type]!;
    frames += 1;
  }
  return frames * 0.02;
}

/**
 * An MP4-family file's length (M4A, 3GP, 3G2): the `mvhd` box inside `moov`,
 * which may come after the media data, so the top-level boxes are walked by
 * their headers alone and only `moov` is read whole.
 */
async function mp4Length(read: ReadBytes, size: number): Promise<number | undefined> {
  let at = 0;
  while (at + 8 <= size) {
    const header = await read(at, Math.min(size, at + 16));
    if (header.length < 8) return undefined;
    let boxSize = uint32(header, 0);
    const type = ascii(header, 4, 8);
    let bodyStart = at + 8;
    if (boxSize === 1) {
      if (header.length < 16) return undefined;
      boxSize = uint32(header, 8) * 2 ** 32 + uint32(header, 12);
      bodyStart = at + 16;
    } else if (boxSize === 0) {
      boxSize = size - at;
    }
    if (boxSize < 8) return undefined;
    if (type === 'moov') {
      const moov = await read(bodyStart, Math.min(size, at + boxSize));
      return mvhdLength(moov);
    }
    at += boxSize;
  }
  return undefined;
}

/** A 32-bit field with every bit set: half, or all, of an `mvhd` duration that says it is unknown. */
const UNKNOWN_DURATION = 0xffffffff;

/** The movie header's length, from the boxes directly inside `moov`. */
function mvhdLength(moov: Uint8Array): number | undefined {
  let at = 0;
  while (at + 8 <= moov.length) {
    const boxSize = uint32(moov, at);
    if (ascii(moov, at + 4, at + 8) === 'mvhd') {
      const body = at + 8;
      const version = moov[body];
      // Version 1 states its times in 64 bits, version 0 in 32. A duration
      // whose every bit is set is the format's "unknown" (ISO/IEC 14496-12,
      // written by a recorder that could not go back to state it), not a
      // length of weeks.
      if (version === 1) {
        const scale = uint32(moov, body + 20);
        const high = uint32(moov, body + 24);
        const low = uint32(moov, body + 28);
        if (high === UNKNOWN_DURATION && low === UNKNOWN_DURATION) return undefined;
        return scale > 0 ? (high * 2 ** 32 + low) / scale : undefined;
      }
      const scale = uint32(moov, body + 12);
      const duration = uint32(moov, body + 16);
      if (duration === UNKNOWN_DURATION) return undefined;
      return scale > 0 ? duration / scale : undefined;
    }
    if (boxSize < 8) return undefined;
    at += boxSize;
  }
  return undefined;
}

/** A WAV file's length: its `data` chunk's size over the byte rate its `fmt ` chunk states. */
async function wavLength(read: ReadBytes, size: number): Promise<number | undefined> {
  let at = 12;
  let byteRate: number | undefined;
  while (at + 8 <= size) {
    const header = await read(at, Math.min(size, at + 20));
    const id = ascii(header, 0, 4);
    const chunkSize = uint32le(header, 4);
    if (id === 'fmt ' && header.length >= 20) byteRate = uint32le(header, 16);
    if (id === 'data') {
      // A recorder that could not seek back writes 0 or the largest size it
      // can; what is in the file is the bound, and all of it is the data.
      const inFile = size - at - 8;
      const data = chunkSize === 0 ? inFile : Math.min(chunkSize, inFile);
      return byteRate ? data / byteRate : undefined;
    }
    // Chunks are padded to an even size.
    at += 8 + chunkSize + (chunkSize % 2);
  }
  return undefined;
}

/** An AIFF file's length: the sample frames its `COMM` chunk counts, over its sample rate. */
async function aiffLength(read: ReadBytes, size: number): Promise<number | undefined> {
  let at = 12;
  while (at + 8 <= size) {
    const header = await read(at, Math.min(size, at + 26));
    const id = ascii(header, 0, 4);
    const chunkSize = uint32(header, 4);
    if (id === 'COMM') {
      if (header.length < 26) return undefined;
      const frames = uint32(header, 10);
      const rate = extended80(header, 16);
      return rate > 0 ? frames / rate : undefined;
    }
    at += 8 + chunkSize + (chunkSize % 2);
  }
  return undefined;
}

/** An IEEE 754 80-bit extended float, big-endian, as AIFF states its sample rate. */
function extended80(bytes: Uint8Array, at: number): number {
  const exponent = ((bytes[at]! & 0x7f) << 8) | bytes[at + 1]!;
  const high = uint32(bytes, at + 2);
  const low = uint32(bytes, at + 6);
  if (exponent === 0 && high === 0 && low === 0) return 0;
  const mantissa = high * 2 ** 32 + low;
  const value = mantissa * 2 ** (exponent - 16383 - 63);
  return bytes[at]! & 0x80 ? -value : value;
}

function uint32(bytes: Uint8Array, at: number): number {
  return (
    ((bytes[at]! << 24) >>> 0) + (bytes[at + 1]! << 16) + (bytes[at + 2]! << 8) + bytes[at + 3]!
  );
}

function uint32le(bytes: Uint8Array, at: number): number {
  return (
    bytes[at]! + (bytes[at + 1]! << 8) + (bytes[at + 2]! << 16) + ((bytes[at + 3]! << 24) >>> 0)
  );
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let text = '';
  for (let i = start; i < end && i < bytes.length; i += 1) text += String.fromCharCode(bytes[i]!);
  return text;
}

function startsWith(bytes: Uint8Array, magic: string): boolean {
  return ascii(bytes, 0, magic.length) === magic;
}
