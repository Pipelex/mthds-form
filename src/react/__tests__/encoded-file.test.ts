/**
 * The line that names a file carried in its own `data:` URL names its format
 * as a dropzone's hint does, for every format a slot can take, the ones a
 * method must state (`file_formats`, MTHDS 11.2.0) and the audio ones
 * included, and by its media type only when the form knows no such format.
 */
import { describe, expect, it } from 'vitest';
import { encodedFileSummary } from '../encoded-file';
import { EN_FIELD_STRINGS as S } from '../locales/en';

const dataUrl = (mediaType: string) => `data:${mediaType};base64,${btoa('abcd')}`;
const formatOf = (mediaType: string) => encodedFileSummary(dataUrl(mediaType), S)?.split(' · ')[0];

describe('encodedFileSummary', () => {
  it.each([
    ['application/pdf', 'PDF'],
    ['image/png', 'PNG'],
    ['text/markdown', 'Markdown'],
    ['text/plain', 'TXT'],
    ['text/html', 'HTML'],
    ['image/svg+xml', 'SVG'],
    ['image/gif', 'GIF'],
    ['audio/mpeg', 'MP3'],
  ])('names a %s file %s', (mediaType, label) => {
    expect(formatOf(mediaType)).toBe(label);
  });

  it('names a format the form does not know by its media type', () => {
    expect(formatOf('application/x-tar')).toBe('application/x-tar');
  });
});
