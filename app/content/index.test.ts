import { describe, expect, it } from "vitest";
import { contentHash } from "./hash";
import { problemsOfReleasedUnits, type Verified } from "./gate";
import { content, loadContent, type ContentModules } from "./index";
import verifiedJson from "./verified.json";
import type { TaskType } from "./schema";

function taskType(id: string, skillId = "g1"): TaskType {
  return {
    id,
    skillId,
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

const starCriteria = { recallUnits: 1, freeTasks: 3, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } };
const topic = {
  id: "topic",
  title: "Thema",
  subject: "mathematik",
  skills: [{ id: "g1", title: "Du kannst etwas", requires: [], starCriteria }],
};

const plan = (id = "p1", modules: string[] = ["u", "unknown-module"]) => ({
  format: "merlin-plan/1",
  id,
  version: 1,
  title: "Plan",
  license: "CC-BY-SA-4.0",
  stages: [{ title: "Etappe", modules }],
});

const unitData = (id: string, released: boolean, typeIds: string[], skillId = "g1") => ({
  id,
  skillId,
  kind: "concept",
  version: 1,
  publisher: "merlin",
  license: "CC-BY-SA-4.0",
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
        { id: "s2", text: "zwei", abstract: true },
        { id: "s3", text: "drei", role: "rule" },
      ],
    },
    { kind: "workedExample", lines: [{ text: "x", reason: "weil" }] },
    { kind: "guidedPractice", taskTypeIds: typeIds },
    { kind: "freePractice", taskTypeIds: typeIds },
    { kind: "finalRecall", taskTypeIds: typeIds, requiredCorrect: 1 },
  ],
});

function modules(units: ReturnType<typeof unitData>[], types: TaskType[], topics: unknown[] = [topic], plans: unknown[] = []): ContentModules {
  return {
    plans: Object.fromEntries(plans.map((p, i) => [`./lehrplaene/p${i}.ts`, { plan: p }])),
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

  it("throws when a unit points to a skill or a task type that does not exist", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"], "no-skill")], [a]), { verified: verifiedA, devMode: false })).toThrow(/no-skill/);
    expect(() => loadContent(modules([unitData("u", true, ["missing"])], [a]), { verified: verifiedA, devMode: false })).toThrow(/missing/);
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [taskType("a", "no-skill")]), { verified: verifiedA, devMode: false })).toThrow(/no-skill/);
  });

  it("throws when a skill requires a skill that does not exist", () => {
    const broken = { ...topic, skills: [{ ...topic.skills[0]!, requires: ["nowhere"] }] };
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a], [broken]), { verified: verifiedA, devMode: false })).toThrow(/nowhere/);
  });

  it("stops at a cycle in the skills, with the name of the file and the skills", () => {
    const second = { ...topic, id: "topic-2", skills: [{ id: "g2", title: "Du kannst mehr", requires: ["g1"], starCriteria }] };
    const looping = { ...topic, skills: [{ ...topic.skills[0]!, requires: ["g2"] }] };
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a], [looping, second]), { verified: verifiedA, devMode: false })).toThrow(/cycle.*g1.*g2|cycle.*g2.*g1/s);
  });

  it("throws when two skills share an id", () => {
    const second = { ...topic, id: "topic-2" };
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a], [topic, second]), { verified: verifiedA, devMode: false })).toThrow(/different/);
  });

  it("throws when two task types or two units share an id", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a, taskType("a")]), { verified: verifiedA, devMode: false })).toThrow(/different/);
    expect(() => loadContent(modules([unitData("u", true, ["a"]), unitData("u", true, ["a"])], [a]), { verified: verifiedA, devMode: false })).toThrow(/different/);
  });
});

describe("the curricula", () => {
  it("loads the plans from the files and keeps a module that is not in the library", () => {
    const result = loadContent(modules([unitData("u", true, ["a"])], [a], [topic], [plan()]), { verified: verifiedA, devMode: false });
    expect(result.plans.map((p) => p.id)).toEqual(["p1"]);
    expect(result.plans[0]!.stages[0]!.modules).toEqual(["u", "unknown-module"]);
  });

  it("works without any plan files", () => {
    expect(loadContent({ ...modules([unitData("u", true, ["a"])], [a]), plans: undefined }, { verified: verifiedA, devMode: false }).plans).toEqual([]);
  });

  it("stops at a plan that does not keep the format, naming the file", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a], [topic], [{ ...plan(), id: "A B" }]), { verified: verifiedA, devMode: false })).toThrow(/lehrplaene\/p0\.ts/);
  });

  it("throws when two plans share an id", () => {
    expect(() => loadContent(modules([unitData("u", true, ["a"])], [a], [topic], [plan(), plan()]), { verified: verifiedA, devMode: false })).toThrow(/different/);
  });
});

describe("the content of this repository (SC-002)", () => {
  it("has the plan of Saxony and every skill has its requirements in the library", () => {
    expect(content.plans.map((p) => p.id)).toContain("sn-gym-9-mathe");
    const skills = new Set(content.topics.flatMap((t) => t.skills.map((skill) => skill.id)));
    for (const skill of content.topics.flatMap((t) => t.skills)) for (const required of skill.requires) expect(skills.has(required)).toBe(true);
  });

  it("loads, and every released unit uses only verified task types", () => {
    expect(problemsOfReleasedUnits(content.allUnits, content.allTaskTypes, verified)).toEqual([]);
  });

  it("offers only what has passed the gate", () => {
    for (const type of content.taskTypes) expect(verified[type.id]).toBe(contentHash(type));
    for (const unit of content.units) expect(unit.released).toBe(true);
  });
});
