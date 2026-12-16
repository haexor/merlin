import { describe, expect, it } from "vitest";
import { parseTopic, parseUnit, type TheoryStep } from "~/content/schema";
import { taskTypeIdsOf } from "~/content/gate";
import { mathOf } from "~/lib/formula/segments";
import { parse } from "~/lib/checker/parse";
import { compareTerms } from "~/lib/checker/equal";
import { topic } from "../topic";
import { unit } from "./unit";
import { taskTypes } from "./tasks";

const VARIABLES = ["x", "y", "d", "e", "a"];

/** Every piece of text the student reads in the unit, with where it is. */
function texts(): { where: string; text: string }[] {
  const [activation, theory, example] = unit.phases;
  return [
    { where: "activation.prompt", text: activation.prompt },
    { where: "activation.reveal", text: activation.reveal ?? "" },
    ...theory.steps.flatMap((step) => [
      { where: `theory.${step.id}`, text: step.text },
      { where: `theory.${step.id}.prediction`, text: step.exploration?.predictionPrompt ?? "" },
    ]),
    ...example.lines.flatMap((line, index) => [
      { where: `example.${index}.text`, text: line.text },
      { where: `example.${index}.reason`, text: line.reason },
    ]),
    ...unit.contexts.map((context) => ({ where: `context.${context.id}`, text: context.scenario })),
  ];
}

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

  it("has exactly one step with the changeable representation, and it asks for a prediction first (FR-003)", () => {
    const theory = unit.phases[1];
    const steps = theory.steps.filter((step) => step.exploration !== undefined);
    expect(steps).toHaveLength(1);
    expect(steps[0]?.exploration?.kind).toBe("parabola");
    expect(steps[0]?.exploration?.predictionPrompt.length).toBeGreaterThan(20);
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
