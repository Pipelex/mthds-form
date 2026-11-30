/**
 * The brand a generative story paints a page in - a STORY fixture, not
 * package data.
 *
 * The page's chrome, logo and all, is the host's shell's, so a layout names
 * no brand and the page takes none: a story's brand is the palette it paints
 * the page in. The stories paint every layout in the stock palette,
 * `theme.css`. Brands compiled from real sites' tokens used to sit beside it;
 * they went with the brand entry, which a host now owns, and a host's
 * palette is what the `Generative/App styles` stories paint with instead.
 *
 * All of this is outside every entry tree, so it ships in nothing.
 */

export interface BrandFixture {
  /** The brand's key, for a story's args. */
  key: string;
  /** What produced the tokens, for a story title. */
  producedBy: string;
  /** The class a brand's stylesheet scopes its tokens to, or null for the stock palette. */
  scope: string | null;
  /** The brand's name, for a story title. */
  name: string;
  /** The logo pair the stories' stand-in host draws in its own chrome. */
  logo: { onLight: string; onDark: string };
}

/**
 * The stock palette: this package's own `theme.css`, named after the
 * standard rather than a company. It is the baseline every layout
 * is shown under first - a page that only works in a brand's colours is a
 * page with a problem the brand is hiding.
 */
export const STOCK: BrandFixture = {
  key: 'stock',
  producedBy: 'the stock palette',
  scope: null,
  name: 'MTHDS',
  logo: {
    onLight: 'https://mthds.ai/latest/images/mthds-black_on_transparent.png',
    onDark: 'https://mthds.ai/latest/images/mthds-white_on_transparent.png',
  },
};

/** Every brand a story may paint in. */
export const BRANDS: readonly BrandFixture[] = [STOCK];
