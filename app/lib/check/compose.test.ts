import { describe, expect, it } from "vitest";
import { attempt } from "~~/tests/helpers/attempts";
import type { Task, TaskType } from "~/content/schema";
import { compose, evaluate, type Source } from "./compose";

/** A task type that makes a different task for each seed, and refuses seeds divisible by 7 (a degenerate variant). */
const typeOf = (id: string): TaskType => ({
  id,
  skillId: "x",
  kind: "procedure",
  aids: "none",
  answerForm: "number",
  parameters: {},
  hints: ["a", "b", "c"],
  typicalErrors: [],
  properties: [{ id: "not-seven", description: "seed is not a multiple of 7", holds: (task: Task) => task.seed % 7 !== 0 }],
  generate: (seed: number): Task => ({ typeId: id, seed, values: { n: seed }, statement: `n = ${seed}` }),
  solve: () => ({ correct: "1", context: { variables: [] } }),
});

const types = new Map(["a", "b", "c", "d"].map((id) => [id, typeOf(id)]));
const sources: Source[] = [
  { unitId: "u1", skillId: "s1", freeTypeIds: ["a", "b"], finalTypeIds: ["c"] },
  { unitId: "u2", skillId: "s2", freeTypeIds: ["d"], finalTypeIds: ["c"] },
];
const base = { sources, typeOf: (id: string) => types.get(id), attempts: [], baseSeed: 100 };

describe("compose a stage check", () => {
  it("mixes tasks over the skills, two for each, and names the skill and module of every task", () => {
    const items = compose({ ...base, mode: "check", skills: ["s1", "s2"] });
    expect(items).toHaveLength(4);
    expect(items.map((item) => item.skillId)).toEqual(["s1", "s2", "s1", "s2"]);
    expect(items.map((item) => item.unitId)).toEqual(["u1", "u2", "u1", "u2"]);
  });

  it("uses only the skills asked for", () => {
    expect(new Set(compose({ ...base, mode: "check", skills: ["s2"] }).map((item) => item.skillId))).toEqual(new Set(["s2"]));
    expect(compose({ ...base, mode: "check", skills: ["unknown"] })).toEqual([]);
  });

  it("makes new variants: never a seed the task type has had, nor one twice in the same check", () => {
    const seen = Array.from({ length: 10 }, (_, index) => attempt({ taskTypeId: "a", taskSeed: 100 + index }));
    const items = compose({ ...base, mode: "check", skills: ["s1", "s2"], attempts: seen });
    const keys = items.map((item) => `${item.taskTypeId}:${item.seed}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const item of items.filter((entry) => entry.taskTypeId === "a")) expect(item.seed).toBeGreaterThanOrEqual(110);
  });

  it("skips a seed whose variant breaks a property of the type", () => {
    const items = compose({ ...base, mode: "check", skills: ["s1", "s2"], baseSeed: 95 });
    expect(items.every((item) => item.seed % 7 !== 0)).toBe(true);
  });

  it("is the same for the same input, and differs with the base seed", () => {
    const once = compose({ ...base, mode: "check", skills: ["s1", "s2"] });
    expect(compose({ ...base, mode: "check", skills: ["s1", "s2"] })).toEqual(once);
    expect(compose({ ...base, mode: "check", skills: ["s1", "s2"], baseSeed: 5000 })).not.toEqual(once);
  });
});

describe("compose a repetition", () => {
  it("takes one task for each due skill and at most five tasks", () => {
    const many: Source[] = Array.from({ length: 8 }, (_, index) => ({ unitId: `u${index}`, skillId: `s${index}`, freeTypeIds: ["a"], finalTypeIds: [] }));
    const items = compose({ ...base, sources: many, mode: "repetition", skills: many.map((source) => source.skillId) });
    expect(items).toHaveLength(5);
    expect(new Set(items.map((item) => item.skillId)).size).toBe(5);
  });

  it("gives a single due skill three tasks, so a repetition is never a single question", () => {
    expect(compose({ ...base, mode: "repetition", skills: ["s1"] })).toHaveLength(3);
  });
});

describe("evaluate", () => {
  it("counts the tasks of each skill that were solved without help, and points to the module of a skill that was not", () => {
    const items = compose({ ...base, mode: "check", skills: ["s1", "s2"] });
    const results = new Map(items.map((item, index) => [item.key, { solved: index !== 1, helped: false }]));
    const verdict = evaluate(items, results);
    expect(verdict.map((entry) => [entry.skillId, entry.solved, entry.total, entry.passed, entry.unitId])).toEqual([
      ["s1", 2, 2, true, "u1"],
      ["s2", 1, 2, false, "u2"],
    ]);
  });

  it("does not count a task that was not answered, or was solved with help", () => {
    const items = compose({ ...base, mode: "check", skills: ["s1"] });
    const results = new Map([[items[0]!.key, { solved: true, helped: true }]]);
    expect(evaluate(items, results)).toEqual([{ skillId: "s1", unitId: "u1", solved: 0, total: 2, passed: false }]);
  });
});
