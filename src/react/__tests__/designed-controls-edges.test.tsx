/**
 * The edges of the controls a method's meaning draws (MTHDS `9.2.0`), each a
 * defect a review found: the role layout's folded group (who opens and closes
 * it, an optional structure in it), a list naming its refused item, a slider
 * and a stepper at their bounds, a rating holding a value between its steps,
 * the scan button's name, a pasted screenshot's file name and note, the date
 * and time inputs around a time zone, and two options sharing a label.
 * Unit inputs are hand-built `RunField`s; the form-level cases take generated
 * fixtures and state the facts through `prepareFields`, as a host would.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import type {
  EnumRunField,
  FileRunField,
  NumberRunField,
  RunField,
  TextRunField,
} from '../../core/descriptor';
import { getPipeIOContract } from '../../core/contracts';
import { getPipeInputForm } from '../../core/derive';
import { formatsForKind } from '../../core/file-formats';
import { FieldRenderer } from '../field-renderer';
import { FieldPresentationProvider } from '../field-presentation';
import { MethodForm, useMethodForm, type MethodFormValues } from '../method-form';
import { pastedFileName } from '../file-field';
import { optionLabeler } from '../enum-field';
import { dateTimeInputValue, dateTimeValue, isNonexistentLocalTime } from '../text-field';
import { numberStep, stepped } from '../number-field';
import { problemMessage } from '../value-problem';
import { EN_FIELD_STRINGS } from '../locales/en';
import {
  CONTRACTS as SCALARS,
  INPUT_FORM as SCALARS_FORM,
} from '../../__stories__/_generated/scalars';
import { CONTRACTS as LISTS, INPUT_FORM as LISTS_FORM } from '../../__stories__/_generated/lists';

function Controlled({
  field,
  initial,
  presentation = 'app',
}: {
  field: RunField;
  initial?: unknown;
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
        env={{ onDropFile: () => {} }}
      />
      <output data-testid="value">{JSON.stringify(value ?? null)}</output>
    </FieldPresentationProvider>
  );
}
const valueOf = () => JSON.parse(screen.getByTestId('value').textContent!) as unknown;

const number = (facts: Partial<NumberRunField> = {}): NumberRunField => ({
  kind: 'number',
  name: 'amount',
  required: true,
  integer: false,
  ...facts,
});
const text = (facts: Partial<TextRunField> = {}): TextRunField => ({
  kind: 'text',
  name: 'when',
  required: true,
  ...facts,
});

// ─── the form ────────────────────────────────────────────────────────────────

interface FormProps {
  domain: 'scalars' | 'lists';
  code: string;
  prepare: (fields: RunField[]) => RunField[];
  errors?: Record<string, string>;
  initialValues?: MethodFormValues;
  framed?: boolean;
  presentation?: 'app' | 'studio';
}

function Form({
  domain,
  code,
  prepare,
  errors,
  initialValues,
  framed,
  presentation = 'app',
}: FormProps) {
  const [contracts, inputForm] =
    domain === 'scalars' ? [SCALARS, SCALARS_FORM] : [LISTS, LISTS_FORM];
  const contract = getPipeIOContract(contracts, domain, code)!;
  const descriptor = getPipeInputForm(inputForm, domain, code)!;
  const form = useMethodForm({
    descriptor,
    contract,
    prepareFields: prepare,
    initialValues,
    uploadFile: async () => 'blob:x',
  });
  return (
    <>
      <MethodForm form={form} presentation={presentation} errors={errors} framed={framed} />
      <button type="button" onClick={() => form.attempt()}>
        Run
      </button>
      <output data-testid="values">{JSON.stringify(form.values)}</output>
    </>
  );
}

/** `scalars.presence_axis`, with roles: a subject, a context, and an optional setting capped at three characters. */
const withSetting = (fields: RunField[]): RunField[] =>
  fields.map((field) => {
    if (field.name === 'required_plain')
      return { ...field, title: 'Brief', hints: { role: 'subject' } };
    if (field.name === 'required_forced') return { ...field, title: 'Context' };
    if (field.name === 'may_be_absent' && field.kind === 'prose')
      return { ...field, title: 'Tone', maxLength: 3, hints: { role: 'setting' } };
    return field;
  });

