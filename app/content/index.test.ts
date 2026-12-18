import { describe, expect, it } from "vitest";
import { contentHash } from "./hash";
import { problemsOfReleasedUnits, type Verified } from "./gate";
import { content, loadContent, type ContentModules } from "./index";
import verifiedJson from "./verified.json";
import type { TaskType } from "./schema";

function taskType(id: string, goalId = "g1"): TaskType {
  return {
    id,
    goalId,
    kind: "recall",
    aids: "none",
    answerForm: "number",
    parameters: {},
    hints: ["eins", "zwei", "drei"],
    typicalErrors: [],
    properties: [],
    generate: (seed) => ({ typeId: id, seed, values: { n: seed }, statement: `n = ${seed}` }),
    solve: (task) => ({ correct: String(task.values.n), context: { variables: [] } }),
  };
}

const topic = {
  id: "topic",
  title: "Thema",
  subject: "mathematik",
  region: "sachsen",
  grade: 9,
  areas: [
    {
      id: "area",
      title: "Gebiet",
      order: 1,
      starCriteria: { recallUnits: 1, freeTasks: 3, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
      goals: [{ id: "g1", title: "Ziel 1" }],
    },
  ],
};

const unitData = (id: string, released: boolean, typeIds: string[], goalId = "g1") => ({
  id,
  goalId,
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
        { id: "s1", text: "eins", exploration: { kind: "parabola", variant: "shift", predictionPrompt: "Was?" } },
        { id: "s2", text: "zwei", abstract: true },
      ],
    },
    { kind: "workedExample", lines: [{ text: "x", reason: "weil" }] },
    { kind: "guidedPractice", taskTypeIds: typeIds },
    { kind: "freePractice", taskTypeIds: typeIds },
    { kind: "finalRecall", taskTypeIds: typeIds, requiredCorrect: 1 },
  ],
});

function modules(units: ReturnType<typeof unitData>[], types: TaskType[], topics: unknown[] = [topic]): ContentModules {
  return {
    topics: Object.fromEntries(topics.map((t, i) => [`./t${i}/topic.ts`, { topic: t }])),
    units: Object.fromEntries(units.map((u, i) => [`./u${i}/unit.ts`, { unit: u }])),
    taskTypes: { "./u0/tasks.ts": { taskTypes: types } },
  };
}

const verified: Verified = verifiedJson;
const a = taskType("a");
const verifiedA = { a: contentHash(a) };

describe("loadContent", () => {
  it("offers a released unit whose task types are verified", () => {
    const result = loadContent(modules([unitData("u", true, ["a"])], [a]), { verified: verifiedA, devMode: false });
    expect(result.units.map((unit) => unit.id)).toEqual(["u"]);
    expect(result.taskTypes.map((type) => type.id)).toEqual(["a"]);
    expect(result.topics.map((t) => t.id)).toEqual(["topic"]);
    expect(result.problems).toEqual([]);
  });

  it("keeps a unit that is not released out of the app, but shows it in development", () => {
    const given = modules([unitData("u", false, ["a"])], [a]);
    expect(loadContent(given, { verified: verifiedA, devMode: false }).units).toEqual([]);
    expect(loadContent(given, { verified: verifiedA, devMode: true }).units.map((unit) => unit.id)).toEqual(["u"]);
  });

  it("offers no task type without a valid hash, and so no unit that needs one", () => {
    const given = modules([unitData("u", true, ["a"])], [a]);
    for (const stale of [{}, { a: "c1-00000000000000" }] as Verified[]) {
      const result = loadContent(given, { verified: stale, devMode: false });
      expect(result.taskTypes).toEqual([]);
      expect(result.units).toEqual([]);
      expect(result.problems.some((problem) => problem.includes("a"))).toBe(true);
    }
  });

  it("never offers a task type without a valid hash, not even in development", () => {
    const given = modules([unitData("u", true, ["a"])], [a]);
    for (const stale of [{}, { a: "c1-00000000000000" }] as Verified[]) {
      const result = loadContent(given, { verified: stale, devMode: true });
      expect(result.taskTypes).toEqual([]);
      expect(result.units).toEqual([]);
      expect(result.problems.some((problem) => problem.includes("a"))).toBe(true);
      expect(result.allUnits).toHaveLength(1);
      expect(result.allTaskTypes).toHaveLength(1);
    }
  });

  it("offers in development an unreleased unit only if its task types are verified", () => {
    const given = modules([unitData("u", false, ["a"])], [a]);
    expect(loadContent(given, { verified: {}, devMode: true }).units).toEqual([]);
    expect(loadContent(given, { verified: verifiedA, devMode: true }).units.map((unit) => unit.id)).toEqual(["u"]);
  });

  it("throws a ContentError for content that does not keep the format, naming the file", () => {
    const broken = { ...unitData("u", true, ["a"]), estimatedMinutes: 0 };
    expect(() => loadContent(modules([broken], [a]), { verified: verifiedA, devMode: false })).toThrow(/u0\/unit\.ts/);
  });

  it("throws when a unit points to a goal or a task type that does not exist", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"], "no-goal")], [a]), { verified: verifiedA, devMode: false })).toThrow(/no-goal/);
    expect(() => loadContent(modules([unitData("u", true, ["missing"])], [a]), { verified: verifiedA, devMode: false })).toThrow(/missing/);
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [taskType("a", "no-goal")]), { verified: verifiedA, devMode: false })).toThrow(/no-goal/);
  });

  it("throws when two task types or two units share an id", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a, taskType("a")]), { verified: verifiedA, devMode: false })).toThrow(/different/);
    expect(() => loadContent(modules([unitData("u", true, ["a"]), unitData("u", true, ["a"])], [a]), { verified: verifiedA, devMode: false })).toThrow(/different/);
  });
});

describe("the content of this repository (SC-002)", () => {
  it("loads, and every released unit uses only verified task types", () => {
    expect(problemsOfReleasedUnits(content.allUnits, content.allTaskTypes, verified)).toEqual([]);
  });

  it("offers only what has passed the gate", () => {
    for (const type of content.taskTypes) expect(verified[type.id]).toBe(contentHash(type));
    for (const unit of content.units) expect(unit.released).toBe(true);
  });
});
