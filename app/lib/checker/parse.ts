/**
 * The reader of the students' notation (contracts/checker.md section 1). One grammar serves
 * `TermAnswer`, `SolutionLine` and the checker, so what the student sees read back is what the
 * checker judges.
 *
 * Reading never judges. Input that cannot be read ends as `unreadable` with the place and a reason,
 * never as "wrong" (FR-008). The reason is a code; the words belong to the locale files.
 *
 * Reading rules the table in the contract leaves open:
 * - `·`, `*`, `×` and writing side by side multiply; `:`, `÷` and `/` divide. All of them bind
 *   equally and read from left to right, so `1/2x` is (1/2)·x. Powers bind tighter, a sign binds
 *   looser than a power (`-x^2` is -(x^2)).
 * - A comma between two digits is a decimal comma. Anywhere else a comma separates the elements of
 *   a solution set, so `{2, -2}` has two elements and `{1,5}` has one.
 * - A letter directly followed by digits is an indexed variable: `x1`, `x_1` and `x₁` are the same.
 * - Two numbers side by side (`2 3`) are not read as a product.
 */
import { fractionFromDecimal, type Fraction } from "./number";

export type Expr =
  | { readonly kind: "num"; readonly value: Fraction }
  | { readonly kind: "var"; readonly name: string }
  | { readonly kind: "neg"; readonly arg: Expr }
  | { readonly kind: "sqrt"; readonly arg: Expr }
  | { readonly kind: "pow"; readonly base: Expr; readonly exp: number }
  | { readonly kind: "add" | "sub" | "mul" | "div"; readonly left: Expr; readonly right: Expr };

/** What the task allows to be written. Indexed variables are listed as `x1` or `x₁`, both work. */
export interface ParseContext {
  readonly variables: readonly string[];
}

export interface Span {
  readonly start: number;
  readonly end: number;
}

export type UnreadableReason =
  | "empty"
  | "too-long"
  | "unexpected-character"
  | "unbalanced-parenthesis"
  | "missing-operand"
  | "missing-operator"
  | "unknown-variable"
  | "bad-exponent"
  | "bad-index"
  | "multiple-equals"
  | "bad-set"
  | "bad-point";

export type Unreadable = { readonly kind: "unreadable"; readonly reason: UnreadableReason; readonly where: Span };

export type Parsed =
  | { readonly kind: "expression"; readonly expr: Expr }
  | { readonly kind: "equation"; readonly left: Expr; readonly right: Expr }
  | { readonly kind: "point"; readonly label: string; readonly x: Expr; readonly y: Expr }
  | { readonly kind: "solutionSet"; readonly elements: readonly Expr[] };

/**
 * The fields of an answer of the form `numbers` (named number boxes, such as the two coordinates of a
 * vertex). `parse` never returns it: `numbers.ts` makes it from the boxes, one `number` read per field.
 */
export type NumbersLine = { readonly kind: "numbers"; readonly fields: Readonly<Record<string, Expr>> };

/** What the checker compares and a typical error produces: a line the parser read, or the boxes of a `numbers` answer. */
export type AnyLine = Parsed | NumbersLine;

export type ParseResult = Parsed | Unreadable;

const MAX_LENGTH = 400;
const MAX_EXPONENT = 64;
const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** The one spelling of a variable: a letter and its index digits, `x₁` and `x_1` become `x1`. */
export function normalizeVariable(name: string): string {
  return [...name].map((c) => (SUBSCRIPTS.includes(c) ? String(SUBSCRIPTS.indexOf(c)) : c)).join("").replace("_", "");
}

// ---------------------------------------------------------------- tokens

type Punctuation = "+" | "-" | "*" | "/" | "^" | "=" | "|" | ";" | "," | "(" | ")" | "{" | "}";
type TokenKind = "num" | "ident" | "sqrt" | "sup" | Punctuation;

