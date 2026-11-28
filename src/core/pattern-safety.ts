/**
 * Whether a method's `pattern` may be run on a value in the browser.
 *
 * A pattern is the method author's regular expression, and JavaScript cannot
 * interrupt one: a pattern with catastrophic backtracking (`^(a+)+$` over forty
 * `a` and a `b`) runs for seconds or longer, synchronously, and a form that ran
 * it on the main thread froze the tab at the press of Run. So the form judges a
 * pattern only when it can bound the work in advance, and leaves every other
 * judgment to the run gate, which refuses the run on the server
 * (docs/run-gate.md, "A pattern the form does not run").
 *
 * The bound is read off the pattern's shape, never by running it:
 *
 * - **Refused outright**, whatever the value: a back-reference (`\1`,
 *   `\k<name>`), a lookaround, an inline modifier, and a quantifier that can
 *   repeat a variable amount (`*`, `+`, `?`, `{m,}`, `{m,n}`) over a group
 *   whose body can itself match in more than one way, through a quantifier
 *   that is not a fixed count or an alternation (`(a+)+`, `(a|aa)*`,
 *   `(\w+\s?)*`). Those are the shapes whose backtracking grows exponentially
 *   with the value, and a pattern this reader does not understand is refused
 *   as well.
 * - **Otherwise the work is polynomial**: each variable quantifier left is
 *   over a body of one fixed length, so the matcher has at most a value's
 *   length of choices at each unbounded one (its `degree`), a fixed number at
 *   each bounded one and alternation (its `constant`), and walks the value for
 *   each choice. The pattern is judged when that estimate stays under a
 *   budget for the value at hand, and when the value is no longer than
 *   `PATTERN_JUDGED_LENGTH`; past either, the gate judges it.
 *
 * Skipping a judgment makes the form looser than the gate on a pattern, never
 * stricter: the press sends the run, and the gate refuses it.
 *
 * Pure module: no React.
 */

/** The longest value, in UTF-16 code units, the form runs a pattern on. */
export const PATTERN_JUDGED_LENGTH = 10_000;

/**
 * The most matcher steps, estimated, the form spends on one pattern over one
 * value: a few tens of milliseconds at worst, once, at the press of Run.
 */
const STEP_BUDGET = 1e8;

/** What a pattern can cost, read off its shape. */
export interface PatternCost {
  /** How many quantifiers repeat without bound: the power of the value's length the work grows with. */
  degree: number;
  /** The product of the bounded choices: a bounded quantifier's span, an alternation's branches. */
  constant: number;
  /** Whether the pattern starts with `^` outside any alternation, so the matcher tries one start only. */
  anchored: boolean;
}

/** One piece of a pattern, as the cost reader sees it. */
interface Piece {
  degree: number;
  constant: number;
  /** Whether it matches one fixed length in exactly one way. */
  fixed: boolean;
}

const FIXED: Piece = { degree: 0, constant: 1, fixed: true };

/** A pattern this reader refuses: a shape it cannot bound, or one it does not understand. */
class Unbounded extends Error {}

/** A reader over a pattern's source, in the syntax the gate compiles it in (the `u` flag). */
class CostReader {
  private at = 0;

  constructor(private readonly source: string) {}

  read(): PatternCost {
    const anchored = this.source.startsWith('^') && !this.hasTopLevelAlternation();
    const piece = this.alternation();
    if (this.at !== this.source.length) throw new Unbounded();
    return { degree: piece.degree, constant: piece.constant, anchored };
  }

  private peek(offset = 0): string | undefined {
    return this.source[this.at + offset];
  }

  private hasTopLevelAlternation(): boolean {
    let depth = 0;
    let inClass = false;
    for (let i = 0; i < this.source.length; i += 1) {
      const char = this.source[i];
      if (char === '\\') {
        i += 1;
      } else if (inClass) {
        if (char === ']') inClass = false;
      } else if (char === '[') inClass = true;
      else if (char === '(') depth += 1;
      else if (char === ')') depth -= 1;
      else if (char === '|' && depth === 0) return true;
    }
    return false;
  }

  /** Branches separated by `|`: any one of them, so their constants add up. */
  private alternation(): Piece {
    const branches = [this.sequence()];
    while (this.peek() === '|') {
      this.at += 1;
      branches.push(this.sequence());
    }
    if (branches.length === 1) return branches[0]!;
    return {
      degree: Math.max(...branches.map((branch) => branch.degree)),
      constant: branches.reduce((sum, branch) => sum + branch.constant, 0),
      fixed: false,
    };
  }

  /** Terms one after another: their choices multiply. */
  private sequence(): Piece {
    let piece = FIXED;
    while (this.at < this.source.length && this.peek() !== '|' && this.peek() !== ')') {
      const term = this.term();
      piece = {
        degree: piece.degree + term.degree,
        constant: piece.constant * term.constant,
        fixed: piece.fixed && term.fixed,
      };
    }
    return piece;
  }

