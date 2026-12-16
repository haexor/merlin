import { describe, expect, it } from "vitest";
import { checkAnswer, type AnswerTask } from "./answer";
import type { Line, TypicalError } from "./errors";
import { parse } from "./parse";

/**
 * Measurement for SC-004: given a set of wrong inputs that stand for stored typical errors, at least
 * 90 % get a hint that names the error (FR-009). The checker names an error only when the input
 * equals a wrong answer that error produces, so what is measured is how well the stored errors cover
 * what students really write: other notations of the same wrong answer, and wrong answers the author
 * did not think of.
 *
 * Until the content of the topic exists (tasks T040 and following), the sets below are
 * representative task types of the topic with hand-written wrong inputs. Each set ends with one
 * wrong input no stored error covers, so a set that reaches 90 % does so with its known gaps
 * counted. When real task types exist, their sets replace these.
 */

const THRESHOLD = 0.9;

function line(text: string): Line {
  const parsed = parse(text, { variables: ["x"] });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}

/** An error that makes the given wrong answers of its task. */
const error = (id: string, ...wrong: string[]): TypicalError => ({ id, label: id, hint: `Hinweis zu ${id}.`, produce: () => wrong.map(line) });

interface TypeSet {
  readonly name: string;
  readonly task: AnswerTask;
  /** A wrong input and the error it stands for. */
  readonly inputs: readonly (readonly [input: string, expected: string])[];
}

const base = { context: { variables: ["x"] }, typicalErrors: [] as TypicalError[] };

const SETS: readonly TypeSet[] = [
  {
    name: "number: x coordinate of the vertex of y = (x − 3)² + 5",
    task: { ...base, answerForm: "number", correct: "3", context: { variables: [] }, typicalErrors: [error("vertex-sign", "-3"), error("swapped-with-e", "5")] },
    inputs: [
      ["-3", "vertex-sign"], ["−3", "vertex-sign"], ["-3,0", "vertex-sign"], ["-(3)", "vertex-sign"], ["-6/2", "vertex-sign"],
      ["5", "swapped-with-e"], ["5,0", "swapped-with-e"], ["10/2", "swapped-with-e"], ["+5", "swapped-with-e"],
      ["9", "squared"],
    ],
  },
  {
    name: "term: normal parabola shifted 2 to the right and 1 up",
    task: {
      ...base,
      answerForm: "term",
      correct: "(x-2)^2+1",
      typicalErrors: [error("sign-of-d", "(x+2)^2+1"), error("forgot-e", "(x-2)^2"), error("sign-of-e", "(x-2)^2-1"), error("no-middle-term", "x^2+5")],
    },
    inputs: [
      ["(x+2)^2+1", "sign-of-d"], ["(x+2)²+1", "sign-of-d"], ["x²+4x+5", "sign-of-d"], ["1+(x+2)^2", "sign-of-d"],
      ["(x-2)^2", "forgot-e"], ["x^2-4x+4", "forgot-e"],
      ["(x-2)²-1", "sign-of-e"], ["x^2-4x+3", "sign-of-e"],
      ["x^2+5", "no-middle-term"],
      ["(x-1)^2+2", "swapped-d-and-e"],
    ],
  },
  {
    name: "solution set: x² = 9",
    task: {
      ...base,
      answerForm: "solutionSet",
      correct: "L = {3; -3}",
      typicalErrors: [error("missing-plus-minus", "L={3}", "L={-3}"), error("root-forgotten", "L={9;-9}", "L={9}"), error("halved", "L={9/2;-9/2}"), error("no-solution", "L={}")],
    },
    inputs: [
      ["{3}", "missing-plus-minus"], ["L = {3}", "missing-plus-minus"], ["L={-3}", "missing-plus-minus"], ["3", "missing-plus-minus"], ["-3", "missing-plus-minus"],
      ["{9; -9}", "root-forgotten"], ["L={9}", "root-forgotten"],
      ["{4,5; -4,5}", "halved"],
      ["L = {}", "no-solution"],
      ["{3; 9}", "one-solution-squared"],
    ],
  },
  {
    name: "choice: direction of the shift of y = (x − 3)²",
    task: {
      ...base,
      answerForm: "choice",
      correct: "right",
      choiceErrors: {
        left: { id: "sign-of-d", label: "sign-of-d", hint: "Hinweis zu sign-of-d." },
        up: { id: "axis-confusion", label: "axis-confusion", hint: "Hinweis zu axis-confusion." },
        down: { id: "axis-confusion", label: "axis-confusion", hint: "Hinweis zu axis-confusion." },
      },
    },
    inputs: [["left", "sign-of-d"], ["up", "axis-confusion"], ["down", "axis-confusion"]],
  },
  {
    name: "solution set: p-q formula for x² − 6x + 5 = 0",
    task: {
      ...base,
      answerForm: "solutionSet",
      correct: "L = {1; 5}",
      typicalErrors: [
        error("p-sign", "L={-1;-5}"),
        error("q-sign", "L={3+√14;3-√14}"),
        error("root-forgotten", "L={7;-1}"),
        error("missing-plus-minus", "L={1}", "L={5}"),
        error("not-halved", "L={6+√31;6-√31}"),
      ],
    },
    inputs: [
      ["{-1;-5}", "p-sign"], ["L={-5;-1}", "p-sign"],
      ["{3+√14;3-√14}", "q-sign"], ["L = {3 - √14; 3 + √14}", "q-sign"],
      ["{7;-1}", "root-forgotten"], ["L={-1; 7}", "root-forgotten"],
      ["{1}", "missing-plus-minus"], ["L={5}", "missing-plus-minus"],
      ["{6+√31; 6-√31}", "not-halved"],
      ["{2; 4}", "other"],
    ],
  },
  {
    name: "number: 2√2 rounded to two places",
    task: {
      ...base,
      answerForm: "number",
      correct: "2√2",
      context: { variables: [], rounding: { decimals: 2 } },
      typicalErrors: [error("truncated", "2,82"), error("too-few-places", "2,8"), error("too-many-places", "2,828"), error("root-forgotten", "4"), error("not-rounded", "2√2")],
    },
    inputs: [
      ["2,82", "truncated"], ["2.82", "truncated"], ["2,820", "truncated"],
      ["2,8", "too-few-places"],
      ["2,828", "too-many-places"],
      ["4", "root-forgotten"], ["4,0", "root-forgotten"],
      ["2√2", "not-rounded"], ["√8", "not-rounded"],
      ["2,9", "other"],
    ],
  },
];