const showGroup = () => screen.queryByRole('button', { name: 'Show 1 reference or setting' });
const hideGroup = () => screen.queryByRole('button', { name: 'Hide references and settings' });

async function fillRequiredAndOverfillTone() {
  await userEvent.type(screen.getByLabelText(/^Brief/), 'a');
  await userEvent.type(screen.getByLabelText(/^Context/), 'b');
  await userEvent.click(showGroup()!);
  await userEvent.type(screen.getByLabelText(/^Tone/), 'abcdef');
  await userEvent.click(hideGroup()!);
  expect(screen.queryByLabelText(/^Tone/)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Run' }));
}

describe('the folded group of references and settings', () => {
  it('opens on a refusal, and its Hide button then closes it', async () => {
    render(<Form domain="scalars" code="presence_axis" prepare={withSetting} />);
    await fillRequiredAndOverfillTone();
    expect(hideGroup()).not.toBeNull();
    expect(screen.getByText(/at most 3 characters/i)).toBeTruthy();
    await userEvent.click(hideGroup()!);
    expect(showGroup()).not.toBeNull();
    expect(screen.queryByLabelText(/^Tone/)).toBeNull();
  });

  it('stays open once the refused value is put right', async () => {
    render(<Form domain="scalars" code="presence_axis" prepare={withSetting} />);
    await fillRequiredAndOverfillTone();
    const tone = screen.getByLabelText(/^Tone/);
    await userEvent.clear(tone);
    await userEvent.type(tone, 'ab');
    expect(screen.queryByText(/at most 3 characters/i)).toBeNull();
    expect(hideGroup()).not.toBeNull();
    expect(screen.getByLabelText(/^Tone/)).toBeTruthy();
  });

  it('opens on a host’s error for one of its inputs', () => {
    render(
      <Form
        domain="scalars"
        code="presence_axis"
        prepare={withSetting}
        errors={{ may_be_absent: 'The server refused this tone.' }}
      />,
    );
    expect(hideGroup()).not.toBeNull();
    expect(screen.getByText('The server refused this tone.')).toBeTruthy();
  });
});

describe('the folded group holding two marked inputs', () => {
  /** Two settings in the group, the required one with a default so it folds. */
  const twoSettings = (fields: RunField[]): RunField[] =>
    fields.map((field) => {
      if (field.name === 'required_plain')
        return { ...field, title: 'Brief', hints: { role: 'subject' } };
      if (field.name === 'required_forced')
        return { ...field, title: 'Style', defaultValue: 'plain', hints: { role: 'setting' } };
      if (field.name === 'may_be_absent')
        return { ...field, title: 'Tone', hints: { role: 'setting' } };
      return field;
    });
  const both = { required_forced: 'Style refused.', may_be_absent: 'Tone refused.' };
  const props = {
    domain: 'scalars' as const,
    code: 'presence_axis',
    prepare: twoSettings,
    initialValues: { required_plain: 'a', required_forced: 'b' },
  };

  it('stays closed when a mark goes, and opens when a new one comes', async () => {
    const { rerender } = render(<Form {...props} errors={both} />);
    expect(hideGroup()).not.toBeNull();
    await userEvent.click(hideGroup()!);
    expect(screen.queryByText('Tone refused.')).toBeNull();
    rerender(<Form {...props} errors={{ may_be_absent: 'Tone refused.' }} />);
    expect(hideGroup()).toBeNull();
    expect(screen.queryByText('Tone refused.')).toBeNull();
    rerender(<Form {...props} errors={both} />);
    expect(hideGroup()).not.toBeNull();
    expect(screen.getByText('Style refused.')).toBeTruthy();
  });
});

describe('the folded group in a framed form', () => {
  it('is drawn among the form’s own children, where its section rules reach', () => {
    render(<Form domain="scalars" code="presence_axis" prepare={withSetting} framed />);
    const disclosure = showGroup()!;
    expect(disclosure.parentElement?.className).toContain('[data-form-section]');
  });
});

describe('an optional structure stating a setting role', () => {
  /** `scalars.number_kinds`, with the amount the subject and the optional date a setting. */
  const withOptionalSetting = (fields: RunField[]): RunField[] =>
    fields.map((field) => {
      if (field.name === 'amount') return { ...field, hints: { role: 'subject' } };
      if (field.name === 'due')
        return {
          ...field,
          title: 'Due',
          required: false,
          gating: false,
          hints: { role: 'setting' },
        };
      return field;
    });

  // In a studio: an app draws a native date as one picker, never a structure.
  it('keeps the optional disclosure that opens it seeded and closes it', async () => {
    render(
      <Form
        domain="scalars"
        code="number_kinds"
        prepare={withOptionalSetting}
        presentation="studio"
      />,
    );
    expect(showGroup()).toBeNull();
    const toggle = screen.getByRole('button', { name: '1 optional input' });
    await userEvent.click(toggle);
    const values = () =>
      JSON.parse(screen.getByTestId('values').textContent!) as Record<string, unknown>;
    expect(values().due).toEqual(expect.any(Object));
    await userEvent.click(screen.getByRole('button', { name: 'Hide optional inputs' }));
    expect(values().due).toBeUndefined();
  });
});

describe('a list holding a refused item', () => {
  const scores = (fields: RunField[]): RunField[] =>
    fields.map((field) =>
      field.name === 'note'
        ? {
            kind: 'list',
            name: 'note',
            title: 'Scores',
            required: true,
            gating: true,
            item: { kind: 'number', name: 'score', required: true, integer: true, min: 0, max: 10 },
          }
        : field,
    );

  it('names the item and what is wrong with it', async () => {
    render(
      <Form domain="lists" code="numbers" prepare={scores} initialValues={{ note: [3, 12] }} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('Item 2: Must be at most 10.')).toBeTruthy();
  });
});

// ─── numbers ─────────────────────────────────────────────────────────────────

describe('the slider', () => {
  it('reads as unset until it is moved, and its minimum can be picked', () => {
    const { container } = render(
      <Controlled presentation="studio" field={number({ min: 0, max: 100 })} />,
    );
    const slider = container.querySelector<HTMLInputElement>('[data-number-slider]')!;
    expect(slider.hasAttribute('data-unset')).toBe(true);
    expect(slider.getAttribute('aria-valuetext')).toBe('Not set');
    // A press on the thumb where it rests, at the minimum, fires no change.
    fireEvent.pointerUp(slider);
    expect(valueOf()).toBe(0);
    expect(slider.hasAttribute('data-unset')).toBe(false);
  });

  it('is not answered by tabbing onto it, only by a key that moves it', () => {
    const { container } = render(
      <Controlled presentation="studio" field={number({ min: 0, max: 100 })} />,
    );
    const slider = container.querySelector<HTMLInputElement>('[data-number-slider]')!;
    fireEvent.keyUp(slider, { key: 'Tab' });
    fireEvent.keyUp(slider, { key: 'Tab', shiftKey: true });
    fireEvent.keyUp(slider, { key: 'Shift' });
    expect(valueOf()).toBeNull();
    expect(slider.hasAttribute('data-unset')).toBe(true);
    fireEvent.keyUp(slider, { key: 'Home' });
    expect(valueOf()).toBe(0);
  });

  it('steps by what its bounds allow, so both bounds can be reached', () => {
    expect(numberStep(number({ min: 0, max: 0.05 }))).toBeLessThanOrEqual(0.0005);
    const step = numberStep(number({ min: 0.05, max: 1 }));
    expect(Number.isInteger(Math.round(((1 - 0.05) / step) * 1e9) / 1e9)).toBe(true);
    expect(numberStep(number({ min: 0, max: 100 }))).toBe(1);
    expect(numberStep(number({ integer: true, min: 0, max: 5 }))).toBe(1);
    expect(numberStep(number({ unit: 'EUR' }))).toBe(0.01);
  });
});

describe('a rating holding a value between its steps', () => {
  it('shows that value as the selected step', () => {
    render(
      <Controlled
        presentation="studio"
        field={number({ min: 1, max: 5, hints: { intent: 'rating' } })}
        initial={3.5}
      />,
    );
    const chosen = screen.getByRole('radio', { checked: true });
    expect(chosen.textContent).toBe('3.5');
  });
});

describe('a rating the run needs', () => {
  it('keeps its step when the chosen one is pressed again', async () => {
    render(
      <Controlled
        presentation="studio"
        field={number({ min: 1, max: 5, hints: { intent: 'rating' } })}
        initial={4}
      />,
    );
    await userEvent.click(screen.getByRole('radio', { checked: true }));
    expect(valueOf()).toBe(4);
  });

  it('clears when it is optional', async () => {
    render(
      <Controlled
        presentation="studio"
        field={number({ min: 1, max: 5, required: false, hints: { intent: 'rating' } })}
        initial={4}
      />,
    );
    await userEvent.click(screen.getByRole('radio', { checked: true }));
    expect(valueOf()).toBeNull();
  });
});

describe('examples on a number', () => {
  it('reads an example written as text as its number, and drops one that is none', async () => {
    render(<Controlled field={number({ examples: ['42', 'many', 7] })} />);
    expect(screen.queryByRole('button', { name: /many/ })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /42/ }));
    expect(valueOf()).toBe(42);
    await userEvent.click(screen.getByRole('button', { name: /7/ }));
    expect(valueOf()).toBe(7);
  });
});

