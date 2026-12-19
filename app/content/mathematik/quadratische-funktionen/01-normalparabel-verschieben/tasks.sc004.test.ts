import { describe, expect, it } from "vitest";
import { checkAnswer } from "~/lib/checker/answer";
import { checkNumbers } from "~/lib/checker/numbers";
import { generate } from "~/lib/tasks/generate";
import type { Task, TaskType } from "~/content/schema";
import { taskTypes } from "./tasks";

/**
 * Measurement for SC-004 with the real task types of the unit: of the wrong inputs a student may
 * write, at least 90 % get a hint that names the error (FR-009). The inputs are written by hand
 * for every variant, in the different notations a student uses (Unicode signs, decimal comma,
 * expanded form, `y =` in front, parts in another order), together with wrong inputs that no
 * stored error stands for (a slip in counting); those must get no name, and they count as misses.
 * The author of the content wrote both the errors and the inputs, so this is a lower bound on the
 * work still to do, not a measurement with students.
 */
const THRESHOLD = 0.9;
const SEEDS = Array.from({ length: 12 }, (_value, index) => index + 1);

interface Input {
  readonly input: string | Record<string, string>;
  /** The error that is meant, or `undefined` for a wrong input no stored error stands for. */
  readonly meant: string | undefined;
}

const type = (id: string): TaskType => {
  const found = taskTypes.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no task type ${id}`);
  return found;
};
const vertexOf = (task: Task): { h: number; k: number } => ({ h: task.values.h ?? 0, k: task.values.k ?? 0 });

const plusMinus = (n: number): string => (n < 0 ? "-" : "+");

/** The same number written four ways. */
const numberForms = (n: number): string[] => [String(n), `${n},0`.replace("-", "−"), n < 0 ? `-(${-n})` : `+${n}`, `${2 * n}/2`];

/** A term with vertex S(h | k) written five ways. */
function termForms(h: number, k: number): string[] {
  const bracket = h === 0 ? "x" : `(x ${h > 0 ? "-" : "+"} ${Math.abs(h)})`;
  const tail = k === 0 ? "" : ` ${plusMinus(k)} ${Math.abs(k)}`;
  const factored = `${bracket}^2${tail}`;
  const unicode = `${bracket}²${tail}`.replaceAll(" ", "").replaceAll("-", "−");
  const b = -2 * h;
  const c = h * h + k;
  const expanded = `x^2${b === 0 ? "" : ` ${plusMinus(b)} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x`}${c === 0 ? "" : ` ${plusMinus(c)} ${Math.abs(c)}`}`;
  const turned = k === 0 ? factored : `${k} + ${bracket}^2`;
  return [factored, unicode, expanded, `y = ${factored}`, turned];
}

function vertexInputs(task: Task): Input[] {
  const { h, k } = vertexOf(task);
  const wrong = (xs: number, ys: number, meant: string | undefined): Input[] => numberForms(xs).map((x, index) => ({ input: { xs: x, ys: numberForms(ys)[index] ?? String(ys) }, meant }));
  return [
    ...wrong(-h, k, "vorzeichen-klammer"),
    ...wrong(h, -k, "vorzeichen-e"),
    ...wrong(k, h, "vertauscht"),
    ...wrong(-h, -k, "vorzeichen-beide"),
    // a slip in counting: nobody stored that
    { input: { xs: String(h), ys: String(k + 1) }, meant: undefined },
    { input: { xs: String(h - 1), ys: String(k) }, meant: undefined },
  ];
}

function termInputs(task: Task): Input[] {
  const { h, k } = vertexOf(task);
  const forms = (vh: number, vk: number, meant: string | undefined): Input[] => termForms(vh, vk).map((input) => ({ input, meant }));
  return [
    ...forms(-h, k, "vorzeichen-klammer"),
    ...forms(h, -k, "vorzeichen-e"),
    ...forms(-h, -k, "vorzeichen-beide"),
    ...forms(h, 0, "eine-richtung-vergessen"),
    ...forms(0, k, "eine-richtung-vergessen"),
    ...forms(h - k, 0, "beides-in-der-klammer").slice(0, 1),
    ...forms(k, h, "zahlen-vertauscht"),
    { input: `(x - (${h + Math.sign(h)}))^2 + (${k})`, meant: undefined },
    { input: `x^2 + ${h} + ${k}`, meant: undefined },
  ];
}

/** What the checker names for an input of this task, or `undefined` for no name; `unread` for an input it could not read at all. */
function named(task: Task, input: string | Record<string, string>): string | undefined | "unread" {
  const solution = type(task.typeId).solve(task);
  const typicalErrors = type(task.typeId).typicalErrors;
  if (typeof input === "string") {
    const verdict = checkAnswer({ answerForm: "term", correct: solution.correct, context: solution.context, typicalErrors }, input);
    return verdict.status === "wrong" ? verdict.errorKind : verdict.status === "correct" ? "correct" : "unread";
  }
  if (!solution.fields) throw new Error("no fields");
  const verdict = checkNumbers({ correct: solution.fields, context: solution.context, typicalErrors }, input);
  return verdict.status === "wrong" ? verdict.errorKind : verdict.status === "correct" ? "correct" : "unread";
}

describe("SC-004 with the real task types: wrong inputs get the name of their error", () => {
  const sets = [
    { name: "Scheitelpunkt ablesen", id: "normalparabel-scheitelpunkt-ablesen", inputs: vertexInputs, nonzero: false },
    { name: "Funktionsterm aus der Verschiebung", id: "normalparabel-funktionsterm", inputs: termInputs, nonzero: true },
  ];
  let meantCount = 0;
  let hit = 0;

  for (const set of sets) {
    it(`${set.name}: reads every input, and names none that nobody stored`, () => {
      for (const seed of SEEDS) {
        const task = generate(type(set.id), seed);
        const { h, k } = vertexOf(task);
        if (h === 0 || k === 0) continue; // a 0 makes some of the wrong inputs the correct answer; that is tested with the gate
        for (const { input, meant } of set.inputs(task)) {
          const result = named(task, input);
          expect(result, `${task.statement} <- ${JSON.stringify(input)}`).not.toBe("unread");
          expect(result, `${task.statement} <- ${JSON.stringify(input)}`).not.toBe("correct");
          meantCount += 1;
          if (meant === undefined) expect(result, `${task.statement} <- ${JSON.stringify(input)}`).toBeUndefined();
          else if (result === meant) hit += 1;
          else if (result !== undefined) expect.soft(result, `${task.statement} <- ${JSON.stringify(input)} meant ${meant}`).toBe(meant);
        }
      }
    });
  }

  it("names at least 90 % of the wrong inputs with the right error (SC-004)", () => {
    expect(meantCount).toBeGreaterThan(300);
    const share = hit / meantCount;
    console.info(`SC-004, real task types: ${hit} of ${meantCount} wrong inputs named correctly (${(share * 100).toFixed(1)} %)`);
    expect(share).toBeGreaterThanOrEqual(THRESHOLD);
  });
});
