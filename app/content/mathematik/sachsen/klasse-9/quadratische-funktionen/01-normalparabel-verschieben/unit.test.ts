import { describe, expect, it } from "vitest";
import { parseTopic, parseUnit, type TheoryStep } from "~/content/schema";
import { taskTypeIdsOf } from "~/content/gate";
import { mathOf } from "~/lib/formula/segments";
import { parse } from "~/lib/checker/parse";
import { compareTerms } from "~/lib/checker/equal";
import { vertexOfTerm } from "~/lib/parabola/vertexTerm";
import { topic } from "../topic";
import { PLAN } from "./skatepark";
import { unit } from "./unit";
import { taskTypes } from "./tasks";

const VARIABLES = ["x", "y", "d", "e", "a"];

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

const skatepark = unit.contexts.find((context) => context.id === "skatepark");

describe("the context of the skatepark: sizes a hollow can have, and a scale that says so (FR-004)", () => {
  // y = x² on the plan: the hollow between the heights 0 and 1 is 2 units wide and 1 unit deep, and its slope at the rim is 2 per unit across.
  const width = 2 * PLAN.metresPerUnitX;
  const depth = 1 * PLAN.metresPerUnitY;
  const slopeAtRim = (2 * PLAN.metresPerUnitY) / PLAN.metresPerUnitX;

  it("makes the normal parabola a hollow that is 4 m wide and 1 m deep, with a slope at the rim of at most 50 degrees", () => {
    expect([width, depth]).toEqual([4, 1]);
    expect((Math.atan(slopeAtRim) * 180) / Math.PI).toBeLessThanOrEqual(50);
    expect(width).toBeGreaterThanOrEqual(3);
    expect(width).toBeLessThanOrEqual(8);
    expect(depth).toBeGreaterThanOrEqual(0.5);
    expect(depth).toBeLessThanOrEqual(2);
  });

  it("says the scale of the plan, the size of the half pipe, and that the sizes are assumed", () => {
    const scenario = skatepark?.scenario ?? "";
    expect(scenario).toContain(`waagerecht ${PLAN.metresPerUnitX} m`);
    expect(scenario).toContain(`senkrecht ${PLAN.metresPerUnitY} m`);
    expect(scenario).toContain(`${width} m breit`);
    expect(scenario).toContain(`${depth} m tief`);
    expect(scenario).toMatch(/nehmen an|angenommen/);
  });

  it("gives the shift in the example in units and in metres, and the metres agree with the scale", () => {
    const text = unit.phases[1].steps.find((step) => step.id === "skatepark-beispiel")?.text ?? "";
    const [units, metres] = [/(\d+) Einheiten \((\d+) m\) weiter rechts/.exec(text), /(\d+) Einheit \((\d+) m\) tiefer/.exec(text)];
    expect(units).not.toBeNull();
    expect(metres).not.toBeNull();
    expect(Number(units?.[2])).toBe(Number(units?.[1]) * PLAN.metresPerUnitX);
    expect(Number(metres?.[2])).toBe(Number(metres?.[1]) * PLAN.metresPerUnitY);
  });

  it("has an application whose example answer is the term of the hollow the question describes, worked out with the scale", () => {
    const { question, answer } = unit.application;
    const wanted = /(\d+) m weiter rechts und (\d+) m tiefer/.exec(question);
    expect(wanted).not.toBeNull();
    const vertex = { x: Number(wanted?.[1]) / PLAN.metresPerUnitX, y: -Number(wanted?.[2]) / PLAN.metresPerUnitY };
    const term = mathOf(answer).find((formula) => formula.startsWith("y = "))?.slice(4) ?? "";
    const parsed = parse(term, { variables: VARIABLES });
    expect(parsed.kind).toBe("expression");
    expect(parsed.kind === "expression" ? vertexOfTerm(parsed.expr) : undefined).toEqual(vertex);
  });

  it("starts with a question the unit answers, and keeps the signs that come later out of the intro (FR-039)", () => {
    expect(unit.intro.hook.trim().endsWith("?")).toBe(true);
    const intro = [unit.intro.hook, ...unit.intro.goals, unit.intro.prior ?? ""].join("\n");
    expect(intro).not.toMatch(/(?<![\p{L}\d])[pqdeD](?![\p{L}\d])/u);
  });

  it("shows no scene of the throw: its parabola opens downwards, this one upwards", () => {
    expect(unit.intro.scene).toBeUndefined();
    expect(unit.contexts.every((context) => context.scene === undefined)).toBe(true);
    expect(unit.phases[1].steps.every((step) => step.scene === undefined)).toBe(true);
  });
});

