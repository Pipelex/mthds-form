/**
 * Typing in an optional input, as a person does: its control stays the same
 * element, focused and in its place, from the first character to the last one
 * cleared, in both layouts and inside a structure, until the person closes its
 * group. Each case holds the DOM element across the edit, since a control
 * mounted again has the right name and no longer the caret.
 */
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// Deep imports, not the `../../core` barrel: a value import of the barrel
// drags the gate and its validator into a suite that tests the control set.
import { getPipeIOContract } from '../../core/contracts';
import type { ObjectRunField, RunField } from '../../core/descriptor';
import { getPipeInputForm } from '../../core/derive';
import { DOCUMENT_FORMATS } from '../../core/file-formats';
import { MethodForm, useMethodForm, type MethodFormProps } from '../method-form';
import { ObjectField } from '../object-field';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/structured';

const descriptor = getPipeInputForm(INPUT_FORM, 'structured', 'flat_object')!;
const contract = getPipeIOContract(CONTRACTS, 'structured', 'flat_object')!;

const subject: RunField = { kind: 'text', name: 'subject', title: 'Subject', required: true };
const note: RunField = { kind: 'text', name: 'note', title: 'Note', required: false };
const brief: RunField = { kind: 'prose', name: 'brief', title: 'Brief', required: false };
const amount: RunField = {
  kind: 'number',
  name: 'amount',
  title: 'Amount',
  integer: true,
  required: false,
};
const bank: ObjectRunField = {
  kind: 'object',
  name: 'bank',
  title: 'Bank',
  required: false,
  fields: [
    { kind: 'text', name: 'iban', title: 'IBAN', required: true },
    { kind: 'text', name: 'holder', title: 'Holder', required: false },
    { kind: 'text', name: 'branch', title: 'Branch', required: false },
  ],
};
const tags: RunField = {
  kind: 'list',
  name: 'tags',
  title: 'Tags',
  required: false,
  item: { kind: 'text', name: 'tag', title: 'Tag', required: true },
};
const scan: RunField = {
  kind: 'document',
  name: 'scan',
  title: 'Scan',
  formats: DOCUMENT_FORMATS,
  required: false,
};

type Layout = NonNullable<MethodFormProps['layout']>;
type Presentation = NonNullable<MethodFormProps['presentation']>;

interface HarnessProps {
  fields: RunField[];
  layout: Layout;
  presentation?: Presentation;
  initial?: Record<string, unknown>;
}

function Harness({ fields, layout, presentation = 'app', initial }: HarnessProps) {
  const form = useMethodForm({
    descriptor,
    contract,
    prepareFields: () => fields,
    initialValues: initial,
    uploadFile: async (file) => `https://files.example.com/${file.name}`,
  });
  return (
    <>
      <MethodForm form={form} layout={layout} presentation={presentation} />
      <button type="button" onClick={() => form.setValues((held) => ({ ...held, note: 'host' }))}>
        Host fills
      </button>
      <button type="button" onClick={() => form.reset()}>
        Start over
      </button>
      <output data-testid="values">{JSON.stringify(form.values)}</output>
    </>
  );
}

const values = () => JSON.parse(screen.getByTestId('values').textContent ?? '{}');
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const open = () => press(/^\d+ optional inputs?$/);
const hide = () => press('Hide optional inputs');
/** Whether `before` is drawn above `after`. */
const isAbove = (before: Element, after: Element) =>
  Boolean(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING);

/** Clears what the box holds one character at a time, types, clears and types again, in the one element. */
async function typeClearAndType(box: HTMLElement, typed: string, again: string) {
  const holds = (text: string) => {
    expect(box).toBeInTheDocument();
    expect(box).toHaveFocus();
    expect((box as HTMLInputElement).value).toBe(text);
  };
  await userEvent.click(box);
  const before = (box as HTMLInputElement).value;
  if (before !== '') await userEvent.keyboard('{Backspace}'.repeat(before.length));
  holds('');
  await userEvent.keyboard(typed);
  holds(typed);
  await userEvent.keyboard('{Backspace}'.repeat(typed.length));
  holds('');
  await userEvent.keyboard(again);
  holds(again);
}

