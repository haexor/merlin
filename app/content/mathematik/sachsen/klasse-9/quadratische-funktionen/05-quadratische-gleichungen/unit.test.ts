import { describe, expect, it } from "vitest";
import { taskTypeIdsOf } from "~/content/gate";
import { parseTopic, parseUnit, type TheoryStep } from "~/content/schema";
import { compareTerms } from "~/lib/checker/equal";
import { parse } from "~/lib/checker/parse";
import { mathOf } from "~/lib/formula/segments";
import { SHIFT_RANGE } from "~/lib/parabola/explore";
import { generate } from "~/lib/tasks/generate";
import { topic } from "../topic";
import { taskTypes } from "./tasks";
import { unit } from "./unit";

const VARIABLES = ["x", "x1", "x2", "y", "p", "q", "D", "L", "a", "b", "c", "d", "e"];
const FORBIDDEN = /falsch|Fehler|schlecht|dumm|leicht|einfach|klug|schlau|talentiert|begabt/i;
/** Inequalities such as `D < 0` are statements about a number; the checker reads equations, terms and sets, not these. */
const COMPARISON = /[<>≤≥]/;

/** Every piece of text the student reads in the unit, with where it is. */
function texts(): { where: string; text: string }[] {
  const [activation, theory, example] = unit.phases;
  return [
    { where: "intro.hook", text: unit.intro.hook },
    ...unit.intro.goals.map((text, index) => ({ where: `intro.goals.${index}`, text })),
    { where: "application.question", text: unit.application.question },
    { where: "application.answer", text: unit.application.answer },
    { where: "activation.prompt", text: activation.prompt },
    { where: "activation.reveal", text: activation.reveal ?? "" },
    ...theory.steps.flatMap((step) => [
      { where: `theory.${step.id}`, text: step.text },
      { where: `theory.${step.id}.formula`, text: step.formula ?? "" },
      { where: `theory.${step.id}.challenge`, text: step.exploration?.challenge ?? "" },
    ]),
    ...example.lines.flatMap((line, index) => [
      { where: `example.${index}.text`, text: line.text },
      { where: `example.${index}.reason`, text: line.reason },
    ]),
    ...unit.contexts.map((context) => ({ where: `context.${context.id}`, text: context.scenario })),
  ];
}

