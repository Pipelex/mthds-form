/**
 * A method's `pattern` is judged at the attempt to run, and only there
 * (docs/run-gate.md, "A method's `pattern` is judged at the attempt"). Three
 * defects a review found: `attempt()` answered `ready`, which leaves patterns
 * out, so a host's `if (form.attempt()) startRun()` sent a run its pattern
 * refused; once attempted, every render ran the patterns again, so a pattern
 * with catastrophic backtracking froze the page while the person typed; and a
 * pattern broken inside a structure marked nothing, because a structure's
 * refusal is judged without patterns. Inputs are `scalars.presence_axis`, with
 * the facts stated through `prepareFields`, as a host would.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RunField } from '../../core/descriptor';
import { getPipeIOContract } from '../../core/contracts';
import { getPipeInputForm } from '../../core/derive';
import { MethodForm, useMethodForm } from '../method-form';
import { CONTRACTS, INPUT_FORM } from '../../__stories__/_generated/scalars';

const CODE = '^[A-Z]{3}$';
const PATTERN_MESSAGE = 'Is not in the expected form.';

afterEach(() => {
  vi.restoreAllMocks();
});

function Form({
  prepare,
  onRun,
}: {
  prepare: (fields: RunField[]) => RunField[];
  onRun: () => void;
}) {
  const contract = getPipeIOContract(CONTRACTS, 'scalars', 'presence_axis')!;
  const descriptor = getPipeInputForm(INPUT_FORM, 'scalars', 'presence_axis')!;
  const form = useMethodForm({ descriptor, contract, prepareFields: prepare });
  return (
    <>
      <MethodForm form={form} presentation="app" />
      <button
        type="button"
        onClick={() => {
          if (form.attempt()) onRun();
        }}
      >
        Run
      </button>
      <output data-testid="ready">{String(form.ready)}</output>
    </>
  );
}

/** The required inputs, the first holding a code its pattern constrains. */
const withCode = (fields: RunField[]): RunField[] =>
  fields.map((field) => {
    if (field.name === 'required_plain')
      return { kind: 'text', name: 'required_plain', title: 'Code', required: true, pattern: CODE };
    if (field.name === 'required_forced') return { ...field, title: 'Context' };
    return field;
  });

/** The same code, as a member of a structure that is an input. */
const withCodeInStructure = (fields: RunField[]): RunField[] =>
  fields.map((field) => {
    if (field.name === 'required_plain')
      return {
        kind: 'object',
        name: 'required_plain',
        title: 'Account',
        required: true,
        fields: [
          { kind: 'text', name: 'holder', title: 'Holder', required: true },
          { kind: 'text', name: 'code', title: 'Code', required: true, pattern: CODE },
        ],
      };
    if (field.name === 'required_forced') return { ...field, title: 'Context' };
    return field;
  });

async function fillContext() {
  await userEvent.type(screen.getByLabelText(/^Context/), 'b');
}

describe('a value its pattern refuses', () => {
  it('is refused by attempt(), so no run goes out', async () => {
    const onRun = vi.fn();
    render(<Form prepare={withCode} onRun={onRun} />);
    await userEvent.type(screen.getByLabelText(/^Code/), 'abc');
    await fillContext();
    // Readiness leaves patterns out, so the button reads ready before the press.
    expect(screen.getByTestId('ready').textContent).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).not.toHaveBeenCalled();
    expect(screen.getByText(PATTERN_MESSAGE)).toBeTruthy();
    expect(screen.getByTestId('ready').textContent).toBe('false');
  });

  it('lets the run go once the value matches', async () => {
    const onRun = vi.fn();
    render(<Form prepare={withCode} onRun={onRun} />);
    await userEvent.type(screen.getByLabelText(/^Code/), 'ABC');
    await fillContext();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it('is not judged again while the person types, and its mark goes with the value', async () => {
    const onRun = vi.fn();
    render(<Form prepare={withCode} onRun={onRun} />);
    const code = screen.getByLabelText(/^Code/);
    await userEvent.type(code, 'abc');
    await fillContext();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText(PATTERN_MESSAGE)).toBeTruthy();

    const test = vi.spyOn(RegExp.prototype, 'test');
    await userEvent.type(code, 'de');
    const patternRuns = test.mock.contexts.filter((context) => (context as RegExp).source === CODE);
    expect(patternRuns).toHaveLength(0);
    // The verdict was on `abc`; the value changed, so the mark is gone until
    // the next attempt judges the new one.
    expect(screen.queryByText(PATTERN_MESSAGE)).toBeNull();
    test.mockRestore();

    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText(PATTERN_MESSAGE)).toBeTruthy();
    expect(onRun).not.toHaveBeenCalled();
  });

  it('is named on its member inside a structure', async () => {
    const onRun = vi.fn();
    render(<Form prepare={withCodeInStructure} onRun={onRun} />);
    await userEvent.type(screen.getByLabelText(/^Holder/), 'Ada');
    await userEvent.type(screen.getByLabelText(/^Code/), 'abc');
    await fillContext();
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).not.toHaveBeenCalled();
    const code = screen.getByLabelText(/^Code/);
    expect(code.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText(PATTERN_MESSAGE)).toBeTruthy();
    expect(screen.getByLabelText(/^Holder/).getAttribute('aria-invalid')).toBe('false');
  });
});
