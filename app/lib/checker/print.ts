/**
 * A line written out in the students' notation (contracts/checker.md section 1), the other way
 * round from `parse`: what `parse` reads, `printLine` writes, and reading it again gives a line equal
 * to the first. It is for the content gate, which makes a wrong line from a typical error as a
 * syntax tree and needs it as the text a student would type. The app does not call it.
 */
import type { AnyLine, Expr } from "./parse";

/** How tightly a term binds: what a place that needs at least this level can take without brackets. */
const SUM = 1;
const SIGNED = 1.5;
const PRODUCT = 2;
const QUOTIENT_PART = 3;
const POWER = 4;
const ATOM = 5;

function levelOf(expr: Expr): number {
  switch (expr.kind) {
    case "num":
      if (expr.value.n < 0n) return SIGNED;
      return expr.value.d === 1n ? ATOM : PRODUCT;
    case "var":
    case "sqrt":
      return ATOM;
    case "neg":
      return SIGNED;
    case "pow":
      return POWER;
    case "mul":
    case "div":
      return PRODUCT;
    case "add":
    case "sub":
      return SUM;
  }
}

function numberText(value: { readonly n: bigint; readonly d: bigint }): string {
  return value.d === 1n ? String(value.n) : `${value.n}/${value.d}`;
}

/** The term, in brackets if it binds less tightly than `least`. */
function print(expr: Expr, least: number): string {
  const text = body(expr);
  return levelOf(expr) < least ? `(${text})` : text;
}

function body(expr: Expr): string {
  switch (expr.kind) {
    case "num":
      return numberText(expr.value);
    case "var":
      return expr.name;
    case "neg":
      return `-${print(expr.arg, POWER)}`;
    case "sqrt":
      return `√${print(expr.arg, ATOM)}`;
    case "pow":
      return `${print(expr.base, ATOM)}^${expr.exp}`;
    case "add":
      return `${print(expr.left, SUM)} + ${print(expr.right, SIGNED + 0.1)}`;
    case "sub":
      return `${print(expr.left, SUM)} - ${print(expr.right, PRODUCT)}`;
    case "mul":
      return `${print(expr.left, PRODUCT)} * ${print(expr.right, PRODUCT)}`;
    case "div":
      return `${print(expr.left, PRODUCT)}/${print(expr.right, QUOTIENT_PART)}`;
  }
}

/** A line the parser reads, as text the parser reads back. The boxes of a `numbers` answer have no notation of their own. */
export function printLine(line: AnyLine): string {
  switch (line.kind) {
    case "expression":
      return print(line.expr, 0);
    case "equation":
      return `${print(line.left, 0)} = ${print(line.right, 0)}`;
    case "point":
      return `${line.label}(${print(line.x, 0)} | ${print(line.y, 0)})`;
    case "solutionSet":
      return `L = {${line.elements.map((element) => print(element, 0)).join("; ")}}`;
    case "numbers":
      throw new Error("the boxes of a numbers answer are not written as one line");
  }
}
