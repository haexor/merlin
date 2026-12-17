import { describe, expect, it } from "vitest";
import de from "~/i18n/locales/de.json";
import en from "~/i18n/locales/en.json";
import { paramProblems, parseScene, SceneContractError } from "./contract";
import { scenes } from "./registry";

/**
 * The scene contract (docs/research/03-visualisierung.md section 11, task T118). The fixture is a
 * pendulum on purpose: the contract knows no subject, so a scene of any subject must fit it.
 */

type Tree = { [key: string]: string | Tree };
const lookup = (tree: Tree, key: string): string | Tree | undefined =>
  key.split(".").reduce<string | Tree | undefined>((node, part) => (typeof node === "object" ? node[part] : undefined), tree);

const good = () => ({
  id: "pendulum",
  version: 1,
  kind: "simulation",
  subject: "physics",
  purpose: "Shows that the swing of a pendulum depends on its length and not on its mass.",
  params: [
    { name: "length", unit: "m", min: 0.5, max: 2, step: 0.1, default: 1, labelKey: "scene.pendulum.length", steerable: true },
    { name: "mass", unit: "kg", min: 1, max: 5, step: 1, default: 2, labelKey: "scene.pendulum.mass", steerable: false },
  ],
  views: [{ id: "short", labelKey: "scene.pendulum.view", values: { length: 0.5 }, steer: ["length"] }],
  time: { start: 0, end: 6, unit: "s", defaultDuration: 12, speeds: [0.5, 1, 2] },
  steps: [
    { id: "release", at: 0, textKey: "scene.pendulum.release" },
    { id: "swing", at: 3, textKey: "scene.pendulum.swing" },
  ],
  endState: 6,
  stage: { width: 320, height: 160, world: { xMin: -2, xMax: 2, yMin: -1, yMax: 1 }, axes: false },
  actors: [{ id: "bob", symbol: "ball", role: "chart-1" }],
  a11y: { titleKey: "scene.pendulum.title", summaryKey: "scene.pendulum.summary", stepKeys: ["scene.pendulum.releaseA11y", "scene.pendulum.swingA11y"] },
  tests: [{ params: { length: 1 }, t: 0, expected: { angle: 0.3 }, tolerance: 1e-9 }],
  provenance: { sources: [{ id: "own", title: "Own work", retrieved: "2026-12-17" }], symbols: ["ball"] },
  i18n: [
    "scene.pendulum.length", "scene.pendulum.mass", "scene.pendulum.view", "scene.pendulum.release", "scene.pendulum.swing",
    "scene.pendulum.title", "scene.pendulum.summary", "scene.pendulum.releaseA11y", "scene.pendulum.swingA11y",
  ],
});

/** What `parseScene` says about a change of the good scene. */
const issuesOf = (change: (scene: ReturnType<typeof good>) => unknown): string[] => {
  try {
    parseScene(change(good()));
  } catch (error) {
    if (error instanceof SceneContractError) return [...error.issues];
    throw error;
  }
  return [];
};

