/**
 * Families of solution paths with the special cases: x² = c, factoring out x, a binomial square.
 * Each family is one task with its correct path and, per line, the mistakes students make there.
 * The numbers are chosen by the fixed seeds in `index.ts`.
 */
import { bracketed, branchLine, line, mistake, poly, shifted, step } from "./format";
import type { PathCase, Step } from "./types";
import type { PathTask } from "~/lib/checker/path";

const taskOf = (start: string, set: string): PathTask => ({
  start,
  goal: { kind: "solutionSet", set },
  parts: [],
  context: { variables: ["x"] },
  typicalErrors: [],
});

/** `L = {…}` with the numbers as text. */
const setOf = (...items: string[]): string => `L = {${items.join("; ")}}`;

/**
 * `a x² − a R = 0`: the roots are ±√R. `root` is the text of √R (a whole number or `√7`), `R` the
 * radicand. With a = 1 there is no division step.
 */
export function pureSquare(a: number, radicand: number, root: string, named: boolean): PathCase {
  const aR = a * radicand;
  const start = poly(a, 0, -aR) + " = 0";
  const lead = a === 1 ? "x^2" : `${a}x^2`;
  const steps: Step[] = [
    step(start, mistake("start-sign", 1, `${poly(a, 0, aR)} = 0`)),
    step(`${lead} = ${aR}`, mistake("sign-moving", 1, `${lead} = -${aR}`), mistake("subtract", 1, `${lead} = ${aR - a}`)),
  ];
  if (a > 1) {
    steps.push(
      step(
        `x^2 = ${radicand}`,
        mistake("divide-wrong", 1, `x^2 = ${aR * a}`),
        mistake("divide-slip", 1, `x^2 = ${aR - a}`),
      ),
    );
  }
  steps.push(
    step(branchLine(named, 1, "x", root), ...rootMistakes(named, radicand, root)),
    step(branchLine(named, 2, "x", `-${root}`)),
    step(setOf(root, `-${root}`), mistake("set-one", 1, setOf(root)), mistake("set-radicand", 1, setOf(String(radicand), `-${radicand}`)), mistake("set-empty", 1, "L = {}"), mistake("set-mixed", 1, setOf(root, String(radicand)))),
  );
  return {
    name: `pure a=${a} R=${radicand}`,
    task: taskOf(start, setOf(root, `-${root}`)),
    given: {},
    correct: steps,
    alternatives: [
      { name: "factored", lines: [line(start), line(a === 1 ? `(x - ${root})(x + ${root}) = 0` : `${a}(x - ${root})(x + ${root}) = 0`), line(setOf(root, `-${root}`))] },
      { name: "both signs in one", lines: [line(start), line(`x^2 = ${radicand}`), line(setOf(`-${root}`, root))] },
    ],
  };
}

/** The mistakes at the line where the root is taken. */
function rootMistakes(named: boolean, radicand: number, root: string) {
  return [
    // Only one of the two signs, and no branch said.
    mistake("missing-plusminus", 2, line(`x = ${root}`)),
    // The root forgotten: x = R.
    mistake("root-forgotten", 2, branchLine(named, 1, "x", String(radicand)), branchLine(named, 2, "x", `-${radicand}`)),
    // Halved instead of the root.
    mistake("halved", 2, branchLine(named, 1, "x", `${radicand}/2`), branchLine(named, 2, "x", `-${radicand}/2`)),
    // Squared instead of the root.
    mistake("squared", 2, branchLine(named, 1, "x", bracketed(radicand * radicand)), branchLine(named, 2, "x", `-${radicand * radicand}`)),
  ];
}

/** `a x² − a s x = 0`, solved by factoring out x: the roots are 0 and s. */
export function factorOut(a: number, s: number, named: boolean): PathCase {
  const start = poly(a, -a * s, 0) + " = 0";
  const lead = a === 1 ? "x" : `${a}x`;
  const factored = `${lead}(${shifted(s)}) = 0`;
  const set = setOf("0", String(s));
  const steps: Step[] = [
    step(start, mistake("start-sign", 1, `${poly(a, a * s, 0)} = 0`)),
    step(
      factored,
      mistake("bracket-sign", 1, `${lead}(${shifted(-s)}) = 0`),
      mistake("bracket-constant", 1, `${lead}(${shifted(s)}) = ${a * s}`),
      // Divided by x on both sides: the solution 0 is lost.
      mistake("divide-by-x", 1, `${shifted(s)} = 0`),
    ),
    step(branchLine(named, 1, "x", "0"), mistake("zero-factor", 2, line(`x = ${s}`)), mistake("zero-factors-wrong", 2, branchLine(named, 1, "x", "0"), branchLine(named, 2, "x", String(-s)))),
    step(branchLine(named, 2, "x", String(s)), mistake("root-sign", 1, branchLine(named, 2, "x", String(-s))), mistake("root-moved", 1, branchLine(named, 2, "x", String(a * s)))),
    step(set, mistake("set-one", 1, setOf(String(s))), mistake("set-zero", 1, setOf("0")), mistake("set-minus", 1, setOf("0", String(-s))), mistake("set-empty", 1, "L = {}")),
  ];
  return {
    name: `factor-out a=${a} s=${s}`,
    task: taskOf(start, set),
    given: {},
    correct: steps,
    alternatives: [{ name: "factored and set", lines: [line(start), line(factored), line(set)] }, { name: "other order", lines: [line(start), line(factored), branchLine(named, 2, "x", String(s)), branchLine(named, 1, "x", "0"), line(set)] }],
  };
}

/** `(x − d)² = e²`: the roots are d + e and d − e. */
export function binomial(d: number, e: number, named: boolean): PathCase {
  const square = e * e;
  const start = `(${shifted(d)})^2 = ${square}`;
  const [high, low] = [d + e, d - e];
  const set = setOf(String(high), String(low));
  const steps: Step[] = [
    step(start, mistake("start-sign", 1, `(${shifted(-d)})^2 = ${square}`)),
    step(
      branchLine(named, 1, shifted(d), String(e)),
      mistake("expanded-wrong", 2, line(`x^2 - ${d * d} = ${square}`)),
      mistake("missing-plusminus", 2, line(`${shifted(d)} = ${e}`)),
      mistake("root-forgotten", 2, branchLine(named, 1, shifted(d), String(square)), branchLine(named, 2, shifted(d), String(-square))),
      mistake("sign-inside", 2, branchLine(named, 1, shifted(-d), String(e)), branchLine(named, 2, shifted(-d), String(-e))),
    ),
    step(branchLine(named, 2, shifted(d), String(-e))),
    step(branchLine(named, 1, "x", String(high)), mistake("moved-wrong", 2, branchLine(named, 1, "x", String(e - d)), branchLine(named, 2, "x", String(-e - d))), mistake("both-plus", 2, branchLine(named, 1, "x", String(high)), branchLine(named, 2, "x", String(d + e + 1)))),
    step(branchLine(named, 2, "x", String(low))),
    step(set, mistake("set-one", 1, setOf(String(high))), mistake("set-minus", 1, setOf(String(e - d), String(-e - d))), mistake("set-empty", 1, "L = {}")),
  ];
  return {
    name: `binomial d=${d} e=${e}`,
    task: taskOf(start, set),
    given: {},
    correct: steps,
    alternatives: [
      { name: "expanded", lines: [line(start), line(poly(1, -2 * d, d * d - square) + " = 0"), line(set)] },
      { name: "factored", lines: [line(start), line(`(${shifted(d)} - ${e})(${shifted(d)} + ${e}) = 0`), line(set)] },
    ],
  };
}
