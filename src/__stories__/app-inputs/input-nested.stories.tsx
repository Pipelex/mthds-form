import type { Meta, StoryObj } from '@storybook/react-vite';
import { BoardState } from './canvas-board';

/**
 * The canvas's Input · Nested structures board,
 * one story per labelled state, with the board's own data. Structures in structures hang from a rule; lists of structures number their rows.
 */
const meta = {
  title: 'App inputs/InputNested',
  component: BoardState,
  args: { pipeCode: 'input_nested', foldOptional: false },
} satisfies Meta<typeof BoardState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "Property: an object, a list of objects, numbers, a choice, a switch". */
export const Property: Story = {
  name: 'Property',
  args: {
    only: ['property'],
    initialValues: {
      property: {
        address: { street: '14 rue des Capucins', postcode: '69001', city: 'Lyon' },
        surface: 86,
        price: 489000,
        energy_rating: 'C',
        lift: false,
        rooms: [
          { room: 'Living room', surface: 32, features: 'Two windows facing south, oak parquet' },
          { room: 'Kitchen', surface: 11, features: 'Open to the living room, gas hob' },
          { room: 'Bedroom', surface: 14 },
        ],
      },
    },
  },
};

/** "Claim record: objects in objects, two lists, a time, a dict, optional fields". */
export const ClaimRecord: Story = {
  name: 'Claim record',
  args: {
    only: ['claim_record'],
    initialValues: {
      claim_record: {
        claim_number: 'CLM-2026-0418',
        policy: { holder: 'Lena Varga', policy_number: 'HX-55210', cover: 'comprehensive' },
        incident: {
          date: '2026-11-02',
          place: 'Lyon, rue Garibaldi at cours Lafayette',
          parties: [
            {
              name: 'Lena Varga',
              role: 'policyholder',
              insurer: 'Halden Mutual',
              plate: 'GK-482-TR',
            },
            { name: 'Bruno Oyelaran', role: 'third_party', insurer: 'Calder Assurance' },
          ],
        },
        damaged_items: [
          { part: 'Front left door', damage: 'Dented, paint scraped', quoted: 840 },
          { part: 'Left mirror', damage: 'Housing cracked', quoted: 190 },
        ],
        police_report_filed: true,
      },
    },
  },
};
