import { afterEach, describe, expect, it, vi } from "vitest";
import { ContentError, parseTaskType, parseTopic, parseUnit } from "./schema";

// ---------------------------------------------------------------- valid examples

const goodUnit = () => ({
  id: "normalparabel-verschieben",
  skillId: "normalparabel-verschieben",
  kind: "concept",
  version: 1,
  publisher: "merlin",
  license: "CC-BY-SA-4.0",
  title: "Normalparabel verschieben",
  estimatedMinutes: 12,
  intro: { lead: "Darum geht es.", hook: "Warum das wichtig ist.", goals: ["Du kannst etwas Neues."] },
  application: { question: "Wo siehst du das in deiner Umgebung?", answer: "Zum Beispiel beim Freistoß." },
  contexts: [
    { id: "bruecke", scenario: "Der Bogen einer Brücke wird als Parabel beschrieben.", values: { spannweite: 20 } },
    { id: "wasserstrahl", scenario: "Ein Wasserstrahl steigt auf und fällt.", values: {} },
  ],
  phases: [
    { kind: "activation", prompt: "Was passiert mit einem Ball, den du nach oben wirfst?" },
    {
      kind: "theory",
      steps: [
        { id: "t1", text: "Die Normalparabel hat ihren Scheitelpunkt im Ursprung.", contextId: "bruecke" },
        {
          id: "t2",
          text: "Verschiebe die Parabel und beobachte den Scheitelpunkt.",
          contextId: "wasserstrahl",
          exploration: { kind: "parabola", variant: "shift", initial: { d: 0, e: 0 }, challenge: "Wohin wandert der Scheitelpunkt?" },
        },
        { id: "t3", text: "Allgemein gilt: y = (x − d)² + e hat den Scheitelpunkt S(d | e).", abstract: true },
        { id: "t4", text: "Merk dir: der Scheitelpunkt liegt bei S(d | e).", role: "rule" },
      ],
    },
    { kind: "workedExample", lines: [{ text: "y = (x - 2)^2 + 1", reason: "gegeben" }, { text: "S(2 | 1)", reason: "d = 2, e = 1 ablesen" }] },
    { kind: "guidedPractice", taskTypeIds: ["scheitelpunkt-ablesen"] },
    { kind: "freePractice", taskTypeIds: ["scheitelpunkt-ablesen", "richtung"] },
    { kind: "finalRecall", taskTypeIds: ["scheitelpunkt-ablesen", "richtung"], requiredCorrect: 2 },
  ],
});

