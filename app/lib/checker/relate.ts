/**
 * How one line of a solution path stands to another (contracts/checker.md section 5, rules 2 and 4):
 * the same solutions, fewer of them, more, others, or not decided. Equations and solution sets are
 * compared by their solutions; terms by their normal form; a line of another kind is unrelated.
 * Whatever the exact domain cannot hold is `unverifiable`, which callers never turn into "wrong".
 */
import { compareEquations, compareSets, solve, type EquationRelation, type SolutionSet } from "./equation";
import { compareParsed, compareTerms, normalForm, type TermComparison } from "./equal";
import { Unverifiable, type Num } from "./number";
import type { AnyLine, Expr, Parsed } from "./parse";
import { mentionsVariable } from "./line";
import { constantValue } from "./polynomial";

export type LineRelation = EquationRelation | "unrelated";

/** The solutions of an equation, or the elements of a solution set. Throws `Unverifiable`. */
export function solutionsOf(line: Parsed): SolutionSet {
  if (line.kind === "equation") return solve(line);
  if (line.kind !== "solutionSet") throw new Unverifiable("a line of this kind has no solutions");
  const roots = line.elements.map((element): Num => {
    const value = constantValue(normalForm(element));
    if (!value) throw new Unverifiable("an element of a set has a variable");
    return value;
  });
  return { kind: "finite", roots };
}

/** The term of a line that stands for a function term: a term itself, or `y = term`. */
function termOf(line: Parsed): Expr | undefined {
  if (line.kind === "expression") return line.expr;
  return line.kind === "equation" && line.left.kind === "var" && line.left.name === "y" ? line.right : undefined;
}

const fromTerms = (result: TermComparison): LineRelation => (result === "different" ? "different" : result);

export function relation(first: AnyLine, second: AnyLine): LineRelation {
  if (first.kind === "numbers" || second.kind === "numbers") return "unrelated";
  try {
    if (first.kind === "equation" && second.kind === "equation") return compareEquations(first, second);
    const setLike = (line: Parsed) => line.kind === "equation" || line.kind === "solutionSet";
    if (setLike(first) && setLike(second)) return compareSets(solutionsOf(first), solutionsOf(second));
    if (first.kind === "point" && second.kind === "point") return fromTerms(compareParsed(first, second));
    const [firstTerm, secondTerm] = [termOf(first), termOf(second)];
    if (firstTerm && secondTerm && (first.kind === "expression" || second.kind === "expression")) return fromTerms(compareTerms(firstTerm, secondTerm));
    return "unrelated";
  } catch (error) {
    if (error instanceof Unverifiable) return "unverifiable";
    throw error;
  }
}

export type Step = "follows" | "differs" | "unverifiable";

/**
 * Does `line` follow from `previous`? The same solutions do. Fewer of them do only when the line is
 * a branch (`x² = 4` gives `x₁ = 2`): then it is one of the cases. More solutions, other solutions
 * and a line of another kind do not follow.
 */
export function followsFrom(previous: AnyLine, line: AnyLine, branch: boolean): Step {
  const found = relation(previous, line);
  // `superset`: the line before has all the solutions of the line and more, so the line is one of its cases.
  if (found === "equal" || (found === "superset" && branch)) return "follows";
  return found === "unverifiable" ? "unverifiable" : "differs";
}

const statementOf = (line: AnyLine): { left: Expr; right: Expr } | undefined =>
  line.kind === "equation" && !mentionsVariable(line.left) && !mentionsVariable(line.right) ? { left: line.left, right: line.right } : undefined;

/**
 * Are the two lines the same, in the sense of `relation`? A statement of numbers (`4 = 14`) has no
 * solutions when it is false, as `L = {}` has none, but it is not the same line as another false
 * statement: two such lines are the same only when their sides are, in either order.
 */
export const sameLine = (first: AnyLine, second: AnyLine): TermComparison => {
  const [one, other] = [statementOf(first), statementOf(second)];
  if (one || other) {
    if (!one || !other) return "different";
    try {
      const straight = compareTerms(one.left, other.left) === "equal" && compareTerms(one.right, other.right) === "equal";
      const swapped = compareTerms(one.left, other.right) === "equal" && compareTerms(one.right, other.left) === "equal";
      return straight || swapped ? "equal" : "different";
    } catch (error) {
      if (error instanceof Unverifiable) return "unverifiable";
      throw error;
    }
  }
  const found = relation(first, second);
  return found === "equal" ? "equal" : found === "unverifiable" ? "unverifiable" : "different";
};

export type Truth = "true" | "false" | "unverifiable";

/** Is an equation with numbers only true? */
export function truthOf(line: AnyLine): Truth {
  if (line.kind !== "equation") return "unverifiable";
  const found = compareTerms(line.left, line.right);
  return found === "equal" ? "true" : found === "different" ? "false" : "unverifiable";
}
