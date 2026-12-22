// @vitest-environment jsdom
/**
 * The list control's two identity rules, asserted by rendering it.
 *
 * A row's field ID is its POSITION and a row's React key is its IDENTITY, and
 * the difference is the whole subject here. The position is what a host writes
 * an upload back to, so it must not move while one is in flight; the identity is
 * what React reconciles by, so a row's own DOM survives its neighbour going
 * away.
 */
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FileRunField, ListRunField, ObjectRunField, TextRunField } from '../../core';
import { DOCUMENT_FORMATS } from '../../core/file-formats';
import { FieldPresentationProvider } from '../field-presentation';
import { ListField } from '../list-field';
import type { RowMove } from '../row-moves';

const textItem: TextRunField = {
  kind: 'text',
  name: 'note',
  conceptRef: 'native.Text',
  required: true,
};
const docItem: FileRunField = {
  kind: 'document',
  name: 'cv',
  conceptRef: 'native.Document',
  required: true,
  formats: DOCUMENT_FORMATS,
};

const listOf = (item: ListRunField['item'], extra: Partial<ListRunField> = {}): ListRunField => ({
  kind: 'list',
  name: 'cvs',
  conceptRef: `${item.conceptRef}[]`,
  required: true,
  item,
  ...extra,
});

/** A `Concept[N]` slot: the wire states BOTH bounds, equal, for a fixed count. */
const fixedOf = (item: ListRunField['item'], count: number): ListRunField =>
  listOf(item, { itemCount: count, maxItemCount: count });

/** The control is controlled; a host holds the array. */
function Harness({
  field,
  initial,
  uploadingIds,
  id = 'cvs',
}: {
  field: ListRunField;
  initial: unknown[];
  uploadingIds?: ReadonlySet<string>;
  id?: string;
}) {
  const [value, setValue] = useState<unknown[]>(initial);
  return (
    <ListField field={field} value={value} onChange={setValue} id={id} env={{ uploadingIds }} />
  );
}

const removeButtons = () => screen.getAllByRole('button', { name: /remove item/i });
const addButton = () => screen.getByRole('button', { name: /add item/i });

describe('removal is blocked while a file is arriving in the list', () => {
  it('disables every remove button in the list', () => {
    render(
      <Harness
        field={listOf(docItem)}
        initial={[undefined, undefined, undefined]}
        uploadingIds={new Set(['cvs.1'])}
      />,
    );
    for (const button of removeButtons()) expect(button).toBeDisabled();
  });

  it('leaves them alone when nothing is uploading', () => {
    render(<Harness field={listOf(docItem)} initial={[undefined, undefined]} />);
    for (const button of removeButtons()) expect(button).not.toBeDisabled();
  });

  it('sees an upload inside a row, not only a row that IS one', () => {
    // A list of STRUCTURES holding a document uploads at `cvs.1.resume`, so an
    // exact-match test would have called this list idle.
    render(
      <Harness
        field={listOf(docItem)}
        initial={[undefined, undefined]}
        uploadingIds={new Set(['cvs.1.resume'])}
      />,
    );
    for (const button of removeButtons()) expect(button).toBeDisabled();
  });

  it('is not fooled by a sibling input whose name starts the same way', () => {
    render(
      <Harness
        field={listOf(docItem)}
        initial={[undefined, undefined]}
        uploadingIds={new Set(['cvs_extra.0'])}
      />,
    );
    for (const button of removeButtons()) expect(button).not.toBeDisabled();
  });

  it('still offers Add, because appending moves no existing row', () => {
    render(
      <Harness
        field={listOf(docItem)}
        initial={[undefined, undefined]}
        uploadingIds={new Set(['cvs.0'])}
      />,
    );
    expect(addButton()).not.toBeDisabled();
  });
});

