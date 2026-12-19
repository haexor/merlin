import { describe, expect, it } from "vitest";
import { contentHash } from "~/content/hash";
import type { Solution, TaskType } from "~/content/schema";
import { createRandom } from "~/lib/tasks/random";
import { lineOf as line } from "~~/tests/helpers/lines";
import { verifyTaskType } from "./verify";

/** x² = c², c from the seed. The model path takes the root with two branches; the one typical error writes only x = c. */
const modelOf = (c: number) => [{ text: `x^2 - ${c * c} = 0` }, { text: `x^2 = ${c * c}` }, { text: "x₁ = " + c }, { text: "x₂ = -" + c }, { text: `L = {${c}; -${c}}` }];

function pathSolution(c: number, over: Partial<NonNullable<Solution["path"]>> = {}): Solution {
  return {
    correct: `Die Lösungen sind ${c} und -${c}.`,
    context: { variables: ["x"] },
    path: { start: `x^2 - ${c * c} = 0`, goal: `L = {${c}; -${c}}`, parts: ["approach", "result", "solutionSet"], model: modelOf(c), gaps: [2, 3], ...over },
  };
}

function good(overrides: Partial<TaskType> = {}): TaskType {
  return {
    id: "root",
    skillId: "g",
    kind: "procedure",
    aids: "none",
    answerForm: "path",
    parameters: { c: { min: 2, max: 12 } },
    hints: ["eins", "zwei", "drei"],
    typicalErrors: [
      {
        id: "missing-plusminus",
        label: "Nur eine Lösung",
        hint: "Prüfe, ob beim Wurzelziehen beide Vorzeichen vorkommen.",
        produce: (correct) => {
          if (correct.kind !== "equation" || correct.left.kind !== "pow") return [];
          return [line("x = 3"), line("x = 4")].filter((wrong) => wrong.kind === "equation");
        },
      },
    ],
    properties: [],
    generate: (seed) => {
      const c = createRandom(seed).int(2, 12);
      return { typeId: "root", seed, values: { c }, statement: `Löse $x^2 = ${c * c}$.` };
    },
    solve: (task) => pathSolution(task.values.c ?? 3),
    ...overrides,
  };
}
const problemsOf = (type: TaskType) => verifyTaskType(type, { variants: 25 }).problems;

describe("verifyTaskType for the form path", () => {
  it("passes a type whose model path is right and whose error is named as itself", () => {
    expect(problemsOf(good())).toEqual([]);
  });

  it("reports a solution without a path", () => {
    const problems = problemsOf(good({ solve: () => ({ correct: "x", context: { variables: ["x"] } }) }));
    expect(problems.some((problem) => problem.includes("needs a path"))).toBe(true);
  });

  it("reports a model path with a wrong line, and says which", () => {
    const wrong = (task: { values: Readonly<Record<string, number>> }) => {
      const c = task.values.c ?? 3;
      return pathSolution(c, { model: modelOf(c).map((entry, index) => (index === 1 ? { text: `x^2 = ${c * c + 1}` } : entry)) });
    };
    const problems = problemsOf(good({ solve: wrong }));
    expect(problems.some((problem) => problem.includes("line 2 of the model path") && problem.includes("not valid"))).toBe(true);
  });

  it("reports a note in the model path that does not say what the next line does, or that cannot be read", () => {
    const withNote = (note: string) => (task: { values: Readonly<Record<string, number>> }) => {
      const c = task.values.c ?? 3;
      return pathSolution(c, { model: modelOf(c).map((entry, index) => (index === 0 ? { ...entry, note } : entry)) });
    };
    expect(problemsOf(good({ solve: withNote(`+ ${9}`) })).some((problem) => problem.includes("note"))).toBe(true);
    expect(problemsOf(good({ solve: withNote("ausklammern") })).some((problem) => problem.includes("note"))).toBe(true);
    const right = (task: { values: Readonly<Record<string, number>> }) => withNote(`+ ${(task.values.c ?? 3) ** 2}`)(task);
    expect(problemsOf(good({ solve: right }))).toEqual([]);
  });

  it("reports a model path that stops before the solution", () => {
    const short = (task: { values: Readonly<Record<string, number>> }) => {
      const c = task.values.c ?? 3;
      return pathSolution(c, { model: modelOf(c).slice(0, 3) });
    };
    expect(problemsOf(good({ solve: short })).some((problem) => problem.includes("does not reach the solution"))).toBe(true);
  });

  it("reports a start or goal that cannot be read as a content mistake", () => {
    const problems = problemsOf(good({ solve: (task) => pathSolution(task.values.c ?? 3, { goal: "L = {" }) }));
    expect(problems.some((problem) => problem.includes("goal"))).toBe(true);
  });

  it("reports gaps that are not lines of the model path or are repeated", () => {
    expect(problemsOf(good({ solve: (task) => pathSolution(task.values.c ?? 3, { gaps: [9] }) })).some((problem) => problem.includes("gap"))).toBe(true);
    expect(problemsOf(good({ solve: (task) => pathSolution(task.values.c ?? 3, { gaps: [1, 1] }) })).some((problem) => problem.includes("gap"))).toBe(true);
  });

  it("reports a wrong line that is no mistake in the path, because it is equal to the correct line", () => {
    const equalError = {
      id: "same",
      label: "Gleich",
      hint: "Prüfe die Zeile.",
      produce: (correct: Parameters<TaskType["typicalErrors"][number]["produce"]>[0]) => (correct.kind === "equation" && correct.left.kind === "pow" ? [correct] : []),
    };
    const problems = problemsOf(good({ typicalErrors: [equalError] }));
    expect(problems.some((problem) => problem.includes("same") && problem.includes("not invalid"))).toBe(true);
  });

  it("reports a wrong line that is named as another error", () => {
    const first = good().typicalErrors[0]!;
    const twin = { ...first, id: "twin" };
    const problems = problemsOf(good({ typicalErrors: [first, twin] }));
    expect(problems.some((problem) => problem.includes("twin") && problem.includes("missing-plusminus"))).toBe(true);
  });

  it("reports an error that never makes a line, so that nothing shows the checker names it", () => {
    const silent = { id: "silent", label: "Nichts", hint: "Prüfe.", produce: () => [] };
    expect(problemsOf(good({ typicalErrors: [...good().typicalErrors, silent] })).some((problem) => problem.includes("silent") && problem.includes("never produces"))).toBe(true);
  });
});

describe("contentHash for the form path", () => {
  it("changes with the model path, the gaps and the wrong lines an error makes", () => {
    const base = contentHash(good());
    expect(contentHash(good({ solve: (task) => pathSolution(task.values.c ?? 3, { gaps: [1] }) }))).not.toBe(base);
    expect(contentHash(good({ solve: (task) => pathSolution(task.values.c ?? 3, { parts: ["approach"] }) }))).not.toBe(base);
    const changed = { ...good().typicalErrors[0]!, produce: () => [line("x = 5")] };
    expect(contentHash(good({ typicalErrors: [changed] }))).not.toBe(base);
  });
});
