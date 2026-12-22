import { formatLabels, type FileFormat } from '../core/file-formats';

/**
 * The formats an input takes, as a person reads them in the form's language:
 * "PDF, Word or Excel", as the canvas's file inputs write the line under the
 * drop zone. The headless `acceptLabel` keeps its comma-joined list for the
 * messages the kernel writes in no language.
 */
export function formatsLine(formats: readonly FileFormat[], locale: string): string {
  const labels = formatLabels(formats);
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format(labels);
}

/** The formats a person knows first, named first in an audio input's drop zone. */
const KNOWN_AUDIO_LABELS = ['MP3', 'M4A', 'WAV'];

/**
 * What an audio input's drop zone says it takes: its formats as any file
 * input lists them when they are few, and otherwise the three a person knows
 * first and "and other audio files", as "MP3, M4A, WAV and other audio files".
 * Read off the field's own list, so a host that narrows it moves the hint too.
 * A single recording and a list of recordings say it the same way.
 */
export function audioZoneHint(
  formats: readonly FileFormat[],
  locale: string,
  otherAudioFormats: (first: readonly string[]) => string,
): string {
  if (formats.length <= KNOWN_AUDIO_LABELS.length) return formatsLine(formats, locale);
  const labels = formats.map((format) => format.label);
  const first = [
    ...KNOWN_AUDIO_LABELS.filter((label) => labels.includes(label)),
    ...labels.filter((label) => !KNOWN_AUDIO_LABELS.includes(label)),
  ].slice(0, KNOWN_AUDIO_LABELS.length);
  return otherAudioFormats(first);
}