describe('a declared item count is the end of the list', () => {
  it('stops offering Add once the slot is full', () => {
    render(<Harness field={fixedOf(docItem, 3)} initial={[1, 2, 3]} />);
    expect(addButton()).toBeDisabled();
    expect(screen.getByText('3 of 3 items')).toBeInTheDocument();
  });

  it('offers it again while the slot is short', () => {
    render(<Harness field={fixedOf(docItem, 3)} initial={[1, 2]} />);
    expect(addButton()).not.toBeDisabled();
    expect(screen.getByText('2 of 3 items')).toBeInTheDocument();
  });

  it('leaves a variable list uncounted and always addable', () => {
    render(<Harness field={listOf(docItem)} initial={[1, 2, 3]} />);
    expect(addButton()).not.toBeDisabled();
    expect(screen.getByText('3 items')).toBeInTheDocument();
  });

  it('keeps offering Add when the schema stated only a lower bound', () => {
    // `itemCount` is the MINIMUM - the descriptor says so, and readiness reads
    // it that way. Reading the same number as a maximum here made one field
    // mean two things, and they only agreed because a `[N]` slot happens to
    // state both bounds. A schema carrying `minItems` alone - a nested array
    // inside a structured concept - is a list the method lets you grow.
    render(<Harness field={listOf(docItem, { itemCount: 2 })} initial={[1, 2, 3]} />);
    expect(addButton()).not.toBeDisabled();
  });

  it('does not announce a lower bound as an exact count', () => {
    // The same one-field-two-meanings mistake, read out loud. `of N` claims the
    // slot holds exactly N, so it needs both bounds AND needs them equal; off
    // `itemCount` alone a list told "at least two" was announced as a list of
    // exactly two, and then read `3 of 2 items` the moment a third row arrived.
    render(<Harness field={listOf(docItem, { itemCount: 2 })} initial={[1, 2, 3]} />);
    expect(screen.getByText('3 items')).toBeInTheDocument();
    expect(screen.queryByText('3 of 2 items')).not.toBeInTheDocument();
  });

  it('counts a one-item slot in the singular, like every other count in the set', () => {
    render(<Harness field={fixedOf(docItem, 1)} initial={[1]} />);
    expect(screen.getByText('1 of 1 item')).toBeInTheDocument();
  });
});