describe('the stepper', () => {
  it('writes no floating-point noise', async () => {
    render(<Controlled field={number({ unit: 'EUR' })} initial={0.1} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(valueOf()).toBe(0.12);
    render(<Controlled field={number({ name: 'other' })} initial={0.05} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Increase' })[1]!);
    expect(JSON.parse(screen.getAllByTestId('value')[1]!.textContent!)).toBe(0.15);
  });

  it('never steps onto an excluded bound', async () => {
    render(<Controlled field={number({ exclusiveMin: 0, exclusiveMax: 1 })} initial={0.5} />);
    for (let i = 0; i < 6; i += 1)
      await userEvent.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(valueOf()).toBeGreaterThan(0);
    for (let i = 0; i < 12; i += 1)
      await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(valueOf()).toBeLessThan(1);
  });

  it('never steps past another bound while it moves off an excluded one', () => {
    const field = number({ min: 10, exclusiveMax: 10.05 });
    expect(stepped(field, 10, 0.1, 0.1)).toBe(10);
    expect(stepped(field, 10, -0.1, 0.1)).toBe(10);
    const open = number({ exclusiveMin: 0, max: 0.05 });
    expect(stepped(open, 0.05, -0.1, 0.1)).toBe(0.05);
    expect(stepped(number({ integer: true, min: 1, exclusiveMax: 2 }), 1, 1, 1)).toBe(1);
  });

  it('writes nothing into an empty field when no step fits', async () => {
    render(<Controlled field={number({ min: 10, exclusiveMax: 10.05 })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(valueOf()).toBe(10);
    render(<Controlled field={number({ name: 'other', exclusiveMin: 1, exclusiveMax: 1.05 })} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Increase' })[1]!);
    expect(JSON.parse(screen.getAllByTestId('value')[1]!.textContent!)).toBeNull();
  });

  it('steps an amount by its currency’s own smallest unit', () => {
    expect(numberStep(number({ unit: 'EUR' }))).toBe(0.01);
    expect(numberStep(number({ unit: 'JPY' }))).toBe(1);
    expect(numberStep(number({ unit: 'KWD' }))).toBe(0.001);
  });

  it('lets a decimal be typed at any precision, and steps by its own step', () => {
    const stepOf = (field: NumberRunField) => {
      const { container, unmount } = render(<Controlled field={field} />);
      const shown = container.querySelector('input[type="number"]')!.getAttribute('step');
      unmount();
      return shown;
    };
    expect(stepOf(number({ min: 0, max: 100 }))).toBe('any');
    expect(stepOf(number({ unit: 'EUR' }))).toBe('any');
    expect(stepOf(number({ integer: true }))).toBe('1');
  });

  it('shows its limits exactly, never rounded to another amount', () => {
    render(<Controlled field={number({ unit: 'EUR', min: 0, max: 10.005 })} />);
    expect(screen.getByText(/€10\.005/)).toBeTruthy();
    render(<Controlled field={number({ name: 'ratio', min: 0, max: 0.1234567 })} />);
    expect(screen.getByText(/0\.1234567/)).toBeTruthy();
  });

  it('shows a placeholder the field accepts', () => {
    const placeholderOf = (field: NumberRunField) => {
      const { container, unmount } = render(<Controlled field={field} />);
      const shown = container.querySelector('input[type="number"]')!.getAttribute('placeholder');
      unmount();
      return shown;
    };
    const count = { integer: true, min: 1, max: 20, hints: { intent: 'quantity' as const } };
    // A count starting at one, with and without a default: never the refused 0.
    expect(placeholderOf(number(count))).toBe('1');
    expect(placeholderOf(number({ ...count, required: false, defaultValue: 3 }))).toBe('3');
    // A default the bounds refuse is not shown either.
    expect(placeholderOf(number({ ...count, defaultValue: 40 }))).toBe('1');
    // Zero stays the placeholder where it is accepted.
    expect(placeholderOf(number())).toBe('0');
    // An open interval on a float has no value to suggest.
    expect(placeholderOf(number({ exclusiveMin: 0, exclusiveMax: 1 }))).toBe('');
  });
});

// ─── files ───────────────────────────────────────────────────────────────────

describe('the scan button', () => {
  const scan: FileRunField = {
    kind: 'document',
    name: 'receipt',
    title: 'Receipt',
    required: true,
    formats: formatsForKind('document'),
    hints: { intent: 'scan' },
  };

  it('carries the field’s label in its name', () => {
    render(<Controlled field={scan} />);
    expect(screen.getByRole('button', { name: 'Scan pages for Receipt' })).toBeTruthy();
  });
});

describe('a pasted screenshot', () => {
  it('is named with the extension its type has, from a label made safe', () => {
    expect(pastedFileName('Before / after: v2', 'image/svg+xml')).toBe('Before - after- v2.svg');
    expect(pastedFileName('Shot', 'image/jpeg')).toBe('Shot.jpg');
    expect(pastedFileName('', 'image/png')).toBe('Screenshot.png');
    expect(pastedFileName('Shot', 'image/x-weird')).toBe('Shot.png');
  });

  describe('the note under the paste button', () => {
    const screenshot: FileRunField = {
      kind: 'image',
      name: 'shot',
      title: 'Shot',
      required: true,
      formats: formatsForKind('image'),
      hints: { intent: 'screenshot' },
    };
    let read: ReturnType<typeof vi.fn>;
    beforeEach(() => {
      read = vi.fn();
      Object.defineProperty(navigator, 'clipboard', { value: { read }, configurable: true });
    });
    afterEach(() => {
      Reflect.deleteProperty(navigator, 'clipboard');
    });

    it('says the browser refused, when it did', async () => {
      read.mockRejectedValue(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
      render(<Controlled field={screenshot} />);
      await userEvent.click(screen.getByRole('button', { name: 'Paste a screenshot' }));
      expect(await screen.findByText(/did not let this page read the clipboard/i)).toBeTruthy();
    });

    it('says the browser refused when it lists a picture and then withholds it', async () => {
      const getType = vi.fn().mockRejectedValue(new Error('denied'));
      read.mockResolvedValue([{ types: ['image/png'], getType }]);
      render(<Controlled field={screenshot} />);
      await userEvent.click(screen.getByRole('button', { name: 'Paste a screenshot' }));
      expect(await screen.findByText(/did not let this page read the clipboard/i)).toBeTruthy();
      expect(getType).toHaveBeenCalledWith('image/png');
    });

    it('goes once a link is given', async () => {
      read.mockResolvedValue([]);
      render(<Controlled field={screenshot} />);
      await userEvent.click(screen.getByRole('button', { name: 'Paste a screenshot' }));
      expect(await screen.findByText('The clipboard holds no picture.')).toBeTruthy();
      await userEvent.click(screen.getByRole('button', { name: /paste a link/i }));
      await userEvent.type(screen.getByRole('textbox'), 'https://example.org/a.png{Enter}');
      expect(screen.queryByText('The clipboard holds no picture.')).toBeNull();
    });

    it('goes once the host writes a file', async () => {
      read.mockResolvedValue([]);
      function Host() {
        const [value, setValue] = useState<unknown>(undefined);
        return (
          <>
            <FieldRenderer
              field={screenshot}
              id="shot"
              value={value}
              onChange={setValue}
              env={{ onDropFile: () => {} }}
            />
            <button type="button" onClick={() => setValue({ url: 'https://example.org/b.png' })}>
              Host writes
            </button>
          </>
        );
      }
      render(<Host />);
      await userEvent.click(screen.getByRole('button', { name: 'Paste a screenshot' }));
      expect(await screen.findByText('The clipboard holds no picture.')).toBeTruthy();
      await userEvent.click(screen.getByRole('button', { name: 'Host writes' }));
      expect(screen.queryByText('The clipboard holds no picture.')).toBeNull();
    });

    it('goes once a file is dropped', async () => {
      read.mockResolvedValue([]);
      const { container } = render(<Controlled field={screenshot} />);
      await userEvent.click(screen.getByRole('button', { name: 'Paste a screenshot' }));
      expect(await screen.findByText('The clipboard holds no picture.')).toBeTruthy();
      const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      await act(async () => {
        await userEvent.upload(input, new File(['x'], 'a.png', { type: 'image/png' }));
      });
      expect(screen.queryByText('The clipboard holds no picture.')).toBeNull();
    });
  });
});

// ─── dates and times ─────────────────────────────────────────────────────────

describe('the date-time control around time zones', () => {
  const zone = process.env.TZ;
  afterEach(() => {
    if (zone === undefined) Reflect.deleteProperty(process.env, 'TZ');
    else process.env.TZ = zone;
  });

  it('shows a bare date on its own day, west of UTC', () => {
    process.env.TZ = 'America/New_York';
    expect(dateTimeInputValue('2026-11-28')).toBe('2026-11-28T00:00:00');
  });

  it('keeps a year of fewer than four digits padded both ways', () => {
    process.env.TZ = 'UTC';
    expect(dateTimeValue('0002-11-28T14:30')).toBe('0002-11-28T14:30:00+00:00');
    expect(dateTimeInputValue('0002-11-28T14:30:00+00:00')).toBe('0002-11-28T14:30:00');
  });

  it('refuses a local time the clocks skip, rather than another instant', () => {
    process.env.TZ = 'Europe/Paris';
    expect(isNonexistentLocalTime('2026-03-29T02:30')).toBe(true);
    expect(dateTimeValue('2026-03-29T02:30')).toBeUndefined();
    expect(isNonexistentLocalTime('2026-03-29T03:30')).toBe(false);
  });

  it('names the skipped time on the field', () => {
    process.env.TZ = 'Europe/Paris';
    const { container } = render(
      <Controlled presentation="studio" field={text({ format: 'date-time' })} />,
    );
    const input = container.querySelector<HTMLInputElement>('input[type="datetime-local"]')!;
    fireEvent.change(input, { target: { value: '2026-03-29T02:30' } });
    expect(screen.getByText(/does not exist/i)).toBeTruthy();
    expect(valueOf()).toBeNull();
  });

  it('lets the skipped-time problem go when a value arrives from elsewhere', async () => {
    process.env.TZ = 'Europe/Paris';
    const { container } = render(
      <Controlled
        presentation="studio"
        field={text({ format: 'date-time', examples: ['2026-03-29T03:30:00+02:00'] })}
      />,
    );
    const input = container.querySelector<HTMLInputElement>('input[type="datetime-local"]')!;
    fireEvent.change(input, { target: { value: '2026-03-29T02:30' } });
    expect(screen.getByText(/does not exist/i)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /2026-03-29T03:30/ }));
    expect(valueOf()).toBe('2026-03-29T03:30:00+02:00');
    expect(screen.queryByText(/does not exist/i)).toBeNull();
  });

  it('shows a stored offset written without its colon', () => {
    process.env.TZ = 'UTC';
    expect(dateTimeInputValue('2026-11-28T14:30:00+0100')).toBe('2026-11-28T13:30:00');
    expect(dateTimeInputValue('2026-11-28 14:30:00-0230')).toBe('2026-11-28T17:00:00');
  });

  it('reads only a whole date-time', () => {
    expect(dateTimeValue('2026-11-28T14:30garbage')).toBeUndefined();
    expect(dateTimeInputValue('2026-11-28T14:30:00+01:00 trailing')).toBe('');
  });
});

describe('a restored time with a zone', () => {
  it('stays visible and editable', () => {
    render(<Controlled field={text({ format: 'time' })} initial="14:30:00Z" />);
    expect(screen.getByDisplayValue('14:30:00Z')).toBeTruthy();
    render(<Controlled field={text({ name: 'other', format: 'time' })} initial="14:30:00+01:00" />);
    expect(screen.getByDisplayValue('14:30:00+01:00')).toBeTruthy();
  });
});

describe('a time edited out of its zone', () => {
  it('keeps the same input, and the focus, while the zone or the whole value goes', async () => {
    render(<Controlled field={text({ format: 'time' })} initial="14:30:00Z" />);
    const input = screen.getByDisplayValue('14:30:00Z');
    await userEvent.click(input);
    await userEvent.type(input, '{Backspace}');
    expect(valueOf()).toBe('14:30:00');
    expect(document.activeElement).toBe(input);
    await userEvent.clear(input);
    expect(valueOf()).toBeNull();
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute('type')).toBe('text');
  });

  it('moves to the text input when a zoned value arrives in the picker', () => {
    function Host() {
      const [value, setValue] = useState<unknown>('09:00:00');
      return (
        <>
          <FieldRenderer
            field={text({ format: 'time' })}
            id="when"
            value={value}
            onChange={setValue}
          />
          <button type="button" onClick={() => setValue('14:30:00Z')}>
            Restore
          </button>
        </>
      );
    }
    const { container } = render(<Host />);
    expect(container.querySelector('input[type="time"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(screen.getByDisplayValue('14:30:00Z')).toBeTruthy();
  });
});

// ─── choices ─────────────────────────────────────────────────────────────────

describe('two options sharing an authored label', () => {
  it('reads each with its own code', () => {
    const field: EnumRunField = {
      kind: 'enum',
      name: 'plan',
      required: true,
      options: ['basic_monthly', 'basic_yearly', 'pro'],
      optionDetails: [
        { value: 'basic_monthly', label: 'Basic' },
        { value: 'basic_yearly', label: 'Basic' },
        { value: 'pro', label: 'Pro' },
      ],
    };
    const label = optionLabeler(field, 'app');
    const names = field.options.map(label);
    expect(new Set(names).size).toBe(3);
    expect(names).toEqual(['Basic (Basic monthly)', 'Basic (Basic yearly)', 'Pro']);
    expect(names).toContain('Pro');
  });
});

// ─── a skipped local time in the form ────────────────────────────────────────

describe('a skipped local time in the form', () => {
  const zone = process.env.TZ;
  beforeEach(() => {
    process.env.TZ = 'Europe/Paris';
  });
  afterEach(() => {
    if (zone === undefined) Reflect.deleteProperty(process.env, 'TZ');
    else process.env.TZ = zone;
  });

  /** `scalars.presence_axis`, its optional input a date-time, required or not. */
  const withDateTime =
    (required: boolean) =>
    (fields: RunField[]): RunField[] =>
      fields.map((field) =>
        field.name === 'may_be_absent'
          ? {
              kind: 'text',
              name: 'may_be_absent',
              title: 'Meeting',
              required,
              gating: required,
              format: 'date-time',
            }
          : field,
      );

  function Gate({ required }: { required: boolean }) {
    const contract = getPipeIOContract(SCALARS, 'scalars', 'presence_axis')!;
    const descriptor = getPipeInputForm(SCALARS_FORM, 'scalars', 'presence_axis')!;
    const form = useMethodForm({
      descriptor,
      contract,
      prepareFields: withDateTime(required),
      initialValues: { required_plain: 'a', required_forced: 'b' },
    });
    const [answer, setAnswer] = useState<boolean | null>(null);
    return (
      <>
        <MethodForm form={form} presentation="studio" foldOptional={false} />
        <button type="button" onClick={() => setAnswer(form.attempt())}>
          Run
        </button>
        <button
          type="button"
          onClick={() => form.setValues((v) => ({ ...v, may_be_absent: undefined }))}
        >
          Host clears
        </button>
        <button
          type="button"
          onClick={() =>
            form.setValues((v) => ({ ...v, may_be_absent: '2026-03-29T04:00:00+02:00' }))
          }
        >
          Host writes
        </button>
        <output data-testid="ready">{String(form.ready)}</output>
        <output data-testid="answer">{String(answer)}</output>
      </>
    );
  }

  const skip = (container: HTMLElement) =>
    fireEvent.change(container.querySelector('input[type="datetime-local"]')!, {
      target: { value: '2026-03-29T02:30' },
    });

  it('holds an optional input back from the run, rather than leaving it out', () => {
    const { container } = render(<Gate required={false} />);
    expect(screen.getByTestId('ready').textContent).toBe('true');
    skip(container);
    expect(screen.getByTestId('ready').textContent).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByTestId('answer').textContent).toBe('false');
    expect(screen.getByText(/does not exist/i)).toBeTruthy();
  });

  it('keeps its own message on a required input after the attempt', () => {
    const { container } = render(<Gate required />);
    skip(container);
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByTestId('answer').textContent).toBe('false');
    expect(screen.getByText(/does not exist/i)).toBeTruthy();
    expect(screen.queryByText('Required')).toBeNull();
  });

  it('lets go once a value arrives, and does not come back with a later clear', () => {
    const { container } = render(<Gate required={false} />);
    skip(container);
    fireEvent.click(screen.getByRole('button', { name: 'Host writes' }));
    expect(screen.queryByText(/does not exist/i)).toBeNull();
    expect(screen.getByTestId('ready').textContent).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Host clears' }));
    expect(screen.queryByText(/does not exist/i)).toBeNull();
    expect(screen.getByTestId('ready').textContent).toBe('true');
    const input = container.querySelector<HTMLInputElement>('input[type="datetime-local"]')!;
    expect(input.value).toBe('');
  });
});

// ─── the attempt ─────────────────────────────────────────────────────────────

describe('an attempt made in the handler that wrote the values', () => {
  function WriteThenRun() {
    const contract = getPipeIOContract(SCALARS, 'scalars', 'presence_axis')!;
    const descriptor = getPipeInputForm(SCALARS_FORM, 'scalars', 'presence_axis')!;
    const form = useMethodForm({ descriptor, contract });
    const [answer, setAnswer] = useState<boolean | null>(null);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            form.setValues((v) => ({ ...v, required_plain: 'a', required_forced: 'b' }));
            setAnswer(form.attempt());
          }}
        >
          Fill and run
        </button>
        <button
          type="button"
          onClick={() => {
            form.setValues((v) => ({ ...v, required_plain: undefined }));
            setAnswer(form.attempt());
          }}
        >
          Empty and run
        </button>
        <output data-testid="answer">{String(answer)}</output>
      </>
    );
  }

  it('is judged on what the handler wrote', () => {
    render(<WriteThenRun />);
    fireEvent.click(screen.getByRole('button', { name: 'Fill and run' }));
    expect(screen.getByTestId('answer').textContent).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Empty and run' }));
    expect(screen.getByTestId('answer').textContent).toBe('false');
  });
});

