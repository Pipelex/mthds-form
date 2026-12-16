import type { ExampleSource, FormExample, SourceFile } from '../core';
import {
  apiInputsFromRunValues,
  buildRunFields,
  getPipeInputForm,
  getPipeIOContract,
} from '../core';
import { CONTRACTS as FILES_CONTRACTS, INPUT_FORM as FILES_INPUT_FORM } from './_generated/files';
import {
  CONTRACTS as STRUCTURED_CONTRACTS,
  INPUT_FORM as STRUCTURED_INPUT_FORM,
} from './_generated/structured';

/**
 * A host's own records behind the form's two source seams: a team's files and
 * a method's saved examples, and the sources that answer with them in each of
 * the states a story shows.
 *
 * They are not a fixture of the standard. No projection of a method produces
 * a host's file record or its list of examples, so there is nothing to
 * generate them from, and they are written once, here, in the shapes the seams
 * declare (`src/core/sources.ts`), for every story that opens one:
 * `Inputs/Team Files and Examples` and `Toolchain/Role Tokens`. The team's
 * files are drawn by a host's own picker (`./story-file-picker.tsx`), since the
 * kernel draws none. What an example holds is not written by hand: it is made
 * the way a form makes it, from the generated contract.
 */

/** A host's own record of a file: the kernel's `SourceFile`, with what its picker shows. */
export type TeamFile = SourceFile & { size: number; origin: string };

/** A team's files, newest first, as a host keeps them. */
export const TEAM_FILES: readonly TeamFile[] = [
  {
    id: 'fl_9',
    url: 'pipelex-storage://team/assets/voice-note-delmar.wav',
    name: 'voice-note-delmar.wav',
    mediaType: 'audio/wav',
    size: 752_044,
    origin: 'Uploaded by Ana',
  },
  {
    id: 'fl_8',
    url: 'pipelex-storage://team/assets/site-visit-castel.wav',
    name: 'site-visit-castel.wav',
    mediaType: 'audio/wav',
    size: 336_044,
    origin: 'Uploaded by you',
  },
  {
    id: 'fl_7',
    url: 'pipelex-storage://team/assets/inv-2291.pdf',
    name: 'INV-2291.pdf',
    mediaType: 'application/pdf',
    size: 348_160,
    origin: 'Uploaded by you',
  },
  {
    id: 'fl_6',
    url: 'pipelex-storage://team/assets/contract-acme-draft.pdf',
    name: 'contract-acme-draft.pdf',
    mediaType: 'application/pdf',
    size: 1_258_291,
    origin: 'Made by the build assistant',
  },
  {
    id: 'fl_5',
    url: 'pipelex-storage://team/assets/receipt-scan.png',
    name: 'receipt-scan.png',
    mediaType: 'image/png',
    size: 912_384,
    origin: 'Uploaded by Ana',
  },
  {
    id: 'fl_4',
    url: 'pipelex-storage://team/assets/summary-q3.pdf',
    name: 'summary-q3.pdf',
    mediaType: 'application/pdf',
    size: 88_064,
    origin: 'Made by Invoice check',
  },
  {
    id: 'fl_3',
    url: 'pipelex-storage://team/assets/inv-2288.pdf',
    name: 'INV-2288.pdf',
    mediaType: 'application/pdf',
    size: 301_056,
    origin: 'Uploaded by Ana',
  },
  {
    id: 'fl_2',
    url: 'pipelex-storage://team/assets/storefront.jpg',
    name: 'storefront.jpg',
    mediaType: 'image/jpeg',
    size: 2_411_725,
    origin: 'Uploaded by you',
  },
  {
    id: 'fl_1',
    url: 'pipelex-storage://team/assets/inv-2101.pdf',
    name: 'INV-2101.pdf',
    mediaType: 'application/pdf',
    size: 296_960,
    origin: 'Uploaded by Ana',
  },
];