interface Token extends Span {
  readonly type: TokenKind;
  /** The value of `num` (as written) and of `sup`; the normalised name of `ident`. */
  readonly text: string;
  readonly value?: Fraction | number;
}

/** Thrown inside this module only; `parse` turns it into the result. */
class Failure extends Error {
  readonly where: Span;

  constructor(
    readonly reason: UnreadableReason,
    where: Span,
  ) {
    super(reason);
    // A token is passed as its place; only the place is kept.
    this.where = { start: where.start, end: where.end };
  }
}

const PUNCTUATION: Record<string, Punctuation> = {
  "+": "+", "-": "-", "−": "-", "–": "-", "*": "*", "·": "*", "×": "*", "⋅": "*", "∙": "*",
  "/": "/", ":": "/", "÷": "/", "^": "^", "=": "=", "|": "|", ";": ";", ",": ",",
  "(": "(", ")": ")", "{": "{", "}": "}",
}; // fmt: skip

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    if (/\s/.test(c)) {
      i++;
    } else if (/\d/.test(c) || (c === "." && /\d/.test(text[i + 1] ?? ""))) {
      const literal = /^(?:\d+(?:[.,]\d+)?|\.\d+)/.exec(text.slice(i))![0];
      tokens.push({ type: "num", text: literal, value: fractionFromDecimal(literal), start: i, end: i + literal.length });
      i += literal.length;
    } else if (SUPERSCRIPTS.includes(c)) {
      let j = i;
      let digits = "";
      while (j < text.length && SUPERSCRIPTS.includes(text[j]!)) digits += SUPERSCRIPTS.indexOf(text[j++]!);
      tokens.push({ type: "sup", text: digits, value: Number(digits), start: i, end: j });
      i = j;
    } else if (c === "√" || text.slice(i, i + 4).toLowerCase() === "sqrt") {
      const length = c === "√" ? 1 : 4;
      tokens.push({ type: "sqrt", text: "√", start: i, end: i + length });
      i += length;
    } else if (/[A-Za-z]/.test(c)) {
      const { token, next } = identifier(text, i);
      tokens.push(token);
      i = next;
    } else if (PUNCTUATION[c]) {
      tokens.push({ type: PUNCTUATION[c], text: c, start: i, end: i + 1 });
      i++;
    } else {
      throw new Failure("unexpected-character", { start: i, end: i + 1 });
    }
  }
  return tokens;
}

/** A letter with its optional index: subscript digits, `_` and digits, or digits right behind it. */
function identifier(text: string, start: number): { token: Token; next: number } {
  let j = start + 1;
  let index = "";
  if (text[j] === "_") {
    j++;
    if (!/\d/.test(text[j] ?? "")) throw new Failure("bad-index", { start, end: j });
  }
  while (j < text.length && (/\d/.test(text[j]!) || SUBSCRIPTS.includes(text[j]!))) {
    index += SUBSCRIPTS.includes(text[j]!) ? SUBSCRIPTS.indexOf(text[j]!) : text[j];
    j++;
  }
  return { token: { type: "ident", text: text[start]! + index, start, end: j }, next: j };
}

// ---------------------------------------------------------------- grammar

class Reader {
  private position = 0;
  private sawEquals = false;
  private readonly variables: ReadonlySet<string>;

  constructor(
    private readonly tokens: readonly Token[],
    private readonly length: number,
    context: ParseContext,
  ) {
    this.variables = new Set(context.variables.map(normalizeVariable));
  }

  private peek(offset = 0): Token | undefined {
    return this.tokens[this.position + offset];
  }

  private next(): Token {
    return this.tokens[this.position++]!;
  }

  /** The place of the next token, or the end of the input if there is none. */
  private here(): Span {
    return this.peek() ?? { start: this.length, end: this.length };
  }

  private fail(reason: UnreadableReason, where: Span = this.here()): never {
    throw new Failure(reason, where);
  }

