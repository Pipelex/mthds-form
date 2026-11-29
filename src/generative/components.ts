import { defineCatalog } from '@json-render/core';
import { z } from 'zod';
import { generativeSchema } from './schema';
import { shadcnComponentDefinitions } from './shadcn-definitions';

/**
 * The base vocabulary: what a spec may be made of, before the product page's
 * own components are added on top of it in `catalog.ts`.
 *
 * Two layers. From shadcn/ui's catalog, the subset a page needs and nothing
 * that cannot bind: not its `Tabs` (its panels do not follow the active tab),
 * not `Accordion` (its items are strings and cannot hold a subtree), not
 * `Table` (rows as inline strings), not `Slider` (a slider needs bounds, and
 * the standard states none on a number - a range a model invents narrows the
 * input). Then the layer's own: the two escape hatches, the bound equivalents
 * of what a model most wants to inline (`DataTable`, `Metric`), and the
 * vocabulary of an APP rather than a form - `Tabs` whose panels follow the
 * active tab, `Steps` for a journey, `Split` for a rail beside the work,
 * `Segmented` for a choice as pills, `NumberInput` that writes a number, and
 * `Icon` to give a section a face. Last, the blocks that show what a method
 * states a value means (MTHDS `9.2.0`): `Amount` and `Meter` for a number in
 * its unit and against its bounds, `ToneBadge` for a choice in its option's
 * words and tone, `ExampleChips` for an input's examples, `ReferencePicker`
 * for a reference and `SettingsFold` for the settings. Each names a path
 * literally and reads the fact from the descriptor at render time, as the
 * hatches do, so a layout states none of it and cannot contradict the plain
 * page.
 *
 * `className` is omitted from every picked definition: an arbitrary utility a
 * model invents is one the Storybook build never compiled, and a colour it
 * invents is one that ignores the theme.
 *
 * Zod only, importable from node with no DOM: `designerCatalog()` renders
 * these definitions into the data the designer method takes, and the prompt
 * hash is computed over the result, so what is written here is part of the
 * pinned prompt. Erasable syntax only (no enums, no namespaces, no parameter
 * properties), because node strips the types itself.
 */

const shadcn = shadcnComponentDefinitions;

/** The shadcn subset, by name. The order is the order the prompt lists them. */
export const PICKED_SHADCN = [
  'Card',
  'Stack',
  'Grid',
  'Separator',
  'Heading',
  'Text',
  'Badge',
  'Alert',
  'Collapsible',
  'Progress',
  'Avatar',
  'Input',
  'Textarea',
  'Select',
  'Radio',
  'Checkbox',
  'Switch',
  'Button',
] as const;

export type PickedShadcnName = (typeof PICKED_SHADCN)[number];

/** Our own, by name. */
export const CUSTOM_COMPONENTS = [
  'Split',
  'Tabs',
  'Steps',
  'Icon',
  'Segmented',
  'NumberInput',
  'MthdsField',
  'MthdsResult',
  'DataTable',
  'Metric',
  'Amount',
  'Meter',
  'ToneBadge',
  'ExampleChips',
  'ReferencePicker',
  'SettingsFold',
] as const;

export type CustomComponentName = (typeof CUSTOM_COMPONENTS)[number];

/**
 * The value formats a `Metric` can apply. A model picks one; the registry
 * formats with `Intl.NumberFormat`.
 */
export const METRIC_FORMATS = ['plain', 'integer', 'decimal', 'compact'] as const;

/**
 * The icons a spec may name: lucide's, a closed list so a misspelt name fails
 * validation rather than rendering nothing. Chosen for what pages about
 * methods talk about - people, places, money, time, files, standing.
 */