/** Check every input of a set: how many were named with the expected error, and which not. */
function measure(set: TypeSet) {
  const misses: string[] = [];
  const mislabelled: string[] = [];
  let named = 0;
  for (const [input, expected] of set.inputs) {
    const verdict = checkAnswer(set.task, input);
    if (verdict.status !== "wrong") {
      misses.push(`${input} (${verdict.status})`);
    } else if (verdict.errorKind === expected) {
      named++;
    } else if (verdict.errorKind !== undefined) {
      mislabelled.push(`${input} named ${verdict.errorKind}, expected ${expected}`);
    } else {
      misses.push(input);
    }
  }
  return { named, total: set.inputs.length, misses, mislabelled };
}

describe("SC-004: wrong inputs get a hint that names the error", () => {
  it.each(SETS.map((set) => [set.name, set] as const))("%s: at least 90 %%", (_name, set) => {
    const { named, total, misses } = measure(set);
    expect(named / total, `named ${named} of ${total}; not named: ${misses.join(", ")}`).toBeGreaterThanOrEqual(THRESHOLD);
  });

  it("holds over all sets together", () => {
    const results = SETS.map(measure);
    const named = results.reduce((sum, r) => sum + r.named, 0);
    const total = results.reduce((sum, r) => sum + r.total, 0);
    expect(named / total, `named ${named} of ${total}`).toBeGreaterThanOrEqual(THRESHOLD);
  });

  it("never names a different error than the one the input stands for", () => {
    expect(SETS.flatMap((set) => measure(set).mislabelled)).toEqual([]);
  });

  it("names the error only with a hint, and gives no hint to an input without a named error", () => {
    for (const set of SETS) {
      for (const [input, expected] of set.inputs) {
        const verdict = checkAnswer(set.task, input);
        if (verdict.status === "wrong" && verdict.errorKind === expected) expect(verdict.hint, input).toBe(`Hinweis zu ${expected}.`);
        if (verdict.status === "wrong" && verdict.errorKind === undefined) expect(verdict.hint, input).toBeUndefined();
      }
    }
  });
});