describe('a row keeps its own DOM when a sibling is removed', () => {
  it('moves the surviving rows instead of renumbering them into each other', async () => {
    const user = userEvent.setup();
    render(<Harness field={listOf(textItem)} initial={['alpha', 'beta', 'gamma']} />);

    const before = screen.getAllByRole('textbox') as HTMLInputElement[];
    const [first, , third] = before as [HTMLInputElement, HTMLInputElement, HTMLInputElement];

    await user.click(removeButtons()[0] as HTMLElement);

    // Keyed by position, React would have kept the first two DOM nodes and
    // unmounted the last - so the node that had held `gamma` would be gone and
    // the one that had held `alpha` would now be showing `beta`, carrying every
    // piece of state that node owned (a caret, a scroll offset, an open URL
    // toggle on a file row) onto its neighbour's value.
    const remaining = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(remaining.map((input) => input.value)).toEqual(['beta', 'gamma']);
    expect(remaining[1]).toBe(third);
    expect(first.isConnected).toBe(false);
  });

  it('renumbers the visible labels even so - the position is still the position', async () => {
    const user = userEvent.setup();
    render(<Harness field={listOf(textItem)} initial={['alpha', 'beta']} />);

    await user.click(removeButtons()[0] as HTMLElement);

    expect(removeButtons()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Remove item 1' })).toBeInTheDocument();
  });
});

describe('a host that removes rows itself', () => {
  it('is handed each removal instead of the shorter list', async () => {
    const user = userEvent.setup();
    const onRemoveItem = vi.fn();
    const onChange = vi.fn();
    render(
      <ListField
        field={listOf(textItem)}
        value={['alpha', 'beta', 'gamma']}
        onChange={onChange}
        id="cvs"
        env={{ onRemoveItem }}
      />,
    );

    await user.click(removeButtons()[1] as HTMLElement);
    expect(onRemoveItem).toHaveBeenCalledExactlyOnceWith('cvs', 1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('still moves the surviving rows when the host writes the shorter list', async () => {
    function RemovingHost() {
      const [value, setValue] = useState<unknown[]>(['alpha', 'beta', 'gamma']);
      return (
        <ListField
          field={listOf(textItem)}
          value={value}
          onChange={setValue}
          id="cvs"
          env={{
            onRemoveItem: (_, index) => setValue((rows) => rows.filter((__, i) => i !== index)),
          }}
        />
      );
    }
    const user = userEvent.setup();
    render(<RemovingHost />);
    const [first, , third] = screen.getAllByRole('textbox') as [
      HTMLInputElement,
      HTMLInputElement,
      HTMLInputElement,
    ];

    await user.click(removeButtons()[0] as HTMLElement);
    const remaining = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(remaining.map((input) => input.value)).toEqual(['beta', 'gamma']);
    expect(remaining[1]).toBe(third);
    expect(first.isConnected).toBe(false);
  });
});

describe('a host that reports the moves it makes', () => {
  /** Keeps a log of its own moves, as `useMethodForm` does, and hands it to the list. */
  function LoggingHost() {
    const [value, setValue] = useState<unknown[]>(['alpha', 'beta', 'gamma']);
    const [moves, setMoves] = useState<readonly RowMove[]>([]);
    const move = (order: number[]) => {
      setValue((rows) => order.map((i) => rows[i]));
      setMoves((log) => [...log, { seq: log.length + 1, listId: 'cvs', order }]);
    };
    return (
      <>
        <ListField
          field={listOf(textItem)}
          value={value}
          onChange={setValue}
          id="cvs"
          env={{
            rowMoves: moves,
            onRemoveItem: (_, index) => move(value.map((__, i) => i).filter((i) => i !== index)),
          }}
        />
        <button type="button" onClick={() => move([2, 0, 1])}>
          Rotate
        </button>
      </>
    );
  }

  const textboxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];
  /** Asserts that `actual` holds exactly the `expected` DOM nodes, by identity, in order. */
  const expectSameNodes = (
    actual: readonly Element[],
    expected: readonly (Element | undefined)[],
  ) => {
    expect(actual).toHaveLength(expected.length);
    expected.forEach((node, index) => expect(actual[index]).toBe(node));
  };

  it('moves its rows with a move the host made on its own', async () => {
    const user = userEvent.setup();
    render(<LoggingHost />);
    const [first, second, third] = textboxes();

    await user.click(screen.getByRole('button', { name: 'Rotate' }));
    expect(textboxes().map((input) => input.value)).toEqual(['gamma', 'alpha', 'beta']);
    expectSameNodes(textboxes(), [third, first, second]);
  });

  it('moves them once for its own remove button, through the host’s log', async () => {
    const user = userEvent.setup();
    render(<LoggingHost />);
    const [first, second, third] = textboxes();

    await user.click(removeButtons()[1] as HTMLElement);
    expect(textboxes().map((input) => input.value)).toEqual(['alpha', 'gamma']);
    expectSameNodes(textboxes(), [first, third]);
    expect(second?.isConnected).toBe(false);
  });
});

/**
 * In `app` the list's chrome is a product's: an empty list is its Add button,
 * with no count beside the label and no box saying it is empty; a list that
 * holds rows counts them; a list that wants an exact count says so from the
 * start. The studio keeps the count and the empty box it always had.
 */
describe('a list in an app', () => {
  const renderIn = (presentation: 'app' | 'studio', field: ListRunField, initial: unknown[]) =>
    render(
      <FieldPresentationProvider presentation={presentation}>
        <Harness field={field} initial={initial} />
      </FieldPresentationProvider>,
    );

  it('shows an empty list as its Add button alone', () => {
    renderIn('app', listOf(textItem), []);
    expect(screen.queryByText('0 items')).toBeNull();
    expect(screen.queryByText('No items yet')).toBeNull();
    expect(addButton()).toBeInTheDocument();
  });

  it('counts its rows once it has some', async () => {
    renderIn('app', listOf(textItem), []);
    await userEvent.click(addButton());
    expect(screen.getByText('1 item')).toBeInTheDocument();
  });

  it('says how many an exact count wants, from the start', () => {
    renderIn('app', fixedOf(textItem, 3), []);
    expect(screen.getByText('0 of 3 items')).toBeInTheDocument();
  });

  it('keeps the count and the empty box in studio', () => {
    renderIn('studio', listOf(textItem), []);
    expect(screen.getByText('0 items')).toBeInTheDocument();
    expect(screen.getByText('No items yet')).toBeInTheDocument();
  });

  it("says a row's description once, under the list's, rather than on every row", () => {
    const traveller: ObjectRunField = {
      kind: 'object',
      name: 'traveller',
      conceptRef: 'trips.Traveller',
      required: true,
      description: 'One person on the trip',
      fields: [textItem],
    };
    renderIn('app', listOf(traveller, { name: 'travellers', description: 'Who is going' }), [
      {},
      {},
    ]);
    expect(screen.getByText('Who is going')).toBeInTheDocument();
    expect(screen.getAllByText('One person on the trip')).toHaveLength(1);
  });

  it("leaves a row's description out when the list has already said it", () => {
    const guest: ObjectRunField = {
      kind: 'object',
      name: 'guest',
      conceptRef: 'trips.Guest',
      required: true,
      description: 'A guest',
      fields: [textItem],
    };
    renderIn('app', listOf(guest, { name: 'guests', description: 'Who is invited' }), [{}, {}]);
    expect(screen.getByText('Who is invited')).toBeInTheDocument();
    expect(screen.queryByText('A guest')).toBeNull();
  });
});

describe("a structured row's fields take the row's width", () => {
  const traveller: ListRunField['item'] = {
    kind: 'object',
    name: 'traveller',
    conceptRef: 'trip.Traveller',
    required: true,
    fields: [{ ...textItem, name: 'name' }],
  };

  it('puts the number and the remove button on a line above the fields, which span the row', () => {
    const { container } = render(<Harness field={listOf(traveller)} initial={[{ name: 'Ada' }]} />);
    const row = container.querySelector<HTMLElement>('[data-list-row]')!;
    const fields = row.querySelector('input')!.closest('[data-list-row] > div') as HTMLElement;
    expect(row.className).toMatch(/\bgrid\b/);
    expect(fields.className).toMatch(/\bcol-span-3\b/);
    expect(removeButtons()[0]!.className).toMatch(/\brow-start-1\b/);
  });

  it('keeps a scalar row on one line, its input beside the button', () => {
    const { container } = render(<Harness field={listOf(textItem)} initial={['x']} />);
    expect(container.querySelector<HTMLElement>('[data-list-row]')!.className).toMatch(/\bflex\b/);
  });
});

describe('Paste JSON in an app', () => {
  const tagged: ListRunField['item'] = {
    kind: 'object',
    name: 'entry',
    conceptRef: 'notes.Entry',
    required: true,
    fields: [
      { ...textItem, name: 'title' },
      listOf({ ...textItem, name: 'tag' }, { name: 'tags' }),
    ],
  };
  const inApp = (field: ListRunField, initial: unknown[], uploadingIds?: ReadonlySet<string>) =>
    render(
      <FieldPresentationProvider presentation="app">
        <Harness field={field} initial={initial} uploadingIds={uploadingIds} />
      </FieldPresentationProvider>,
    );
  const typeJson = async (text: string) => {
    await userEvent.click(screen.getByRole('button', { name: 'Paste JSON' }));
    const box = screen.getByRole('textbox', { name: 'Paste JSON' });
    await userEvent.clear(box);
    await userEvent.type(box, text.replaceAll('{', '{{').replaceAll('[', '[['));
  };

  it('refuses a value nested at the wrong shape instead of writing it', async () => {
    inApp(listOf(tagged, { name: 'entries' }), []);
    await typeJson('[{"title": "a", "tags": 1}]');
    expect(
      screen.getByText("Valid JSON · [0].tags is not of its input's shape"),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Use this JSON' })).toBeDisabled();
  });

  it('writes a value whose every structure and list is of its shape', async () => {
    inApp(listOf(tagged, { name: 'entries' }), []);
    await typeJson('[{"title": "a", "tags": ["x"]}]');
    expect(screen.getByRole('button', { name: 'Use this JSON' })).toBeEnabled();
  });

  it('is shut while a file inside the list is uploading', () => {
    const withFile: ListRunField['item'] = {
      kind: 'object',
      name: 'application',
      conceptRef: 'hr.Application',
      required: true,
      fields: [docItem],
    };
    inApp(listOf(withFile), [{}], new Set(['cvs.0.cv']));
    expect(screen.getByRole('button', { name: 'Paste JSON' })).toBeDisabled();
  });

  it('is not offered on a list of files, which is one file input that takes several', () => {
    inApp(listOf(docItem), []);
    expect(screen.queryByRole('button', { name: 'Paste JSON' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Form' })).not.toBeInTheDocument();
  });
});

describe('a list value that is not an array', () => {
  it('reads as empty rather than taking the form down', () => {
    render(
      <ListField
        field={listOf(textItem)}
        value={1 as unknown as unknown[]}
        onChange={() => {}}
        id="cvs"
      />,
    );
    expect(addButton()).toBeInTheDocument();
  });
});
