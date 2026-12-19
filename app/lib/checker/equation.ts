/**
 * Equations in one unknown, solved exactly (contracts/checker.md sections 2 and 3). An equation is
 * moved to one side as a polynomial in normal form; its coefficients are exact numbers, so the
 * discriminant is decided by its sign and never by rounding. Solved are linear, quadratic and
 * biquadratic equations (by substitution), and equations that factor with the unknown, such as
 * `x³ − 4x = 0`. Anything else, an irrational coefficient under a quadratic or a second unknown, is
 * `Unverifiable`: the solver says it cannot decide and never guesses.
 *
 * Two equations are equivalent when their solution sets are equal. With more than one unknown a set
 * cannot be decided here, so such equations are equal only up to a factor that is not zero.
 */
import { normalForm } from "./equal";
import { Unverifiable, add, div, fromInt, isZero, mul, neg, numEquals, signOf, sqrtOf, sub, type Num } from "./number";
import type { Expr } from "./parse";
import { coefficientsIn, polyIsZero, polyProportional, variablesOf, type Poly } from "./polynomial";

export interface Equation {
  readonly left: Expr;
  readonly right: Expr;
}

/** All real solutions: every number (an identity), or the finite list of different ones (empty: no solution). */
export type SolutionSet = { readonly kind: "all" } | { readonly kind: "finite"; readonly roots: readonly Num[] };

const ALL: SolutionSet = { kind: "all" };
const ZERO = fromInt(0n);
const TWO = fromInt(2n);
const FOUR = fromInt(4n);

/** An equation as the polynomial "left minus right", which is zero where the equation holds. */
export const differenceOf = (equation: Equation): Poly => normalForm({ kind: "sub", left: equation.left, right: equation.right });

const distinct = (roots: readonly Num[]): Num[] => roots.filter((root, index) => roots.findIndex((other) => numEquals(other, root)) === index);

/** The real solutions of `a·x² + b·x + c = 0` by the sign of the discriminant `b² − 4ac`. */
function quadraticRoots(a: Num, b: Num, c: Num): Num[] {
  const discriminant = sub(mul(b, b), mul(FOUR, mul(a, c)));
  const sign = signOf(discriminant);
  if (sign < 0) return [];
  const twoA = mul(TWO, a);
  if (sign === 0) return [div(neg(b), twoA)];
  const root = sqrtOf(discriminant);
  return [div(sub(neg(b), root), twoA), div(add(neg(b), root), twoA)];
}

/** `a·x⁴ + b·x² + c = 0`: the real solutions of `a·z² + b·z + c = 0` that are not negative give `x = ±√z`. */
function biquadraticRoots(a: Num, b: Num, c: Num): Num[] {
  return quadraticRoots(a, b, c).flatMap((z): Num[] => {
    const sign = signOf(z);
    if (sign < 0) return [];
    if (sign === 0) return [ZERO];
    const root = sqrtOf(z);
    return [root, neg(root)];
  });
}

/** The real solutions from the coefficients by degree (index 0 is the number without the unknown). */
function rootsOf(coefficients: readonly Num[]): Num[] {
  let rest = [...coefficients];
  const roots: Num[] = [];
  // A polynomial without the lowest powers has the factor x, so 0 is a solution.
  while (rest.length > 0 && isZero(rest[0]!)) {
    if (roots.length === 0) roots.push(ZERO);
    rest = rest.slice(1);
  }
  const [c0 = ZERO, c1 = ZERO, c2 = ZERO, c3 = ZERO, c4 = ZERO] = rest;
  switch (rest.length) {
    case 0:
    case 1:
      return roots;
    case 2:
      return distinct([...roots, div(neg(c0), c1)]);
    case 3:
      return distinct([...roots, ...quadraticRoots(c2, c1, c0)]);
    case 5:
      if (isZero(c1) && isZero(c3)) return distinct([...roots, ...biquadraticRoots(c4, c2, c0)]);
  }
  throw new Unverifiable("an equation of this degree is not solved exactly");
}

/** The solution set of the polynomial being zero; the polynomial may have one unknown at most. */
function solveDifference(difference: Poly): SolutionSet {
  const unknowns = variablesOf(difference);
  if (unknowns.length > 1) throw new Unverifiable("more than one unknown");
  if (unknowns.length === 0) return polyIsZero(difference) ? ALL : { kind: "finite", roots: [] };
  const coefficients = coefficientsIn(difference, unknowns[0]!);
  if (!coefficients) throw new Unverifiable("more than one unknown");
  return { kind: "finite", roots: rootsOf(coefficients) };
}

/** Solve an equation in one unknown exactly; throws `Unverifiable` for what is not decided (see the module comment). */
export const solve = (equation: Equation): SolutionSet => solveDifference(differenceOf(equation));

/**
 * How the first set stands to the second. `subset` and `superset` are proper: `subset` means the
 * first set has fewer solutions, all of them in the second.
 */
export type SetRelation = "equal" | "subset" | "superset" | "different";

const contains = (set: readonly Num[], root: Num): boolean => set.some((other) => numEquals(other, root));

export function compareSets(first: SolutionSet, second: SolutionSet): SetRelation {
  if (first.kind === "all") return second.kind === "all" ? "equal" : "superset";
  if (second.kind === "all") return "subset";
  const firstInSecond = first.roots.every((root) => contains(second.roots, root));
  const secondInFirst = second.roots.every((root) => contains(first.roots, root));
  if (firstInSecond && secondInFirst) return "equal";
  if (firstInSecond) return "subset";
  return secondInFirst ? "superset" : "different";
}

/** Like `SetRelation`, with the cases the solver does not decide as a value instead of an exception. */
export type EquationRelation = SetRelation | "unverifiable";

/**
 * How the solutions of the first equation stand to those of the second. Equations that are equal up
 * to a number as a factor are equal, whatever their degree and however many unknowns they have;
 * otherwise, with one unknown, the solution sets decide; with more than one, the equations differ.
 */
export function compareEquations(first: Equation, second: Equation): EquationRelation {
  try {
    const [firstDifference, secondDifference] = [differenceOf(first), differenceOf(second)];
    if (polyProportional(firstDifference, secondDifference)) return "equal";
    const [firstUnknowns, secondUnknowns] = [variablesOf(firstDifference), variablesOf(secondDifference)];
    if (firstUnknowns.length > 1 || secondUnknowns.length > 1) return "different";
    if (firstUnknowns.length === 1 && secondUnknowns.length === 1 && firstUnknowns[0] !== secondUnknowns[0]) return "different";
    return compareSets(solveDifference(firstDifference), solveDifference(secondDifference));
  } catch (error) {
    if (error instanceof Unverifiable) return "unverifiable";
    throw error;
  }
}

/** Do the two equations have the same solutions? Throws `Unverifiable` when that is not decided. */
export function equivalentEquations(first: Equation, second: Equation): boolean {
  const relation = compareEquations(first, second);
  if (relation === "unverifiable") throw new Unverifiable("the solutions of the equations are not decided exactly");
  return relation === "equal";
}
