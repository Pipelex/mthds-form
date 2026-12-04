import { describe, expect, it } from 'vitest';
import { collectStuffFiles } from '../stuff-files';
import type { RunField } from '../descriptor';
import { AUDIO_FORMATS, DOCUMENT_FORMATS, IMAGE_FORMATS } from '../file-formats';

const image = (name: string): RunField => ({
  kind: 'image',
  name,
  conceptRef: 'native.Image',
  required: true,
  formats: IMAGE_FORMATS,
});

const document_ = (name: string): RunField => ({
  kind: 'document',
  name,
  conceptRef: 'native.Document',
  required: true,
  formats: DOCUMENT_FORMATS,
});

const text = (name: string): RunField => ({
  kind: 'text',
  name,
  conceptRef: 'native.Text',
  required: true,
});

describe('collectStuffFiles', () => {
  it('finds nothing in a stuff that declares no file', () => {
    const field: RunField = {
      kind: 'object',
      name: 'invoice',
      conceptRef: 'demo.Invoice',
      required: true,
      fields: [text('supplier'), text('currency')],
    };
    expect(collectStuffFiles(field, { supplier: 'Globex', currency: 'EUR' })).toEqual([]);
  });

  it('reads a bare image', () => {
    const files = collectStuffFiles(image('photo'), { url: 'https://example.test/a.png' });
    expect(files).toEqual([
      {
        url: 'https://example.test/a.png',
        publicUrl: undefined,
        filename: undefined,
        mimeType: undefined,
        path: 'photo',
        kind: 'image',
      },
    ]);
  });

  it('reads files nested in an object, in authored order', () => {
    const field: RunField = {
      kind: 'object',
      name: 'report',
      conceptRef: 'demo.Report',
      required: true,
      fields: [text('title'), image('cover'), document_('appendix')],
    };
    const files = collectStuffFiles(field, {
      title: 'Q2',
      cover: { url: 'pipelex-storage://x/cover.png' },
      appendix: { url: 'pipelex-storage://x/appendix.pdf' },
    });
    expect(files.map((file) => [file.path, file.kind])).toEqual([
      ['report.cover', 'image'],
      ['report.appendix', 'document'],
    ]);
  });

  it('indexes files inside a list', () => {
    const field: RunField = {
      kind: 'list',
      name: 'scans',
      conceptRef: 'native.Image[]',
      required: true,
      item: image('scan'),
    };
    const files = collectStuffFiles(field, [
      { url: 'https://example.test/1.png' },
      { url: 'https://example.test/2.png' },
    ]);
    expect(files.map((file) => file.path)).toEqual(['scans.0', 'scans.1']);
  });

  it('ignores a url on a field the method did NOT declare as a file', () => {
    // The point of walking the descriptor: `link` is text that happens to hold
    // a URL, and a payload walk would have saved it as a document.
    const field: RunField = {
      kind: 'object',
      name: 'entry',
      conceptRef: 'demo.Entry',
      required: true,
      fields: [text('link')],
    };
    expect(collectStuffFiles(field, { link: 'https://example.test/a.pdf' })).toEqual([]);
  });

  it('skips a declared file whose value carries no url', () => {
    const field: RunField = {
      kind: 'object',
      name: 'report',
      conceptRef: 'demo.Report',
      required: true,
      fields: [image('cover')],
    };
    expect(collectStuffFiles(field, { cover: null })).toEqual([]);
    expect(collectStuffFiles(field, {})).toEqual([]);
  });

  it('carries the public url and filename the value states', () => {
    const files = collectStuffFiles(image('photo'), {
      url: 'pipelex-storage://x/y.png',
      public_url: 'https://s3.test/y.png?sig=1',
      filename: 'headshot.png',
    });
    expect(files[0]).toMatchObject({
      url: 'pipelex-storage://x/y.png',
      publicUrl: 'https://s3.test/y.png?sig=1',
      filename: 'headshot.png',
    });
  });
});

