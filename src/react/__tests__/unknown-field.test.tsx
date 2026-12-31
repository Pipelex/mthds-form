/**
 * The box of JSON: what is typed stays as typed, whatever a host hands back,
 * and a text the field does not take is refused under it, in words.
 */
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getPipeIOContract } from '../../core/contracts';
import {
  fieldsForContract,
  runValuesFromStore,
  storeInputDataFromRunValues,
} from '../../core/values';
import { getPipeInputForm } from '../../core/derive';
import type { RunField } from '../../core/descriptor';
import { FieldRenderer } from '../field-renderer';
import { fieldStringsFor } from '../locales';
import { MethodForm, useMethodForm } from '../method-form';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/inputs';

const LARGE = '12345678901234567891';
const contract = (code: string) => getPipeIOContract(CONTRACTS, 'inputs', code)!;
const descriptor = (code: string) => getPipeInputForm(INPUT_FORM, 'inputs', code)!;

/** A host that keeps one input as its store holds it, and reads it back on every keystroke. */
function StoredInput({ code, name }: { code: string; name: string }) {
  const { inputs } = contract(code);
  const field = fieldsForContract(contract(code), descriptor(code)).find((f) => f.name === name)!;
  const one = { [name]: inputs[name]! };
  const [stored, setStored] = useState<Record<string, unknown>>({});
  return (
    <>
      <FieldRenderer
        field={field}
        value={runValuesFromStore(stored, [field], one)[name]}
        onChange={(next) => setStored(storeInputDataFromRunValues({ [name]: next }, [field], one))}
        id={name}
      />
      <button
        type="button"
        onClick={() => setStored({ [name]: { json_obj: { from: 'outside' } } })}
      >
        Load
      </button>
      <button type="button" onClick={() => setStored({})}>
        Clear
      </button>
    </>
  );
}

