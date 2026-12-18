import { describe, expect, it } from "vitest";
import { problemsOfScenes, sceneOfStep } from "~/content/sceneRefs";
import { parse } from "~/lib/checker/parse";
import { mathOf } from "~/lib/formula/segments";
import { stateAt } from "~/lib/scene/throw";
import { modelOf, throwContract } from "~/lib/scene/throwScene";
import { floatLine } from "~~/tests/helpers/floatLine";
import { unit } from "./unit";

/**
 * The free kick of the unit and the scene must tell the same story (FR-004, FR-040): the numbers the
 * student calculates with, read from the text of the unit, are the numbers the scene shows. The
 * scene works them out from the height of release, the highest point, the distance and the height
 * of the target (app/lib/scene); the text gives its parabola as a term. Both are compared here, each
 * computed on its own.
 */
const step = (id: string) => unit.phases[1].steps.find((candidate) => candidate.id === id);
const wurf = unit.contexts.find((context) => context.id === "wurf");
const sceneRef = unit.intro.scene;

/** The solutions of an equation in x the text of the unit writes, worked out with floating point numbers. */
function rootsOfFormula(formula: string): number[] {
  const parsed = parse(formula, { variables: ["x"] });
  if (parsed.kind === "unreadable") throw new Error(`not readable: ${formula}`);
  const line = floatLine(parsed, {});
  if (line.kind !== "roots" || line.roots === "all") throw new Error(`no roots: ${formula}`);
  return [...line.roots].sort((left, right) => left - right);
}

/** The equation in x with the decimal parabola of the text and a height on the right: the first formula of a text that has `x^2` and a comma-number. */
const decimalEquation = (text: string): string => {
  const found = mathOf(text).find((formula) => formula.includes("0,025x^2") && /= *-?[\d,]+$/.test(formula) && !formula.startsWith("y"));
  if (!found) throw new Error(`no equation with the path in: ${text}`);
  return found;
};

/** The parabola of the scene as the model works it out: y = a (x - xs)² + ys, and where it has the height `h`. */
function sceneRoots(h: number): number[] {
  const model = modelOf(sceneRef?.params ?? {}, sceneRef?.view);
  if (!model) throw new Error("the scene has no model");
  const { a, xs, ys } = model.solution;
  const spread = Math.sqrt((h - ys) / a);
  return Number.isNaN(spread) ? [] : spread === 0 ? [xs] : [xs - spread, xs + spread];
}

describe("the scene of the unit", () => {
  it("is shown in the intro and at the context, the same kick, and the content gate accepts it", () => {
    expect(sceneRef).toMatchObject({ id: "throw", view: "freekick" });
    expect(wurf?.scene).toEqual(sceneRef);
    expect(problemsOfScenes([unit])).toEqual([]);
  });

  it("has the kick of the text: the ball starts on the ground, the highest point is 3.6 m, and it goes over the wall and into the goal", () => {
    const model = modelOf(sceneRef?.params ?? {}, sceneRef?.view);
    if (!model) throw new Error("no model");
    expect(model.values.h0).toBe(0);
    expect(model.solution.a).toBeCloseTo(-0.025, 12);
    expect(model.solution.xs).toBeCloseTo(12, 12);
    expect(model.solution.ys).toBeCloseTo(3.6, 12);
    expect(stateAt(model.setup, throwContract.time.end).verdict?.outcome).toBe("hit");
  });

  it("lands where the text says: the zeros of the scene are the solutions of the equation of the text (y = 0)", () => {
    const text = decimalEquation(step("ziel")?.text ?? "");
    expect(text).toMatch(/= *0$/);
    const [first = Number.NaN, second = Number.NaN] = rootsOfFormula(text);
    const [zero1 = Number.NaN, zero2 = Number.NaN] = sceneRoots(0);
    expect(first).toBeCloseTo(zero1, 9);
    expect(second).toBeCloseTo(zero2, 9);
    expect(second).toBeCloseTo(24, 9);
  });

  it("is 2 m high where the text says: the solutions of the equation of the height are those of the scene, and one of them is the goal at 20 m", () => {
    const text = decimalEquation(step("hoehe")?.text ?? "");
    expect(text).toMatch(/= *2$/);
    const roots = rootsOfFormula(text);
    const fromScene = sceneRoots(2);
    expect(roots).toHaveLength(2);
    roots.forEach((root, index) => expect(root).toBeCloseTo(fromScene[index] ?? Number.NaN, 9));
    expect(roots[1]).toBeCloseTo(sceneRef?.params.distance ?? Number.NaN, 9);
    expect(sceneRef?.params.targetHeight).toBe(2);
  });

  it("has one solution at the highest point and none above it, as the text says", () => {
    const text = step("hoechster-punkt")?.text ?? "";
    const peak = sceneRoots(3.6);
    expect(peak).toHaveLength(1);
    expect(peak[0]).toBeCloseTo(12, 9);
    expect(sceneRoots(4)).toEqual([]);
    expect(text).toContain("$x^2 - 24x + 144 = 0$");
    expect(rootsOfFormula("x^2 - 24x + 144 = 0")).toEqual([12]);
    expect(rootsOfFormula("x^2 - 24x + 160 = 0")).toEqual([]);
  });

  it("is shown for the steps that name the kick, and not for the ones without the context", () => {
    for (const id of ["ziel", "ausklammern", "hoehe", "hoechster-punkt"]) {
      const found = step(id);
      expect(found && sceneOfStep(unit, found), id).toEqual(sceneRef);
    }
    for (const id of ["rein-quadratisch", "p-q-formel", "allgemein"]) {
      const found = step(id);
      expect(found && sceneOfStep(unit, found), id).toBeUndefined();
    }
  });
});