describe("the unit Normalparabel verschieben", () => {
  it("keeps the content format, as a unit and as a topic", () => {
    expect(() => parseUnit(unit)).not.toThrow();
    expect(() => parseTopic(topic)).not.toThrow();
  });

  it("has one learning goal that the topic knows, and a duration of 10 to 15 minutes (FR-001)", () => {
    const goals = topic.areas.flatMap((area) => area.goals.map((goal) => goal.id));
    expect(goals).toContain(unit.goalId);
    expect(unit.estimatedMinutes).toBeGreaterThanOrEqual(10);
    expect(unit.estimatedMinutes).toBeLessThanOrEqual(15);
  });

  it("stays unreleased until an adult has read the explanations", () => {
    expect(unit.released).toBe(false);
  });

  it("has the six phases in order (FR-002)", () => {
    expect(unit.phases.map((phase) => phase.kind)).toEqual(["activation", "theory", "workedExample", "guidedPractice", "freePractice", "finalRecall"]);
  });

  it("has a step with the changeable representation for e alone and one for d and e, each with a task to try (FR-003)", () => {
    const theory = unit.phases[1];
    const steps = theory.steps.filter((step) => step.exploration !== undefined);
    expect(steps.map((step) => step.exploration?.variant)).toEqual(["vertical", "shift"]);
    for (const step of steps) {
      expect(step.exploration?.kind).toBe("parabola");
      expect(step.exploration?.challenge.length).toBeGreaterThan(20);
    }
  });

  it("names in each task the vertex that the sliders have to show: with d = 3 and e = 1 the vertex is S(-3 | 1)", () => {
    for (const step of unit.phases[1].steps.filter((candidate) => candidate.exploration)) {
      const exploration = step.exploration;
      const { d, e } = { d: exploration?.initial.d ?? 0, e: exploration?.initial.e ?? 0 };
      expect(exploration?.challenge, step.id).toContain(`$S(${-d} | ${e})$`);
    }
  });

  it("shows the same idea in two contexts and in the abstract, and every context is used (FR-004)", () => {
    const steps: readonly TheoryStep[] = unit.phases[1].steps;
    expect(unit.contexts.length).toBeGreaterThanOrEqual(2);
    for (const context of unit.contexts) expect(steps.some((step) => step.contextId === context.id)).toBe(true);
    expect(steps.filter((step) => step.abstract === true)).toHaveLength(1);
    expect(steps.some((step) => step.contextId === undefined && step.abstract !== true)).toBe(true);
  });

  it("gives each theory step one thought, short enough to read at once", () => {
    for (const step of unit.phases[1].steps) {
      expect(step.text.length, step.id).toBeLessThanOrEqual(420);
      expect(step.text.split("\n").length, step.id).toBeLessThanOrEqual(2);
    }
  });

  it("uses the notation of the notes and names the other one (FR-006)", () => {
    const all = texts().map((item) => item.text).join("\n");
    expect(all).toContain("$S(-d | e)$");
    expect(all).toContain("$y = (x + d)^2 + e$");
    expect(all).toContain("Scheitelpunkt");
    expect(all).toContain("$y = (x - d)^2 + e$");
    expect(all).toContain("$S(d | e)$");
  });

  it("writes every formula so that the checker's parser can read it", () => {
    for (const { where, text } of texts()) {
      for (const formula of mathOf(text)) {
        expect(parse(formula, { variables: VARIABLES }).kind, `${where}: ${formula}`).not.toBe("unreadable");
      }
    }
  });

  it("states only true equations where a formula has no variable", () => {
    let checked = 0;
    for (const { where, text } of texts()) {
      for (const formula of mathOf(text)) {
        const parsed = parse(formula, { variables: [] });
        if (parsed.kind !== "equation") continue;
        checked += 1;
        expect(compareTerms(parsed.left, parsed.right), `${where}: ${formula}`).toBe("equal");
      }
    }
    expect(checked).toBeGreaterThanOrEqual(2);
  });

  it("has a worked example whose lines each give a reason (FR-002)", () => {
    const example = unit.phases[2];
    expect(example.lines.length).toBeGreaterThanOrEqual(4);
    for (const line of example.lines) expect(line.reason.length).toBeGreaterThan(15);
  });

  it("uses only task types that exist, and the final recall needs fewer than all of them", () => {
    const existing = new Set(taskTypes.map((type) => type.id));
    for (const id of taskTypeIdsOf(unit)) expect(existing.has(id), id).toBe(true);
    for (const type of taskTypes) expect(type.goalId).toBe(unit.goalId);
    const recall = unit.phases[5];
    expect(recall.requiredCorrect).toBeLessThan(recall.taskTypeIds.length);
  });

  it("speaks neutrally: no judgement of the person, no 'falsch' or 'Fehler' in what the student reads (FR-011)", () => {
    for (const { where, text } of texts()) expect(text, where).not.toMatch(/falsch|Fehler|schlecht|dumm|leicht|einfach|klug|schlau|talentiert|begabt/i);
  });

  it("has no decorative detail: a context says only what the mathematics needs (FR-004)", () => {
    for (const context of unit.contexts) expect(context.scenario.length, context.id).toBeLessThanOrEqual(220);
  });
});
