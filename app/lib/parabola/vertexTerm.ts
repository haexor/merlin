/**
 * The vertex of a term that is a normal parabola shifted, read exactly from its normal form: from
 * `x² + b·x + c` it is S(−b/2 | c − b²/4). It does not matter how the term is written, so
 * `(x + 3)² − 2` and `x² + 6x + 7` give the same vertex. The content uses it to derive the wrong
 * terms of a typical error from the correct term, whatever form the student gave it in.
 */
import { normalForm } from "~/lib/checker/equal";
import { Unverifiable, toFraction, type Fraction } from "~/lib/checker/number";
import type { Expr } from "~/lib/checker/parse";
import type { Point } from "./model";

const toNumber = (fraction: Fraction): number => Number(fraction.n) / Number(fraction.d);

/** The vertex of `expr` as a normal parabola in `variable`, or `undefined` if the term is no such parabola. */
export function vertexOfTerm(expr: Expr, variable = "x"): Point | undefined {
  try {
    const { terms } = normalForm(expr);
    const known = new Set([`${variable}^2`, `${variable}^1`, ""]);
    if (terms.some((term) => !known.has(term.key))) return undefined;
    const coefficient = (key: string): Fraction => {
      const term = terms.find((candidate) => candidate.key === key);
      return term ? toFraction(term.coeff) : { n: 0n, d: 1n };
    };
    const square = coefficient(`${variable}^2`);
    if (square.n !== 1n || square.d !== 1n) return undefined;
    const b = toNumber(coefficient(`${variable}^1`));
    const c = toNumber(coefficient(""));
    return { x: 0 - b / 2, y: c - (b * b) / 4 };
  } catch (error) {
    if (error instanceof Unverifiable) return undefined;
    throw error;
  }
}