describe("the unit Quadratische Gleichungen", () => {
  it("keeps the content format, as a unit and as a topic", () => {
    expect(() => parseUnit(unit)).not.toThrow();
    expect(() => parseTopic(topic)).not.toThrow();
  });

  it("has one learning goal that the topic knows, in the fifth area, and a duration of 10 to 20 minutes (FR-001)", () => {
    const area = topic.areas.find((candidate) => candidate.goals.some((goal) => goal.id === unit.goalId));
    expect(area?.order).toBe(5);
    expect(unit.estimatedMinutes).toBeGreaterThanOrEqual(10);
    expect(unit.estimatedMinutes).toBeLessThanOrEqual(20);
  });

  it("stays unreleased until an adult has read the explanations", () => {
    expect(unit.released).toBe(false);
  });

  it("has the six phases in order (FR-002)", () => {
    expect(unit.phases.map((phase) => phase.kind)).toEqual(["activation", "theory", "workedExample", "guidedPractice", "freePractice", "finalRecall"]);
  });

  it("has exactly one step with the changeable representation, within the range of the sliders, and it gives a task to try with the two sliders (FR-003)", () => {
    const steps = unit.phases[1].steps.filter((step) => step.exploration !== undefined);
    expect(steps).toHaveLength(1);
    const exploration = steps[0]?.exploration;
    expect(exploration?.kind).toBe("parabola");
    expect(exploration?.challenge.length).toBeGreaterThan(20);
    for (const value of Object.values(exploration?.initial ?? {})) expect(Math.abs(value)).toBeLessThanOrEqual(SHIFT_RANGE.max);
  });

  it("makes the task one the picture settles: a parabola with the zeros 1 and 5 and its lowest point 4 below the axis has the vertex S(3 | -4)", () => {
    const exploration = unit.phases[1].steps.find((step) => step.exploration)?.exploration;
    // y = (x + d)^2 + e with d = -3 and e = -4: the zeros are -d ± sqrt(-e) = 3 ± 2.
    expect(exploration?.initial).toEqual({ d: -3, e: -4 });
    expect(exploration?.challenge).toContain("$x = 1$");
    expect(exploration?.challenge).toContain("$x = 5$");
    expect(exploration?.challenge).toContain("4 Einheiten");
  });

  it("shows the same idea in two contexts and in the abstract, and every context is used (FR-004)", () => {
    const steps: readonly TheoryStep[] = unit.phases[1].steps;
    expect(unit.contexts.length).toBeGreaterThanOrEqual(2);
    for (const context of unit.contexts) expect(steps.some((step) => step.contextId === context.id)).toBe(true);
    expect(steps.filter((step) => step.abstract === true)).toHaveLength(1);
    expect(steps.some((step) => step.contextId === undefined && step.abstract !== true)).toBe(true);
  });

  it("carries the unit by one realistic context, a free kick, from the first question on (FR-004)", () => {
    const wurf = unit.contexts.find((context) => context.id === "wurf");
    expect(wurf?.scenario).toContain("Freistoß");
    expect(unit.intro.hook).toContain("Freistoß");
    expect(unit.phases[0].prompt).toContain("y = -0,025x^2 + 0,6x");
    expect(unit.phases[1].steps.filter((step) => step.contextId === "wurf").length).toBeGreaterThanOrEqual(2);
  });

  it("gives each theory step one thought, short enough to read at once", () => {
    for (const step of unit.phases[1].steps) {
      expect(step.text.length, step.id).toBeLessThanOrEqual(420);
      expect(step.text.split("\n").length, step.id).toBeLessThanOrEqual(2);
    }
  });

  it("uses the notation of the notes and names the other names where they occur (FR-006)", () => {
    const all = texts().map((item) => item.text).join("\n");
    expect(all).toContain("$D = (p/2)^2 - q$");
    expect(all).toContain("$x₁ = -p/2 + √D$");
    expect(all).toContain("$x₂ = -p/2 - √D$");
    expect(all).toContain("$L = {");
    expect(all).toContain("quadratische Gleichung");
    expect(all).toContain("Lösungsmenge");
    expect(all).toContain("p-q-Formel");
    expect(all).toContain("Diskriminante");
    expect(all).toContain("abc-Formel");
    expect(all).toContain("Mitternachtsformel");
  });

  it("states the cases of the discriminant right: D < 0 gives no solution, D = 0 one, D > 0 two, and never 'D ≤ 0' for no solution (FR-025)", () => {
    const all = texts().map((item) => item.text).join("\n");
    expect(all).toMatch(/\$D < 0\$/);
    expect(all).toMatch(/\$D = 0\$/);
    expect(all).toMatch(/\$D > 0\$/);
    expect(all).not.toMatch(/D ≤ 0|D \\le 0|D <= 0/);
    const step = unit.phases[1].steps.find((candidate) => candidate.id === "diskriminante")?.text ?? "";
    expect(step.indexOf("$D > 0$")).toBeLessThan(step.indexOf("$D = 0$"));
    expect(step.indexOf("$D = 0$")).toBeLessThan(step.indexOf("$D < 0$"));
    expect(step.slice(step.indexOf("$D = 0$"), step.indexOf("$D < 0$"))).toMatch(/genau eine/);
    expect(step.slice(step.indexOf("$D < 0$"))).toMatch(/keine/);
  });

  it("writes every formula so that the checker's parser can read it, except the comparisons", () => {
    let checked = 0;
    for (const { where, text } of texts()) {
      for (const formula of mathOf(text).filter((candidate) => !COMPARISON.test(candidate))) {
        expect(parse(formula, { variables: VARIABLES }).kind, `${where}: ${formula}`).not.toBe("unreadable");
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(30);
  });

  it("states only true equations where a formula has no variable", () => {
    let checked = 0;
    for (const { where, text } of texts()) {
      for (const formula of mathOf(text).filter((candidate) => !COMPARISON.test(candidate))) {
        const parsed = parse(formula, { variables: [] });
        if (parsed.kind !== "equation") continue;
        checked += 1;
        expect(compareTerms(parsed.left, parsed.right), `${where}: ${formula}`).toBe("equal");
      }
    }
    expect(checked).toBeGreaterThanOrEqual(2);
  });

  it("has a worked example whose lines each give a reason, and that ends with a check (FR-002)", () => {
    const example = unit.phases[2];
    expect(example.lines.length).toBeGreaterThanOrEqual(5);
    for (const line of example.lines) expect(line.reason.length).toBeGreaterThan(15);
    expect(example.lines.at(-1)?.text).toContain("Probe");
  });

  it("uses only task types that exist, of its own goal, and the final recall needs fewer than all of them", () => {
    const existing = new Set(taskTypes.map((type) => type.id));
    for (const id of taskTypeIdsOf(unit)) expect(existing.has(id), id).toBe(true);
    for (const type of taskTypes) expect(type.goalId).toBe(unit.goalId);
    const recall = unit.phases[5];
    expect(recall.requiredCorrect).toBeLessThan(recall.taskTypeIds.length);
  });

  it("leaves lines empty in the guided practice for every task with a solution path, and uses the paths in the free practice and the final recall too (FR-037)", () => {
    const byId = new Map(taskTypes.map((type) => [type.id, type]));
    const guided = unit.phases[3].taskTypeIds.map((id) => byId.get(id));
    expect(guided.some((type) => type?.answerForm === "path")).toBe(true);
    for (const type of guided) {
      if (type?.answerForm !== "path") continue;
      for (const seed of [1, 2, 3, 4, 5]) expect(type.solve(generate(type, seed)).path?.gaps?.length ?? 0, type.id).toBeGreaterThanOrEqual(1);
    }
    expect(unit.phases[4].taskTypeIds.some((id) => byId.get(id)?.answerForm === "path")).toBe(true);
    expect(unit.phases[5].taskTypeIds.some((id) => byId.get(id)?.answerForm === "path")).toBe(true);
  });

  it("covers the special cases, the p-q formula and the discriminant, and the free practice mixes them (FR-025)", () => {
    const ids = new Set(taskTypeIdsOf(unit));
    for (const id of ["quadgl-rein", "quadgl-ausklammern", "quadgl-pq-formel", "quadgl-pq-werte", "quadgl-anzahl-loesungen", "quadgl-beet"]) expect(ids.has(id), id).toBe(true);
    expect(unit.phases[4].taskTypeIds.length).toBeGreaterThanOrEqual(3);
  });

  it("speaks neutrally: no judgement of the person, no 'falsch' or 'Fehler' in what the student reads (FR-011)", () => {
    for (const { where, text } of texts()) expect(text, where).not.toMatch(FORBIDDEN);
  });

  it("has no decorative detail: a context says only what the mathematics needs (FR-004)", () => {
    for (const context of unit.contexts) expect(context.scenario.length, context.id).toBeLessThanOrEqual(220);
  });
});
