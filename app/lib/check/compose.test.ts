import { describe, expect, it } from "vitest";
import { attempt } from "~~/tests/helpers/attempts";
import type { Task, TaskType } from "~/content/schema";
import { compose, estimatedMinutes, evaluate, placementMinutes, shouldStop, type Source } from "./compose";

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
  { unitId: "u1", skillId: "s1", freeTypeIds: ["a", "b"], finalTypeIds: ["c", "d", "a"], finalRequired: 2 },
  { unitId: "u2", skillId: "s2", freeTypeIds: ["d"], finalTypeIds: ["c", "b"], finalRequired: 1 },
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
    const many: Source[] = Array.from({ length: 8 }, (_, index) => ({ unitId: `u${index}`, skillId: `s${index}`, freeTypeIds: ["a"], finalTypeIds: [], finalRequired: 1 }));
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

  it("leaves out a skill that was not asked at all, as after a placement test that stopped", () => {
    const items = compose({ ...base, mode: "placement", skills: ["s1", "s2"] });
    const results = new Map(items.filter((item) => item.skillId === "s1").map((item) => [item.key, { solved: false, helped: false }]));
    expect(evaluate(items, results).map((entry) => entry.skillId)).toEqual(["s1"]);
  });
});

describe("compose a placement test", () => {
  it("asks all tasks of the final recall of each skill, one skill after the other in the order given", () => {
    const items = compose({ ...base, mode: "placement", skills: ["s2", "s1"] });
    expect(items.map((item) => [item.skillId, item.taskTypeId])).toEqual([["s2", "c"], ["s2", "b"], ["s1", "c"], ["s1", "d"], ["s1", "a"]]);
    expect(items.every((item) => item.required !== undefined)).toBe(true);
    expect(items.filter((item) => item.skillId === "s1").map((item) => item.required)).toEqual([2, 2, 2]);
  });

  it("passes a skill with as many tasks solved without help as the final recall requires", () => {
    const items = compose({ ...base, mode: "placement", skills: ["s1"] });
    const results = new Map(items.map((item, index) => [item.key, { solved: index < 2, helped: false }]));
    expect(evaluate(items, results)).toEqual([{ skillId: "s1", unitId: "u1", solved: 2, total: 3, passed: true }]);
  });

  it("makes new variants, like every composition", () => {
    const seen = Array.from({ length: 5 }, (_, index) => attempt({ taskTypeId: "c", taskSeed: 100 + index }));
    const items = compose({ ...base, mode: "placement", skills: ["s1"], attempts: seen });
    for (const item of items.filter((entry) => entry.taskTypeId === "c")) expect(item.seed).toBeGreaterThanOrEqual(105);
  });

  it("estimates the time of the test for some skills before it is composed, from the final recalls", () => {
    expect(placementMinutes(sources, ["s1", "s2"])).toBe((3 + 2) * 2);
    expect(placementMinutes(sources, ["s1"])).toBe(6);
    expect(placementMinutes(sources, ["unknown"])).toBe(0);
  });

  it("estimates the time beforehand from the number of tasks", () => {
    const items = compose({ ...base, mode: "placement", skills: ["s1", "s2"] });
    expect(estimatedMinutes(items)).toBe(items.length * 2);
    expect(estimatedMinutes([])).toBe(0);
  });
});

describe("shouldStop: a placement test ends at the first skill that cannot pass any more", () => {
  const items = compose({ ...base, mode: "placement", skills: ["s1", "s2"] });
  const s1 = items.filter((item) => item.skillId === "s1");
  const answered = (flags: boolean[]) => new Map(s1.slice(0, flags.length).map((item, index) => [item.key, { solved: flags[index]!, helped: false }]));

  it("goes on while the required number can still be reached", () => {
    expect(shouldStop(items, answered([]))).toBe(false);
    expect(shouldStop(items, answered([false]))).toBe(false);
    expect(shouldStop(items, answered([true, false, true]))).toBe(false);
  });

  it("stops when more tasks were missed than the final recall allows", () => {
    expect(shouldStop(items, answered([false, false]))).toBe(true);
  });

  it("never stops a check or a repetition", () => {
    const check = compose({ ...base, mode: "check", skills: ["s1", "s2"] });
    expect(shouldStop(check, new Map(check.map((item) => [item.key, { solved: false, helped: false }])))).toBe(false);
  });
});
