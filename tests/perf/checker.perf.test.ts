import { describe, expect, it } from "vitest";
import { checkAnswer, type AnswerTask } from "~/lib/checker/answer";
import { compareParsed } from "~/lib/checker/equal";
import { parse } from "~/lib/checker/parse";
import { checkPath, type PathLineInput, type PathTask } from "~/lib/checker/path";

/**
 * "Without a noticeable wait" (plan.md, performance goals) as a number that is measured.
 *
 * The limit is 100 ms for one check. It is the usual rule of thumb for what feels immediate to a
 * person typing; a check is run when the student leaves a line or presses "Abgeben", so the
 * perceived wait is the check itself. It is a ceiling, not a target.
 *
 * A "line check" here is reading two lines and comparing them, the work of one line of a solution
 * path. A "path check" is `checkPath` over a whole path, as it runs when the student hands it in
 * (or, in the guided practice, after each line).
 *
 * Measurement basis: each workload below runs 300 times after 30 warm-up runs, in the Node of the
 * project's Nix shell, and the slowest single run must stay under the limit. On the machine this was
 * written on (a desktop PC, December 2026) the slowest single runs were: about 7 ms for the largest
 * expansion school work needs, about 6 ms for the term the size guard stops (it took about 78 ms
 * before the guard was set to 10,000 products), and under 1 ms for every other workload. So the
 * limit leaves a factor of about 14 for a slower machine or a busy CI runner. A whole path of 13 to
 * 40 lines took at most about 2 ms in `checkPath`, a path with a wrong line and 28 follow-ups about
 * 4 ms, and 20 lines the checker cannot decide about 5 ms. If this test fails the
 * checker became slower by that factor: look for the cause, do not raise the limit.
 */
const LIMIT_MS = 100;
const WARM_UP = 30;
const RUNS = 300;
/** 330 runs of the slowest workload take seconds; the vitest default of 5 s would cut the measurement off. */
const TEST_TIMEOUT_MS = 60_000;

/** The slowest of `RUNS` runs of `work`, in milliseconds. */
function slowest(work: () => void): number {
  for (let i = 0; i < WARM_UP; i++) work();
  let worst = 0;
  for (let i = 0; i < RUNS; i++) {
    const start = performance.now();
    work();
    worst = Math.max(worst, performance.now() - start);
  }
  return worst;
}

const variables = ["x", "y", "a", "b"];

/** One line check: read both lines and compare them, which is what `checkPath` does for every line. A line that cannot be read is not compared. */
const lineCheck = (previous: string, next: string) => () => {
  const before = parse(previous, { variables });
  const after = parse(next, { variables });
  if (before.kind !== "unreadable" && after.kind !== "unreadable") compareParsed(before, after);
};

describe("time limit of a line check", () => {
  it.each([
    ["a quadratic with a bracket", "(x-3)^2 = 4", "x^2 - 6x + 9 = 4"],
    ["the p-q formula with a root", "x = -(-6)/2 + √((-6/2)^2 - 5)", "x = 5"],
    ["a root form", "(-6 + √(36 - 20))/2", "-3 + √4"],
    ["binomial formulas in two unknowns", "(a + b)^2 * (a - b)^2", "a^4 - 2a^2*b^2 + b^4"],
    ["the largest expansion school work needs", "(x + y + a + b + 1)^6", "(x + y + a + b + 1)^3 * (x + y + a + b + 1)^3"],
    ["input outside the exact domain", "(x^2 - 4)/(x - 2)", "x + 2"],
    ["unreadable input", "x^^2 (((", "x"],
    ["a term the size guard stops", "(((x+y+1)^64)^64)^64", "x"],
  ])(
    "stays under the limit: %s",
    (_name, previous, next) => {
      expect(slowest(lineCheck(previous, next))).toBeLessThan(LIMIT_MS);
    },
    TEST_TIMEOUT_MS,
  );
});

