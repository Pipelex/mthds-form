// @vitest-environment jsdom
/**
 * The enum control shows an option in the words its presentation reads in, and
 * stores the code whatever it shows.
 *
 * A result and the form that produced it show the same fields, so they must
 * read the same way: in `app` the result view says "Hold for review" for
 * `hold_for_review`, and a form offering the same choice as the code would be
 * the label divergence the presentation switch exists to prevent, one level
 * down. What must NOT follow the label is the value - the run receives the
 * code the method declared, never the words a person read.
 */
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { EnumRunField } from '../../core';
import { EnumField } from '../enum-field';
import { FieldPresentationProvider, type FieldPresentation } from '../field-presentation';

const choice = (options: string[]): EnumRunField => ({
  kind: 'enum',
  name: 'verdict',
  conceptRef: 'demo.Verdict',
  required: true,
  options,
});

/** The control is controlled; a host holds the value. */
function Harness({
  field,
  presentation,
  initial,
  seen,
}: {
  field: EnumRunField;
  presentation: FieldPresentation;
  initial?: string;
  seen?: (value: string | undefined) => void;
}) {
  const [value, setValue] = useState<string | undefined>(initial);
  return (
    <FieldPresentationProvider presentation={presentation}>
      <EnumField
        field={field}
        value={value}
        onChange={(next) => {
          seen?.(next);
          setValue(next);
        }}
        id="verdict"
      />
    </FieldPresentationProvider>
  );
}