describe('a box whose host keeps the value', () => {
  it.each(['{"a":1}', '{}', '{"n": 1e309}', '[1, 2', '{"b": {"c": [1,  2]}}'])(
    'keeps %s as typed',
    async (text) => {
      render(<StoredInput code="json_inputs" name="order" />);
      const box = screen.getByRole('textbox');
      await userEvent.type(box, text.replace(/[{[]/g, '$&$&'));
      expect(box).toHaveValue(text);
    },
  );

  it('shows another value the moment it is given one', async () => {
    render(<StoredInput code="json_inputs" name="order" />);
    await userEvent.type(screen.getByRole('textbox'), '{{"a":1}');
    await userEvent.click(screen.getByRole('button', { name: 'Load' }));
    expect(screen.getByRole('textbox')).toHaveValue('{\n  "from": "outside"\n}');
  });

  it('does not bring back an emptied text once the value after it is cleared', async () => {
    render(<StoredInput code="json_inputs" name="order" />);
    await userEvent.type(screen.getByRole('textbox'), '{{}');
    await userEvent.click(screen.getByRole('button', { name: 'Load' }));
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
  });
});

function Form({
  code,
  only,
  onRun,
  prepare,
}: {
  code: string;
  only: string;
  onRun: (inputs: unknown) => void;
  prepare?: (fields: RunField[]) => RunField[];
}) {
  const whole = contract(code);
  const form = useMethodForm({
    contract: { ...whole, inputs: { [only]: whole.inputs[only]! } },
    descriptor: {
      ...descriptor(code),
      fields: descriptor(code).fields.filter((field) => field.name === only),
    },
    ...(prepare ? { prepareFields: prepare } : {}),
  });
  return (
    <>
      <MethodForm form={form} presentation="app" foldOptional={false} />
      <button type="button" onClick={() => form.attempt() && onRun(form.inputs)}>
        Run
      </button>
    </>
  );
}

describe('a form with a JSON input', () => {
  it('runs on the value, every digit of it', async () => {
    const onRun = vi.fn();
    render(<Form code="json_inputs" only="order" onRun={onRun} />);
    await userEvent.type(screen.getByRole('textbox'), `{{"id": ${LARGE}}`);
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).toHaveBeenCalledWith({
      order: { concept: 'native.JSON', content: { json_obj: { id: BigInt(LARGE) } } },
    });
  });

  it.each([
    ['{{oops', 'This is not valid JSON. Check the quotes, commas and brackets.'],
    ['[[1]', 'Must be a JSON object, written between { and }.'],
  ])('refuses %s, and says what is wrong', async (typed, message) => {
    const onRun = vi.fn();
    render(<Form code="json_inputs" only="order" onRun={onRun} />);
    await userEvent.type(screen.getByRole('textbox'), typed);
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).not.toHaveBeenCalled();
    expect(screen.getAllByText(message).length).toBeGreaterThan(0);
  });

  it('shows an authored default as JSON, and sends it', async () => {
    const onRun = vi.fn();
    render(
      <Form
        code="unknown_inputs"
        only="settings"
        onRun={onRun}
        prepare={(fields) => fields.map((field) => ({ ...field, defaultValue: { a: 1 } }))}
      />,
    );
    expect(screen.getByRole('textbox')).toHaveValue('{\n  "a": 1\n}');
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).toHaveBeenCalledWith({
      settings: { concept: 'native.Dynamic', content: { a: 1 } },
    });
  });

  it('takes a structure pasted as JSON with every member as it was', async () => {
    const onRun = vi.fn();
    render(<Form code="json_inputs" only="record" onRun={onRun} />);
    const optional = screen.queryByRole('button', { name: /optional/ });
    if (optional) await userEvent.click(optional);
    await userEvent.click(screen.getAllByRole('button', { name: 'Paste JSON' })[0]!);
    const pasted = `{"entries": ["7", 7, {"id": ${LARGE}}], "counts": {"n": 1}}`;
    const editor = screen.getByRole('textbox', { name: 'Paste JSON' });
    await userEvent.clear(editor);
    await userEvent.click(editor);
    await userEvent.paste(pasted);
    await userEvent.click(screen.getByRole('button', { name: 'Use this JSON' }));
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).toHaveBeenCalledWith({
      record: {
        concept: 'inputs.JsonRecord',
        content: { entries: ['7', 7, { id: BigInt(LARGE) }], counts: { n: 1 } },
      },
    });
  });

  it('opens Paste JSON without a row left blank, which would come back as null', async () => {
    const onRun = vi.fn();
    render(<Form code="json_inputs" only="record" onRun={onRun} />);
    const optional = screen.queryByRole('button', { name: /optional/ });
    if (optional) await userEvent.click(optional);
    const add = screen.getAllByRole('button', { name: /^Add/ })[0]!;
    await userEvent.click(add);
    const [first] = screen.getAllByRole('textbox');
    await userEvent.type(first!, 'a');
    await userEvent.click(add);
    await userEvent.click(screen.getAllByRole('button', { name: 'Paste JSON' })[0]!);
    const opened = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Paste JSON' }).value;
    expect(JSON.parse(opened)).toMatchObject({ entries: ['a'] });
  });

  it('opens Paste JSON on an untouched list of boxes with no item in it', async () => {
    render(<Form code="json_inputs" only="record" onRun={vi.fn()} />);
    const optional = screen.queryByRole('button', { name: /optional/ });
    if (optional) await userEvent.click(optional);
    await userEvent.click(screen.getAllByRole('button', { name: 'Paste JSON' })[0]!);
    const opened = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Paste JSON' }).value;
    expect(JSON.parse(opened)).toMatchObject({ entries: [] });
  });
});

it('words every JSON type in both languages', () => {
  for (const locale of ['en', 'fr']) {
    const s = fieldStringsFor(locale);
    expect(s.problemJsonType(['array'])).toMatch(/\[/);
    expect(s.problemJsonType(['null', 'boolean', 'integer'])).not.toMatch(/boolean|integer|null/);
  }
});
