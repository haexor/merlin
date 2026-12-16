import { describe, expect, it } from "vitest";
import { createRandom } from "../tasks/random";
import { parse, type Expr, type ParseResult } from "./parse";

/** Variables of the sample tasks; indexed ones are written in their normal form `x1`. */
const context = { variables: ["x", "y", "a", "b", "d", "e", "p", "q", "x1", "x2"] };

/** An expression as a short s-expression, so a test states the tree it expects. */
function show(e: Expr): string {
  switch (e.kind) {
    case "num":
      return e.value.d === 1n ? `${e.value.n}` : `${e.value.n}/${e.value.d}`;
    case "var":
      return e.name;
    case "neg":
      return `(- ${show(e.arg)})`;
    case "sqrt":
      return `(sqrt ${show(e.arg)})`;
    case "pow":
      return `(^ ${show(e.base)} ${e.exp})`;
    case "add":
      return `(+ ${show(e.left)} ${show(e.right)})`;
    case "sub":
      return `(- ${show(e.left)} ${show(e.right)})`;
    case "mul":
      return `(* ${show(e.left)} ${show(e.right)})`;
    case "div":
      return `(/ ${show(e.left)} ${show(e.right)})`;
  }
}

function read(text: string): string {
  const result = parse(text, context);
  switch (result.kind) {
    case "expression":
      return show(result.expr);
    case "equation":
      return `${show(result.left)} = ${show(result.right)}`;
    case "point":
      return `${result.label}[${show(result.x)} | ${show(result.y)}]`;
    case "solutionSet":
      return `{${result.elements.map(show).join("; ")}}`;
    case "unreadable":
      return `unreadable:${result.reason}`;
  }
}

describe("parse: numbers", () => {
  it.each([
    ["3", "3"],
    ["1,5", "3/2"],
    ["1.5", "3/2"],
    [".5", "1/2"],
    ["007", "7"],
    ["3/4", "(/ 3 4)"],
    ["-2", "(- 2)"],
    ["+2", "2"],
    ["  7  ", "7"],
  ])("reads %j as %s", (text, expected) => {
    expect(read(text)).toBe(expected);
  });
});

describe("parse: the notations of the table", () => {
  it.each([
    // multiplication
    ["2·x", "(* 2 x)"],
    ["2*x", "(* 2 x)"],
    ["2x", "(* 2 x)"],
    ["2(x+1)", "(* 2 (+ x 1))"],
    ["(x+1)(x-1)", "(* (+ x 1) (- x 1))"],
    ["x(x+1)", "(* x (+ x 1))"],
    ["ab", "(* a b)"],
    ["2×3", "(* 2 3)"],
    // division
    ["a:b", "(/ a b)"],
    ["a/b", "(/ a b)"],
    ["a÷b", "(/ a b)"],
    ["1/2x", "(* (/ 1 2) x)"],
    ["a:b·x", "(* (/ a b) x)"],
    // minus signs
    ["a − b", "(- a b)"],
    ["a – b", "(- a b)"],
    ["a - -b", "(- a (- b))"],
    ["2*-3", "(* 2 (- 3))"],
    // powers
    ["x^2", "(^ x 2)"],
    ["x²", "(^ x 2)"],
    ["x³", "(^ x 3)"],
    ["x^(2)", "(^ x 2)"],
    ["x^10", "(^ x 10)"],
    ["x¹⁰", "(^ x 10)"],
    ["(x-3)^2", "(^ (- x 3) 2)"],
    ["(x−3)²", "(^ (- x 3) 2)"],
    ["3²", "(^ 3 2)"],
    ["-x^2", "(- (^ x 2))"],
    ["2x^2", "(* 2 (^ x 2))"],
    ["x^0", "(^ x 0)"],
    // roots
    ["√5", "(sqrt 5)"],
    ["sqrt(5)", "(sqrt 5)"],
    ["sqrt 5", "(sqrt 5)"],
    ["√(x+1)", "(sqrt (+ x 1))"],
    ["3√2", "(* 3 (sqrt 2))"],
    ["2·√8", "(* 2 (sqrt 8))"],
    ["√5^2", "(^ (sqrt 5) 2)"],
    ["(-3+√5)/2", "(/ (+ (- 3) (sqrt 5)) 2)"],
    // sums
    ["x^2 + 2x - 3", "(- (+ (^ x 2) (* 2 x)) 3)"],
    ["-b/2", "(/ (- b) 2)"],
  ])("reads %j as %s", (text, expected) => {
    expect(read(text)).toBe(expected);
  });

  it.each([
    ["x₁", "x1"],
    ["x_1", "x1"],
    ["x1", "x1"],
    ["x₂ + x₁", "(+ x2 x1)"],
    ["2x1", "(* 2 x1)"],
  ])("reads the index in %j as the same variable: %s", (text, expected) => {
    expect(read(text)).toBe(expected);
  });
});