describe('the options follow the presentation', () => {
  const field = choice(['approve', 'hold_for_review', 'HIGH_RISK']);

  it('shows the codes verbatim in studio', () => {
    render(<Harness field={field} presentation="studio" />);
    expect(screen.getByRole('radio', { name: 'hold_for_review' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'HIGH_RISK' })).toBeTruthy();
    expect(screen.queryByText('Hold for review')).toBeNull();
  });

  it('shows them in words in app', () => {
    render(<Harness field={field} presentation="app" />);
    expect(screen.getByRole('radio', { name: 'Approve' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Hold for review' })).toBeTruthy();
    // An all-caps code is lowercased before it is worded, so it reads as a
    // label rather than as an alarm.
    expect(screen.getByRole('radio', { name: 'High risk' })).toBeTruthy();
    expect(screen.queryByText('hold_for_review')).toBeNull();
  });

  it('keeps a single all-caps token as written in app', () => {
    render(<Harness field={choice(['USD', 'EUR', 'other_currency'])} presentation="app" />);
    expect(screen.getByRole('radio', { name: 'USD' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'EUR' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Other currency' })).toBeTruthy();
  });

  it('stores the code when the words are picked', async () => {
    const values: (string | undefined)[] = [];
    render(<Harness field={field} presentation="app" seen={(value) => values.push(value)} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Hold for review' }));
    expect(values).toEqual(['hold_for_review']);
  });

  it('names the picked option in words on the select too', () => {
    // Past four options the control is a select, and its trigger shows the
    // picked option's label - the same words the list offered.
    const long = choice(['matches_po', 'unit_price_differs_from_po', 'not_on_po', 'late', 'other']);
    render(<Harness field={long} presentation="app" initial="unit_price_differs_from_po" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Unit price differs from po');
    expect(screen.queryByText('unit_price_differs_from_po')).toBeNull();
  });
});

describe('the segmented rule measures the label it shows', () => {
  // A contrived code, and deliberately so: humanising never lengthens a code,
  // and only a run of separators makes it shorter. It is the one shape that
  // tells "measures the label" apart from "measures the code" - eighteen
  // characters as a code, sixteen as the words a person reads.
  const field = choice(['needs__review__now', 'done']);

  it('fits the row in app, where the label is short enough', () => {
    render(<Harness field={field} presentation="app" />);
    expect(screen.getByRole('radio', { name: 'Needs review now' })).toBeTruthy();
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('falls back to a select in studio, where the code is not', () => {
    render(<Harness field={field} presentation="studio" />);
    expect(screen.getByRole('combobox')).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
  });
});

describe('options that would read the same are shown as codes', () => {
  // `high_risk` and `HIGH_RISK` are two codes, and worded they are both "High
  // risk": a person offered the same words twice is choosing blind. So the
  // whole enum shows its codes as written, every option included, and the
  // result view does the same for that field (`result-values.test.tsx`).

  it('shows every option as its code on the segmented control', () => {
    const field = choice(['high_risk', 'HIGH_RISK', 'low_risk']);
    render(<Harness field={field} presentation="app" />);
    expect(screen.getByRole('radio', { name: 'high_risk' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'HIGH_RISK' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'low_risk' })).toBeTruthy();
    expect(screen.queryByText('High risk')).toBeNull();
    expect(screen.queryByText('Low risk')).toBeNull();
  });

  describe('on the select', () => {
    const scrollIntoView = Element.prototype.scrollIntoView;
    beforeEach(() => {
      Element.prototype.scrollIntoView = () => undefined;
    });
    afterEach(() => {
      Element.prototype.scrollIntoView = scrollIntoView;
    });

    it('shows every option as its code', async () => {
      const field = choice(['foo-bar', 'foo_bar', 'baz', 'qux', 'quux']);
      const values: (string | undefined)[] = [];
      render(
        <Harness
          field={field}
          presentation="app"
          initial="foo_bar"
          seen={(value) => values.push(value)}
        />,
      );
      const trigger = screen.getByRole('combobox');
      expect(trigger).toHaveTextContent('foo_bar');
      expect(trigger).not.toHaveTextContent('Foo bar');
      // Opened from the keyboard: Radix's pointer path asks for pointer capture,
      // which jsdom does not implement. Opening scrolls the picked item into
      // view, which jsdom does not implement either, so it is stubbed around
      // this test alone.
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      const offered = screen.getAllByRole('option').map((option) => option.textContent);
      expect(offered).toEqual(expect.arrayContaining(['foo-bar', 'foo_bar', 'baz', 'qux', 'quux']));
      expect(offered).not.toContain('Foo bar');
      expect(offered).not.toContain('Baz');
      // Up from the picked `foo_bar` is its twin, and picking it stores that code.
      await userEvent.keyboard('{ArrowUp}{Enter}');
      expect(values).toEqual(['foo-bar']);
    });
  });

  it('words the options once no two of them collide', () => {
    render(<Harness field={choice(['high_risk', 'low_risk'])} presentation="app" />);
    expect(screen.getByRole('radio', { name: 'High risk' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Low risk' })).toBeTruthy();
  });
});

describe('the segmented control is named by the label the field shows', () => {
  // A screen reader announces the radiogroup by its accessible name, and that
  // name has to be the label a sighted reader sees above it - the identifier
  // in `studio`, the words in `app`, an authored title in both.
  const field: EnumRunField = { ...choice(['low', 'high']), name: 'risk_level' };

  it('names it by the identifier in studio', () => {
    render(<Harness field={field} presentation="studio" />);
    expect(screen.getByRole('radiogroup', { name: 'risk_level' })).toBeTruthy();
  });

  it('names it in words in app', () => {
    render(<Harness field={field} presentation="app" />);
    expect(screen.getByRole('radiogroup', { name: 'Risk level' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup', { name: 'risk_level' })).toBeNull();
  });

  it.each(['studio', 'app'] as const)('names it by an authored title in %s', (presentation) => {
    render(<Harness field={{ ...field, title: 'How risky' }} presentation={presentation} />);
    expect(screen.getByRole('radiogroup', { name: 'How risky' })).toBeTruthy();
  });
});

describe('an option whose code is the empty string', () => {
  // `''` is a code a method may declare, and also what the single-choice group
  // means by "nothing chosen": the control must tell the two apart.
  const blank = (described: boolean): EnumRunField => ({
    ...choice(['', 'standard', 'express']),
    required: false,
    optionDetails: [
      {
        value: '',
        label: 'No preference',
        ...(described ? { description: 'We pick for you.' } : {}),
      },
      { value: 'standard', label: 'Standard' },
      { value: 'express', label: 'Express' },
    ],
  });

  it.each([
    ['described, as cards', true],
    ['undescribed, as a segmented row', false],
  ])('can be chosen, and shows as chosen, when %s', async (_, described) => {
    const seen: (string | undefined)[] = [];
    render(
      <Harness field={blank(described)} presentation="app" seen={(next) => seen.push(next)} />,
    );
    await userEvent.click(screen.getByRole('radio', { name: /No preference/ }));
    expect(seen).toEqual(['']);
    expect(screen.getByRole('radio', { name: /No preference/ }).getAttribute('aria-checked')).toBe(
      'true',
    );
    await userEvent.click(screen.getByRole('radio', { name: /Express/ }));
    expect(seen).toEqual(['', 'express']);
    // Pressing the chosen option again clears the optional field.
    await userEvent.click(screen.getByRole('radio', { name: /Express/ }));
    expect(seen).toEqual(['', 'express', undefined]);
  });

  it('reads as chosen when the value holds it', () => {
    render(<Harness field={blank(true)} presentation="app" initial="" />);
    expect(screen.getByRole('radio', { name: /No preference/ }).getAttribute('aria-checked')).toBe(
      'true',
    );
  });
});