describe.each<[Layout, Presentation]>([
  ['grid', 'app'],
  ['grid', 'studio'],
  ['stack', 'app'],
  ['stack', 'studio'],
])('an optional input in a %s, in the %s presentation', (layout, presentation) => {
  const props = { layout, presentation };

  it('keeps its focus and every character typed, once its group is open', async () => {
    render(<Harness {...props} fields={[subject, note, brief, amount]} />);
    await open();
    await typeClearAndType(screen.getByRole('textbox', { name: /^Note/ }), 'hello', 'again');
    await typeClearAndType(screen.getByRole('textbox', { name: /^Brief/ }), 'hello', 'again');
    await typeClearAndType(screen.getByRole('spinbutton', { name: /^Amount/ }), '42', '7');
    expect(values()).toEqual({ note: 'again', brief: 'again', amount: 7 });
  });

  it('keeps its place and its disclosure when it is the only one', async () => {
    render(<Harness {...props} fields={[subject, note]} />);
    await open();
    const box = screen.getByRole('textbox', { name: /^Note/ });
    const disclosure = screen.getByRole('button', { name: 'Hide optional inputs' });
    const above = isAbove(disclosure, box);
    await userEvent.type(box, 'hello');
    expect(disclosure).toBeInTheDocument();
    expect(isAbove(disclosure, box)).toBe(above);
  });

  it('keeps standing when it is cleared under a closed group', async () => {
    render(<Harness {...props} fields={[subject, note, brief]} initial={{ note: 'kept' }} />);
    const box = screen.getByRole('textbox', { name: /^Note/ });
    await typeClearAndType(box, 'hello', 'again');
    await userEvent.clear(box);
    expect(box).toHaveFocus();
    // The count is of what is hidden, which the cleared input is not.
    await press('1 optional input');
    expect(box).toBeInTheDocument();
    await hide();
    expect(box).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2 optional inputs' })).toBeInTheDocument();
  });

  it('keeps the fields of an optional structure and the rows of an optional list', async () => {
    render(<Harness {...props} fields={[subject, bank, tags]} />);
    await open();
    await typeClearAndType(screen.getByRole('textbox', { name: /^IBAN/ }), 'hello', 'again');
    await press('2 optional fields');
    await typeClearAndType(screen.getByRole('textbox', { name: /^Holder/ }), 'hello', 'again');
    await press(/^Add/);
    const row = screen.getAllByRole('textbox').at(-1)!;
    await typeClearAndType(row, 'hello', 'again');
    expect(values()).toEqual({ bank: { iban: 'again', holder: 'again' }, tags: ['again'] });
  });

  it('keeps the control of a file dropped in it', async () => {
    const { container } = render(<Harness {...props} fields={[subject, scan, note]} />);
    await open();
    const box = screen.getByRole('textbox', { name: /^Note/ });
    await userEvent.type(box, 'hel');
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const disclosure = screen.getByRole('button', { name: 'Hide optional inputs' });
    const above = isAbove(disclosure, input);
    await userEvent.upload(input, new File(['%PDF'], 'scan.pdf', { type: 'application/pdf' }));
    await waitFor(() => expect(values().scan).toBeDefined());
    const shown = screen.getAllByText(/scan\.pdf/)[0]!;
    expect(isAbove(disclosure, shown)).toBe(above);
    // The file arriving moved no other input either.
    await userEvent.type(box, 'lo');
    expect(box).toHaveFocus();
    expect(values().note).toBe('hello');
  });
});

describe('which group of the grid an optional input stands in', () => {
  it('joins the inputs that stand once the person closes the group on it', async () => {
    render(<Harness layout="grid" fields={[subject, note, brief]} />);
    await open();
    await userEvent.type(screen.getByRole('textbox', { name: /^Note/ }), 'hello');
    await hide();
    const disclosure = screen.getByRole('button', { name: '1 optional input' });
    expect(isAbove(screen.getByRole('textbox', { name: /^Note/ }), disclosure)).toBe(true);
    expect(screen.queryByRole('textbox', { name: /^Brief/ })).not.toBeInTheDocument();
  });

  it('shows one the host fills under a closed group, and leaves it in an open one', async () => {
    render(<Harness layout="grid" fields={[subject, note, brief]} />);
    await press('Host fills');
    expect(
      isAbove(
        screen.getByRole('textbox', { name: /^Note/ }),
        screen.getByRole('button', { name: '1 optional input' }),
      ),
    ).toBe(true);

    await press('Start over');
    expect(screen.queryByRole('textbox', { name: /^Note/ })).not.toBeInTheDocument();
    await open();
    const box = screen.getByRole('textbox', { name: /^Note/ });
    await press('Host fills');
    expect(box).toHaveValue('host');
    expect(isAbove(screen.getByRole('button', { name: 'Hide optional inputs' }), box)).toBe(true);
  });

  it('keeps a structure the disclosure opens under it, and removes it as it closes', async () => {
    render(<Harness layout="grid" fields={[subject, bank, note]} />);
    await open();
    const iban = screen.getByRole('textbox', { name: /^IBAN/ });
    expect(isAbove(screen.getByRole('button', { name: 'Hide optional inputs' }), iban)).toBe(true);
    await userEvent.type(iban, 'FR76');
    await hide();
    expect(values()).toEqual({});
    expect(screen.getByRole('button', { name: '2 optional inputs' })).toBeInTheDocument();
  });

  it('keeps typing in the group a restored structure opened', async () => {
    render(
      <Harness layout="grid" fields={[subject, bank, note]} initial={{ bank: { iban: 'FR76' } }} />,
    );
    await typeClearAndType(screen.getByRole('textbox', { name: /^Note/ }), 'hello', 'again');
  });
});

describe('an optional field of a structure', () => {
  function Structure({ initial }: { initial: Record<string, unknown> }) {
    const [value, setValue] = useState<Record<string, unknown> | undefined>(initial);
    return <ObjectField field={bank} value={value} onChange={setValue} id="bank" />;
  }

  it('keeps standing when it is cleared under a closed disclosure', async () => {
    render(<Structure initial={{ iban: 'FR76', holder: 'Ada' }} />);
    const box = screen.getByRole('textbox', { name: /^Holder/ });
    await typeClearAndType(box, 'hello', 'again');
    await userEvent.clear(box);
    await press('1 optional field');
    await press('Hide optional fields');
    expect(box).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2 optional fields' })).toBeInTheDocument();
  });
});