/**
 * Saved runs of the address form. A host stores an example as the inputs a run
 * was started with, so these are made the way a form makes them, by
 * `apiInputsFromRunValues` over the generated contract, from values a person
 * could have typed. Writing the run-input envelopes out by hand would be
 * writing a payload the standard owns. The first two are the offices; the
 * third is a warehouse whose street runs long, with an access code no line
 * can break inside.
 */
const ADDRESSES: FormExample[] = (() => {
  const contract = getPipeIOContract(STRUCTURED_CONTRACTS, 'structured', 'flat_object');
  const descriptor = getPipeInputForm(STRUCTURED_INPUT_FORM, 'structured', 'flat_object');
  if (!contract || !descriptor) throw new Error('No fixture entry for structured.flat_object.');
  const fields = buildRunFields(descriptor, contract.inputs);
  const example = (id: string, name: string, address: Record<string, string>): FormExample => ({
    id,
    name,
    inputs: apiInputsFromRunValues({ address }, fields, contract.inputs),
  });
  return [
    example('ex_1', 'Paris office', {
      street: '1 rue de la Paix',
      city: 'Paris',
      country: 'France',
    }),
    example('ex_2', 'Berlin office', {
      street: 'Unter den Linden 5',
      city: 'Berlin',
      country: 'Germany',
    }),
    example('ex_3', 'Lyon warehouse', {
      street:
        'Zone industrielle des Gaulnes, bâtiment logistique 4, quai de chargement C, code d’accès REF_ZI_GAULNES_BATIMENT_0004_QUAI_C_NORD',
      city: 'Jonage',
      country: 'France',
    }),
  ];
})();

/**
 * An example saved when the method took an invoice's document rather than an
 * address: it holds an input the address form no longer takes and lacks the
 * one it needs, so it no longer fits. It is made the same way, over the
 * document form's generated contract.
 */
const EARLIER_EXAMPLE: FormExample = (() => {
  const contract = getPipeIOContract(FILES_CONTRACTS, 'files', 'one_document');
  const descriptor = getPipeInputForm(FILES_INPUT_FORM, 'files', 'one_document');
  if (!contract || !descriptor) throw new Error('No fixture entry for files.one_document.');
  const invoice = TEAM_FILES.find((file) => file.id === 'fl_7');
  if (!invoice) throw new Error('No team file fl_7, the invoice.');
  const attachment = { url: invoice.url, filename: invoice.name };
  return {
    id: 'ex_4',
    name: 'Scanned invoice',
    inputs: apiInputsFromRunValues(
      { attachment },
      buildRunFields(descriptor, contract.inputs),
      contract.inputs,
    ),
  };
})();

/**
 * What the example source answers: the two offices, none, a failure, or a
 * varied list, the two offices with the long warehouse and the example that no
 * longer fits.
 */
export type ExamplesAnswer = 'two' | 'none' | 'failure' | 'varied';

const EXAMPLES_BY_ANSWER: Record<ExamplesAnswer, readonly FormExample[]> = {
  two: ADDRESSES.slice(0, 2),
  none: [],
  failure: [],
  varied: [...ADDRESSES, EARLIER_EXAMPLE],
};

/**
 * The method's examples as a source answers with them, renaming and deleting
 * for real. Opening an example and describing its row are a host's own
 * surface and rendering, so a story adds `open` and `renderDetail` itself.
 */
export function exampleSourceOf(answer: ExamplesAnswer): ExampleSource {
  let examples = [...EXAMPLES_BY_ANSWER[answer]];
  return {
    list: async () => {
      if (answer === 'failure') throw new Error('The host could not list its examples.');
      return { examples };
    },
    rename: async (example, name) => {
      examples = examples.map((item) => (item.id === example.id ? { ...item, name } : item));
      return { ...example, name };
    },
    delete: async (example) => {
      examples = examples.filter((item) => item.id !== example.id);
    },
  };
}
