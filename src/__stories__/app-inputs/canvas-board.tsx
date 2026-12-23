import { AppForm, type AppFormProps } from '../app-form';
import { CONTRACTS, INPUT_FORM } from '../_generated/boards';

/**
 * Pipelex's own look, as the Studio canvas paints its Input boards
 * ("Pipelex Current"), set on the kernel's tokens the way a host sets them. The stories under App inputs
 * wear it so a story and its board compare one to one: the well is the
 * canvas's `subtle`, the accent its violet, the page its `paper`.
 */
const LOOK_CSS = `
.pipelex-look {
  --background: #f6f9fc; --foreground: #061b31; --card: #ffffff; --card-foreground: #061b31;
  --popover: #ffffff; --popover-foreground: #061b31; --muted: #eef3f9; --muted-foreground: #50617a;
  --input: #eef3f9; --border: #e5edf5; --border-strong: #8a97ab; --ring: #533afd;
  --primary: #533afd; --primary-foreground: #ffffff; --accent: #e5edf5; --accent-foreground: #061b31;
  --secondary: #eef3f9; --secondary-foreground: #061b31; --selected: #e8e9ff; --link: #533afd;
  --success: #0f6b48; --destructive: #c0362c; --destructive-foreground: #ffffff;
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  background: var(--background); color: var(--foreground); font-family: var(--font-sans);
}
.dark .pipelex-look {
  --background: #080c14; --foreground: #f2f6fa; --card: #121a28; --card-foreground: #f2f6fa;
  --popover: #121a28; --popover-foreground: #f2f6fa; --muted: #1b2535; --muted-foreground: #9fb0c4;
  --input: #1b2535; --border: #1b2535; --border-strong: #7a8a9f; --ring: #8b7bff;
  --primary: #8b7bff; --primary-foreground: #080c14; --accent: #2b3a4f; --accent-foreground: #f2f6fa;
  --secondary: #1b2535; --secondary-foreground: #f2f6fa; --selected: #1d1b3d; --link: #8b7bff;
  --success: #7dd3a8; --destructive: #f0857a; --destructive-foreground: #080c14;
}
`;

/** The width of a board's card: two to a row on a board of two columns, three on one of three. */
export type BoardColumns = 2 | 3;
const CARD_WIDTH: Record<BoardColumns, number> = { 2: 666, 3: 434 };

export interface BoardStateProps extends Omit<AppFormProps, 'contracts' | 'inputForm' | 'domain'> {
  /** How many cards the board sets on a row, which sets the card's width. */
  columns?: BoardColumns;
  /** The form's width, for an app board that draws a whole form rather than one card. */
  width?: number;
}

/**
 * One labelled state of a canvas Input board: the board's input, alone, at
 * the width the board draws its card, in Pipelex's look, from the `boards`
 * case (src/__stories__/_structures/boards.mthds), whose slots carry the
 * board's own labels, descriptions, options and bounds.
 */
export function BoardState({ columns = 2, width, layout = 'grid', ...form }: BoardStateProps) {
  return (
    <div className="pipelex-look" style={{ padding: 24, display: 'inline-block' }}>
      <style>{LOOK_CSS}</style>
      <div style={{ width: width ?? CARD_WIDTH[columns], maxWidth: '100%' }}>
        <AppForm
          {...form}
          layout={layout}
          contracts={CONTRACTS}
          inputForm={INPUT_FORM}
          domain="boards"
        />
      </div>
    </div>
  );
}

/** A file a host stored, as a run's input holds it: its address, its name and its size in bytes. */
export function givenFile(
  filename: string,
  size: number,
): { url: string; filename: string; size: number } {
  return { url: `https://files.example.invalid/${filename}`, filename, size: Math.round(size) };
}
