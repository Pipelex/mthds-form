/**
 * Which addresses a file field paints as a picture, rendered.
 *
 * A host whose content policy keeps `img-src` to its own origin names the
 * origins it paints from in `pictureOrigins`, `[]` for its own alone, and a
 * picture at any other address is shown as a link to open, never loaded: a
 * document whose address names a picture used to be painted straight from a
 * third party once the typing paused, and an image field's web address
 * likewise, each a broken picture and a policy violation on such a host.
 */
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField, ListRunField, RunField } from '../../core';
import { formatsForKind } from '../../core/file-formats';
import { FieldPresentationProvider } from '../field-presentation';
import { FieldRenderer } from '../field-renderer';
import {
  paintsDirectly,
  pictureOriginsKey,
  pictureOriginsOfKey,
  type PictureOrigins,
} from '../picture-origins';

const doc: FileRunField = {
  kind: 'document',
  name: 'brief',
  required: true,
  formats: formatsForKind('document'),
};
const photo: FileRunField = {
  kind: 'image',
  name: 'photo',
  required: true,
  formats: formatsForKind('image'),
};
const photos: ListRunField = { kind: 'list', name: 'photos', required: true, item: photo };

const THIRD_PARTY = 'https://third.example/chart.png';

function Host({
  field,
  initial,
  pictureOrigins,
  presentation = 'studio',
}: {
  field: RunField;
  initial?: unknown;
  pictureOrigins?: PictureOrigins;
  presentation?: 'app' | 'studio';
}) {
  const [value, setValue] = useState<unknown>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <FieldRenderer
        field={field}
        id={field.name}
        value={value}
        onChange={setValue}
        env={{
          onDropFile: () => {},
          ...(pictureOrigins === undefined ? {} : { pictureOrigins }),
        }}
      />
    </FieldPresentationProvider>
  );
}

describe('paintsDirectly', () => {
  const page = 'https://app.example';

  it('paints every address when the host names no origins', () => {
    expect(paintsDirectly(THIRD_PARTY, undefined, page)).toBe(true);
  });

  it('paints the page’s own origin, a root-relative path, data: and blob: under a list', () => {
    expect(paintsDirectly('https://app.example/a.png', [], page)).toBe(true);
    expect(paintsDirectly('/api/assets/a.png', [], page)).toBe(true);
    expect(paintsDirectly('data:image/png;base64,AAAA', [], page)).toBe(true);
    expect(paintsDirectly('blob:https://app.example/1', [], page)).toBe(true);
  });

  it('paints a listed origin, written as a URL, and no other', () => {
    const origins = ['https://cdn.example/any/path'];
    expect(paintsDirectly('https://cdn.example/a.png', origins, page)).toBe(true);
    expect(paintsDirectly('http://cdn.example/a.png', origins, page)).toBe(false);
    expect(paintsDirectly('https://cdn.example:8443/a.png', origins, page)).toBe(false);
    expect(paintsDirectly(THIRD_PARTY, origins, page)).toBe(false);
  });

  it('matches nothing for an entry that is no URL, and only the list on a server', () => {
    expect(paintsDirectly('https://cdn.example/a.png', ['cdn.example'], page)).toBe(false);
    expect(paintsDirectly('https://app.example/a.png', [], undefined)).toBe(false);
    expect(paintsDirectly('/api/assets/a.png', [], undefined)).toBe(false);
    expect(paintsDirectly('https://cdn.example/a.png', ['https://cdn.example'], undefined)).toBe(
      true,
    );
  });

  it('reads a relative address against the document’s base, on whatever origin it is', () => {
    const elsewhere = 'https://cdn.example/app/';
    expect(paintsDirectly('/api/assets/a.png', [], page, elsewhere)).toBe(false);
    expect(paintsDirectly('//third.example/a.png', [], page)).toBe(false);
    expect(paintsDirectly('/api/assets/a.png', ['https://cdn.example'], page, elsewhere)).toBe(
      true,
    );
    expect(paintsDirectly('/api/assets/a.png', [], page, 'https://app.example/forms/')).toBe(true);
  });

  it('keys a list by what it says, absent apart from empty', () => {
    expect(pictureOriginsKey(['b', 'a', 'a'])).toBe(pictureOriginsKey(['a', 'b']));
    expect(pictureOriginsKey(undefined)).not.toBe(pictureOriginsKey([]));
    expect(pictureOriginsOfKey(pictureOriginsKey(['a']))).toEqual(['a']);
    expect(pictureOriginsOfKey(pictureOriginsKey(undefined))).toBeUndefined();
  });
});

