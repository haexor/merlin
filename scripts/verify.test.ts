import { describe, expect, it } from "vitest";
import { createRandom } from "~/lib/tasks/random";
import type { TaskType } from "~/content/schema";
import { lineOf as line } from "~~/tests/helpers/lines";
import { verifyTaskType } from "./verify";

/** y = x + d, with d from the seed; the one typical error forgets the sign of d. */
function good(overrides: Partial<TaskType> = {}): TaskType {
  return {
    id: "shift",
    goalId: "g",
    kind: "recall",
    aids: "none",
    answerForm: "term",
    parameters: { d: { min: 1, max: 30 } },
    hints: ["eins", "zwei", "drei"],
    typicalErrors: [
      {
        id: "sign",
        label: "Vorzeichen",
        hint: "Prüfe das Vorzeichen.",
        produce: (correct) => (correct.kind === "expression" ? [line(`x - ${constant(correct)}`)] : []),
      },
    ],
    properties: [{ id: "positive", description: "d > 0", holds: (task) => (task.values.d ?? 0) > 0 }],
    generate: (seed) => {
      const d = createRandom(seed).int(1, 30);
      return { typeId: "shift", seed, values: { d }, statement: `Gesucht: y = x + ${d}` };
    },
    solve: (task) => ({ correct: `x + ${task.values.d}`, context: { variables: ["x"] } }),
    ...overrides,
  };
}

/** The number d in a line "x + d". */
function constant(correct: { kind: "expression"; expr: unknown }): string {
  const expr = correct.expr as { right: { value: { n: bigint } } };
  return String(expr.right.value.n);
}

