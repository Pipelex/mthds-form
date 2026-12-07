/**
 * Reading a recording's length: from the file's own header for the formats a
 * browser may not play (AMR, the MP4 family, WAV, AIFF), and through the
 * browser for the rest, the address the player would play deciding whether
 * there is a player. The headers are built byte by byte from each format's
 * layout, so what is asserted is the reader, not a sample file.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  blobReader,
  measureRecording,
  probeAudio,
  recordingLengthFromHeader,
  type AudioProbe,
} from '../recording-length';
import { EN_FIELD_STRINGS as S } from '../locales/en';
import { FR_FIELD_STRINGS as FR } from '../locales/fr';

const text = (value: string) => [...value].map((char) => char.charCodeAt(0));
const be32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const le32 = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff];
const le16 = (n: number) => [n & 0xff, (n >>> 8) & 0xff];
const be16 = (n: number) => [(n >>> 8) & 0xff, n & 0xff];

function lengthOf(bytes: number[]): Promise<number | undefined> {
  const blob = new Blob([new Uint8Array(bytes)]);
  return recordingLengthFromHeader(blobReader(blob), blob.size);
}

/** An AMR narrowband file of `frames` 12.2 kbit/s frames: a header byte and 31 bytes each. */
function amrNb(frames: number): number[] {
  const frame = [7 << 3, ...new Array<number>(31).fill(0)];
  return [...text('#!AMR\n'), ...Array.from({ length: frames }, () => frame).flat()];
}

/** An AMR wideband file of `frames` 23.85 kbit/s frames: a header byte and 60 bytes each. */
function amrWb(frames: number): number[] {
  const frame = [8 << 3, ...new Array<number>(60).fill(0)];
  return [...text('#!AMR-WB\n'), ...Array.from({ length: frames }, () => frame).flat()];
}

function box(type: string, body: number[]): number[] {
  return [...be32(8 + body.length), ...text(type), ...body];
}

/** A version 0 movie header: version and flags, two times, the time scale and the duration. */
function mvhd0(scale: number, duration: number): number[] {
  return box('mvhd', [0, 0, 0, 0, ...be32(0), ...be32(0), ...be32(scale), ...be32(duration)]);
}

/** A version 1 movie header, whose times are 64 bits. */
function mvhd1(scale: number, duration: number): number[] {
  return box('mvhd', [
    1,
    0,
    0,
    0,
    ...be32(0),
    ...be32(0),
    ...be32(0),
    ...be32(0),
    ...be32(scale),
    ...be32(Math.floor(duration / 2 ** 32)),
    ...be32(duration >>> 0),
  ]);
}

function mp4(...boxes: number[][]): number[] {
  return [...box('ftyp', [...text('M4A '), ...be32(0)]), ...boxes.flat()];
}

/** A WAV file of `seconds`; `statedSize` is what its `data` chunk says, the true size unless given. */
function wav(seconds: number, byteRate = 16000, statedSize?: number): number[] {
  const dataBytes = seconds * byteRate;
  const fmt = [
    ...text('fmt '),
    ...le32(16),
    ...le16(1),
    ...le16(1),
    ...le32(byteRate / 2),
    ...le32(byteRate),
    ...le16(2),
    ...le16(16),
  ];
  const data = [
    ...text('data'),
    ...le32(statedSize ?? dataBytes),
    ...new Array<number>(dataBytes).fill(0),
  ];
  return [...text('RIFF'), ...le32(4 + fmt.length + data.length), ...text('WAVE'), ...fmt, ...data];
}

/** 44100 as an 80-bit extended float, as AIFF writes its sample rate. */
const RATE_44100 = [0x40, 0x0e, 0xac, 0x44, 0, 0, 0, 0, 0, 0];

function aiff(frames: number): number[] {
  const comm = [
    ...text('COMM'),
    ...be32(18),
    ...be16(1),
    ...be32(frames),
    ...be16(16),
    ...RATE_44100,
  ];
  return [...text('FORM'), ...be32(4 + comm.length), ...text('AIFF'), ...comm];
}

