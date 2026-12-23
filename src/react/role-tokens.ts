/**
 * The two optional colour tokens beyond the contract, named after the roles
 * they paint, and the classes every control and produced-layout component
 * paints them with.
 *
 * `--primary` is the button colour, and a branded button colour can be
 * anything a person picked - an amber, a pale yellow - which is a fine fill and
 * unreadable as text. So the button colour is only ever a solid fill, and the
 * two roles that want the team's accent without being a button read a token a
 * branding host defines, each derived to read on what it sits on:
 *
 * - `--link`, the accent as text (`accentInk`): an eyebrow or a section number
 *   on the page, and the checkmark, tag or step number on the selected fill.
 *   A branding host's derivation measures that ink against the page and
 *   against the fill, so one token serves both.
 * - `--selected`, the pale accent fill (`accentFill`) behind a selected pill
 *   or toggle, a chosen file, a tag or a completed step.
 *
 * A selected pill and a tag are also outlined in the accent: their border is
 * `--link` at 40%, so nothing selected keeps the button colour in its edge,
 * and a native radio or check box is checked in the accent ink.
 *
 * Focus is not one of them: every focus the controls draw is the contract's
 * `--ring`, which a branding host sets to the accent ink as well (see
 * `./field-styles`). A form's field draws it as its border and a vendored
 * primitive as a ring; everything else in the tab order draws
 * `focusOutlineClass` below, or `focusOutlineInsetClass` where the element
 * fills its container, or, on a frame, the same inset outline as
 * `frameFocusOutlineClass`, so the outline is spelled in one place.
 *
 * A host that defines neither gets exactly what these elements painted before
 * the tokens were read: each falls back to the `--primary` expression it
 * replaced - the token itself for text, the same `color-mix()` tint Tailwind
 * writes for `bg-primary/10` for a fill, and the same mix at 40% for an edge,
 * which was `border-primary/40` - so an unbranded page renders as it always
 * did.
 *
 * They are arbitrary values rather than named utilities on purpose. A Tailwind
 * host compiles the package's classes against its OWN theme, so a `text-link`
 * utility would exist only in a host that happened to map `--color-link`, and
 * would paint nothing anywhere else; an arbitrary value carries its own `var()`
 * chain, so every build that scans the package generates it. Each string is
 * written out whole because Tailwind finds a class by reading source text: a
 * class assembled from pieces at run time is a class no build generates. The
 * innermost fallback is `theme.css`'s light `--primary`, as every token read
 * around the `@theme inline` mapping must spell it, and `make assert-bundle`
 * holds every chain and that value. See docs/theming.md § "Link, selected and
 * focus".
 */

/** The accent as text, on the page or on the selected fill: an eyebrow, a section number, a tag, a checkmark. */
export const linkTextClass = 'text-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]';

/** The pale accent fill of something selected, falling back to `bg-primary/10`. */
export const selectedFillClass =
  'bg-[color:var(--selected,color-mix(in_oklab,var(--primary,hsl(240_5.9%_10%))_10%,transparent))]';

/** The same fill on a pressed item (`data-state="on"`), so it outranks the item's hover fill as `data-[state=on]:bg-primary/10` did. */
export const selectedStateFillClass =
  'data-[state=on]:bg-[color:var(--selected,color-mix(in_oklab,var(--primary,hsl(240_5.9%_10%))_10%,transparent))]';

/** The pale accent fill of a completed step, falling back to `bg-primary/15`. */
export const selectedFillStrongClass =
  'bg-[color:var(--selected,color-mix(in_oklab,var(--primary,hsl(240_5.9%_10%))_15%,transparent))]';

/** The accent's edge around something selected, `--link` at 40%, falling back to `border-primary/40`. */
export const selectedBorderClass =
  'border-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_40%,transparent)]';

/** The same edge on a pressed item (`data-state="on"`), as `data-[state=on]:border-primary/40` drew it. */
export const selectedStateBorderClass =
  'data-[state=on]:border-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_40%,transparent)]';

/** The same edge under the pointer, around a list's "Add item", which drew the button colour at 40% there. */
export const selectedHoverBorderClass =
  'hover:border-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_40%,transparent)]';

/** The checked colour of a native radio or check box: the accent ink, falling back to the button colour it was checked in. */
export const checkedAccentClass = 'accent-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]';

