import { describe, expect, it } from "vitest";
import { createRandom, type Random } from "../tasks/random";
import { crossCheck } from "~~/tests/helpers/crosscheck";
import { compareParsed, compareTerms, equalTerms, normalForm } from "./equal";
import { Unverifiable } from "./number";
import { readNumbers } from "./numbers";
import { parse, type Expr, type Parsed } from "./parse";
import { polyToText } from "./polynomial";

const context = { variables: ["x", "y", "a", "b", "c"] };

/** A term from text; a test with unreadable text is a mistake in the test. */
function term(text: string): Expr {
  const parsed = parse(text, context);
  if (parsed.kind !== "expression") throw new Error(`not a term: ${text}`);
  return parsed.expr;
}

describe("equalTerms: exact equality by normal form", () => {
  it.each([
    ["(x-3)^2", "x^2 - 6x + 9"],
    ["(x-3)²", "x² - 6x + 9"],
    ["(a+b)^2", "a^2 + 2ab + b^2"],
    ["(a-b)^2", "a^2 - 2ab + b^2"],
    ["(a+b)(a-b)", "a^2 - b^2"],
    ["a(b+c)", "ab + ac"],
    ["√8", "2√2"],
    ["√2·√2", "2"],
    ["(√3)²", "3"],
    ["(1+√2)(1-√2)", "-1"],
    ["1/2x", "x/2"],
    ["0,5x", "x:2"],
    ["x/2 + x/2", "x"],
    ["3", "3,0"],
    ["x + 1 + a", "a + x + 1"],
    ["2·(x+1)", "2x + 2"],
    ["-(x-1)", "1 - x"],
    ["x(x+1)(x-1)", "x^3 - x"],
    ["(-6+√36)/2", "0"],
    ["(-3+√5)/2", "-3/2 + 1/2·√5"],
    ["1/(1+√2)", "√2 - 1"],
  ])("%s = %s", (left, right) => {
    expect(equalTerms(term(left), term(right))).toBe(true);
    expect(crossCheck(term(left), term(right), { seed: 1 })).toBe("equal");
  });

  it.each([
    ["(x-3)^2", "x^2 + 9"],
    ["(x-3)^2", "x^2 - 3x + 9"],
    ["(a+b)^2", "a^2 + b^2"],
    ["√8", "2√3"],
    ["1/3", "0,333"],
    ["x", "a"],
    ["x^2", "x·a"],
    ["2x + 2", "2x + 3"],
    ["-(x-1)", "x - 1"],
    ["1,41421356", "√2"],
  ])("%s differs from %s", (left, right) => {
    expect(equalTerms(term(left), term(right))).toBe(false);
    expect(crossCheck(term(left), term(right), { seed: 1 })).toBe("different");
  });

  it("gives the normal form of a term", () => {
    expect(polyToText(normalForm(term("(x-3)^2")))).toBe("x^2 - 6x + 9");
  });
});

