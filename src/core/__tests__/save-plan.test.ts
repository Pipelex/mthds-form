import { describe, expect, it } from 'vitest';
import {
  CONTRACTS as SEARCH_CONTRACTS,
  OUTPUT_FORM as SEARCH_OUTPUT_FORM,
} from '../../__stories__/_generated/search';
import { PAYLOADS as SEARCH_PAYLOADS } from '../../__stories__/_generated/search.payloads';
import { getPipeIOContract } from '../contracts';
import type { FileRunField, ObjectRunField, RunField, TextRunField } from '../descriptor';
import { buildResultField } from '../derive';
import { AUDIO_FORMATS, DOCUMENT_FORMATS, IMAGE_FORMATS } from '../file-formats';
import { getPipeOutputForm } from '../output-form';
import { planFileSave, planStuffSave, splitFileName, typedFileStem } from '../save-plan';
import { collectStuffFiles } from '../stuff-files';

const image = (name: string): FileRunField => ({
  kind: 'image',
  name,
  conceptRef: 'native.Image',
  required: true,
  formats: IMAGE_FORMATS,
});
const document_ = (name: string): FileRunField => ({
  kind: 'document',
  name,
  conceptRef: 'native.Document',
  required: true,
  formats: DOCUMENT_FORMATS,
});
const text = (name: string): TextRunField => ({
  kind: 'text',
  name,
  conceptRef: 'native.Text',
  required: true,
});
const page = (name: string): RunField => ({
  kind: 'object',
  name,
  conceptRef: 'native.Html',
  required: true,
  fields: [text('inner_html'), text('css_class')],
});
const report = (fields: ObjectRunField['fields']): ObjectRunField => ({
  kind: 'object',
  name: 'report',
  conceptRef: 'demo.Report',
  required: true,
  fields,
});