/**
 * The keyboard focus of everything in the tab order that does not draw it as
 * a field's border: a solid 2px outline in `--ring`, 1px clear of the element.
 * The style is stated, not left to Tailwind's `--tw-outline-style` default, so
 * the outline is drawn whatever else sets that variable.
 *
 * An outline, never a ring with an offset: Tailwind's ring offset is a solid
 * box-shadow painted in a colour (`ring-offset-background`, the page's), not
 * a gap, so inside a panel filled otherwise, a style's muted or lifted panel,
 * it showed as a band of the page between the control and its ring. An
 * outline's offset is a real gap, through which the surface shows.
 */
export const focusOutlineClass =
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring';

/**
 * The same outline on a drop target whose own input is clip-hidden, drawn
 * while focus is anywhere inside it, since the element that takes focus
 * cannot show one.
 */
export const focusWithinOutlineClass =
  'focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring';

/**
 * The same outline on an app's drop zone, drawn only while its own clip-hidden
 * file input has the keyboard's focus, as the canvas draws its zone's on
 * `:focus-visible`: a press of "or paste a link" or of the team's files inside
 * the zone, a typed link, or a click that opens the file dialog leaves the
 * zone's edge alone, each button showing its own outline.
 */
export const focusVisibleFileInputOutlineClass =
  'has-[input[type=file]:focus-visible]:outline-solid has-[input[type=file]:focus-visible]:outline-2 has-[input[type=file]:focus-visible]:outline-offset-1 has-[input[type=file]:focus-visible]:outline-ring';

/**
 * The same outline drawn 2px inside the element's edge, for a row, a frame or
 * a scroll region that fills its container, where an outline outside it would
 * be clipped or would cross its neighbour.
 */
export const focusOutlineInsetClass =
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring';

/**
 * The inset outline on a frame, drawn on the `data-focus-visible` that
 * `FocusFrame` sets, because no focus selector matches a frame whose document
 * holds focus (see `./focus-frame`).
 */
export const frameFocusOutlineClass =
  'data-focus-visible:outline-solid data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-ring';

/**
 * The stronger hairline, `--border-strong`, an optional token falling back to
 * the contract's `--border`: an app input's edges that must read against the
 * well and the card around them, where the plain hairline is a card's edge.
 * The "Optional" pill's edge, a drop zone's dashed edge, the edge a choice
 * takes under the pointer and an off switch's track. See docs/theming.md §
 * "Link, selected and focus".
 */
export const borderStrongClass =
  'border-[color:var(--border-strong,var(--border,hsl(240_5.9%_90%)))]';

/** The same edge under the pointer. */
export const borderStrongHoverClass =
  'hover:border-[color:var(--border-strong,var(--border,hsl(240_5.9%_90%)))]';

/**
 * The success colour, `--success`, an optional token falling back to the
 * contract's `--foreground`: the dot beside "Valid JSON". A host that sets
 * none sees the dot in the text colour, which still reads apart from the
 * error colour of "Not valid JSON yet".
 */
export const successFillClass = 'bg-[color:var(--success,var(--foreground,hsl(240_10%_3.9%)))]';

/** The accent tint behind an app's drop-zone icon and its "Generated" mark: `--link` at 12%. */
export const linkTintFillClass =
  'bg-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_12%,transparent)]';

/**
 * The sheen over an input being filled (`./inputs-filling`), drawn on the
 * box's `::after`: a slanted band of `--link` at 22% around a white glint,
 * repeated every 2.5 widths of the box, so one band follows another as the
 * first leaves. Under reduced
 * motion the band would stand still halfway across, so the box takes a flat
 * tint of the same colour instead.
 */
export const linkSheenClass =
  'after:bg-[linear-gradient(100deg,transparent_20%,color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_22%,transparent)_45%,color-mix(in_oklab,white_30%,transparent)_50%,color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_22%,transparent)_55%,transparent_80%)] after:bg-size-[250%_100%] motion-reduce:after:bg-none motion-reduce:after:bg-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_8%,transparent)]';

/** The accent's edge, whole: a drop zone under the pointer or a file dragged over it. */
export const linkBorderClass = 'border-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]';

/** The same edge under the pointer. */
export const linkHoverBorderClass =
  'hover:border-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]';

/** The accent's faint wash under the pointer, `--link` at 8%: an "Add item" or "Add more files". */
export const linkHoverWashClass =
  'hover:bg-[color:color-mix(in_oklab,var(--link,var(--primary,hsl(240_5.9%_10%)))_8%,transparent)]';

/** The accent's whole edge on a pressed item (`data-state="on"`): a chosen option of an app's choice. */
export const linkStateBorderClass =
  'data-[state=on]:border-[color:var(--link,var(--primary,hsl(240_5.9%_10%)))]';