export const ICON_NAMES = [
  'Sparkles',
  'Rocket',
  'Compass',
  'Map',
  'MapPin',
  'Route',
  'Plane',
  'Train',
  'Car',
  'Ship',
  'Hotel',
  'Home',
  'Building2',
  'Landmark',
  'Globe',
  'Mountain',
  'Leaf',
  'Sun',
  'Moon',
  'Calendar',
  'Clock',
  'Hourglass',
  'Users',
  'User',
  'Baby',
  'Accessibility',
  'Heart',
  'Star',
  'Utensils',
  'Coffee',
  'Music',
  'Camera',
  'Image',
  'Ticket',
  'Gift',
  'Wallet',
  'Banknote',
  'Coins',
  'Receipt',
  'Percent',
  'Hash',
  'TrendingUp',
  'BarChart3',
  'FileText',
  'Upload',
  'Paperclip',
  'Mail',
  'Phone',
  'Tag',
  'Layers',
  'ListChecks',
  'CheckCircle2',
  'AlertCircle',
  'Info',
  'Shield',
  'Flag',
  'Bookmark',
  'Briefcase',
  'Package',
  'Truck',
  'Lightbulb',
  'Zap',
  'Pencil',
  'Send',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

const components = {
  // ── Layout (shadcn) ────────────────────────────────────────────────────
  Card: {
    ...shadcn.Card,
    props: shadcn.Card.props.omit({ className: true, maxWidth: true, centered: true }),
    description:
      'Container card for content sections. Use for forms/content boxes, NOT for page headers. Its optional "title" renders as an h3, so a titled Card sits under an h2.',
  },
  Stack: { ...shadcn.Stack, props: shadcn.Stack.props.omit({ className: true }) },
  Grid: { ...shadcn.Grid, props: shadcn.Grid.props.omit({ className: true }) },
  Separator: shadcn.Separator,
  Collapsible: shadcn.Collapsible,
  // ── Content (shadcn) ───────────────────────────────────────────────────
  Heading: shadcn.Heading,
  Text: shadcn.Text,
  Badge: shadcn.Badge,
  Alert: shadcn.Alert,
  Progress: shadcn.Progress,
  Avatar: {
    ...shadcn.Avatar,
    description:
      'A round avatar showing the initials of "name" - bind it to a person\'s name in the state ({ "$state" } or { "$item" }); never set "src".',
  },
  // ── Inputs (shadcn) ────────────────────────────────────────────────────
  Input: shadcn.Input,
  Textarea: shadcn.Textarea,
  Select: shadcn.Select,
  Radio: shadcn.Radio,
  Checkbox: shadcn.Checkbox,
  Switch: shadcn.Switch,
  Button: shadcn.Button,
  // ── Layout (ours) ──────────────────────────────────────────────────────
  Split: {
    props: z.object({
      ratio: z.enum(['1:1', '1:2', '2:1']).nullable(),
      gap: z.enum(['md', 'lg', 'xl']).nullable(),
    }),
    slots: ['default'],
    description:
      'Two columns side by side, from exactly two children: the first is the left column. "1:2" puts a narrow rail (a summary, the essentials, the run) beside the work; "2:1" the reverse; "1:1" two halves. Columns stack on a narrow screen.',
    example: { ratio: '1:2', gap: 'lg' },
  },
  Tabs: {
    props: z.object({
      tabs: z.array(z.object({ label: z.string(), value: z.string() })).min(2),
    }),
    slots: ['default'],
    description:
      "Concerns of equal weight, one visible at a time. Exactly one child per tab, in the same order - each child is that tab's panel (usually a Stack). The first tab opens. The active tab is the component's own state, never /state.",
    example: {
      tabs: [
        { label: 'The trip', value: 'trip' },
        { label: 'Who is going', value: 'people' },
      ],
    },
  },
  Steps: {
    props: z.object({
      steps: z.array(z.string()).min(2),
      nextLabel: z.string().nullable(),
      backLabel: z.string().nullable(),
    }),
    slots: ['default'],
    description:
      "A journey with a natural order: a numbered indicator, one panel at a time, and its own Back and Next. Exactly one child per step, in order - each child is that step's panel. Put the Button that runs inside the LAST panel; Next disappears there. The current step is the component's own state, never /state.",
    example: { steps: ['Where', 'Who', 'How'], nextLabel: 'Continue' },
  },
  Icon: {
    props: z.object({
      name: z.enum(ICON_NAMES),
      size: z.enum(['sm', 'md', 'lg']).nullable(),
    }),
    slots: [],
    description:
      'A decorative icon, one of the listed lucide names, to give a section or a figure a face: put it in a horizontal Stack beside a Heading or a Metric. It carries no meaning on its own and no text.',
    example: { name: 'Plane', size: 'md' },
  },
  // ── Inputs (ours) ──────────────────────────────────────────────────────
  Segmented: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      options: z.array(z.string().min(1)).min(2).max(6),
      value: z.string().nullable(),
    }),
    slots: [],
    description:
      'A choice of two to six options as a row of pills, one selected - the app\'s answer to a short Select. "options" are EXACTLY the brief\'s choices, spelled exactly; bind "value" with { "$bindState": "/inputs/..." }.',
    example: {
      label: 'Pace',
      name: 'pace',
      options: ['slow', 'balanced', 'packed'],
      value: { $bindState: '/inputs/request/pace' },
    },
  },
  NumberInput: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      value: z.number().nullable(),
      placeholder: z.string().nullable(),
      unit: z.string().nullable(),
      min: z.number().nullable(),
      max: z.number().nullable(),
      step: z.number().nullable(),
    }),
    slots: [],
    description:
      'A figure the person types: writes a NUMBER to the bound path, which Input type "number" does not (it writes text). Bind "value" with { "$bindState": "/inputs/..." }. "unit" is a short suffix ONLY when the brief states one; "min", "max" and "step" only when the brief states them.',
    example: {
      label: 'Budget',
      name: 'budget',
      value: { $bindState: '/inputs/request/budget' },
      placeholder: '2500',
    },
  },
  // ── The escape hatches and the bound equivalents (ours) ────────────────
  MthdsField: {
    props: z.object({
      path: z.string(),
      // The page words the label and the line under it, as it words every other control.
      label: z.string().nullable(),
      hint: z.string().nullable(),
    }),
    slots: [],
    description:
      'The kernel\'s own control for ONE input, bound two-way at "path" (a /inputs path from the brief). Use it for every path the brief marks as delegated - a file, a date, a list, a structure you would rather not lay out - and for any scalar you would rather not style. It renders the descriptor\'s label and description unless the page words them: "label" replaces the label, "hint" the line under it. Inside a repeat, "path" is the item\'s field name relative to the item ("lines"), never an $item expression.',
    example: { path: '/inputs/source' },
  },
  MthdsResult: {
    props: z.object({
      path: z.string(),
      hideLabel: z.boolean().nullable(),
    }),
    slots: [],
    description:
      'The kernel\'s own read-only rendering of ONE result subtree at "path" (a /result path from the brief). Use it for every path the brief marks as delegated - a file, a date, a document, prose, markup - and for any structure you choose not to lay out. It renders its own label unless hideLabel is true. Inside a repeat, "path" is the item\'s field name relative to the item ("teams"), never an $item expression - the way to delegate one subtree of every item.',
    example: { path: '/result/issued_on' },
  },
  DataTable: {
    props: z.object({
      path: z.string(),
      // A column says how its cells read when the descriptor does not.
      columns: z.array(
        z.object({
          path: z.string(),
          label: z.string(),
          format: z.enum(['text', 'date', 'number']).nullable().optional(),
        }),
      ),
      caption: z.string().nullable(),
    }),
    slots: [],
    description:
      'A table over a list of structures. "path" is the list\'s path from the brief, literally ("/result/lines"), or relative to the item inside a repeat - never an expression. Each column names a member of one item by its relative path ("label", "unit_price") and the header to show for it. A cell reads as the method says: a number in the unit the brief gives it (an amount in its currency), a choice in its option\'s words and tone, a date as a day; "format" says how a member the method says nothing about reads - "date", "number" (digits grouped) or "text". A column whose member shows its column\'s total or average in the brief carries it in the table\'s foot.',
    example: {
      path: '/result/lines',
      columns: [
        { path: 'label', label: 'Item' },
        { path: 'quantity', label: 'Qty' },
      ],
    },
  },
  Metric: {
    props: z.object({
      label: z.string(),
      value: z.any(),
      unit: z.string().nullable(),
      format: z.enum(METRIC_FORMATS).nullable(),
    }),
    slots: [],
    description:
      'A labelled figure - the one number a reader looks for first. "value" is bound with { "$state": "/path" } (never inline); "unit" is a short suffix and ONLY one the state carries (a currency member of the structure, "M" when the brief says "in millions") - never invent one; "format" is plain, integer, decimal (two places) or compact. A number the brief gives a unit is shown with Amount instead, which writes it in that unit.',
    example: { label: 'Total', value: { $state: '/result/total' }, unit: 'EUR', format: 'decimal' },
  },
  // ── What the method's meaning draws (ours) ────────────────────────────
  Amount: {
    props: z.object({
      path: z.string(),
      label: z.string(),
      size: z.enum(['md', 'lg']).nullable(),
    }),
    slots: [],
    description:
      'A labelled figure written in the unit the method states for it: money in its currency, a percentage, a measure. "path" is a number path of the brief that names a unit, literally ("/result/total"), or relative to the item inside a repeat. "size" "lg" sets it large, as the figure a reader looks for first. The unit comes from the method; nothing on the page writes it.',
    example: { path: '/result/total', label: 'Total due', size: 'lg' },
  },
  Meter: {
    props: z.object({
      path: z.string(),
      label: z.string().nullable(),
    }),
    slots: [],
    description:
      'A number drawn against the bounds the method gives it: the value in its unit beside a bar filled to where it stands between its least and its greatest. "path" is a number path of the brief with both a min and a max, literally, or relative to the item inside a repeat; "label" names it above the bar. The bar says where the value stands, never whether it is good.',
    example: { path: '/result/confidence', label: 'Confidence' },
  },
  ToneBadge: {
    props: z.object({
      path: z.string(),
    }),
    slots: [],
    description:
      'A choice shown as its option reads: the option\'s words from the method in a small badge coloured by the option\'s tone - positive, caution, negative, or neutral for an option with none. "path" is a choice path of the brief, literally, or relative to the item inside a repeat. The tone and the words come from the method; a Badge never stands in for it.',
    example: { path: 'status' },
  },
  ExampleChips: {
    props: z.object({
      path: z.string(),
    }),
    slots: [],
    description:
      'The method\'s examples for one input, as a row of chips the person taps to fill it with one: "path" is an /inputs path of the brief whose notes list examples, literally. Set it right under the control that binds the same path. It draws nothing for an input with no examples.',
    example: { path: '/inputs/question' },
  },
  ReferencePicker: {
    props: z.object({
      path: z.string(),
      label: z.string().nullable(),
      hint: z.string().nullable(),
    }),
    slots: [],
    description:
      'The control for a reference - the yardstick a run applies, the same next time: the kernel\'s own control for the input at "path" (an /inputs path whose role is reference, literally), with the value it was given last offered in one tap when the host remembers one. "label" and "hint" word it as on MthdsField.',
    example: { path: '/inputs/playbook', label: 'Your playbook' },
  },
  SettingsFold: {
    props: z.object({
      title: z.string().nullable(),
      lede: z.string().nullable(),
    }),
    slots: ['default'],
    description:
      'The settings and references, folded away: one quiet line that names them ("Settings" unless "title" says otherwise) and opens its children, with an optional muted "lede" beside it. A run the fields inside refuse opens it. It holds the setting and reference inputs, after the subject - never the subject, and never an input the run waits for that has no default.',
    example: { title: 'Fine-tune', lede: 'Defaults suit most contracts.' },
  },
};

const actions = {
  run: {
    params: z.object({}),
    description:
      'Start the run with the current /inputs. The host handles it; an input page binds it to its one Button after validateForm.',
  },
};

/**
 * The base catalog, for the renderers in `registry.tsx` to be typed against.
 * It renders no prompt: the catalog a model is handed is `catalog.ts`'s, which
 * extends this vocabulary with the product page's own.
 */
export const baseCatalog = defineCatalog(generativeSchema, { components, actions });

/**
 * The two maps, for the catalog that EXTENDS this vocabulary. Exporting them
 * changes nothing about the prompt or its hash.
 */
export const generativeComponents = components;
export const generativeActions = actions;