const skill = (overrides: Record<string, unknown> = {}) => ({
  id: "normalparabel-verschieben",
  title: "Du verschiebst die Normalparabel",
  requires: [],
  starCriteria: { recallUnits: 1, freeTasks: 3, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
  ...overrides,
});

const goodTopic = () => ({
  id: "quadratische-funktionen",
  title: "Quadratische Funktionen",
  subject: "mathematik",
  skills: [skill(), skill({ id: "strecken-stauchen-spiegeln", requires: ["normalparabel-verschieben"] })],
});

const hint = (text: string) => text;
const goodTaskType = () => ({
  id: "scheitelpunkt-ablesen",
  skillId: "normalparabel-verschieben",
  kind: "recall",
  aids: "none",
  answerForm: "number",
  parameters: { d: { min: -5, max: 5 }, e: { min: -5, max: 5, step: 1 } },
  hints: [hint("Lies die Zahl in der Klammer."), hint("Der Scheitelpunkt hat die x-Koordinate d."), hint("S(d | e) mit d = 2 und e = 1.")],
  typicalErrors: [{ id: "vorzeichen", label: "Vorzeichen von d", hint: "Prüfe, ob in der Klammer ein Minus steht.", produce: () => [] }],
  properties: [{ id: "ganzzahlig", description: "d und e sind ganze Zahlen", holds: () => true }],
  generate: (seed: number) => ({ typeId: "scheitelpunkt-ablesen", seed, values: {}, statement: "y = (x − 2)² + 1" }),
  solve: () => ({ correct: "2", context: { variables: [] } }),
});

/** The messages of the error a parse call throws. */
function issuesOf(call: () => unknown): readonly string[] {
  try {
    call();
  } catch (error) {
    if (error instanceof ContentError) return error.issues;
    throw error;
  }
  return [];
}

// ---------------------------------------------------------------- valid and invalid units

describe("parseUnit", () => {
  it("accepts a complete unit and keeps released false when it is not given", () => {
    const unit = parseUnit(goodUnit());
    expect(unit.released).toBe(false);
    expect(unit.phases.map((p) => p.kind)).toEqual(["activation", "theory", "workedExample", "guidedPractice", "freePractice", "finalRecall"]);
  });

  it("keeps released true when a person set it", () => {
    expect(parseUnit({ ...goodUnit(), released: true }).released).toBe(true);
  });

  it("takes a choice in the warm-up with one right option and a why for each wrong one", () => {
    const withChoice = (choice: unknown) => {
      const unit = goodUnit();
      unit.phases[0] = { kind: "activation", prompt: "Welche?", choice } as never;
      return unit;
    };
    const options = [{ id: "a", text: "$S(0 | 0)$" }, { id: "b", text: "$S(1 | 0)$", why: "Bei $x = 1$ ist $x^2 = 1$." }];
    expect(issuesOf(() => parseUnit(withChoice({ options, correctId: "a" })))).toEqual([]);
    expect(issuesOf(() => parseUnit(withChoice({ options, correctId: "z" }))).join("\n")).toContain("none of the options");
    expect(issuesOf(() => parseUnit(withChoice({ options: [options[0], { id: "b", text: "$S(1 | 0)$" }], correctId: "a" }))).join("\n")).toContain("needs a why");
    expect(issuesOf(() => parseUnit(withChoice({ options: [options[0]], correctId: "a" }))).length).toBeGreaterThan(0);
    expect(issuesOf(() => parseUnit(withChoice({ options: [options[0], { ...options[1], id: "a" }], correctId: "a" }))).join("\n")).toContain("must be different");
  });

  it("needs an intro with a reason and at least one goal, and takes a note on what to know before", () => {
    const { intro: _intro, ...withoutIntro } = goodUnit();
    expect(issuesOf(() => parseUnit(withoutIntro)).some((issue) => issue.startsWith("intro"))).toBe(true);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), intro: { lead: "Darum geht es.", hook: "Warum?", goals: [] } })).some((issue) => issue.startsWith("intro.goals"))).toBe(true);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), intro: { lead: "Darum geht es.", hook: "Warum?", goals: ["Ziel"], prior: "Vorwissen" } }))).toEqual([]);
  });

  it("needs an application question with an example answer, and takes a scene for it (FR-039)", () => {
    const { application: _application, ...without } = goodUnit();
    expect(issuesOf(() => parseUnit(without)).some((issue) => issue.startsWith("application"))).toBe(true);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), application: { question: "Frage?" } })).some((issue) => issue.startsWith("application.answer"))).toBe(true);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), application: { question: " ", answer: "Antwort." } })).some((issue) => issue.startsWith("application.question"))).toBe(true);
    const scene = { id: "throw", view: "freethrow", params: { peak: 4 } };
    expect(parseUnit({ ...goodUnit(), application: { question: "Frage?", answer: "Antwort.", scene } }).application.scene).toEqual({ ...scene, params: { peak: 4 } });
    expect(parseUnit(goodUnit()).application.scene).toBeUndefined();
  });

  it("rejects fewer than six phases (FR-002)", () => {
    const unit = goodUnit();
    for (let removed = 0; removed < 6; removed++) {
      const phases = unit.phases.filter((_, index) => index !== removed);
      expect(issuesOf(() => parseUnit({ ...unit, phases })), `without phase ${removed}`).not.toEqual([]);
    }
    expect(issuesOf(() => parseUnit({ ...unit, phases: [] }))).not.toEqual([]);
  });

  it("rejects more than six phases", () => {
    const unit = goodUnit();
    expect(issuesOf(() => parseUnit({ ...unit, phases: [...unit.phases, unit.phases[0]] }))).not.toEqual([]);
  });

  it("rejects phases in the wrong order", () => {
    const unit = goodUnit();
    const swapped = [...unit.phases];
    [swapped[3], swapped[4]] = [swapped[4]!, swapped[3]!];
    expect(issuesOf(() => parseUnit({ ...unit, phases: swapped }))).not.toEqual([]);
  });

  it("says where the problem is", () => {
    const issues = issuesOf(() => parseUnit({ ...goodUnit(), estimatedMinutes: 0 }));
    expect(issues.some((issue) => issue.startsWith("estimatedMinutes:"))).toBe(true);
  });

  it.each([0, 3, 21, 90, 12.5])("rejects an estimated time of %s minutes", (minutes) => {
    expect(issuesOf(() => parseUnit({ ...goodUnit(), estimatedMinutes: minutes }))).not.toEqual([]);
  });

  it("needs two contexts and a step with the abstract statement (FR-004)", () => {
    const unit = goodUnit();
    expect(issuesOf(() => parseUnit({ ...unit, contexts: [unit.contexts[0]] }))).not.toEqual([]);
    const theory = unit.phases[1] as { steps: { abstract?: boolean }[] };
    const withoutAbstract = { ...theory, kind: "theory", steps: theory.steps.map(({ abstract: _abstract, ...rest }) => rest) };
    expect(issuesOf(() => parseUnit({ ...unit, phases: [unit.phases[0], withoutAbstract, ...unit.phases.slice(2)] }))).not.toEqual([]);
  });

  it("needs a step with the changeable representation, and each of its variants once (FR-003)", () => {
    const unit = goodUnit();
    const theory = unit.phases[1] as { kind: string; steps: Record<string, unknown>[] };
    const exploration = theory.steps[1]!.exploration;
    const none = { ...theory, steps: theory.steps.map(({ exploration: _e, ...rest }) => rest) };
    const two = { ...theory, steps: theory.steps.map((step, i) => (i === 0 ? { ...step, exploration } : step)) };
    expect(issuesOf(() => parseUnit({ ...unit, phases: [unit.phases[0], none, ...unit.phases.slice(2)] }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit({ ...unit, phases: [unit.phases[0], two, ...unit.phases.slice(2)] }))).not.toEqual([]);
  });

  it("rejects a step that points to a context that does not exist", () => {
    const unit = goodUnit();
    const theory = unit.phases[1] as { kind: string; steps: Record<string, unknown>[] };
    const broken = { ...theory, steps: theory.steps.map((step, i) => (i === 0 ? { ...step, contextId: "gibt-es-nicht" } : step)) };
    expect(issuesOf(() => parseUnit({ ...unit, phases: [unit.phases[0], broken, ...unit.phases.slice(2)] }))).not.toEqual([]);
  });

  it("rejects a final recall that needs more correct tasks than it has", () => {
    const unit = goodUnit();
    const recall = { kind: "finalRecall", taskTypeIds: ["a"], requiredCorrect: 2 };
    expect(issuesOf(() => parseUnit({ ...unit, phases: [...unit.phases.slice(0, 5), recall] }))).not.toEqual([]);
  });

  it("rejects an empty id, a missing skill and unknown fields of the wrong type", () => {
    expect(issuesOf(() => parseUnit({ ...goodUnit(), id: "" }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), skillId: undefined }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), released: "yes" }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit("not an object"))).not.toEqual([]);
  });
});