describe("the scene contract", () => {
  it("accepts a complete scene of any subject", () => {
    expect(parseScene(good()).id).toBe("pendulum");
  });

  it("makes steps optional", () => {
    const scene = good();
    const { steps: _steps, ...rest } = scene;
    expect(parseScene({ ...rest, a11y: { ...scene.a11y, stepKeys: [] }, i18n: scene.i18n.filter((key) => !/release|swing/.test(key)) }).steps).toBeUndefined();
  });

  it("requires a purpose that is not empty: no purpose, no motion (FR-004)", () => {
    expect(issuesOf(({ purpose: _purpose, ...rest }) => rest).join("\n")).toMatch(/purpose/);
    expect(issuesOf((scene) => ({ ...scene, purpose: "" })).join("\n")).toMatch(/purpose/);
    expect(issuesOf((scene) => ({ ...scene, purpose: "   " })).join("\n")).toMatch(/purpose/);
  });

  it("knows the four kinds of scene and no other", () => {
    for (const kind of ["simulation", "process", "narrative", "illustration"]) expect(issuesOf((scene) => ({ ...scene, kind }))).toEqual([]);
    expect(issuesOf((scene) => ({ ...scene, kind: "game" })).join("\n")).toMatch(/kind/);
  });

  it("keeps the end state inside the time domain, and the domain in order", () => {
    expect(issuesOf((scene) => ({ ...scene, endState: 7 })).join("\n")).toMatch(/endState/);
    expect(issuesOf((scene) => ({ ...scene, endState: -1 })).join("\n")).toMatch(/endState/);
    expect(issuesOf((scene) => ({ ...scene, time: { ...scene.time, end: 0 } })).join("\n")).toMatch(/time/);
  });

  it("wants a duration, and speeds that include the normal one", () => {
    expect(issuesOf((scene) => ({ ...scene, time: { ...scene.time, defaultDuration: 0 } })).join("\n")).toMatch(/defaultDuration/);
    expect(issuesOf((scene) => ({ ...scene, time: { ...scene.time, speeds: [0.5, 2] } })).join("\n")).toMatch(/speeds/);
    expect(issuesOf((scene) => ({ ...scene, time: { ...scene.time, speeds: [] } })).join("\n")).toMatch(/speeds/);
  });

  it("checks every parameter range: order, step, default and a name", () => {
    const param = (change: Record<string, unknown>) => (scene: ReturnType<typeof good>) => ({ ...scene, params: [{ ...scene.params[0], ...change }, scene.params[1]] });
    expect(issuesOf(param({ min: 3 })).join("\n")).toMatch(/params\.0/);
    expect(issuesOf(param({ step: 0 })).join("\n")).toMatch(/params\.0/);
    expect(issuesOf(param({ default: 9 })).join("\n")).toMatch(/params\.0/);
    expect(issuesOf(param({ name: " " })).join("\n")).toMatch(/params\.0/);
  });

  it("wants different parameter names and a view that names only steerable parameters", () => {
    expect(issuesOf((scene) => ({ ...scene, params: [scene.params[0], { ...scene.params[1], name: "length" }] })).join("\n")).toMatch(/different/);
    expect(issuesOf((scene) => ({ ...scene, views: [{ ...scene.views[0], steer: ["mass"] }] })).join("\n")).toMatch(/mass/);
    expect(issuesOf((scene) => ({ ...scene, views: [{ ...scene.views[0], values: { length: 5 } }] })).join("\n")).toMatch(/length/);
  });

  it("puts the steps inside the time domain, in order", () => {
    expect(issuesOf((scene) => ({ ...scene, steps: [{ ...scene.steps[0], at: 9 }, scene.steps[1]] })).join("\n")).toMatch(/steps/);
    expect(issuesOf((scene) => ({ ...scene, steps: [scene.steps[1], scene.steps[0]] })).join("\n")).toMatch(/steps/);
  });

  it("has a short description and a text for every step in a11y", () => {
    expect(issuesOf((scene) => ({ ...scene, a11y: { titleKey: scene.a11y.titleKey, stepKeys: scene.a11y.stepKeys } })).join("\n")).toMatch(/a11y/);
    expect(issuesOf((scene) => ({ ...scene, a11y: { ...scene.a11y, stepKeys: ["scene.pendulum.releaseA11y"] } })).join("\n")).toMatch(/a11y/);
  });

  it("lists every text key it uses in i18n", () => {
    expect(issuesOf((scene) => ({ ...scene, i18n: scene.i18n.filter((key) => key !== "scene.pendulum.summary") })).join("\n")).toMatch(/scene\.pendulum\.summary/);
    expect(issuesOf((scene) => ({ ...scene, i18n: scene.i18n.filter((key) => key !== "scene.pendulum.view") })).join("\n")).toMatch(/scene\.pendulum\.view/);
  });

  it("names a source with a retrieval date, and has provenance for every symbol it draws", () => {
    expect(issuesOf((scene) => ({ ...scene, provenance: { ...scene.provenance, symbols: [] } })).join("\n")).toMatch(/ball/);
    expect(issuesOf((scene) => ({ ...scene, provenance: { ...scene.provenance, sources: [{ id: "own", title: "Own work" }] } })).join("\n")).toMatch(/retrieved/);
    expect(issuesOf((scene) => ({ ...scene, provenance: { ...scene.provenance, sources: [{ id: "own", title: "Own work", retrieved: "yesterday" }] } })).join("\n")).toMatch(/retrieved/);
  });

  it("keeps the stage in proportion: one scale for both axes, so a circle stays a circle", () => {
    expect(issuesOf((scene) => ({ ...scene, stage: { ...scene.stage, height: 320 } })).join("\n")).toMatch(/stage/);
    expect(issuesOf((scene) => ({ ...scene, stage: { ...scene.stage, world: { ...scene.stage.world, xMax: -3 } } })).join("\n")).toMatch(/stage/);
  });

  it("lets a view bring its own stage, which keeps the proportions as well", () => {
    const stage = { width: 320, height: 160, world: { xMin: 0, xMax: 4, yMin: 0, yMax: 2 }, axes: true };
    expect(issuesOf((scene) => ({ ...scene, views: [{ ...scene.views[0], stage }] }))).toEqual([]);
    expect(issuesOf((scene) => ({ ...scene, views: [{ ...scene.views[0], stage: { ...stage, height: 40 } }] })).join("\n")).toMatch(/views\.0\.stage/);
  });

  it("wants test points with a tolerance", () => {
    expect(issuesOf((scene) => ({ ...scene, tests: [{ params: {}, t: 0, expected: {} }] })).join("\n")).toMatch(/tests/);
  });

  it("says where each problem is", () => {
    expect(issuesOf((scene) => ({ ...scene, version: 0, purpose: "" })).length).toBeGreaterThanOrEqual(2);
  });
});

