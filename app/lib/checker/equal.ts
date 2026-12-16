/**
 * Equality of terms, exact (contracts/checker.md section 3): two terms are equal when their normal
 * forms are, so nothing is sampled or rounded. A term the exact domain cannot hold (a variable in a
 * denominator or under a root, a root of an irrational number, a denominator with two roots) is
 * `unverifiable`, which the callers never turn into "wrong".
 */
import { Unverifiable, fromFraction, sqrtOf } from "./number";
import type { Expr } from "./parse";
import {
  constant,
  constantValue,
  polyAdd,
  polyDivNum,
  polyEquals,
  polyMul,
  polyNeg,
  polyPow,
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