describe('planStuffSave: what a whole result saves as', () => {
  it('plans each file as itself and the data as JSON, the JSON last', () => {
    const value = {
      chart: { url: 'https://cdn.example/chart.png' },
      source: {
        url: 'https://cdn.example/q3.pdf',
        filename: 'q3.pdf',
        mime_type: 'application/pdf',
      },
      summary: 'all good',
    };
    const plan = planStuffSave(
      report([image('chart'), document_('source'), text('summary')]),
      value,
      {
        baseName: 'quarter',
      },
    );
    expect(plan.unavailable).toEqual([]);
    expect(plan.files).toEqual([
      {
        kind: 'image',
        path: 'report.chart',
        name: 'quarter-chart.png',
        mimeType: 'image/png',
        url: 'https://cdn.example/chart.png',
      },
      {
        kind: 'document',
        path: 'report.source',
        name: 'q3.pdf',
        mimeType: 'application/pdf',
        url: 'https://cdn.example/q3.pdf',
      },
      {
        kind: 'data',
        path: 'report',
        name: 'quarter.json',
        mimeType: 'application/json',
        text: JSON.stringify(value, null, 2),
      },
    ]);
  });

  it('plans an HTML page as its markup, inline', () => {
    const plan = planStuffSave(
      report([page('summary'), text('title')]),
      { summary: { inner_html: '<h1>Hi</h1>', css_class: null }, title: 'T' },
      { baseName: 'r' },
    );
    expect(plan.files[0]).toEqual({
      kind: 'markup',
      path: 'report.summary',
      name: 'r-summary.html',
      mimeType: 'text/html',
      text: '<h1>Hi</h1>',
    });
  });

  it('plans a result that IS one file as that file alone, with no JSON beside it', () => {
    const plan = planStuffSave(
      image('output'),
      { url: 'https://cdn.example/a.png' },
      { baseName: 'output' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['output.png']);
  });

  it('names a result that IS one file by the base name alone, whatever the root is called', () => {
    // The base name stands for the root, so the root's own name is never added
    // to it: a caller that names the stuff after the pipe gets the pipe's name.
    const plan = planStuffSave(
      image('output'),
      { url: 'https://cdn.example/a.png' },
      { baseName: 'generate_portrait' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['generate_portrait.png']);
  });

  it('names the entries of a list-rooted result by their index below the root', () => {
    const images: RunField = {
      kind: 'list',
      name: 'output',
      conceptRef: 'native.Image',
      required: true,
      item: image('item'),
    };
    const plan = planStuffSave(
      images,
      [{ url: 'https://cdn.example/a.png' }, { url: 'https://cdn.example/b.png' }],
      { baseName: 'output' },
    );
    expect(plan.files.map((file) => [file.path, file.name])).toEqual([
      ['output.0', 'output-0.png'],
      ['output.1', 'output-1.png'],
      ['output', 'output.json'],
    ]);
  });

  it('keeps the root in the path while leaving it out of the name', () => {
    const [file] = planStuffSave(
      report([image('chart'), text('summary')]),
      { chart: { url: 'https://cdn.example/chart.png' }, summary: 'x' },
      { baseName: 'quarter' },
    ).files;
    expect(file).toMatchObject({ path: 'report.chart', name: 'quarter-chart.png' });
  });

  it('plans a page that is the whole result as the page alone', () => {
    const plan = planStuffSave(page('output'), { inner_html: '<p>x</p>' }, { baseName: 'memo' });
    expect(plan.files.map((file) => file.name)).toEqual(['memo.html']);
  });

  it('never plans JSON that throws on a BigInt', () => {
    const plan = planStuffSave(text('output'), { big: 10n }, { baseName: 'b' });
    expect(plan.files[0]?.text).toContain('"10"');
  });
});

describe("a search result's sources are web pages, not files", () => {
  // The committed `search` case: the engine's own descriptor, and what a real
  // search returned for it, its web pages each stated as a `native.Document`.
  const search = buildResultField(
    getPipeOutputForm(SEARCH_OUTPUT_FORM, 'search', 'search_result')!,
    getPipeIOContract(SEARCH_CONTRACTS, 'search', 'search_result')!.output.json_schema,
  );
  const answer = SEARCH_PAYLOADS['search.search_result'];
  const named = (field: RunField, name: string): RunField => ({ ...field, name });

  it('saves a search result as its data alone', () => {
    const plan = planStuffSave(search, answer, { baseName: 'output' });
    expect(plan.files.map((file) => [file.name, file.kind, file.mimeType])).toEqual([
      ['output.json', 'data', 'application/json'],
    ]);
    expect(plan.unavailable).toEqual([]);
    // The JSON copy still carries every address.
    for (const source of (answer as { sources: { url: string }[] }).sources) {
      expect(plan.files[0]?.text).toContain(source.url);
    }
  });

  it('saves the real file beside a search result, and none of its sources', () => {
    const field = report([named(search, 'research'), document_('contract')]);
    const plan = planStuffSave(
      field,
      { research: answer, contract: { url: 'https://cdn.example/contract.pdf' } },
      { baseName: 'brief' },
    );
    expect(plan.files.map((file) => [file.name, file.path])).toEqual([
      ['brief-contract.pdf', 'report.contract'],
      ['brief.json', 'report'],
    ]);
  });

  it('passes over the sources of every search result in a list', () => {
    const field: RunField = {
      kind: 'list',
      name: 'output',
      conceptRef: 'native.SearchResult',
      required: true,
      item: search,
    };
    const plan = planStuffSave(field, [answer, answer], { baseName: 'output' });
    expect(plan.files.map((file) => file.name)).toEqual(['output.json']);
  });

  it('passes over the sources alone of a refining node, should it state a member beside them', () => {
    // MTHDS refuses a concept that declares both `refines` and `structure`, so a
    // concept refining a search result adds no member. The walk keys on the
    // `sources` member alone all the same, never on the whole node, so a
    // descriptor that did state another would still have its file saved.
    const refined: RunField = {
      ...search,
      kind: 'object',
      conceptRef: 'research.Brief',
      refines: ['native.SearchResult'],
      fields: [...(search.kind === 'object' ? search.fields : []), document_('appendix')],
    };
    const plan = planStuffSave(
      refined,
      { ...(answer as object), appendix: { url: 'https://cdn.example/appendix.pdf' } },
      { baseName: 'output' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['output-appendix.pdf', 'output.json']);
  });

  it('still walks a list of documents a structure names sources', () => {
    // The member is passed over because the concept is a search result, never
    // because of its name.
    const field = report([
      {
        kind: 'list',
        name: 'sources',
        conceptRef: 'native.Document',
        required: true,
        item: document_('source'),
      },
    ]);
    const plan = planStuffSave(
      field,
      { sources: [{ url: 'https://cdn.example/a.pdf' }] },
      { baseName: 'r' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['r-sources-0.pdf', 'r.json']);
  });
});

describe('the planner judges a URL before it plans one', () => {
  it('plans no javascript: reference, and names it as unavailable', () => {
    const plan = planStuffSave(
      report([image('chart'), text('summary')]),
      { chart: { url: 'pipelex-storage://x', public_url: 'javascript:alert(1)' }, summary: 'ok' },
      { baseName: 'report' },
    );
    expect(plan.files.map((file) => file.kind)).toEqual(['data']);
    expect(plan.unavailable).toEqual([
      { name: 'report-chart', kind: 'image', path: 'report.chart' },
    ]);
  });

  it('plans the normalised string, not the raw member', () => {
    const [file] = planStuffSave(
      report([image('chart'), text('summary')]),
      { chart: { url: 'pipelex-storage://x', public_url: ' https://cdn.example/a.png' } },
      { baseName: 'report' },
    ).files;
    expect(file?.url).toBe('https://cdn.example/a.png');
  });

  it('asks the resolver first, and judges what it returns', () => {
    const value = {
      chart: { url: 'pipelex-storage://x', public_url: 'https://cdn.example/a.png' },
    };
    const field = report([image('chart')]);
    // A resolver that answers with a scheme the gate refuses does not get to
    // send the reader anywhere; the payload's own URL is judged next.
    expect(
      planStuffSave(field, value, { baseName: 'r', resolveUrl: () => 'file:///etc/passwd' })
        .files[0]?.url,
    ).toBe('https://cdn.example/a.png');
    expect(
      planStuffSave(field, value, { baseName: 'r', resolveUrl: () => '/api/assets/x' }).files[0]
        ?.url,
    ).toBe('/api/assets/x');
  });

  it('keeps the JSON copy when the one file a result amounts to cannot be saved', () => {
    // The bare-file rule drops the JSON because the file IS the download, which
    // only holds when the file can be handed over. Otherwise the JSON is the one
    // thing left, and it still carries the reference.
    const plan = planStuffSave(
      image('output'),
      { url: 'pipelex-storage://x' },
      { baseName: 'output' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['output.json']);
    expect(plan.unavailable).toEqual([{ name: 'output', kind: 'image', path: 'output' }]);
  });
});

describe('a data: file is named by the type the gate admitted', () => {
  const html = btoa('<script>alert(1)</script>');

  it("replaces a filename's extension that disagrees with the admitted type", () => {
    const [file] = planStuffSave(
      image('output'),
      { url: `data:image/png;base64,${html}`, filename: 'image.html' },
      { baseName: 'output' },
    ).files;
    expect(file).toMatchObject({ name: 'image.png', mimeType: 'image/png' });
  });

  it('ignores the tail of the payload when there is no filename', () => {
    const [file] = planStuffSave(
      image('generated_image'),
      { url: 'data:image/png,%3Cscript%3Ealert(1)%3C/script%3E.html' },
      { baseName: 'generated_image' },
    ).files;
    expect(file).toMatchObject({
      name: 'generated_image.png',
      mimeType: 'image/png',
    });
  });

  it('keeps a filename whose extension the admitted type allows', () => {
    const [file] = planStuffSave(
      image('output'),
      { url: 'data:image/jpeg;base64,AAAA', filename: 'photo.jpeg' },
      { baseName: 'output' },
    ).files;
    expect(file?.name).toBe('photo.jpeg');
  });
});

describe('a planned name is a name, never a path', () => {
  it("keeps only the last segment of a payload's filename", () => {
    const [file] = planStuffSave(
      document_('output'),
      { url: 'https://cdn.example/x.pdf', filename: '../../.ssh\\authorized_keys' },
      { baseName: 'output' },
    ).files;
    expect(file?.name).toBe('authorized_keys');
  });

  it('falls back to the place in the result when the filename is only a path', () => {
    const [file] = planStuffSave(
      document_('output'),
      { url: 'https://cdn.example/x.pdf', filename: '../' },
      { baseName: 'output' },
    ).files;
    expect(file?.name).toBe('output.pdf');
  });
});

describe('no two files in one plan share a name', () => {
  it('numbers a name the payload states twice, before its extension', () => {
    const plan = planStuffSave(
      report([document_('front'), document_('back')]),
      {
        front: { url: 'https://cdn.example/1.pdf', filename: 'scan.pdf' },
        back: { url: 'https://cdn.example/2.pdf', filename: 'scan.pdf' },
      },
      { baseName: 'report' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['scan.pdf', 'scan-2.pdf', 'report.json']);
  });

  it("keeps the JSON copy's name for the JSON copy, whatever case a file uses", () => {
    const plan = planStuffSave(
      report([document_('export'), text('title')]),
      { export: { url: 'https://cdn.example/r.json', filename: 'Report.JSON' }, title: 'T' },
      { baseName: 'report' },
    );
    expect(plan.files.map((file) => file.name)).toEqual(['Report-2.JSON', 'report.json']);
  });

  it('skips a number another file already holds', () => {
    const plan = planStuffSave(
      report([document_('a'), document_('b'), document_('c')]),
      {
        a: { url: 'https://cdn.example/1.pdf', filename: 'scan.pdf' },
        b: { url: 'https://cdn.example/2.pdf', filename: 'scan-2.pdf' },
        c: { url: 'https://cdn.example/3.pdf', filename: 'scan.pdf' },
      },
      { baseName: 'report' },
    );
    expect(plan.files.map((file) => file.name)).toEqual([
      'scan.pdf',
      'scan-2.pdf',
      'scan-3.pdf',
      'report.json',
    ]);
  });
});

describe('planFileSave: one file, as its own button saves it', () => {
  it('plans the file exactly as the whole-result plan does', () => {
    const field = report([image('chart'), text('summary')]);
    const value = { chart: { url: 'https://cdn.example/chart.png' }, summary: 'x' };
    const [file] = collectStuffFiles(field, value);
    expect(planFileSave(file!, { baseName: 'r' })).toEqual(
      planStuffSave(field, value, { baseName: 'r' }).files[0],
    );
  });

  it('plans nothing for a file no URL the gate admits was found for', () => {
    const [file] = collectStuffFiles(image('output'), { url: 'pipelex-storage://x' });
    expect(planFileSave(file!, { baseName: 'r' })).toBeUndefined();
  });

  it.each(
    AUDIO_FORMATS.flatMap((format) => format.extensions.map((ext) => [ext, format.mimeType])),
  )('saves a recording named *%s with no stated type as %s', (extension, mimeType) => {
    const recording: FileRunField = {
      kind: 'audio',
      name: 'output',
      conceptRef: 'native.Audio',
      required: true,
      formats: AUDIO_FORMATS,
    };
    const [file] = collectStuffFiles(recording, {
      url: `https://cdn.example/memo${extension}`,
      filename: `memo${extension}`,
    });
    expect(planFileSave(file!, { baseName: 'r' })?.mimeType).toBe(mimeType);
  });
});

describe('a name the reader types for a download', () => {
  it('splits a planned name at its extension, keeping the dot with it', () => {
    expect(splitFileName('devis.pdf')).toEqual({ stem: 'devis', extension: '.pdf' });
    expect(splitFileName('report.final.html')).toEqual({
      stem: 'report.final',
      extension: '.html',
    });
    expect(splitFileName('README')).toEqual({ stem: 'README', extension: '' });
    expect(splitFileName('.json')).toEqual({ stem: '.json', extension: '' });
  });

  it('replaces separators and reserved characters rather than cutting at them', () => {
    expect(typedFileStem('Devis 12/2026', '.pdf')).toBe('Devis 12-2026');
    expect(typedFileStem('a\\b:c*d?e"f<g>h|i', '')).toBe('a-b-c-d-e-f-g-h-i');
  });

  it('drops control characters, leading dots and trailing dots and spaces', () => {
    expect(typedFileStem('x\u0000y\u007fz', '.pdf')).toBe('xyz');
    expect(typedFileStem('  ..hidden.  ', '.pdf')).toBe('hidden');
  });

  it('drops a copy of the extension the reader typed, whatever its case', () => {
    expect(typedFileStem('devis.PDF', '.pdf')).toBe('devis');
    expect(typedFileStem('devis.pdf', '')).toBe('devis.pdf');
  });

  it('is empty when nothing is left, for the caller to keep the planned name', () => {
    expect(typedFileStem('   ', '.pdf')).toBe('');
    expect(typedFileStem('..', '.pdf')).toBe('');
    expect(typedFileStem('.pdf', '.pdf')).toBe('');
  });
});
