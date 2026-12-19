import { describe, expect, it } from "vitest";
import { parseUnit, type TaskType, type Unit } from "./schema";
import { contentHash } from "./hash";
import { isVerified, problemsOfReleasedUnits, taskTypeIdsOf, type Verified } from "./gate";

function type(id: string, hint = "drei"): TaskType {
  return {
    id,
    skillId: "g",
    kind: "recall",
    aids: "none",
    answerForm: "number",
    parameters: {},
    hints: ["eins", "zwei", hint],
    typicalErrors: [],
    properties: [],
    generate: (seed) => ({ typeId: id, seed, values: { n: seed }, statement: `n = ${seed}` }),
    solve: (task) => ({ correct: String(task.values.n), context: { variables: [] } }),
  };
}

function unit(id: string, released: boolean, ids: { guided: string[]; free: string[]; recall: string[] }): Unit {
  return parseUnit({
    id,
    skillId: "g",
    kind: "concept",
    version: 1,
    publisher: "merlin",
    license: "CC0-1.0",
    title: "Einheit",
    estimatedMinutes: 10,
    intro: { lead: "Darum geht es.", hook: "Warum das wichtig ist.", goals: ["Du kannst etwas Neues."] },
    application: { question: "Wo siehst du das in deiner Umgebung?", answer: "Zum Beispiel beim Freistoß." },
    released,
    contexts: [{ id: "a", scenario: "A" }, { id: "b", scenario: "B" }],
    phases: [
      { kind: "activation", prompt: "Frage" },
      {
        kind: "theory",
        steps: [
          { id: "s1", text: "eins", exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } },
          { id: "s2", text: "zwei", abstract: true, role: "rule" },
        ],
      },
      { kind: "workedExample", lines: [{ text: "x", reason: "weil" }] },
      { kind: "guidedPractice", taskTypeIds: ids.guided },
      { kind: "freePractice", taskTypeIds: ids.free },
      { kind: "finalRecall", taskTypeIds: ids.recall, requiredCorrect: 1 },
    ],
  });
}

describe("taskTypeIdsOf", () => {
  it("lists the task types of all practice phases once", () => {
    expect(taskTypeIdsOf(unit("u", true, { guided: ["a", "b"], free: ["b", "c"], recall: ["a"] }))).toEqual(["a", "b", "c"]);
  });
});

describe("isVerified", () => {
  it("needs the hash of the type as it is now", () => {
    const t = type("a");
    expect(isVerified(t, { a: contentHash(t) })).toBe(true);
    expect(isVerified(t, {})).toBe(false);
    expect(isVerified(t, { a: "c1-00000000000000" })).toBe(false);
    expect(isVerified(type("a", "geändert"), { a: contentHash(t) })).toBe(false);
  });
});

describe("problemsOfReleasedUnits (SC-002)", () => {
  const types = [type("a"), type("b")];
  const verified: Verified = { a: contentHash(types[0]!), b: contentHash(types[1]!) };
  const ids = { guided: ["a"], free: ["a", "b"], recall: ["b"] };

  it("finds nothing when every task type of a released unit is verified", () => {
    expect(problemsOfReleasedUnits([unit("u", true, ids)], types, verified)).toEqual([]);
  });

  it("fails for a released unit with a task type that has no valid hash", () => {
    const problems = problemsOfReleasedUnits([unit("u", true, ids)], types, { a: verified.a! });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("u");
    expect(problems[0]).toContain("b");
  });

  it("fails when the type changed after its hash was written", () => {
    const changed = [types[0]!, type("b", "anders")];
    expect(problemsOfReleasedUnits([unit("u", true, ids)], changed, verified)).toHaveLength(1);
  });

  it("fails for a task type that does not exist", () => {
    const problems = problemsOfReleasedUnits([unit("u", true, { ...ids, recall: ["gibt-es-nicht"] })], types, verified);
    expect(problems.some((problem) => problem.includes("gibt-es-nicht"))).toBe(true);
  });

  it("does not look at a unit that is not released", () => {
    expect(problemsOfReleasedUnits([unit("u", false, ids)], types, {})).toEqual([]);
  });
});
