/**
 * The cross-check of the checker (contracts/checker.md section 7): a second, independent way to
 * decide whether two terms are equal. It does not use the normal form. It evaluates the two parsed
 * terms, exactly, at many random rational points and compares the values. Only for tests and for the
 * content gate; the app never calls it.
 */
import { createRandom } from "~/lib/tasks/random";
import {
  Unverifiable,
  add,
  div,
  fromFraction,
  mul,
  neg,
  numEquals,
  pow,
  sqrtOf,
  sub,
  type Num,
} from "~/lib/checker/number";
import type { Expr } from "~/lib/checker/parse";

/** The value of a term at a point; a division by zero or a root outside the domain throws `Unverifiable`. */
export function evaluate(e: Expr, point: Readonly<Record<string, Num>>): Num {
  switch (e.kind) {
    case "num":
      return fromFraction(e.value);
    case "var": {
      const value = point[e.name];
      if (!value) throw new Error(`no value for the variable ${e.name}`);
      return value;
    }
    case "neg":
      return neg(evaluate(e.arg, point));
    case "sqrt":
      return sqrtOf(evaluate(e.arg, point));
    case "pow":
      return pow(evaluate(e.base, point), e.exp);
    case "add":
      return add(evaluate(e.left, point), evaluate(e.right, point));
    case "sub":
      return sub(evaluate(e.left, point), evaluate(e.right, point));
    case "mul":
      return mul(evaluate(e.left, point), evaluate(e.right, point));
    case "div":
      return div(evaluate(e.left, point), evaluate(e.right, point));
  }
}

/** The names of the variables in a term. */
export function variablesIn(e: Expr): string[] {
  switch (e.kind) {
    case "num":
      return [];
    case "var":
      return [e.name];
    case "neg":
    case "sqrt":
      return variablesIn(e.arg);
    case "pow":
      return variablesIn(e.base);
    default:
      return [...variablesIn(e.left), ...variablesIn(e.right)];
  }
}

export type CrossCheck = "equal" | "different" | "unverifiable";

/**
 * Compare two terms at `points` random rational points (default 50) of a fixed seed. A point where
 * either term has no value (a zero denominator, a root outside the domain) is skipped. With no point
 * left the answer is "unverifiable", never "different".
 */
export function crossCheck(a: Expr, b: Expr, options: { seed: number; points?: number }): CrossCheck {
  const wanted = options.points ?? 50;
  const random = createRandom(options.seed);
  const names = [...new Set([...variablesIn(a), ...variablesIn(b)])].sort();
  let compared = 0;
  for (let attempt = 0; attempt < wanted * 20 && compared < wanted; attempt++) {
    const point: Record<string, Num> = {};
    for (const name of names) point[name] = fromFraction({ n: BigInt(random.int(-9, 9)), d: BigInt(random.int(1, 6)) });
    try {
      if (!numEquals(evaluate(a, point), evaluate(b, point))) return "different";
      compared++;
    } catch (error) {
      if (!(error instanceof Unverifiable)) throw error;
    }
  }
  return compared > 0 ? "equal" : "unverifiable";
}
