/**
 * What a line of a solution path says, worked out with ordinary floating point numbers and the
 * quadratic formula. It is the oracle of the measuring tests (SC-010, SC-011): it decides whether a
 * line made by a mutation is really different from the correct one, without the exact numbers,
 * the normal forms or the solver of the checker. Only for tests; the app never calls it.
 */
import type { Expr, Parsed } from "~/lib/checker/parse";

/** The value of a term at numbers for its variables. */
export function evaluate(expr: Expr, values: Readonly<Record<string, number>>): number {
  switch (expr.kind) {
    case "num":
      return Number(expr.value.n) / Number(expr.value.d);
    case "var": {
      const value = values[expr.name];
      if (value === undefined) throw new Error(`no value for ${expr.name}`);
      return value;
    }
    case "neg":
      return -evaluate(expr.arg, values);
    case "sqrt":
      return Math.sqrt(evaluate(expr.arg, values));
    case "pow":
      return evaluate(expr.base, values) ** expr.exp;
    case "add":
      return evaluate(expr.left, values) + evaluate(expr.right, values);
    case "sub":
      return evaluate(expr.left, values) - evaluate(expr.right, values);
    case "mul":
      return evaluate(expr.left, values) * evaluate(expr.right, values);
    case "div":
      return evaluate(expr.left, values) / evaluate(expr.right, values);
  }
}

/** What a line says: the real solutions of an equation in x (or `"all"`), or whether an equation of numbers is true. */
export type FloatLine = { readonly kind: "roots"; readonly roots: readonly number[] | "all" } | { readonly kind: "statement"; readonly holds: boolean };

const CLOSE = 1e-9;
const close = (first: number, second: number): boolean => Math.abs(first - second) <= CLOSE * Math.max(1, Math.abs(first), Math.abs(second));

/** The roots of `c2 x² + c1 x + c0`, found from the coefficients by the quadratic formula. */
function rootsOf(c0: number, c1: number, c2: number): number[] | "all" {
  if (close(c2, 0)) {
    if (close(c1, 0)) return close(c0, 0) ? "all" : [];
    return [-c0 / c1];
  }
  const discriminant = c1 * c1 - 4 * c2 * c0;
  if (close(discriminant, 0)) return [-c1 / (2 * c2)];
  if (discriminant < 0) return [];
  const root = Math.sqrt(discriminant);
  return [(-c1 - root) / (2 * c2), (-c1 + root) / (2 * c2)];
}

/** The names of the variables a term writes. */
function names(expr: Expr): string[] {
  switch (expr.kind) {
    case "num":
      return [];
    case "var":
      return [expr.name];
    case "neg":
    case "sqrt":
      return names(expr.arg);
    case "pow":
      return names(expr.base);
    default:
      return [...names(expr.left), ...names(expr.right)];
  }
}

/** The line at the numbers the task gives (`p`, `q`, `D`). Only equations and solution sets in x, of degree two at most. */
export function floatLine(line: Parsed, given: Readonly<Record<string, number>>): FloatLine {
  if (line.kind === "solutionSet") return { kind: "roots", roots: line.elements.map((element) => evaluate(element, given)) };
  if (line.kind !== "equation") throw new Error("the oracle reads equations and solution sets");
  const at = (x: number) => {
    const values: Record<string, number> = { ...given, x };
    for (const name of ["x1", "x2", "x3"]) values[name] = x;
    return evaluate(line.left, values) - evaluate(line.right, values);
  };
  // A line without x is a statement about numbers; one with x is a polynomial of degree 2 at most, fitted from three points and tried at a fourth.
  const [low, middle, high] = [at(-1), at(0), at(1)];
  const [c2, c1, c0] = [(high + low) / 2 - middle, (high - low) / 2, middle];
  if (!close(at(2), c0 + 2 * c1 + 4 * c2) || !close(at(-3), c0 - 3 * c1 + 9 * c2)) throw new Error("the oracle reads degree two at most");
  if (close(c2, 0) && close(c1, 0)) {
    // No x at all: a statement about numbers, or an identity in x.
    const mentionsUnknown = [...names(line.left), ...names(line.right)].some((name) => /^x\d*$/.test(name));
    return mentionsUnknown ? { kind: "roots", roots: rootsOf(c0, c1, c2) } : { kind: "statement", holds: close(c0, 0) };
  }
  return { kind: "roots", roots: rootsOf(c0, c1, c2) };
}

/** Do two lists of solutions have the same numbers? */
export function sameRoots(first: readonly number[] | "all", second: readonly number[] | "all"): boolean {
  if (first === "all" || second === "all") return first === second;
  const covers = (list: readonly number[], other: readonly number[]) => list.every((value) => other.some((candidate) => close(value, candidate)));
  return covers(first, second) && covers(second, first);
}

/** Are all numbers of the first list among the second? */
export function containedRoots(first: readonly number[] | "all", second: readonly number[] | "all"): boolean {
  if (second === "all") return true;
  if (first === "all") return false;
  return first.every((value) => second.some((candidate) => close(value, candidate)));
}