// ---------------------------------------------------------------- task types

describe("parseTaskType", () => {
  it("accepts a complete task type", () => {
    const type = parseTaskType(goodTaskType());
    expect(type.hints).toHaveLength(3);
    expect(type.generate(7).seed).toBe(7);
  });

  it.each([0, 1, 2, 4])("rejects %i hints, because there are exactly three steps (FR-010)", (count) => {
    const hints = Array.from({ length: count }, (_, i) => `Hinweis ${i}`);
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), hints }))).not.toEqual([]);
  });

  it("rejects a blank hint", () => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), hints: ["a", " ", "c"] }))).not.toEqual([]);
  });

  it.each(["calculator", "none"])("accepts the aid %s", (aids) => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), aids }))).toEqual([]);
  });

  it.each(["slide-rule", "", 1])("rejects the aid %j", (aids) => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), aids }))).not.toEqual([]);
  });

  it("rejects an unknown kind and an unknown answer form", () => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), kind: "exam" }))).not.toEqual([]);
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), answerForm: "free-text" }))).not.toEqual([]);
  });

  it.each(["recall", "procedure", "deepening"])("accepts the kind %s", (kind) => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), kind }))).toEqual([]);
  });

  it.each(["number", "numbers", "choice", "term", "solutionSet", "path"])("accepts the answer form %s", (answerForm) => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), answerForm }))).toEqual([]);
  });

  it("needs generate and solve to be functions", () => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), generate: "nope" }))).not.toEqual([]);
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), solve: undefined }))).not.toEqual([]);
  });

  it("rejects a parameter whose range is empty", () => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), parameters: { d: { min: 3, max: -3 } } }))).not.toEqual([]);
  });

  it("rejects typical errors with the same id, or without a hint or a function", () => {
    const error = goodTaskType().typicalErrors[0]!;
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), typicalErrors: [error, error] }))).not.toEqual([]);
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), typicalErrors: [{ ...error, hint: "" }] }))).not.toEqual([]);
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), typicalErrors: [{ ...error, produce: 1 }] }))).not.toEqual([]);
  });

  it("accepts a task type without typical errors and without properties", () => {
    expect(issuesOf(() => parseTaskType({ ...goodTaskType(), typicalErrors: [], properties: [] }))).toEqual([]);
  });
});

// ---------------------------------------------------------------- topics