describe('a recording length read from its header', () => {
  it('counts an AMR voice memo’s frames, 20 ms each, narrowband and wideband', async () => {
    expect(await lengthOf(amrNb(500))).toBeCloseTo(10);
    expect(await lengthOf(amrWb(250))).toBeCloseTo(5);
  });

  it('reads an MP4-family movie header, after the media data as well as before it', async () => {
    expect(await lengthOf(mp4(box('moov', mvhd0(1000, 94_500))))).toBeCloseTo(94.5);
    expect(
      await lengthOf(
        mp4(box('mdat', new Array<number>(64).fill(0)), box('moov', mvhd0(600, 1200))),
      ),
    ).toBeCloseTo(2);
    expect(await lengthOf(mp4(box('moov', mvhd1(44_100, 44_100 * 2832))))).toBeCloseTo(2832);
  });

  it('reads a WAV file’s data size over its byte rate, and an AIFF file’s sample frames', async () => {
    expect(await lengthOf(wav(3))).toBeCloseTo(3);
    expect(await lengthOf(aiff(44_100 * 7))).toBeCloseTo(7);
  });

  it('reads a WAV file whose recorder could not go back to write its data size by the bytes it holds', async () => {
    expect(await lengthOf(wav(4, 16000, 0))).toBeCloseTo(4);
    expect(await lengthOf(wav(4, 16000, 0xffffffff))).toBeCloseTo(4);
  });

  it('knows no length for a format it does not read, or a file cut short', async () => {
    expect(await lengthOf([0xff, 0xfb, 0x90, 0x00, ...new Array<number>(60).fill(0)])).toBe(
      undefined,
    );
    expect(await lengthOf(mp4(box('free', [0, 0, 0, 0])))).toBe(undefined);
    // A movie header whose duration has every bit set states no length.
    expect(await lengthOf(mp4(box('moov', mvhd0(1000, 0xffffffff))))).toBe(undefined);
    const allOnes64 = [...be32(0xffffffff), ...be32(0xffffffff)];
    const mvhd1Unknown = box('mvhd', [
      1,
      0,
      0,
      0,
      ...new Array<number>(16).fill(0),
      ...be32(1000),
      ...allOnes64,
    ]);
    expect(await lengthOf(mp4(box('moov', mvhd1Unknown)))).toBe(undefined);
    expect(await lengthOf(text('#!AMR\n'))).toBe(undefined);
    expect(await lengthOf([])).toBe(undefined);
  });
});

describe('measuring a held recording', () => {
  const amrFile = () => new Blob([new Uint8Array(amrNb(4700))], { type: 'audio/amr' });

  it('asks the browser about the address the player would play, which decides the player', async () => {
    const probe = vi.fn(async (): Promise<AudioProbe> => ({ playable: true, seconds: 94 }));
    expect(await measureRecording({ src: 'https://files.example.com/a.m4a', probe })).toEqual({
      playable: true,
      seconds: 94,
    });
    expect(probe).toHaveBeenCalledWith('https://files.example.com/a.m4a', undefined);
  });

  it('reads the length from the file’s header when the browser cannot play the address', async () => {
    const probe = vi.fn(async (): Promise<AudioProbe> => ({ playable: false }));
    const answer = await measureRecording({
      src: 'https://files.example.com/memo.amr',
      file: amrFile(),
      probe,
    });
    expect(answer.playable).toBe(false);
    expect(answer.seconds).toBeCloseTo(94);
  });

  it('asks the browser about the dropped file itself when there is no address to play', async () => {
    const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
    const revokeObjectURL = vi.fn();
    URL.createObjectURL = () => 'blob:local';
    URL.revokeObjectURL = revokeObjectURL;
    try {
      const probe = vi.fn(async (): Promise<AudioProbe> => ({ playable: true, seconds: 61 }));
      expect(await measureRecording({ file: new Blob(['mp3']), probe })).toEqual({
        playable: false,
        seconds: 61,
      });
      expect(probe).toHaveBeenCalledWith('blob:local', undefined);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:local');
    } finally {
      URL.createObjectURL = original.create;
      URL.revokeObjectURL = original.revoke;
    }
  });

  it('knows no length when neither the browser nor the header gives one', async () => {
    const probe = vi.fn(async (): Promise<AudioProbe> => ({ playable: true }));
    expect(
      await measureRecording({
        src: 'https://files.example.com/stream.mp3',
        file: new Blob(['not a header']),
        probe,
      }),
    ).toEqual({ playable: true });
  });
});

describe('the browser asked about an address', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reads no answer in time as unknown, not as a recording it cannot play', async () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    const answer = probeAudio('https://slow.example.com/minutes.m4a');
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await answer).toEqual({ playable: false, timedOut: true });
  });

  it('carries a timed-out answer through the measure, with the length the file gives', async () => {
    const probe = vi.fn(async (): Promise<AudioProbe> => ({ playable: false, timedOut: true }));
    const answer = await measureRecording({
      src: 'https://slow.example.com/memo.amr',
      file: new Blob([new Uint8Array(amrNb(500))]),
      probe,
    });
    expect(answer.timedOut).toBe(true);
    expect(answer.seconds).toBeCloseTo(10);
  });

  it('stops asking once the answer is no longer wanted, and lets the element go', async () => {
    const elements: HTMLMediaElement[] = [];
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      elements.push(this);
    });
    const controller = new AbortController();
    const answer = probeAudio('https://files.example.com/minutes.m4a', controller.signal);
    controller.abort();
    expect(await answer).toEqual({ playable: false });
    // Loaded once with the address, then once emptied, which is what aborts
    // a fetch in flight.
    expect(elements).toHaveLength(2);
    expect(elements[1]!.hasAttribute('src')).toBe(false);
  });
});

describe('a recording length as people say it', () => {
  it('says hours and minutes, minutes, minutes and seconds under five, and seconds', () => {
    expect(S.recordingLength(4200)).toBe('1 h 10');
    expect(S.recordingLength(3900)).toBe('1 h 05');
    expect(S.recordingLength(2832)).toBe('47 min');
    expect(S.recordingLength(94)).toBe('1 min 34 s');
    expect(S.recordingLength(120)).toBe('2 min');
    expect(S.recordingLength(12.7)).toBe('12 s');
    expect(FR.recordingLength(2832)).toBe('47 min');
  });
});
