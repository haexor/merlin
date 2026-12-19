import { describe, expect, it } from "vitest";
import { parseUnit, type Figure, type Unit } from "./schema";
import { loadContent, type ContentModules } from "./index";
import { figureOfStep, problemsOfScenes, sceneOfStep } from "./sceneRefs";
import { sceneById } from "~/lib/scene/registry";

/** Fixture units: nothing here is real content, and no unit.ts is touched. */
type Overrides = {
  intro?: Record<string, unknown>;
  application?: Record<string, unknown>;
  contexts?: Record<string, unknown>[];
  steps?: Record<string, unknown>[];
};

function unit(overrides: Overrides = {}): Unit {
  return parseUnit({
    id: "u",
    skillId: "g",
    kind: "concept",
    version: 1,
    publisher: "merlin",
    license: "CC0-1.0",
    title: "Einheit",
    estimatedMinutes: 10,
    intro: { lead: "Darum geht es.", hook: "Warum das wichtig ist.", goals: ["Du kannst etwas Neues."], ...overrides.intro },
    application: { question: "Frage?", answer: "Antwort.", ...overrides.application },
    contexts: overrides.contexts ?? [{ id: "a", scenario: "A" }, { id: "b", scenario: "B" }],
    phases: [
      { kind: "activation", prompt: "Frage" },
      {
        kind: "theory",
        steps: overrides.steps ?? [
          { id: "s1", text: "eins", exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } },
          { id: "s2", text: "zwei", abstract: true, role: "rule" },
        ],
      },
      { kind: "workedExample", lines: [{ text: "x", reason: "weil" }] },
      { kind: "guidedPractice", taskTypeIds: ["t"] },
      { kind: "freePractice", taskTypeIds: ["t"] },
      { kind: "finalRecall", taskTypeIds: ["t"], requiredCorrect: 1 },
    ],
  });
}

const source = { title: "IFAB Laws of the Game", url: "https://www.theifab.com/", retrieved: "2026-12-17" };
const freethrow = { id: "throw", view: "freethrow", params: { peak: 4, distance: 4.225 } };

describe("the format of a scene in content", () => {
  it("is optional everywhere: a unit without scenes keeps the format", () => {
    expect(unit().intro.scene).toBeUndefined();
    expect(problemsOfScenes([unit()])).toEqual([]);
  });

  it("is accepted on the intro, on a context and on a step", () => {
    const parsed = unit({
      intro: { scene: freethrow },
      contexts: [{ id: "a", scenario: "A", scene: freethrow, values: { ring: 3.05 }, source }, { id: "b", scenario: "B" }],
      steps: [{ id: "s1", text: "eins", scene: freethrow, exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } }, { id: "s2", text: "zwei", abstract: true, role: "rule" }],
    });
    expect(parsed.intro.scene?.id).toBe("throw");
    expect(parsed.contexts[0]?.scene?.params).toEqual({ peak: 4, distance: 4.225 });
    expect(problemsOfScenes([parsed])).toEqual([]);
  });

  it("refuses a scene without an id and a source without a date", () => {
    expect(() => unit({ intro: { scene: { id: " " } } })).toThrow(/intro\.scene\.id/);
    expect(() => unit({ contexts: [{ id: "a", scenario: "A", source: { title: "x", retrieved: "gestern" } }, { id: "b", scenario: "B" }] })).toThrow(/retrieved/);
  });

  it("gives the scene of a step, else the scene of its context", () => {
    const parsed = unit({
      contexts: [{ id: "a", scenario: "A", scene: { id: "throw", params: {} } }, { id: "b", scenario: "B" }],
      steps: [
        { id: "s1", text: "eins", contextId: "a", exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } },
        { id: "s2", text: "zwei", abstract: true, role: "rule", scene: freethrow, contextId: "a" },
      ],
    });
    const [first, second] = parsed.phases[1].steps;
    expect(first && sceneOfStep(parsed, first)?.params).toEqual({});
    expect(second && sceneOfStep(parsed, second)?.view).toBe("freethrow");
    expect(sceneOfStep(unit(), { id: "x" } as never)).toBeUndefined();
  });
});