describe("parseTopic", () => {
  it("accepts a topic with skills, without a region and a grade", () => {
    const topic = parseTopic(goodTopic());
    expect(topic.skills.map((a) => a.id)).toEqual(["normalparabel-verschieben", "strecken-stauchen-spiegeln"]);
    expect(topic).not.toHaveProperty("region");
    expect(topic).not.toHaveProperty("grade");
  });

  it("takes requires as a list of ids and gives none when it is left out", () => {
    const { requires: _requires, ...without } = skill();
    expect(parseTopic({ ...goodTopic(), skills: [without] }).skills[0]!.requires).toEqual([]);
    expect(issuesOf(() => parseTopic({ ...goodTopic(), skills: [skill({ requires: [""] })] }))).not.toEqual([]);
    expect(issuesOf(() => parseTopic({ ...goodTopic(), skills: [skill({ requires: "x" })] }))).not.toEqual([]);
  });

  it("rejects two skills with one id and a skill that requires itself", () => {
    const topic = goodTopic();
    expect(issuesOf(() => parseTopic({ ...topic, skills: [topic.skills[0], topic.skills[0]] })).join("\n")).toContain("must be different");
    expect(issuesOf(() => parseTopic({ ...topic, skills: [skill({ requires: ["normalparabel-verschieben"] })] })).join("\n")).toContain("itself");
  });

  it("rejects a topic without a skill", () => {
    expect(issuesOf(() => parseTopic({ ...goodTopic(), skills: [] }))).not.toEqual([]);
  });

  it("rejects star criteria that are zero, negative or not whole", () => {
    const criteria = skill().starCriteria;
    for (const broken of [{ ...criteria, recallUnits: 0 }, { ...criteria, freeTasks: -1 }, { ...criteria, repetitionAfterDays: 0.5 }, { ...criteria, deepeningTasks: { star4: 0, star5: 1 } }]) {
      expect(issuesOf(() => parseTopic({ ...goodTopic(), skills: [skill({ starCriteria: broken })] }))).not.toEqual([]);
    }
  });
});

describe("the module fields of a unit (FR-001, FR-005, FR-030, FR-031, FR-049)", () => {
  it("takes kind concept and procedure and nothing else", () => {
    for (const kind of ["concept", "procedure"]) expect(issuesOf(() => parseUnit({ ...goodUnit(), kind }))).toEqual([]);
    for (const kind of ["", "exam", undefined]) expect(issuesOf(() => parseUnit({ ...goodUnit(), kind }))).not.toEqual([]);
  });

  it.each([0, -1, 1.5, "1", undefined])("rejects the version %j", (version) => {
    expect(issuesOf(() => parseUnit({ ...goodUnit(), version }))).not.toEqual([]);
  });

  it("takes a predecessor id, the publisher merlin and an SPDX license", () => {
    expect(parseUnit({ ...goodUnit(), replaces: "old-unit" }).replaces).toBe("old-unit");
    expect(parseUnit(goodUnit()).replaces).toBeUndefined();
    expect(issuesOf(() => parseUnit({ ...goodUnit(), replaces: "" }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), publisher: "someone" }))).not.toEqual([]);
    expect(issuesOf(() => parseUnit({ ...goodUnit(), publisher: undefined }))).not.toEqual([]);
    for (const license of ["CC-BY-SA-4.0", "MIT", "CC0-1.0", "MIT OR Apache-2.0"]) expect(issuesOf(() => parseUnit({ ...goodUnit(), license }))).toEqual([]);
    for (const license of ["", "all rights reserved!", " ", undefined]) expect(issuesOf(() => parseUnit({ ...goodUnit(), license }))).not.toEqual([]);
  });

  it("needs exactly one theory step with the role rule (Ordnen)", () => {
    const unit = goodUnit();
    const theory = unit.phases[1] as { kind: string; steps: { id: string; text: string; role?: string }[] };
    const withSteps = (steps: unknown[]) => ({ ...unit, phases: [unit.phases[0], { ...theory, steps }, ...unit.phases.slice(2)] });
    const withoutRule = theory.steps.filter((step) => step.role !== "rule");
    const second = { id: "t5", text: "Noch ein Merksatz.", role: "rule" };
    expect(issuesOf(() => parseUnit(withSteps(theory.steps)))).toEqual([]);
    expect(issuesOf(() => parseUnit(withSteps(withoutRule))).join("\n")).toContain("exactly one step with the role rule");
    expect(issuesOf(() => parseUnit(withSteps([...theory.steps, second]))).join("\n")).toContain("exactly one step with the role rule");
  });
});

// ---------------------------------------------------------------- offline

describe("the validation library works without a network (FR-019)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("validates and rejects with every network interface of the runtime blocked", () => {
    const blocked = () => {
      throw new Error("network used");
    };
    vi.stubGlobal("fetch", blocked);
    vi.stubGlobal("XMLHttpRequest", blocked);
    vi.stubGlobal("WebSocket", blocked);
    vi.stubGlobal("EventSource", blocked);
    expect(parseUnit(goodUnit()).id).toBe("normalparabel-verschieben");
    expect(parseTopic(goodTopic()).skills).toHaveLength(2);
    expect(parseTaskType(goodTaskType()).id).toBe("scheitelpunkt-ablesen");
    expect(issuesOf(() => parseUnit({ ...goodUnit(), phases: [] }))).not.toEqual([]);
  });
});