describe("the parameters of a scene", () => {
  const scene = parseScene(good());

  it("takes values inside the ranges", () => {
    expect(paramProblems(scene, { length: 1.5 })).toEqual([]);
    expect(paramProblems(scene, {})).toEqual([]);
  });

  it("names a value outside its range, a parameter the scene does not have, and a value that is not a number", () => {
    expect(paramProblems(scene, { length: 3 }).join("\n")).toMatch(/length.*3/);
    expect(paramProblems(scene, { height: 1 }).join("\n")).toMatch(/height/);
    expect(paramProblems(scene, { length: Number.NaN }).join("\n")).toMatch(/length/);
  });

  it("names a view the scene does not have", () => {
    expect(paramProblems(scene, {}, "unknown").join("\n")).toMatch(/unknown/);
    expect(paramProblems(scene, {}, "short")).toEqual([]);
  });

  it("holds a value to the range of the view when the view narrows it", () => {
    const narrowed = parseScene({ ...good(), views: [{ id: "short", labelKey: "scene.pendulum.view", values: { length: 0.5 }, steer: ["length"], ranges: { length: { min: 0.5, max: 1 } } }] });
    expect(paramProblems(narrowed, { length: 1.5 }, "short").join("\n")).toMatch(/length/);
    expect(paramProblems(narrowed, { length: 0.8 }, "short")).toEqual([]);
  });
});

describe("the scenes of the app", () => {
  it("has at least one scene, and a different id for each", () => {
    expect(scenes.length).toBeGreaterThanOrEqual(1);
    expect(new Set(scenes.map((entry) => entry.contract.id)).size).toBe(scenes.length);
  });

  for (const entry of scenes) {
    describe(entry.contract.id, () => {
      it("keeps the contract", () => {
        expect(() => parseScene(entry.contract)).not.toThrow();
      });

      it("has every text in German and in English", () => {
        const missing = entry.contract.i18n.flatMap((key) =>
          [["de", de], ["en", en]].flatMap(([name, tree]) => {
            const text = lookup(tree as Tree, key);
            return typeof text === "string" && text.trim() !== "" ? [] : [`${name}: ${key}`];
          }),
        );
        expect(missing).toEqual([]);
      });

      it("has the model give the test points of its contract", () => {
        for (const point of entry.contract.tests) {
          const state = entry.probe(point.params, point.t, point.view);
          for (const [name, value] of Object.entries(point.expected)) {
            expect(state[name], `${name} at t = ${point.t}`).toBeCloseTo(value, Math.max(0, Math.round(-Math.log10(point.tolerance))));
          }
        }
      });

      it("shows the end state inside its time domain, with a result", () => {
        expect(entry.contract.endState).toBeGreaterThanOrEqual(entry.contract.time.start);
        expect(entry.contract.endState).toBeLessThanOrEqual(entry.contract.time.end);
      });
    });
  }
});
