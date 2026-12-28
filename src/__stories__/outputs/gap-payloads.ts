import type { KnownAbsence } from 'mthds/protocol';

/**
 * Payloads for the `gaps` case: lists with a missing item, and whole outputs
 * the run left absent.
 *
 * **They are composed, and they have to be.** A gap is what a failed item
 * leaves, and no run can be asked for a refusal, a spent quota and an item left
 * out on purpose in one list. So each list is a bare array, as a list of a
 * bundle's own structures arrives, or the `{items}` envelope a native one
 * arrives in (`docs/result-view.md`, "The plural wrap"), and each gap is the
 * standard's absence document, typed as its writer types it: one whose members
 * disagree with its kind does not compile. A `problem` is written by the
 * standard's error registry.
 */

/** An absence document of a kind this version of the standard defines. */
type Gap = KnownAbsence & { _absent: true };

/** The model refused the item, and the pipe's `??` tolerated it. */
export function refused(variable: string): Gap {
  const reason = 'The model refused this photo on policy grounds.';
  return {
    _absent: true,
    variable_name: variable,
    kind: 'failed',
    reason,
    producing_pipe: variable,
    problem: {
      type: 'https://mthds.ai/errors/model.content_refused',
      title: 'The provider refused the content',
      detail: reason,
      code: 'model.content_refused',
      domain: 'input',
      retry: 'no',
      next_step: { kind: 'change_input', detail: 'Change the photo, then send the request again.' },
      params: { model: 'vision-model' },
      location: { pipe: variable, path: [`${variable}s`, variable] },
    },
  };
}

/** The step before it was refused, so this item was never made. */
export function skipped(variable: string, cause: Gap): Gap {
  const { _absent: _mark, ...upstream } = cause;
  return {
    _absent: true,
    variable_name: variable,
    kind: 'skipped',
    reason: `The pipe '${variable}' was skipped, since '${cause.variable_name}' is absent.`,
    producing_pipe: variable,
    upstream,
  };
}

/** The credit ran out on this item, which stops the list: those after it are never started. */
export function outOfCredit(variable: string): Gap {
  const reason = 'Your credit ran out while this item was being made.';
  return {
    _absent: true,
    variable_name: variable,
    kind: 'failed',
    reason,
    producing_pipe: variable,
    problem: {
      type: 'https://mthds.ai/errors/account.quota_exhausted',
      title: "The account's quota is used up",
      detail: reason,
      code: 'account.quota_exhausted',
      domain: 'account',
      retry: 'no',
      next_step: { kind: 'check_account', detail: 'Add credit to the account.' },
      params: { quota: 'credit' },
      location: { pipe: variable, path: [`${variable}s`, variable] },
    },
  };
}

/** Another item spent what was left, so the batch never started this one. */
export function notStarted(variable: string): Gap {
  return {
    _absent: true,
    variable_name: variable,
    kind: 'not_attempted',
    reason: 'Item 4 failed and stopped the list: your credit ran out while it was being made.',
  };
}

/** Left out on purpose. */
export function expected(variable: string): Gap {
  return {
    _absent: true,
    variable_name: variable,
    kind: 'declared_absent',
    reason: `The pipe '${variable}' gave no value.`,
    producing_pipe: variable,
  };
}

/** Left out by whoever sent the list. */
export function notGiven(variable: string): Gap {
  return {
    _absent: true,
    variable_name: variable,
    kind: 'not_provided',
    reason: 'No ruler on this photo.',
  };
}

export const REPAIRS = [
  { place: 'Stairwell, 2nd floor', urgency: 'now', width: 1.2, cost: 1850 },
  { place: 'Cellar, north wall', urgency: 'soon', width: 0.8, cost: 640 },
  { place: 'Courtyard facade', urgency: 'later', width: 0.3, cost: 420 },
];

/** Three repairs and one refused photo, in the second place. */
export const REPAIRS_ONE_MISSING = [REPAIRS[0], refused('repair'), REPAIRS[1], REPAIRS[2]];

/** Three repairs, then the one the credit ran out on, then sixteen the list never started. */
export const REPAIRS_MANY_MISSING = [
  ...REPAIRS,
  outOfCredit('repair'),
  ...Array.from({ length: 16 }, () => notStarted('repair')),
];

/**
 * No repair at all. A list whose every item failed fails its run, so one with
 * nothing in it is one whose items were skipped or left out on purpose.
 */
export const REPAIRS_ALL_MISSING = [
  skipped('repair', refused('photo')),
  ...Array.from({ length: 16 }, () => expected('repair')),
];

/** One gap of each kind, among results, with neighbours left out on purpose. */
export const REPAIRS_EVERY_KIND = [
  REPAIRS[0],
  refused('repair'),
  skipped('repair', refused('photo')),
  expected('repair'),
  expected('repair'),
  REPAIRS[1],
  notGiven('repair'),
  // A kind a later version of the standard may add.
  { _absent: true, variable_name: 'repair', kind: 'expired', reason: 'The photo was removed.' },
  notStarted('repair'),
];

export const FINDINGS = [
  {
    title: 'Crack along the stair wall',
    severity: 'high',
    reason: 'It crosses the bearing wall and has opened since the last visit.',
  },
  {
    title: 'Damp under the window',
    severity: 'low',
    reason: 'The paint has lifted, and the plaster behind it is dry.',
  },
];

export const FINDINGS_ONE_MISSING = [
  FINDINGS[0],
  skipped('finding', refused('photo')),
  FINDINGS[1],
];

/** Pictures Storybook serves, as a finished run's list of images arrives. */
export const PICTURES = [
  { url: '/figure_1.jpg', filename: 'stairwell.jpg', caption: 'The crack on the stair wall.' },
  { url: '/figure_2.jpg', filename: 'cellar.jpg', caption: 'The cellar’s north wall.' },
  { url: '/figure_3.jpg', filename: 'courtyard.jpg', caption: 'The courtyard facade.' },
];

export const PICTURES_ONE_MISSING = {
  items: [PICTURES[0], refused('picture'), ...PICTURES.slice(1)],
};

export const FILES = [
  { url: 'https://example.com/stairwell.pdf', filename: 'stairwell.pdf' },
  { url: 'https://example.com/courtyard.pdf', filename: 'courtyard.pdf' },
];

export const FILES_ONE_MISSING = { items: [FILES[0], refused('file'), FILES[1]] };

export const NOTES_ONE_MISSING = {
  items: [
    { text: 'Watch the crack, nothing to do this year.' },
    refused('note'),
    { text: 'Find where the water comes from first.' },
  ],
};

export const WIDTHS = [{ number: 0.3 }, { number: 1.2 }, { number: 0.8 }];

export const WIDTHS_ONE_MISSING = { items: [WIDTHS[0], notGiven('width'), WIDTHS[1], WIDTHS[2]] };

/** An absence as runtimes wrote it before `_absent`, which stored results still hold. */
export const OLDER_FORM = {
  absent: true,
  variable_name: 'finding',
  kind: 'skipped',
  reason: 'The model refused this photo on policy grounds.',
};

/** A gap whose reason runs to several sentences. */
export const LONG_REASON: Gap = {
  _absent: true,
  variable_name: 'picture',
  kind: 'not_provided',
  reason:
    'The photo was taken from too far away to mark the crack on it. The wall is in the shade, and two scaffolding poles hide the part under the window. Take it again from the second landing, with the ruler held against the plaster.',
};
