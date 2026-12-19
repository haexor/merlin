import { describe, expect, it } from "vitest";
import { parseUnit, type Unit } from "~/content/schema";
import {
  FRESH_TASK,
  MODULE_STEPS,
  PHASE_KINDS,
  START,
  attemptPhaseOf,
  firstPositionOf,
  giveUp,
  helpAllowed,
  modelSolutionVisible,
  moduleStepOf,
  moduleStepStates,
  next,
  nextHelpLevel,
  previous,
  requestHelp,
  stepCount,
  submitted,
  type Position,
  type TaskProgress,
} from "./flow";

const unit: Unit = parseUnit({
  id: "u",
  skillId: "g",
  kind: "concept",
  version: 1,
  publisher: "merlin",
  license: "CC0-1.0",
  title: "Einheit",
  estimatedMinutes: 12,
  intro: { lead: "Darum geht es.", hook: "Warum das wichtig ist.", goals: ["Du kannst etwas Neues."] },
  application: { question: "Wo siehst du das in deiner Umgebung?", answer: "Zum Beispiel beim Freistoß." },
  contexts: [{ id: "a", scenario: "A" }, { id: "b", scenario: "B" }],
  phases: [
    { kind: "activation", prompt: "Frage" },
    {
      kind: "theory",
      steps: [
        { id: "s1", text: "eins" },
        { id: "s2", text: "zwei", exploration: { kind: "parabola", variant: "shift", challenge: "Was?" } },
        { id: "s3", text: "drei", abstract: true, role: "rule" },
      ],
    },
    { kind: "workedExample", lines: [{ text: "a", reason: "weil" }, { text: "b", reason: "weil" }] },
    { kind: "guidedPractice", taskTypeIds: ["t1", "t2"] },
    { kind: "freePractice", taskTypeIds: ["t1", "t2"] },
    { kind: "finalRecall", taskTypeIds: ["t1", "t2", "t3"], requiredCorrect: 2 },
  ],
});

/** Every position from the start to the end, in the order a student meets them. */
function walk(): Position[] {
  const seen: Position[] = [START];
  for (let position = next(unit, START); position !== null; position = next(unit, position)) seen.push(position);
  return seen;
}

describe("the order of the phases (FR-002)", () => {
  it("names the six phases in the order of the contract", () => {
    expect(PHASE_KINDS).toEqual(["activation", "theory", "workedExample", "guidedPractice", "freePractice", "finalRecall"]);
    expect(unit.phases.map((phase) => phase.kind)).toEqual([...PHASE_KINDS]);
  });

  it("counts the steps of each phase: two for the activation (the intro, the warm-up), the steps, the lines, the tasks", () => {
    expect(PHASE_KINDS.map((_, phase) => stepCount(unit, phase))).toEqual([2, 3, 2, 2, 2, 3]);
  });

  it("goes through every step of every phase, phase after phase, and then ends", () => {
    const seen = walk();
    expect(seen).toHaveLength(2 + 3 + 2 + 2 + 2 + 3);
    expect(seen.map((position) => position.phase)).toEqual([...seen.map((position) => position.phase)].sort((a, b) => a - b));
    expect(new Set(seen.map((position) => position.phase)).size).toBe(6);
    expect(next(unit, seen.at(-1)!)).toBeNull();
  });

  it("never skips a phase and never goes back", () => {
    const seen = walk();
    for (let index = 1; index < seen.length; index++) {
      const [before, after] = [seen[index - 1]!, seen[index]!];
      const sameStep = after.phase === before.phase && after.step === before.step + 1;
      const nextPhase = after.phase === before.phase + 1 && after.step === 0;
      expect(sameStep || nextPhase).toBe(true);
    }
  });

  it("goes one step back, also over the border of a phase, and has no step before the first", () => {
    const seen = walk();
    expect(previous(unit, START)).toBeNull();
    for (let index = 1; index < seen.length; index++) expect(previous(unit, seen[index]!)).toEqual(seen[index - 1]);
  });

  it("goes back to the last step of the phase before, not to its first", () => {
    expect(previous(unit, { phase: 1, step: 0 })).toEqual({ phase: 0, step: stepCount(unit, 0) - 1 });
    expect(previous(unit, { phase: 3, step: 0 })).toEqual({ phase: 2, step: stepCount(unit, 2) - 1 });
  });

  it("maps the practice phases to the phases of an attempt, and the others to none", () => {
    expect(PHASE_KINDS.map(attemptPhaseOf)).toEqual([null, null, null, "guided", "free", "final"]);
  });
});