describe('collectStuffFiles — audio', () => {
  const audio = (name: string): RunField => ({
    kind: 'audio',
    name,
    conceptRef: 'native.Audio',
    required: true,
    formats: AUDIO_FORMATS,
  });

  it('reads an audio recording as a file of its own kind', () => {
    const files = collectStuffFiles(audio('speech'), {
      url: 'pipelex-storage://x/speech.ogg',
      mime_type: 'audio/ogg',
      filename: 'speech.ogg',
      duration_seconds: 12.5,
      source_text: 'Bonjour.',
    });
    expect(files).toEqual([
      {
        url: 'pipelex-storage://x/speech.ogg',
        publicUrl: undefined,
        filename: 'speech.ogg',
        mimeType: 'audio/ogg',
        path: 'speech',
        kind: 'audio',
      },
    ]);
  });

  it('indexes recordings inside a list', () => {
    const field: RunField = {
      kind: 'list',
      name: 'takes',
      conceptRef: 'native.Audio[]',
      required: true,
      item: audio('take'),
    };
    const files = collectStuffFiles(field, [
      { url: 'https://example.test/1.m4a' },
      { url: 'https://example.test/2.m4a' },
    ]);
    expect(files.map((file) => [file.path, file.kind])).toEqual([
      ['takes.0', 'audio'],
      ['takes.1', 'audio'],
    ]);
  });
});

describe('collectStuffFiles — markup', () => {
  const html: RunField = {
    kind: 'object',
    name: 'output',
    conceptRef: 'native.Html',
    required: true,
    fields: [text('inner_html'), text('css_class')],
  };

  it('reads a native.Html stuff as an inline .html file', () => {
    const files = collectStuffFiles(html, { inner_html: '<h1>Report</h1>' });
    expect(files).toEqual([
      { text: '<h1>Report</h1>', extension: 'html', path: 'output', kind: 'markup' },
    ]);
  });

  it('reads markup nested in a record, beside the files around it', () => {
    const field: RunField = {
      kind: 'object',
      name: 'report',
      conceptRef: 'demo.Report',
      required: true,
      fields: [text('title'), { ...html, name: 'body' }, image('cover')],
    };
    const files = collectStuffFiles(field, {
      title: 'Q2',
      body: { inner_html: '<p>hi</p>' },
      cover: { url: 'https://example.test/c.png' },
    });
    expect(files.map((file) => [file.path, file.kind])).toEqual([
      ['report.body', 'markup'],
      ['report.cover', 'image'],
    ]);
  });

  it('skips markup that carries none', () => {
    expect(collectStuffFiles(html, { css_class: 'report' })).toEqual([]);
  });

  it('reads a list of native.Html as one file per page', () => {
    // A plural node carries its element's concept, so it used to be taken for
    // ONE page: the list has no markup of its own, and every page was missed.
    const pages: RunField = {
      ...html,
      kind: 'list',
      conceptRef: 'native.Html',
      contentKey: 'items',
      item: { ...html, name: 'item' },
    };
    const files = collectStuffFiles(pages, {
      items: [{ inner_html: '<h1>One</h1>' }, { inner_html: '<h1>Two</h1>' }],
    });
    expect(files).toEqual([
      { text: '<h1>One</h1>', extension: 'html', path: 'output.0', kind: 'markup' },
      { text: '<h1>Two</h1>', extension: 'html', path: 'output.1', kind: 'markup' },
    ]);
  });

  it('does not walk into a native.Html node looking for files', () => {
    // Its kind is `object`, so a plain switch would recurse through its two
    // text members. Nothing there is a file, and the markup itself would be
    // missed entirely — which is the bug this arm exists to prevent.
    const files = collectStuffFiles(html, { inner_html: '<img src="https://x/a.png">' });
    expect(files).toHaveLength(1);
    expect(files[0]?.kind).toBe('markup');
  });
});
