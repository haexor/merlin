/**
 * The family of the quadratic equation in normal form solved by completing the square. The roots r1
 * and r2 are whole numbers with a sum other than 0 (else there is no linear term).
 */
import { branchLine, fraction, line, mistake, poly, step } from "./format";
import type { PathCase, Step } from "./types";

const setOf = (...items: string[]): string => `L = {${items.join("; ")}}`;

/** `x − h` for h > 0, `x + |h|` for h < 0 (h is a fraction as text). */
function shift(h: string): string {
  return h.startsWith("-") ? `x + ${h.slice(1)}` : `x - ${h}`;
}

export function completeSquare(first: number, second: number): PathCase {
  const [r1, r2] = first < second ? [first, second] : [second, first];
  const [p, q] = [-(r1 + r2), r1 * r2];
  const h = fraction(r1 + r2, 2); // the shift: -p/2
  const flipped = fraction(-(r1 + r2), 2);
  const s = fraction(r2 - r1, 2); // sqrt of D
  const rest = fraction((r2 - r1) * (r2 - r1), 4); // D = (p/2)² − q
  const start = poly(1, p, q) + " = 0";
  const left = poly(1, p, 0);
  const square = fraction(p * p, 4);
  const set = setOf(String(r2), String(r1));
  const steps: Step[] = [
    step(start, mistake("start-sign", 1, `${poly(1, -p, q)} = 0`)),
    step(`${left} = ${-q}`, mistake("sign-moving", 1, `${left} = ${q}`)),
    step(
      `${left} + ${square} = ${-q} + ${square}`,
      mistake("one-side-only", 1, `${left} + ${square} = ${-q}`),
      mistake("wrong-sign-right", 1, `${left} + ${square} = ${-q} - ${square}`),
    ),
    step(
      `(${shift(h)})^2 = ${rest}`,
      mistake("binomial-sign", 1, `(${shift(flipped)})^2 = ${rest}`),
      mistake("halving-forgotten", 1, `(${shift(String(-p))})^2 = ${rest}`),
      mistake("rest-wrong", 1, `(${shift(h)})^2 = ${fraction(p * p + 4 * q, 4)}`),
    ),
    step(
      branchLine(false, 1, shift(h), s),
      mistake("missing-plusminus", 2, line(`${shift(h)} = ${s}`)),
      mistake("root-forgotten", 2, branchLine(false, 1, shift(h), rest), branchLine(false, 2, shift(h), `-${rest}`)),
      mistake("sign-inside", 2, branchLine(false, 1, shift(flipped), s), branchLine(false, 2, shift(flipped), `-${s}`)),
    ),
    step(branchLine(false, 2, shift(h), `-${s}`)),
    step(
      branchLine(true, 1, "x", String(r2)),
      mistake("moved-wrong", 2, branchLine(true, 1, "x", fraction(2 * (r2 - r1) - 2 * (r1 + r2), 4)), branchLine(true, 2, "x", fraction(-(r2 - r1) - (r1 + r2), 2))),
    ),
    step(branchLine(true, 2, "x", String(r1))),
    step(set, mistake("set-one", 1, setOf(String(r2))), mistake("set-minus", 1, setOf(String(-r2), String(-r1))), mistake("set-empty", 1, "L = {}")),
  ];
  return {
    name: `completing the square r=${r1},${r2}`,
    task: { start, goal: { kind: "solutionSet", set }, parts: [], context: { variables: ["x"] }, typicalErrors: [] },
    given: {},
    correct: steps,
    alternatives: [
      { name: "squared at once", lines: [line(start), line(`(${shift(h)})^2 = ${rest}`), line(set)] },
      { name: "factored", lines: [line(start), line(`(x - ${r1})(x - ${r2}) = 0`), line(set)] },
      { name: "factored with branches", lines: [line(start), line(`(x - ${r1})(x - ${r2}) = 0`), branchLine(true, 1, "x", String(r1)), branchLine(true, 2, "x", String(r2)), line(set)] },
    ],
  };
}