describe("the help ladder (FR-010, FR-012)", () => {
  const ladder = (progress: TaskProgress, kind: (typeof PHASE_KINDS)[number], times: number): TaskProgress => {
    let current = progress;
    for (let i = 0; i < times; i++) current = requestHelp(current, kind);
    return current;
  };

  it("offers hint, then partial step, then the model solution", () => {
    expect(nextHelpLevel(FRESH_TASK, "guidedPractice")).toBe(1);
    expect(nextHelpLevel(requestHelp(FRESH_TASK, "guidedPractice"), "guidedPractice")).toBe(2);
  });

  it("does not offer the model solution before the first own attempt", () => {
    const atStepTwo = ladder(FRESH_TASK, "freePractice", 2);
    expect(atStepTwo.helpLevel).toBe(2);
    expect(nextHelpLevel(atStepTwo, "freePractice")).toBeNull();
    expect(requestHelp(atStepTwo, "freePractice")).toEqual(atStepTwo);
    expect(modelSolutionVisible(atStepTwo, "freePractice")).toBe(false);
  });

  it("offers the model solution after an attempt", () => {
    const tried = submitted(ladder(FRESH_TASK, "freePractice", 2));
    expect(nextHelpLevel(tried, "freePractice")).toBe(3);
    const shown = requestHelp(tried, "freePractice");
    expect(shown.helpLevel).toBe(3);
    expect(modelSolutionVisible(shown, "freePractice")).toBe(true);
    expect(nextHelpLevel(shown, "freePractice")).toBeNull();
  });

  it("gives the model solution when the student gives up, even without an attempt, and records it as the highest help used", () => {
    const gaveUp = giveUp(FRESH_TASK, "guidedPractice");
    expect(gaveUp).toMatchObject({ gaveUp: true, helpLevel: 3 });
    expect(modelSolutionVisible(gaveUp, "guidedPractice")).toBe(true);
  });

  it("has no help in the final recall and no way to ask for it", () => {
    expect(helpAllowed("finalRecall")).toBe(false);
    for (const kind of ["guidedPractice", "freePractice"] as const) expect(helpAllowed(kind)).toBe(true);
    expect(nextHelpLevel(submitted(FRESH_TASK), "finalRecall")).toBeNull();
    expect(requestHelp(submitted(FRESH_TASK), "finalRecall").helpLevel).toBe(0);
  });

  it("shows the solution of the final recall only after the last try or after giving up, and gives up without counting it as help", () => {
    expect(modelSolutionVisible(FRESH_TASK, "finalRecall")).toBe(false);
    expect(modelSolutionVisible(submitted(FRESH_TASK), "finalRecall")).toBe(false);
    expect(modelSolutionVisible(submitted(submitted(FRESH_TASK)), "finalRecall")).toBe(true);
    const gaveUp = giveUp(FRESH_TASK, "finalRecall");
    expect(modelSolutionVisible(gaveUp, "finalRecall")).toBe(true);
    expect(gaveUp.helpLevel).toBe(0);
    expect(gaveUp.gaveUp).toBe(true);
  });

  it("counts submissions, and a first submission comes before a resubmission", () => {
    expect(FRESH_TASK.submissions).toBe(0);
    expect(submitted(submitted(FRESH_TASK)).submissions).toBe(2);
  });

  it("never lowers the level of help once used", () => {
    const used = ladder(FRESH_TASK, "guidedPractice", 2);
    expect(requestHelp(submitted(used), "guidedPractice").helpLevel).toBeGreaterThan(used.helpLevel);
    expect(submitted(used).helpLevel).toBe(2);
  });
});

describe("phaseStates: what the phase bar shows", () => {
  it("marks the phases before the current one done, the current one, and the rest upcoming", async () => {
    const { phaseStates } = await import("./flow");
    expect(phaseStates(0)).toEqual(["current", "upcoming", "upcoming", "upcoming", "upcoming", "upcoming"]);
    expect(phaseStates(3)).toEqual(["done", "done", "done", "current", "upcoming", "upcoming"]);
    expect(phaseStates(5)).toEqual(["done", "done", "done", "done", "done", "current"]);
  });

  it("marks every phase done when the unit is finished", async () => {
    const { phaseStates } = await import("./flow");
    expect(phaseStates(6)).toEqual(["done", "done", "done", "done", "done", "done"]);
  });
});

describe("the six steps of a module (R10)", () => {
  const procedure: Unit = { ...unit, kind: "procedure" };

  it("names the six steps in the order of the course", () => {
    expect(MODULE_STEPS).toEqual(["goal", "connect", "explore", "order", "practice", "think"]);
  });

  it("maps the places of a concept module: the example belongs to practising, the rule step to ordering", () => {
    expect(walk().map((position) => moduleStepOf(position.phase, position.step, unit))).toEqual([
      "goal", "connect",
      "explore", "explore", "order",
      "practice", "practice",
      "practice", "practice",
      "practice", "practice",
      "practice", "practice", "practice",
    ]);
  });

  it("maps the worked example of a procedure module to exploring, where it is shown first", () => {
    expect(moduleStepOf(2, 0, procedure)).toBe("explore");
    expect(moduleStepOf(2, 1, procedure)).toBe("explore");
    expect(moduleStepOf(3, 0, procedure)).toBe("practice");
  });

  it("is thinking further on the closing screen, where the open application question is", () => {
    expect(moduleStepOf(6, 0, unit)).toBe("think");
  });

  it("starts a step at its first place", () => {
    expect(firstPositionOf(unit, "goal")).toEqual({ phase: 0, step: 0 });
    expect(firstPositionOf(unit, "connect")).toEqual({ phase: 0, step: 1 });
    expect(firstPositionOf(unit, "explore")).toEqual({ phase: 1, step: 0 });
    expect(firstPositionOf(unit, "order")).toEqual({ phase: 1, step: 2 });
    expect(firstPositionOf(unit, "practice")).toEqual({ phase: 2, step: 0 });
    expect(firstPositionOf(procedure, "practice")).toEqual({ phase: 3, step: 0 });
    expect(firstPositionOf(unit, "think")).toEqual({ phase: 6, step: 0 });
    for (const step of MODULE_STEPS) {
      const at = firstPositionOf(unit, step);
      expect(moduleStepOf(at.phase, at.step, unit)).toBe(step);
    }
  });

  it("shows the steps before the current one as done, like the phase bar did", () => {
    expect(moduleStepStates(0)).toEqual(["current", "upcoming", "upcoming", "upcoming", "upcoming", "upcoming"]);
    expect(moduleStepStates(4)).toEqual(["done", "done", "done", "done", "current", "upcoming"]);
    expect(moduleStepStates(null)).toEqual(["done", "done", "done", "done", "done", "done"]);
  });
});