describe("verifyTaskType", () => {
  it("passes a type that keeps the contract, and counts its variants", () => {
    const report = verifyTaskType(good());
    expect(report.problems).toEqual([]);
    expect(report.variants).toBe(25);
    expect(report.distinct).toBeGreaterThanOrEqual(10);
  });

  it("takes the number of variants as a parameter, never fewer than the contract's 25 by default", () => {
    expect(verifyTaskType(good(), { variants: 40 }).variants).toBe(40);
  });

  it("reports a variant that breaks a property", () => {
    const report = verifyTaskType(good({ properties: [{ id: "big", description: "d > 5", holds: (task) => (task.values.d ?? 0) > 5 }] }));
    expect(report.problems.some((problem) => problem.includes("big"))).toBe(true);
  });

  it("reports a task type that gives too few different variants (SC-012)", () => {
    const report = verifyTaskType(good({ generate: (seed) => ({ typeId: "shift", seed, values: { d: 1 }, statement: "immer gleich" }) }));
    expect(report.problems.some((problem) => problem.includes("different variants"))).toBe(true);
  });

  it("reports a task that is not the same for the same seed", () => {
    let counter = 0;
    const report = verifyTaskType(good({ generate: (seed) => ({ typeId: "shift", seed, values: { d: 1 + (counter++ % 9) }, statement: `s${counter}` }) }));
    expect(report.problems.some((problem) => problem.includes("same seed"))).toBe(true);
  });

  it("reports a solution the checker does not call correct", () => {
    const report = verifyTaskType(good({ solve: () => ({ correct: "x +", context: { variables: ["x"] } }) }));
    expect(report.problems.some((problem) => problem.includes("correct answer"))).toBe(true);
  });

  it("reports a solution that throws", () => {
    const report = verifyTaskType(good({ solve: () => { throw new Error("no way"); } }));
    expect(report.problems.some((problem) => problem.includes("no way"))).toBe(true);
  });

  it("reports an error whose wrong line is equal to the correct line", () => {
    const equalLine = good().typicalErrors[0]!;
    const report = verifyTaskType(good({ typicalErrors: [{ ...equalLine, produce: (correct) => [correct] }] }));
    expect(report.problems.some((problem) => problem.includes("sign") && problem.includes("equal"))).toBe(true);
  });

  it("reports an error that is named as another error, because that one comes first", () => {
    const first = good().typicalErrors[0]!;
    const report = verifyTaskType(good({ typicalErrors: [first, { ...first, id: "shadowed", label: "Verdeckt" }] }));
    expect(report.problems.some((problem) => problem.includes("shadowed"))).toBe(true);
  });

  it("reports an error that never produces a line", () => {
    const first = good().typicalErrors[0]!;
    const report = verifyTaskType(good({ typicalErrors: [{ ...first, id: "silent", produce: () => [] }] }));
    expect(report.problems.some((problem) => problem.includes("silent") && problem.includes("never"))).toBe(true);
  });

  it("checks a choice: the right option must be among the options", () => {
    const choice = good({
      answerForm: "choice",
      typicalErrors: [],
      generate: (seed) => ({ typeId: "shift", seed, values: { d: seed }, statement: "Welche?", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }] }),
      solve: () => ({ correct: "a", context: { variables: [] }, choiceErrors: { b: { id: "mix", label: "Verwechslung", hint: "Schau genau." } } }),
    });
    expect(verifyTaskType(choice).problems).toEqual([]);
    const missing = good({ ...choice, solve: () => ({ correct: "z", context: { variables: [] } }) });
    expect(verifyTaskType(missing).problems.some((problem) => problem.includes("options"))).toBe(true);
    const wrongKey = good({ ...choice, solve: () => ({ correct: "a", context: { variables: [] }, choiceErrors: { z: { id: "mix", label: "x", hint: "y" } } }) });
    expect(verifyTaskType(wrongKey).problems.some((problem) => problem.includes("choiceErrors"))).toBe(true);
  });

  it("checks a solution path: it needs lines that can be read", () => {
    const path = good({
      answerForm: "path",
      typicalErrors: [],
      solve: () => ({ correct: "x", context: { variables: ["x"] }, modelPath: ["x + 1 = 2", "x = 1"] }),
    });
    expect(verifyTaskType(path).problems).toEqual([]);
    const noPath = good({ ...path, solve: () => ({ correct: "x", context: { variables: ["x"] } }) });
    expect(verifyTaskType(noPath).problems.some((problem) => problem.includes("modelPath"))).toBe(true);
    const unreadable = good({ ...path, solve: () => ({ correct: "x", context: { variables: ["x"] }, modelPath: ["x + = 2"] }) });
    expect(verifyTaskType(unreadable).problems.some((problem) => problem.includes("modelPath"))).toBe(true);
  });

  describe("a task of the form numbers", () => {
    /** S(d | 2): two boxes, and the typical error that makes the sign of the first box wrong. */
    const vertex = (overrides: Partial<TaskType> = {}): TaskType =>
      good({
        answerForm: "numbers",
        parameters: { d: { min: 1, max: 30 } },
        typicalErrors: [
          {
            id: "sign-of-x",
            label: "Vorzeichen",
            hint: "Prüfe das Vorzeichen.",
            produce: (correct) => (correct.kind === "numbers" ? [{ kind: "numbers", fields: { ...correct.fields, xs: { kind: "neg", arg: correct.fields.xs! } } }] : []),
          },
        ],
        generate: (seed) => {
          const d = createRandom(seed).int(1, 30);
          return { typeId: "shift", seed, values: { d }, statement: `Scheitelpunkt von y = (x + ${d})² + 2`, fields: [{ id: "xs", label: "x" }, { id: "ys", label: "y" }] };
        },
        solve: (task) => ({ correct: `S(-${task.values.d} | 2)`, fields: { xs: `-${task.values.d}`, ys: "2" }, context: { variables: [] } }),
        ...overrides,
      });

    it("passes a type whose boxes the checker reads and whose errors are named", () => {
      expect(verifyTaskType(vertex()).problems).toEqual([]);
    });

    it("needs the correct number of every box", () => {
      const missing = vertex({ solve: (task) => ({ correct: `S(-${task.values.d} | 2)`, context: { variables: [] } }) });
      expect(verifyTaskType(missing).problems.some((problem) => problem.includes("fields"))).toBe(true);
      const wrongBoxes = vertex({ solve: (task) => ({ correct: "S", fields: { a: `-${task.values.d}`, b: "2" }, context: { variables: [] } }) });
      expect(verifyTaskType(wrongBoxes).problems.some((problem) => problem.includes("fields"))).toBe(true);
    });

    it("reports a box the checker cannot read", () => {
      const unreadable = vertex({ solve: (task) => ({ correct: "S", fields: { xs: `-${task.values.d}`, ys: "zwei" }, context: { variables: [] } }) });
      expect(verifyTaskType(unreadable).problems.length).toBeGreaterThan(0);
    });

    it("reports an error whose wrong answer equals the correct one, and one that never applies", () => {
      const first = vertex().typicalErrors[0]!;
      const same = vertex({ typicalErrors: [{ ...first, produce: (correct) => [correct] }] });
      expect(verifyTaskType(same).problems.some((problem) => problem.includes("sign-of-x") && problem.includes("equal"))).toBe(true);
      const silent = vertex({ typicalErrors: [{ ...first, id: "silent", produce: () => [] }] });
      expect(verifyTaskType(silent).problems.some((problem) => problem.includes("silent") && problem.includes("never"))).toBe(true);
    });
  });

  it("uses the same seeds on every run", () => {
    expect(verifyTaskType(good())).toEqual(verifyTaskType(good()));
  });
});