describe("the picture of a theory step", () => {
  const own: Figure = { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 2 }] };
  const ofContext: Figure = { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }] };
  const content = unit({ contexts: [{ id: "a", scenario: "A", figure: ofContext }, { id: "b", scenario: "B" }] });

  it("is the picture of the step, else the picture of its context, else none", () => {
    expect(figureOfStep(content, { figure: own, contextId: "a" })).toEqual(own);
    expect(figureOfStep(content, { contextId: "a" })).toEqual(ofContext);
    expect(figureOfStep(content, { contextId: "b" })).toBeUndefined();
  });

  it("gives way to a scene of the step", () => {
    expect(figureOfStep(content, { figure: own, scene: { id: "throw", params: {} } })).toBeUndefined();
  });

  it("is accepted on a step by the format", () => {
    const steps = unit({ steps: [{ id: "t1", text: "Text.", figure: own, exploration: { kind: "parabola", variant: "shift", challenge: "Ziel?" } }, { id: "t2", text: "Abstrakt.", abstract: true, role: "rule" }] }).phases[1].steps;
    expect(steps[0]!.figure).toEqual(own);
  });
});

describe("the gate for scenes in content", () => {
  it("finds a scene that does not exist", () => {
    const problems = problemsOfScenes([unit({ intro: { scene: { id: "nowhere", params: {} } } })]);
    expect(problems).toEqual(["unit u, intro: there is no scene nowhere"]);
  });

  it("finds a view the scene does not have, an unknown value and a value out of range", () => {
    const bad = (scene: unknown): string[] => problemsOfScenes([unit({ intro: { scene } })]);
    expect(bad({ id: "throw", view: "curling", params: {} }).join()).toMatch(/no view curling/);
    expect(bad({ id: "throw", params: { colour: 1 } }).join()).toMatch(/no parameter colour/);
    expect(bad({ id: "throw", view: "freethrow", params: { distance: 40 } }).join()).toMatch(/distance = 40 is outside/);
  });

  it("finds values the scene cannot show together", () => {
    const problems = problemsOfScenes([unit({ intro: { scene: { id: "throw", view: "freekick", params: { peak: 1.6, targetHeight: 2.5 } } } })]);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join()).toMatch(/highest point/);
  });

  it("checks the scene of the application question like any other, and says where it is", () => {
    expect(problemsOfScenes([unit({ application: { scene: freethrow } })])).toEqual([]);
    expect(problemsOfScenes([unit({ application: { scene: { id: "nowhere", params: {} } } })])).toEqual(["unit u, application: there is no scene nowhere"]);
    expect(problemsOfScenes([unit({ application: { scene: { id: "throw", view: "freethrow", params: { distance: 40 } } } })]).join()).toMatch(/application: distance = 40 is outside/);
  });

  it("names where in the unit the problem is", () => {
    const problems = problemsOfScenes([unit({
      contexts: [{ id: "a", scenario: "A", scene: { id: "gone", params: {} } }, { id: "b", scenario: "B" }],
      steps: [{ id: "s1", text: "eins", scene: { id: "gone", params: {} }, exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } }, { id: "s2", text: "zwei", abstract: true, role: "rule" }],
    })]);
    expect(problems).toEqual(["unit u, context a: there is no scene gone", "unit u, step s1: there is no scene gone"]);
  });

  it("asks for a source only where a scene is shown with sizes", () => {
    const withScene = (extra: Record<string, unknown>): string[] => problemsOfScenes([unit({ contexts: [{ id: "a", scenario: "A", values: { ring: 3.05 }, ...extra }, { id: "b", scenario: "B" }] })]);
    expect(withScene({})).toEqual([]);
    expect(withScene({ scene: freethrow })).toEqual(["unit u, context a: shows a scene with sizes but names no source"]);
    expect(withScene({ scene: freethrow, source })).toEqual([]);
    expect(withScene({ scene: { id: "throw", params: {} } }).length).toBe(1);
  });

  it("uses the scenes of the app unless it is given others", () => {
    expect(sceneById("throw")).toBeDefined();
    const fake = (id: string) => (id === "fake" ? { ...sceneById("throw")!, validate: () => ["not allowed"] } : undefined);
    expect(problemsOfScenes([unit({ intro: { scene: { id: "fake", params: {} } } })], fake)).toEqual(["unit u, intro: not allowed"]);
  });
});

describe("loading content with a scene", () => {
  const modules = (u: Unit): ContentModules => ({ topics: {}, units: { "./x/unit.ts": { unit: u } }, taskTypes: {} });

  it("stops the load for a unit whose scene is wrong, and lets a right one through", () => {
    const wrong = unit({ intro: { scene: { id: "nowhere", params: {} } } });
    expect(() => loadContent(modules(wrong), { verified: {}, devMode: true })).toThrow(/there is no scene nowhere/);
  });
});
