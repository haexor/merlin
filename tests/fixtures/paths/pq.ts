/**
 * Families of the p-q formula with the relations the task gives (`p`, `q`, `D = (p/2)² − q`, FR-025):
 * two solutions with D a square, two irrational solutions, D = 0 and D < 0.
 */
import { branchLine, fraction, line, mistake, poly, step } from "./format";
import type { PathCase, Step } from "./types";
import type { PathTask } from "~/lib/checker/path";

const setOf = (...items: string[]): string => `L = {${items.join("; ")}}`;
const sqrtOf = (value: string): string => (/^\d+$/.test(value) ? `√${value}` : `√(${value})`);
const negative = (value: number | string): string => (String(value).startsWith("-") ? `(${value})` : String(value));

const taskOf = (p: number, q: number, set: string): PathTask => ({
  start: poly(1, p, q) + " = 0",
  goal: { kind: "solutionSet", set },
  parts: [],
  context: { variables: ["x", "p", "q", "D"], relations: [`p = ${p}`, `q = ${q}`, "D = (p/2)^2 - q"] },
  typicalErrors: [],
});

/** The lines up to `D = value`, with the mistakes at each of them. `dText` is the value of D as text. */
function discriminantSteps(p: number, q: number, dText: string): Step[] {
  const asHalf = `(${fraction(p, 2)})^2`;
  return [
    step(poly(1, p, q) + " = 0", mistake("start-sign", 1, `${poly(1, -p, q)} = 0`)),
    step(`p = ${p}`, mistake("p-sign", 1, `p = ${-p}`)),
    step(`q = ${q}`, mistake("q-sign", 1, `q = ${-q}`)),
    step(
      "D = (p/2)^2 - q",
      mistake("formula-plus", 1, "D = (p/2)^2 + q"),
      mistake("formula-halving", 1, "D = p/2 - q"),
      mistake("formula-swapped", 1, "D = (q/2)^2 - p"),
    ),
    step(
      `D = ${asHalf} - ${negative(q)}`,
      mistake("insert-plus", 1, `D = ${asHalf} + ${negative(q)}`),
      mistake("insert-halving", 1, `D = ${negative(p)}^2 - ${negative(q)}`),
    ),
    step(`D = ${dText}`, mistake("compute-sign", 1, `D = ${fraction(p * p + 4 * q, 4)}`), mistake("compute-double", 1, `D = ${fraction(p * p - 4 * q, 2)}`)),
  ];
}

/**
 * Two solutions. With `radicand` the roots are h ± √radicand with h = `first`, a whole number and
 * the radicand no square; else they are the whole numbers or fractions `first` and `second`.
 */
