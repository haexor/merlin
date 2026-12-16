/** The family of the linear equation with a bracket: a(x − b) = c x + d, solved by multiplying out and collecting. */
import { line, mistake, step } from "./format";
import type { PathCase } from "./types";

const signed = (value: number): string => (value < 0 ? `- ${-value}` : `+ ${value}`);

export function linearWithBracket(s: number, a: number, b: number, c: number): PathCase {
  const k = a - c; // the coefficient of x after collecting; at least 2
  const d = k * s - a * b;
  const [m, start, multiplied] = [k * s, `${a}(x - ${b}) = ${c}x ${signed(d)}`, `${a}x - ${a * b} = ${c}x ${signed(d)}`];
  const set = `L = {${s}}`;
  const collected = `${a}x - ${c}x = ${d} + ${a * b}`;
  return {
    name: `linear s=${s} a=${a} b=${b} c=${c}`,
    task: { start, goal: { kind: "solutionSet", set }, parts: [], context: { variables: ["x"] }, typicalErrors: [] },
    given: {},
    correct: [
      step(start, mistake("start-sign", 1, `${a}(x + ${b}) = ${c}x ${signed(d)}`)),
      step(
        multiplied,
        mistake("bracket-first-only", 1, `${a}x - ${b} = ${c}x ${signed(d)}`),
        mistake("bracket-sign", 1, `${a}x + ${a * b} = ${c}x ${signed(d)}`),
      ),
      step(collected, mistake("moving-sign", 1, `${a}x - ${c}x = ${d} - ${a * b}`), mistake("moving-left", 1, `${a}x + ${c}x = ${d} + ${a * b}`)),
      step(`${k}x = ${m}`, mistake("sum-wrong", 1, `${k}x = ${m + k}`), mistake("coefficient-wrong", 1, `${k + 1}x = ${m}`)),
      step(`x = ${s}`, mistake("divide-inverted", 1, `x = ${k}/${m}`), mistake("subtract-instead", 1, `x = ${m - k}`)),
      step(set, mistake("set-minus", 1, `L = {${-s}}`), mistake("set-empty", 1, "L = {}"), mistake("set-two", 1, `L = {${s}; ${-s}}`)),
    ],
    alternatives: [
      { name: "collected at once", lines: [line(start), line(`${k}x = ${m}`), line(set)] },
      { name: "divided first", lines: [line(start), line(multiplied), line(`${k}x = ${m}`), line(`x = ${s}`), line(set)] },
    ],
  };
}