describe('a picture at an address the host does not paint from is a link', () => {
  it('shows a document’s picture-like link as the link card in a studio', () => {
    const { container } = render(
      <Host field={doc} initial={{ url: THIRD_PARTY }} pictureOrigins={[]} />,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-link-card]')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Open in a new tab' }).getAttribute('href')).toBe(
      THIRD_PARTY,
    );
  });

  it('never loads a typed third-party picture address, and shows no spinner for it', async () => {
    const { container } = render(<Host field={photo} pictureOrigins={[]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Paste a link instead' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: THIRD_PARTY } });
    expect(container.querySelector('.animate-spin')).toBeNull();
    expect(container.querySelector('[data-link-card]')).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(container.querySelector('img')).toBeNull();
  });

  it('paints the page’s own origin, a root-relative path and a listed origin', () => {
    const own = `${window.location.origin}/assets/a.png`;
    const { container, unmount } = render(
      <Host field={photo} initial={{ url: own }} pictureOrigins={[]} />,
    );
    expect(container.querySelector('img')?.getAttribute('src')).toBe(own);
    unmount();
    const second = render(
      <Host field={photo} initial={{ url: '/assets/a.png' }} pictureOrigins={[]} />,
    );
    expect(second.container.querySelector('img')?.getAttribute('src')).toBe('/assets/a.png');
    second.unmount();
    const third = render(
      <Host
        field={photo}
        initial={{ url: THIRD_PARTY }}
        pictureOrigins={['https://third.example']}
      />,
    );
    expect(third.container.querySelector('img')?.getAttribute('src')).toBe(THIRD_PARTY);
  });

  it('paints every address when the host names no origins, as before', () => {
    const { container } = render(<Host field={photo} initial={{ url: THIRD_PARTY }} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(THIRD_PARTY);
  });

  it('shows an app picture field’s third-party address as the file’s line, with its actions', () => {
    const { container } = render(
      <Host field={photo} initial={{ url: THIRD_PARTY }} pictureOrigins={[]} presentation="app" />,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText(THIRD_PARTY)).toBeTruthy();
    // Named by its address, and opened at it, outside the form.
    expect(screen.getByText('chart.png')).toBeTruthy();
    const open = screen.getByRole('link', { name: 'Open' });
    expect(open.getAttribute('href')).toBe(THIRD_PARTY);
    expect(open.getAttribute('target')).toBe('_blank');
    expect(screen.getByRole('button', { name: 'Replace' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
  });

  it('offers no Open on a picture it paints', () => {
    render(<Host field={photo} initial={{ url: THIRD_PARTY }} presentation="app" />);
    expect(screen.queryByRole('link', { name: 'Open' })).toBeNull();
  });

  it('marks an app list tile as a link rather than loading it', () => {
    const { container } = render(
      <Host
        field={photos}
        initial={[{ url: THIRD_PARTY }]}
        pictureOrigins={[]}
        presentation="app"
      />,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-link-picture]')?.getAttribute('title')).toBe(THIRD_PARTY);
  });

  it('tells two linked tiles apart by their addresses, each a link to its own', () => {
    render(
      <Host
        field={photos}
        initial={[{ url: THIRD_PARTY }, { url: 'https://third.example/maps/plan%20b.png' }]}
        pictureOrigins={[]}
        presentation="app"
      />,
    );
    expect(screen.getByRole('link', { name: 'chart.png' }).getAttribute('href')).toBe(THIRD_PARTY);
    const plan = screen.getByRole('link', { name: 'plan b.png' });
    expect(plan.getAttribute('href')).toBe('https://third.example/maps/plan%20b.png');
    expect(plan.getAttribute('target')).toBe('_blank');
  });

  it('names an app document whose address names a picture by it, and offers Open', () => {
    render(
      <Host field={doc} initial={{ url: THIRD_PARTY }} pictureOrigins={[]} presentation="app" />,
    );
    expect(screen.getByText('chart.png')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open' }).getAttribute('href')).toBe(THIRD_PARTY);
  });
});