  /** Whatever follows a finished expression must not be there. */
  private leftover(): never {
    const token = this.peek()!;
    return this.fail(token.type === ")" ? "unbalanced-parenthesis" : "unexpected-character", token);
  }

  read(): Parsed {
    if (this.tokens.length === 0) this.fail("empty");
    const first = this.peek()!;
    const startsSet = first.type === "{" || (first.type === "ident" && first.text === "L" && this.peek(1)?.type === "=" && this.peek(2)?.type === "{");
    if (startsSet) return this.set();
    if (first.type === "ident" && /[A-Z]/.test(first.text) && this.peek(1)?.type === "(" && this.hasSeparatorInParentheses()) return this.point();
    return this.equationOrExpression();
  }

  private equationOrExpression(): Parsed {
    const left = this.sum();
    if (this.peek()?.type !== "=") {
      if (this.peek()) this.leftover();
      return { kind: "expression", expr: left };
    }
    this.next();
    this.sawEquals = true;
    const right = this.sum();
    const extra = this.peek();
    if (extra?.type === "=") this.fail("multiple-equals", extra);
    if (extra) this.leftover();
    return { kind: "equation", left, right };
  }

  // -- solution set: `L = {2; -2}`, `{}`

  private set(): Parsed {
    if (this.peek()!.type === "ident") this.position += 2;
    const open = this.next();
    const elements: Expr[] = [];
    if (this.peek()?.type !== "}") {
      for (;;) {
        elements.push(this.sum());
        const separator = this.peek();
        if (separator?.type === ";" || separator?.type === ",") {
          this.next();
          if (this.peek()?.type === "}") this.fail("bad-set");
        } else break;
      }
    }
    if (this.peek()?.type !== "}") this.fail("bad-set", open);
    this.next();
    if (this.peek()) this.fail("bad-set");
    return { kind: "solutionSet", elements };
  }

  // -- point: `S(-d | e)`

  private hasSeparatorInParentheses(): boolean {
    let depth = 0;
    for (const token of this.tokens.slice(this.position + 1)) {
      if (token.type === "(") depth++;
      else if (token.type === ")" && --depth === 0) return false;
      else if (depth === 1 && (token.type === "|" || token.type === ";")) return true;
    }
    return false;
  }

  private point(): Parsed {
    const label = this.next().text;
    this.next();
    const x = this.sum();
    const separator = this.peek();
    if (separator?.type !== "|" && separator?.type !== ";") this.fail("bad-point");
    this.next();
    const y = this.sum();
    const close = this.peek();
    if (close?.type !== ")") this.fail(close?.type === "|" || close?.type === ";" ? "bad-point" : "unbalanced-parenthesis");
    this.next();
    if (this.peek()) this.fail("bad-point");
    return { kind: "point", label, x, y };
  }

  // -- expressions

  private sum(): Expr {
    let left = this.term();
    for (let t = this.peek(); t?.type === "+" || t?.type === "-"; t = this.peek()) {
      this.next();
      left = { kind: t.type === "+" ? "add" : "sub", left, right: this.term() };
    }
    return left;
  }

  private term(): Expr {
    let left = this.unary();
    for (;;) {
      const t = this.peek();
      if (t?.type === "*" || t?.type === "/") {
        this.next();
        left = { kind: t.type === "*" ? "mul" : "div", left, right: this.unary() };
      } else if (t?.type === "num" || t?.type === "ident" || t?.type === "sqrt" || t?.type === "(") {
        if (t.type === "num") this.fail("missing-operator", t);
        left = { kind: "mul", left, right: this.power() };
      } else return left;
    }
  }

  private unary(): Expr {
    const t = this.peek();
    if (t?.type === "-") {
      this.next();
      return { kind: "neg", arg: this.unary() };
    }
    if (t?.type === "+") {
      this.next();
      return this.unary();
    }
    return this.power();
  }

