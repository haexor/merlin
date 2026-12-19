/**
 * Equality of terms, exact (contracts/checker.md section 3): two terms are equal when their normal
 * forms are, so nothing is sampled or rounded. A term the exact domain cannot hold (a variable in a
 * denominator or under a root, a root of an irrational number, a denominator with two roots) is
 * `unverifiable`, which the callers never turn into "wrong".
 */
import { Unverifiable, fromFraction, sqrtOf } from "./number";
import type { AnyLine, Expr } from "./parse";
import {
  constant,
  constantValue,
  polyAdd,
  polyDivNum,
  polyEquals,
  polyMul,
  polyNeg,
  polyPow,
  polyProportional,
  polySub,
  variable,
  type Poly,
} from "./polynomial";

/** The normal form of a term; throws `Unverifiable` for a term outside the exact domain. */
export function normalForm(e: Expr): Poly {
  switch (e.kind) {
    case "num":
      return constant(fromFraction(e.value));
    case "var":
      return variable(e.name);
    case "neg":
      return polyNeg(normalForm(e.arg));
    case "add":
      return polyAdd(normalForm(e.left), normalForm(e.right));
    case "sub":
      return polySub(normalForm(e.left), normalForm(e.right));
    case "mul":
      return polyMul(normalForm(e.left), normalForm(e.right));
    case "pow":
      return polyPow(normalForm(e.base), e.exp);
    case "div": {
      const divisor = constantValue(normalForm(e.right));
      if (divisor === undefined) throw new Unverifiable("division by a term with a variable");
      return polyDivNum(normalForm(e.left), divisor);
    }
    case "sqrt": {
      const radicand = constantValue(normalForm(e.arg));
      if (radicand === undefined) throw new Unverifiable("a root of a term with a variable");
      return constant(sqrtOf(radicand));
    }
  }
}

/** Equal by normal form; throws `Unverifiable` if either term is outside the exact domain. */
export function equalTerms(a: Expr, b: Expr): boolean {
  return polyEquals(normalForm(a), normalForm(b));
}

export type TermComparison = "equal" | "different" | "unverifiable";

/** Like `equalTerms`, with the third outcome as a value instead of an exception. */
export function compareTerms(a: Expr, b: Expr): TermComparison {
  try {
    return equalTerms(a, b) ? "equal" : "different";
  } catch (error) {
    if (error instanceof Unverifiable) return "unverifiable";
    throw error;
  }
}

// ---------------------------------------------------------------- whole lines

/** Any "different" decides; otherwise any "unverifiable" does; otherwise the parts are all equal. */
function allOf(results: readonly TermComparison[]): TermComparison {
  if (results.includes("different")) return "different";
  return results.includes("unverifiable") ? "unverifiable" : "equal";
}

/** Every element of `from` has an equal element in `into`; the empty set is covered by anything. */
function covers(from: readonly Expr[], into: readonly Expr[]): TermComparison {
  return allOf(
    from.map((element) => {
      const results = into.map((other) => compareTerms(element, other));
      if (results.includes("equal")) return "equal";
      return results.includes("unverifiable") ? "unverifiable" : "different";
    }),
  );
}

/** An equation as the term "left minus right", which is zero where the equation holds. */
const difference = (left: Expr, right: Expr): Expr => ({ kind: "sub", left, right });

/**
 * Compare two lines of the same kind exactly: terms by normal form, equations up to a non-zero
 * factor (so `x² = 4` and `4 = x²` agree), points by their coordinates (the name is ignored),
 * solution sets as sets, numbers field by field (the names count). Lines of different kinds are different.
 */
export function compareParsed(a: AnyLine, b: AnyLine): TermComparison {
  try {
    if (a.kind === "expression" && b.kind === "expression") return compareTerms(a.expr, b.expr);
    if (a.kind === "equation" && b.kind === "equation") {
      return polyProportional(normalForm(difference(a.left, a.right)), normalForm(difference(b.left, b.right))) ? "equal" : "different";
    }
    if (a.kind === "point" && b.kind === "point") return allOf([compareTerms(a.x, b.x), compareTerms(a.y, b.y)]);
    if (a.kind === "solutionSet" && b.kind === "solutionSet") {
      return allOf([covers(a.elements, b.elements), covers(b.elements, a.elements)]);
    }
    if (a.kind === "numbers" && b.kind === "numbers") {
      const names = Object.keys(a.fields);
      if (names.length !== Object.keys(b.fields).length || names.some((name) => b.fields[name] === undefined)) return "different";
      return allOf(names.map((name) => compareTerms(a.fields[name]!, b.fields[name]!)));
    }
    return "different";
  } catch (error) {
    if (error instanceof Unverifiable) return "unverifiable";
    throw error;
  }
}