describe("time limit of an answer check", () => {
  const numberTask: AnswerTask = { answerForm: "number", correct: "2√2", context: { variables: [], rounding: { decimals: 2 } }, typicalErrors: [] };
  const termTask: AnswerTask = { answerForm: "term", correct: "(x-2)^2 + 1", context: { variables }, typicalErrors: [] };
  const setTask: AnswerTask = {
    answerForm: "solutionSet",
    correct: "L = {-1+√3; -1-√3; 1+√3; 1-√3}",
    context: { variables },
    typicalErrors: [],
  };

  it.each([
    ["a number with a root and rounding", numberTask, "2,83"],
    ["a number that is wrong", numberTask, "2,82"],
    ["a term", termTask, "x^2 - 4x + 5"],
    ["a term that is wrong", termTask, "x^2 - 4x + 3"],
    ["a solution set of four roots", setTask, "{1-√3; 1+√3; -1-√3; -1+√3}"],
    ["unreadable input", termTask, "x^^2 ((("],
  ])(
    "stays under the limit: %s",
    (_name, task, answer) => {
      expect(slowest(() => checkAnswer(task, answer))).toBeLessThan(LIMIT_MS);
    },
    TEST_TIMEOUT_MS,
  );
});

describe("time limit of a path check", () => {
  const lines = (...texts: string[]): PathLineInput[] => texts.map((text) => ({ text }));
  const pq: PathTask = {
    start: "x^2 - 6x + 5 = 0",
    goal: { kind: "solutionSet", set: "L = {1; 5}" },
    parts: ["approach", "transformations", "result", "solutionSet", "check", "answerSentence"],
    context: { variables: ["x", "p", "q", "D"], relations: ["p = -6", "q = 5", "D = (p/2)^2 - q"] },
    typicalErrors: [],
  };
  const square: PathTask = { start: "x^2 - 16 = 0", goal: { kind: "solutionSet", set: "L = {4; -4}" }, parts: [], context: { variables: ["x"] }, typicalErrors: [] };
  const pqPath = lines(
    "x^2 - 6x + 5 = 0",
    "p = -6",
    "q = 5",
    "D = (p/2)^2 - q",
    "D = (-6/2)^2 - 5",
    "D = 4",
    "x₁ = -p/2 + √D",
    "x₂ = -p/2 - √D",
    "x₁ = 3 + √4",
    "x₂ = 3 - √4",
    "x₁ = 5",
    "x₂ = 1",
    "L = {5; 1}",
  );
  // Forty lines: every step of completing the square written out, then the same equation again in other forms.
  const long = lines("x^2 - 6x + 5 = 0", "x^2 - 6x = -5", "x^2 - 6x + 9 = 4", "(x - 3)^2 = 4", ...Array.from({ length: 30 }, (_, i) => (i % 2 === 0 ? "4 = (x - 3)^2" : "(x - 3)^2 = 4")), "x - 3 = 2", "x₁ = 5", "x - 3 = -2", "x₂ = 1", "L = {1; 5}").map(
    (entry, index) => (index >= 34 && index < 36 ? { ...entry, branch: "x₁" } : index >= 36 && index < 38 ? { ...entry, branch: "x₂" } : entry),
  );
  const wrongEarly = lines("x^2 - 6x + 5 = 0", "x^2 - 6x = 5", ...Array.from({ length: 28 }, (_, i) => `x^2 - 6x + ${i} = ${5 + i}`), "L = {1; 5}");
  const undecided = lines("x^2 - 16 = 0", ...Array.from({ length: 20 }, (_, i) => `x^7 + x = ${i}`), "L = {4; -4}");
  const unreadable = lines("x^2 - 16 = 0", ...Array.from({ length: 20 }, () => "x^^2 ((( ="), "L = {4; -4}");

  it.each([
    ["the p-q formula with relations, 13 lines", pq, pqPath],
    ["a long path of 40 lines", pq, long],
    ["a wrong line with 28 follow-ups", pq, wrongEarly],
    ["lines the checker cannot decide", square, undecided],
    ["lines that cannot be read", square, unreadable],
  ])(
    "stays under the limit: %s",
    (_name, task, input) => {
      expect(slowest(() => checkPath(task, input, "Die Lösungen sind 1 und 5."))).toBeLessThan(LIMIT_MS);
    },
    TEST_TIMEOUT_MS,
  );
});