describe("parse: equations, points and solution sets", () => {
  it.each([
    ["x² - 4 = 0", "(- (^ x 2) 4) = 0"],
    ["2x + 3 = x - 1", "(+ (* 2 x) 3) = (- x 1)"],
    ["y = (x - 2)² + 1", "y = (+ (^ (- x 2) 2) 1)"],
  ])("reads the equation %j", (text, expected) => {
    expect(read(text)).toBe(expected);
  });

  it.each([
    ["S(−d | e)", "S[(- d) | e]"],
    ["S(2|3)", "S[2 | 3]"],
    ["S(-1,5 | 2)", "S[(- 3/2) | 2]"],
    ["S(0;-4)", "S[0 | (- 4)]"],
  ])("reads the point %j", (text, expected) => {
    expect(read(text)).toBe(expected);
  });

  it.each([
    ["L = {2; −2}", "{2; (- 2)}"],
    ["L={2;-2}", "{2; (- 2)}"],
    ["{2;-2}", "{2; (- 2)}"],
    ["L = {}", "{}"],
    ["L = { }", "{}"],
    ["L = {1,5}", "{3/2}"],
    ["L = {2, -2}", "{2; (- 2)}"],
    ["L = {√2; -√2}", "{(sqrt 2); (- (sqrt 2))}"],
    ["L = {-3 + √5; 1/2}", "{(+ (- 3) (sqrt 5)); (/ 1 2)}"],
  ])("reads the solution set %j", (text, expected) => {
    expect(read(text)).toBe(expected);
  });
});

describe("parse: input that cannot be read is unreadable, with the place and a reason", () => {
  it.each([
    ["", "empty", 0, 0],
    ["   ", "empty", 3, 3],
    ["2 +", "missing-operand", 3, 3],
    ["* 3", "missing-operand", 0, 1],
    ["2 + * 3", "missing-operand", 4, 5],
    ["(x+1", "unbalanced-parenthesis", 0, 1],
    ["x+1)", "unbalanced-parenthesis", 3, 4],
    ["()", "missing-operand", 1, 2],
    ["2 3", "missing-operator", 2, 3],
    ["x = = 2", "multiple-equals", 4, 5],
    ["x = 2 = 3", "multiple-equals", 6, 7],
    ["x^-2", "bad-exponent", 2, 3],
    ["x^y", "bad-exponent", 2, 3],
    ["x^(1/2)", "bad-exponent", 2, 3],
    ["x^2^3", "bad-exponent", 3, 4],
    ["x^", "bad-exponent", 2, 2],
    ["y + 1".replace("y", "z"), "unknown-variable", 0, 1],
    ["2 ± 3", "unexpected-character", 2, 3],
    ["2 | 3", "unexpected-character", 2, 3],
    ["x$", "unexpected-character", 1, 2],
    ["1,,5", "unexpected-character", 1, 2],
    ["x_", "bad-index", 0, 2],
    ["x_a", "bad-index", 0, 2],
    ["L = {2; }", "bad-set", 8, 9],
    ["L = {2; 3", "bad-set", 4, 5],
    ["S(1 2)", "unknown-variable", 0, 1],
    ["S(1|2|3)", "bad-point", 5, 6],
    ["S(1|)", "missing-operand", 4, 5],
    ["x".repeat(2) + "(".repeat(500), "too-long", 0, 502],
    ["√", "missing-operand", 1, 1],
    ["sqrt(", "unbalanced-parenthesis", 4, 5],
  ])("%j is unreadable: %s", (text, reason, start, end) => {
    const result = parse(text, context);
    expect(result).toEqual({ kind: "unreadable", reason, where: { start, end } });
  });

  it("does not know a variable the task did not allow", () => {
    expect(parse("x + t", { variables: ["x"] })).toEqual({ kind: "unreadable", reason: "unknown-variable", where: { start: 4, end: 5 } });
    expect(parse("x + 2", { variables: [] })).toMatchObject({ kind: "unreadable", reason: "unknown-variable" });
  });

  it("limits a power so that a huge exponent cannot freeze the checker", () => {
    expect(parse("x^1000000", context)).toMatchObject({ kind: "unreadable", reason: "bad-exponent" });
  });
});

describe("parse: never throws and never reports a place outside the input", () => {
  it("holds for 3000 random inputs from the characters of the grammar", () => {
    const random = createRandom(20260401);
    const alphabet = [..."0123456789xyab.,+-−*·:/^²√()=|{};_₁ qrt ", "sqrt", "L", "S", "÷", "±", "€"];
    for (let run = 0; run < 3000; run++) {
      const text = Array.from({ length: random.int(0, 14) }, () => random.pick(alphabet)).join("");
      let result: ParseResult;
      expect(() => (result = parse(text, context)), JSON.stringify(text)).not.toThrow();
      result = parse(text, context);
      if (result.kind === "unreadable") {
        expect(result.where.start, JSON.stringify(text)).toBeGreaterThanOrEqual(0);
        expect(result.where.end, JSON.stringify(text)).toBeLessThanOrEqual(text.length);
        expect(result.where.start).toBeLessThanOrEqual(result.where.end);
      }
    }
  });
});
