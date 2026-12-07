/**
 * Recordings for the audio stories, made in the browser rather than committed
 * as binary files: what a story drops is a file a person could have picked,
 * and each one is made to put the audio input in one of its states.
 *
 * - `wavRecording`: a WAV file the browser plays and measures, a quiet tone of
 *   the given length, so the input shows the length, the size and the player.
 * - `amrRecording`: an AMR voice memo, which a browser does not play but whose
 *   frames state its length, so the input shows the length and no player.
 * - `unreadableRecording`: bytes under an `.mp3` name that no reader can
 *   measure, so the input shows the size alone.
 */

/** A mono 8-bit WAV at 8 kHz: small enough for a story, a real file all the same. */
const SAMPLE_RATE = 8000;

export function wavRecording(name: string, seconds: number): File {
  const samples = Math.round(seconds * SAMPLE_RATE);
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, value: string) =>
    [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  // A quiet 220 Hz tone that swells and fades once a second, so a person who
  // presses play hears that it plays and nothing unpleasant.
  for (let i = 0; i < samples; i += 1) {
    const t = i / SAMPLE_RATE;
    const swell = 0.5 - 0.5 * Math.cos(2 * Math.PI * t);
    bytes[44 + i] = 128 + Math.round(12 * swell * Math.sin(2 * Math.PI * 220 * t));
  }
  return new File([bytes], name, { type: 'audio/wav' });
}

/** An AMR narrowband voice memo: its header, then 12.2 kbit/s frames of 20 ms, 32 bytes each. */
export function amrRecording(name: string, seconds: number): File {
  const frames = Math.round(seconds / 0.02);
  const bytes = new Uint8Array(6 + frames * 32);
  bytes.set([...'#!AMR\n'].map((char) => char.charCodeAt(0)));
  for (let frame = 0; frame < frames; frame += 1) bytes[6 + frame * 32] = 7 << 3;
  return new File([bytes], name, { type: 'audio/amr' });
}

/** Bytes no reader can measure, named as an MP3 of `kilobytes`. */
export function unreadableRecording(name: string, kilobytes: number): File {
  const bytes = new Uint8Array(Math.round(kilobytes * 1024));
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = (i * 31) % 251;
  return new File([bytes], name, { type: 'audio/mpeg' });
}