export function pqTwo(first: number, second: number, named: boolean, radicand?: number): PathCase {
  const irrational = radicand !== undefined;
  const [low, high] = first < second ? [first, second] : [second, first];
  const p = irrational ? -2 * first : -(low + high);
  const d = irrational ? radicand : ((high - low) * (high - low)) / 4;
  const dText = irrational ? String(radicand) : fraction((high - low) * (high - low), 4);
  const q = irrational ? first * first - radicand : low * high;
  const h = fraction(-p, 2);
  const [plusText, minusText] = irrational ? [`${h} + ${sqrtOf(dText)}`, `${h} - ${sqrtOf(dText)}`] : [String(high), String(low)];
  const set = setOf(plusText.replace(/ /g, ""), minusText.replace(/ /g, ""));
  const steps = discriminantSteps(p, q, dText);
  steps.push(
    step(
      branchLine(named, 1, "x", "-p/2 + √D"),
      mistake("missing-plusminus", 2, line("x = -p/2 + √D")),
      mistake("p-sign", 2, branchLine(named, 1, "x", "p/2 + √D"), branchLine(named, 2, "x", "p/2 - √D")),
      mistake("root-forgotten", 2, branchLine(named, 1, "x", "-p/2 + D"), branchLine(named, 2, "x", "-p/2 - D")),
      mistake("second-sign", 2, branchLine(named, 1, "x", "-p/2 + √D"), branchLine(named, 2, "x", "p/2 - √D")),
    ),
    step(branchLine(named, 2, "x", "-p/2 - √D")),
    step(
      branchLine(named, 1, "x", `${h} + ${sqrtOf(dText)}`),
      mistake("insert-p-sign", 2, branchLine(named, 1, "x", `${fraction(p, 2)} + ${sqrtOf(dText)}`), branchLine(named, 2, "x", `${fraction(p, 2)} - ${sqrtOf(dText)}`)),
      mistake("insert-root-forgotten", 2, branchLine(named, 1, "x", `${h} + ${dText}`), branchLine(named, 2, "x", `${h} - ${dText}`)),
    ),
    step(branchLine(named, 2, "x", `${h} - ${sqrtOf(dText)}`)),
  );
  if (!irrational) {
    steps.push(
      step(branchLine(named, 1, "x", String(high)), mistake("compute-wrong", 2, branchLine(named, 1, "x", String(high + 1)), branchLine(named, 2, "x", String(low - 1)))),
      step(branchLine(named, 2, "x", String(low))),
    );
  }
  steps.push(step(set, mistake("set-one", 1, setOf(plusText.replace(/ /g, ""))), mistake("set-minus", 1, setOf(String(-high), String(-low))), mistake("set-empty", 1, "L = {}")));
  const start = poly(1, p, q) + " = 0";
  const direct = irrational ? [] : [branchLine(named, 1, "x", String(high)), branchLine(named, 2, "x", String(low))];
  return {
    name: irrational ? `p-q irrational p=${p} D=${dText}` : `p-q p=${p} q=${q}`,
    task: taskOf(p, q, set),
    given: { p, q, D: d },
    correct: steps,
    alternatives: [
      { name: "formula only", lines: [line(start), line("D = (p/2)^2 - q"), line(set)] },
      ...(irrational ? [] : [{ name: "factored (Vieta)", lines: [line(start), line(`(x - ${low})(x - ${high}) = 0`), ...direct, line(set)] }]),
      { name: "roots directly", lines: [line(start), branchLine(named, 1, "x", "-p/2 + √D"), branchLine(named, 2, "x", "-p/2 - √D"), line(set)] },
    ],
  };
}

/** D = 0: one solution, -p/2. */
export function pqOne(r: number): PathCase {
  const [p, q] = [-2 * r, r * r];
  const set = setOf(String(r));
  const steps = discriminantSteps(p, q, "0");
  steps.push(
    step("x = -p/2", mistake("p-sign", 1, "x = p/2"), mistake("halving-forgotten", 1, "x = -p")),
    step(`x = ${r}`, mistake("compute", 1, `x = ${-r}`)),
    step(set, mistake("set-empty", 1, "L = {}"), mistake("set-two", 1, setOf(String(r), String(-r))), mistake("set-minus", 1, setOf(String(-r)))),
  );
  const start = poly(1, p, q) + " = 0";
  return {
    name: `p-q D=0 p=${p}`,
    task: taskOf(p, q, set),
    given: { p, q, D: 0 },
    correct: steps,
    alternatives: [
      { name: "binomial", lines: [line(start), line(`(x - ${r})^2 = 0`), line(set)] },
      { name: "at once", lines: [line(start), line(set)] },
    ],
  };
}

/** D < 0: no solution. Its mistakes are in the sign of D and a solution made up. */
export function pqNone(h: number, excess: number): PathCase {
  const [p, q] = [-2 * h, h * h + excess]; // D = -excess
  const set = "L = {}";
  const steps = discriminantSteps(p, q, String(-excess));
  steps.push(
    step(
      set,
      mistake("set-one", 1, setOf(String(h))),
      mistake("set-made-up", 1, setOf(String(h + excess), String(h - excess))),
      mistake("set-root-of-excess", 1, setOf(`${h}+√${excess}`, `${h}-√${excess}`)),
    ),
  );
  const start = poly(1, p, q) + " = 0";
  return {
    name: `p-q D<0 p=${p} q=${q}`,
    task: taskOf(p, q, set),
    given: { p, q, D: -excess },
    correct: steps,
    alternatives: [
      { name: "at once", lines: [line(start), line(set)] },
      { name: "formula only", lines: [line(start), line("D = (p/2)^2 - q"), line(set)] },
    ],
  };
}