describe("compareTerms: terms outside the exact domain are unverifiable, never different", () => {
  it.each([
    ["(x²-4)/(x-2)", "x+2", "a denominator with a variable"],
    ["x/x", "1", "a denominator with a variable"],
    ["√x", "√x", "a root of a term with a variable"],
    ["1/(2-2)", "1", "a division by zero"],
    ["1/(√2+√3)", "√3-√2", "a denominator with two roots"],
    ["√(1+√2)", "1", "a root of an irrational number"],
    ["√(0-4)", "2", "a root of a negative number"],
  ])("%s and %s: %s", (left, right) => {
    expect(compareTerms(term(left), term(right))).toBe("unverifiable");
    expect(() => equalTerms(term(left), term(right))).toThrow(Unverifiable);
  });

  it("does not let a huge power freeze the checker", () => {
    const start = performance.now();
    expect(compareTerms(term("(((x+y+1)^64)^64)^64"), term("x"))).toBe("unverifiable");
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

// ---------------------------------------------------------------- whole lines

/** A line from text: a term, an equation, a point or a solution set. */
function line(text: string): Parsed {
  const parsed = parse(text, context);
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}

describe("compareParsed: lines of every kind", () => {
  it.each([
    ["terms by normal form", "(x-3)^2", "x^2 - 6x + 9"],
    ["equations up to a factor and sides", "x^2 = 4", "4 = x^2"],
    ["equations with a factor on both sides", "2x + 2 = 0", "x + 1 = 0"],
    ["points by their coordinates", "S(2|3)", "S(4/2 | 3,0)"],
    ["points ignoring the name", "S(2|3)", "P(2|3)"],
    ["solution sets in any order", "L = {2; -2}", "{-2; 2}"],
    ["solution sets as sets", "L = {2; 2}", "L = {2}"],
    ["solution sets with roots", "L = {√8; -√8}", "L = {-2√2; 2√2}"],
    ["empty solution sets", "L = {}", "{ }"],
  ])("%s are the same", (_name, left, right) => {
    expect(compareParsed(line(left), line(right))).toBe("equal");
  });

  it.each([
    ["terms", "x^2 + 9", "(x-3)^2"],
    ["equations", "x = 2", "x = -2"],
    ["equations that differ by a sign on one side", "x^2 = 4", "x^2 = -4"],
    ["points", "S(2|3)", "S(-2|3)"],
    ["solution sets of different size", "L = {2; -2}", "L = {2}"],
    ["a set and an empty set", "L = {0}", "L = {}"],
    ["a term and an equation", "x + 1", "x + 1 = 0"],
    ["a term and a point", "2", "S(2|2)"],
  ])("%s differ", (_name, left, right) => {
    expect(compareParsed(line(left), line(right))).toBe("different");
  });

  it("is unverifiable where a part is outside the exact domain", () => {
    expect(compareParsed(line("x/x"), line("1"))).toBe("unverifiable");
    expect(compareParsed(line("L = {√x}"), line("L = {1}"))).toBe("unverifiable");
    expect(compareParsed(line("S(1/(2-2) | 1)"), line("S(1|1)"))).toBe("unverifiable");
  });
});

// ---------------------------------------------------------------- property: exact and cross-check agree

const num = (value: number): Expr => ({ kind: "num", value: { n: BigInt(value), d: 1n } });
const v = (name: string): Expr => ({ kind: "var", name });
const bin = (kind: "add" | "sub" | "mul", left: Expr, right: Expr): Expr => ({ kind, left, right });
const square = (base: Expr): Expr => ({ kind: "pow", base, exp: 2 });

/** A random term with whole numbers, the variables x and y, sums, products, powers and roots of 2 or 8. */
function randomTerm(random: Random, depth: number): Expr {
  if (depth === 0 || random.float() < 0.25) {
    const leaf = random.int(0, 5);
    if (leaf === 4) return { kind: "sqrt", arg: num(random.pick([2, 8, 9, 12])) };
    return leaf < 2 ? v(random.pick(["x", "y"])) : num(random.int(-4, 4));
  }
  const kind = random.int(0, 4);
  if (kind === 0) return { kind: "neg", arg: randomTerm(random, depth - 1) };
  if (kind === 1) return square(randomTerm(random, depth - 1));
  return bin(random.pick(["add", "sub", "mul"] as const), randomTerm(random, depth - 1), randomTerm(random, depth - 1));
}

/** Pairs that are equal by an identity, and pairs that are equal only now and then. */
function pairs(random: Random): [Expr, Expr][] {
  const [p, q, r] = [randomTerm(random, 2), randomTerm(random, 2), randomTerm(random, 2)];
  return [
    [bin("mul", p, q), bin("mul", q, p)],
    [square(bin("add", p, q)), bin("add", bin("add", square(p), bin("mul", num(2), bin("mul", p, q))), square(q))],
    [bin("mul", p, bin("add", q, r)), bin("add", bin("mul", p, q), bin("mul", p, r))],
    [bin("mul", bin("add", p, q), bin("sub", p, q)), bin("sub", square(p), square(q))],
    [bin("mul", p, q), bin("add", bin("mul", q, p), num(1))],
    [square(bin("add", p, q)), bin("add", square(p), square(q))],
    [bin("sub", p, q), bin("sub", q, p)],
    [p, q],
  ];
}

describe("exact check and cross-check", () => {
  it("give the same truth value on 600 random pairs (fixed seed)", () => {
    const random = createRandom(77);
    let equal = 0;
    let different = 0;
    for (let round = 0; round < 75; round++) {
      for (const [left, right] of pairs(random)) {
        const exact = compareTerms(left, right);
        const crossed = crossCheck(left, right, { seed: round + 1 });
        expect(exact, JSON.stringify([left, right], (_key, value) => (typeof value === "bigint" ? Number(value) : value))).toBe(crossed);
        if (exact === "equal") equal++;
        if (exact === "different") different++;
      }
    }
    // The property is only worth something if both outcomes occur often.
    expect(equal).toBeGreaterThan(150);
    expect(different).toBeGreaterThan(150);
  });
});

describe("compareParsed: fields of numbers", () => {
  const read = (xs: string, ys: string) => {
    const result = readNumbers({ xs, ys }, { variables: [] });
    if (!result.ok) throw new Error("not readable");
    return result.line;
  };

  it("compares field by field, with the names mattering", () => {
    expect(compareParsed(read("-3", "2"), read("-6/2", "2,0"))).toBe("equal");
    expect(compareParsed(read("-3", "2"), read("2", "-3"))).toBe("different");
    expect(compareParsed(read("-3", "2"), read("-3", "5"))).toBe("different");
  });

  it("is different from a line of another kind and from fields with other names", () => {
    expect(compareParsed(read("1", "2"), { kind: "expression", expr: { kind: "var", name: "x" } })).toBe("different");
    const other = readNumbers({ a: "1", b: "2" }, { variables: [] });
    if (!other.ok) throw new Error("not readable");
    expect(compareParsed(read("1", "2"), other.line)).toBe("different");
  });
});