  private power(): Expr {
    const base = this.primary();
    const t = this.peek();
    if (t?.type !== "^" && t?.type !== "sup") return base;
    this.next();
    const exp = t.type === "sup" ? this.superscript(t) : this.exponent();
    const again = this.peek();
    if (again?.type === "^" || again?.type === "sup") this.fail("bad-exponent", again);
    return { kind: "pow", base, exp };
  }

  private superscript(token: Token): number {
    const value = token.value as number;
    if (value > MAX_EXPONENT) this.fail("bad-exponent", token);
    return value;
  }

  /** The whole, non-negative exponent after `^`: digits, or digits in parentheses. */
  private exponent(): number {
    const t = this.peek();
    const wrapped = t?.type === "(" && this.peek(1)?.type === "num" && this.peek(2)?.type === ")";
    const digits = wrapped ? this.peek(1) : t;
    if (digits?.type !== "num" || !/^\d+$/.test(digits.text)) this.fail("bad-exponent", t ?? this.here());
    this.position += wrapped ? 3 : 1;
    const value = Number(digits.text);
    if (value > MAX_EXPONENT) this.fail("bad-exponent", digits);
    return value;
  }

  private primary(): Expr {
    const t = this.peek();
    if (!t) return this.fail("missing-operand");
    switch (t.type) {
      case "num":
        this.next();
        return { kind: "num", value: t.value as Fraction };
      case "ident":
        this.next();
        if (!this.variables.has(t.text)) this.fail("unknown-variable", t);
        return { kind: "var", name: t.text };
      case "sqrt":
        this.next();
        return { kind: "sqrt", arg: this.primary() };
      case "(": {
        this.next();
        if (!this.peek()) this.fail("unbalanced-parenthesis", t);
        const inner = this.sum();
        if (this.peek()?.type !== ")") this.fail("unbalanced-parenthesis", t);
        this.next();
        return inner;
      }
      case "=":
        return this.fail(this.sawEquals ? "multiple-equals" : "missing-operand");
      case "|":
      case ";":
      case ",":
      case "{":
      case "}":
        return this.fail("unexpected-character");
      default:
        return this.fail("missing-operand");
    }
  }
}

function parseOnce(text: string, context: ParseContext): ParseResult {
  try {
    if (text.length > MAX_LENGTH) throw new Failure("too-long", { start: 0, end: text.length });
    return new Reader(tokenize(text), text.length, context).read();
  } catch (error) {
    if (error instanceof Failure) return { kind: "unreadable", reason: error.reason, where: error.where };
    throw error;
  }
}

const PLUS_MINUS = /±|\+\/-|\+-/g;

/**
 * `x = ±4` and `x = -p/2 ± √D` stand for the two lines `x = 4` and `x = -4`: read as the solution set of
 * both. Only one `±`, only in an equation with a single variable alone on the left. A sign at the very
 * start of the right side has nothing before it, so the first line has no sign there.
 */
function readPlusMinus(text: string, context: ParseContext): Parsed | undefined {
  const found = [...text.matchAll(PLUS_MINUS)];
  if (found.length !== 1) return undefined;
  const { index, 0: token } = found[0]!;
  const before = text.slice(0, index);
  const after = text.slice(index + token.length);
  const leading = /=\s*$/.test(before);
  const [plus, minus] = [parseOnce(`${before}${leading ? "" : "+"}${after}`, context), parseOnce(`${before}-${after}`, context)];
  if (plus.kind !== "equation" || minus.kind !== "equation") return undefined;
  if (plus.left.kind !== "var" || minus.left.kind !== "var" || plus.left.name !== minus.left.name) return undefined;
  return { kind: "solutionSet", elements: [plus.right, minus.right] };
}

/** Read a term, an equation, a point or a solution set. */
export function parse(text: string, context: ParseContext): ParseResult {
  // `+-` is shown as ± in the input (`formulaNotation`), so it is read as ± too.
  return readPlusMinus(text, context) ?? parseOnce(text, context);
}