describe('a number that is not finite', () => {
  /** `scalars.presence_axis`, its optional input a number. */
  const withNumber = (fields: RunField[]): RunField[] =>
    fields.map((field) =>
      field.name === 'may_be_absent'
        ? {
            kind: 'number',
            name: 'may_be_absent',
            title: 'Budget',
            required: false,
            gating: false,
            integer: false,
          }
        : field,
    );

  function Gate({ budget }: { budget: number }) {
    const contract = getPipeIOContract(SCALARS, 'scalars', 'presence_axis')!;
    const descriptor = getPipeInputForm(SCALARS_FORM, 'scalars', 'presence_axis')!;
    const form = useMethodForm({
      descriptor,
      contract,
      prepareFields: withNumber,
      initialValues: { required_plain: 'a', required_forced: 'b', may_be_absent: budget },
    });
    const [answer, setAnswer] = useState<boolean | null>(null);
    return (
      <>
        <MethodForm form={form} presentation="app" foldOptional={false} />
        <button type="button" onClick={() => setAnswer(form.attempt())}>
          Run
        </button>
        <output data-testid="ready">{String(form.ready)}</output>
        <output data-testid="answer">{String(answer)}</output>
      </>
    );
  }

  // A host's value or a restored run can hold one; JSON would send it as null.
  it.each([Number.POSITIVE_INFINITY, Number.NaN])(
    'holds the run back and says so: %s',
    (budget) => {
      render(<Gate budget={budget} />);
      expect(screen.getByTestId('ready').textContent).toBe('false');
      fireEvent.click(screen.getByRole('button', { name: 'Run' }));
      expect(screen.getByTestId('answer').textContent).toBe('false');
      expect(screen.getByText('Must be a finite number.')).toBeTruthy();
    },
  );
});

describe('a limit in a problem', () => {
  it('names the limit exactly', () => {
    const field = number({ unit: 'EUR', max: 10.005 });
    expect(problemMessage(field, { code: 'above_maximum', limit: 10.005 }, EN_FIELD_STRINGS)).toBe(
      'Must be at most €10.005.',
    );
  });
});