describe("the sizes of the context and where they come from", () => {
  it("names the rules of football as the source of the sizes, with a date, and gives only checked sizes as values (FR-004)", () => {
    expect(wurf?.source?.title).toMatch(/IFAB/);
    expect(wurf?.source?.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(wurf?.values).toEqual({ goalHeight: 2.44, wallDistance: 9.15 });
  });

  it("says in the text that the distance is a rough one, and keeps what the model leaves out for the review pages (DESIGN.md section 12)", () => {
    expect(wurf?.scenario).toMatch(/angenommen|ungefähr|etwa/);
    expect(wurf?.scenario).not.toMatch(/Luftwiderstand|Punkt/);
    expect(wurf?.assumptions).toMatch(/Luftwiderstand/);
    expect(wurf?.assumptions).toMatch(/Punkt/);
  });

  it("ends the intro with a question the unit answers, and keeps the signs that come later out of it (FR-039)", () => {
    expect(unit.intro.hook.trim().endsWith("?")).toBe(true);
    const intro = [unit.intro.hook, ...unit.intro.goals, unit.intro.prior ?? ""].join("\n");
    expect(intro).not.toMatch(/(?<![\p{L}\d])[pqdeD](?![\p{L}\d])/u);
  });

  it("gives an application question that shows the scene with other values, and an example answer that agrees with it", () => {
    const { question, answer, scene } = unit.application;
    expect(question.length).toBeGreaterThan(40);
    expect(scene).toMatchObject({ id: "throw", view: "freethrow" });
    expect(problemsOfScenes([unit])).toEqual([]);
    const model = modelOf(scene?.params ?? {}, scene?.view);
    if (!model) throw new Error("no model");
    const { a, xs } = model.solution;
    const spread = Math.sqrt((model.setup.gate.yHigh - model.solution.ys) / a);
    const [near, far] = [xs - spread, xs + spread];
    const numbers = mathOf(answer).filter((formula) => /^x₁ = |^x₂ = /.test(formula)).map((formula) => Number(formula.split("=")[1]?.trim().replace(",", ".")));
    expect(numbers).toHaveLength(2);
    expect(numbers[0]).toBeCloseTo(near, 0);
    expect(Math.abs((numbers[0] ?? 0) - near)).toBeLessThan(0.05);
    expect(Math.abs((numbers[1] ?? 0) - far)).toBeLessThan(0.05);
    expect(model.setup.gate.yHigh).toBe(3.05);
  });
});