  /** An atom and the quantifier after it, if any. */
  private term(): Piece {
    const atom = this.atom();
    const quantifier = this.quantifier();
    if (!quantifier) return atom;
    if (this.peek() === '?') this.at += 1; // lazy: the same choices, tried in another order
    const { min, max } = quantifier;
    if (max === min) {
      // A fixed count repeats the body's own choices that many times.
      if (atom.fixed) return atom;
      return {
        degree: atom.degree * min,
        constant: atom.constant ** min,
        fixed: false,
      };
    }
    // A variable count over a body that can match in more than one way is the
    // exponential shape: refused, whatever the value.
    if (!atom.fixed) throw new Unbounded();
    if (max === Infinity) return { degree: 1, constant: 1, fixed: false };
    return { degree: 0, constant: max - min + 1, fixed: false };
  }

  private quantifier(): { min: number; max: number } | undefined {
    const char = this.peek();
    if (char === '*') {
      this.at += 1;
      return { min: 0, max: Infinity };
    }
    if (char === '+') {
      this.at += 1;
      return { min: 1, max: Infinity };
    }
    if (char === '?') {
      this.at += 1;
      return { min: 0, max: 1 };
    }
    if (char === '{') {
      const match = /^\{(\d+)(,(\d*))?\}/.exec(this.source.slice(this.at));
      // A lone brace is a syntax error under the `u` flag.
      if (!match) throw new Unbounded();
      this.at += match[0].length;
      const min = Number(match[1]);
      const max = match[2] === undefined ? min : match[3] === '' ? Infinity : Number(match[3]);
      if (max < min) throw new Unbounded();
      return { min, max };
    }
    return undefined;
  }

  private atom(): Piece {
    const char = this.peek();
    if (char === '(') return this.group();
    if (char === '[') {
      this.characterClass();
      return FIXED;
    }
    if (char === '\\') {
      this.escape();
      return FIXED;
    }
    if (char === undefined || char === ')' || '*+?{}]|'.includes(char)) throw new Unbounded();
    this.at += 1;
    return FIXED;
  }

  private group(): Piece {
    this.at += 1;
    if (this.peek() === '?') {
      if (this.peek(1) === ':') {
        this.at += 2;
      } else if (this.peek(1) === '<' && /[A-Za-z_$]/.test(this.peek(2) ?? '')) {
        // A named group: `(?<name>`. A lookbehind is `(?<=` or `(?<!`.
        const close = this.source.indexOf('>', this.at);
        if (close === -1) throw new Unbounded();
        this.at = close + 1;
      } else {
        // A lookaround or an inline modifier.
        throw new Unbounded();
      }
    }
    const inner = this.alternation();
    if (this.peek() !== ')') throw new Unbounded();
    this.at += 1;
    return inner;
  }

  private characterClass(): void {
    this.at += 1;
    if (this.peek() === '^') this.at += 1;
    while (this.at < this.source.length) {
      const char = this.peek();
      if (char === ']') {
        this.at += 1;
        return;
      }
      if (char === '\\') this.escape();
      else this.at += 1;
    }
    throw new Unbounded();
  }

  private escape(): void {
    this.at += 1;
    const char = this.peek();
    if (char === undefined) throw new Unbounded();
    // A back-reference: what it matches depends on an earlier choice.
    if (/[1-9]/.test(char) || char === 'k') throw new Unbounded();
    if ((char === 'p' || char === 'P' || char === 'u') && this.peek(1) === '{') {
      const close = this.source.indexOf('}', this.at);
      if (close === -1) throw new Unbounded();
      this.at = close + 1;
      return;
    }
    if (char === 'u') {
      this.at += 5;
      return;
    }
    if (char === 'x') {
      this.at += 3;
      return;
    }
    if (char === 'c') {
      this.at += 2;
      return;
    }
    this.at += 1;
  }
}

const costs = new Map<string, PatternCost | null>();
const COST_CACHE_LIMIT = 256;

/**
 * What a pattern can cost, or `null` for a pattern the form never runs: a
 * shape whose backtracking can grow exponentially, a back-reference or a
 * lookaround, or one this reader does not understand.
 */
export function patternCost(source: string): PatternCost | null {
  let cost = costs.get(source);
  if (cost === undefined) {
    try {
      cost = new CostReader(source).read();
    } catch {
      cost = null;
    }
    if (costs.size >= COST_CACHE_LIMIT) costs.clear();
    costs.set(source, cost);
  }
  return cost;
}

/**
 * Whether the form runs `source` on `value`: its shape bounds the work, and
 * that bound, over this value's length, stays under the step budget.
 */
export function judgesPattern(source: string, value: string): boolean {
  if (value.length > PATTERN_JUDGED_LENGTH) return false;
  const cost = patternCost(source);
  if (!cost) return false;
  const length = Math.max(1, value.length);
  const power = cost.degree + 1 + (cost.anchored ? 0 : 1);
  return cost.constant * length ** power <= STEP_BUDGET;
}
