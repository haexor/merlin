import { describe, expect, it } from "vitest";
import { generate } from "~/lib/tasks/generate";
import { taskTypes } from "~/content/mathematik/sachsen/klasse-9/quadratische-funktionen/01-normalparabel-verschieben/tasks";
import { FRESH_TASK, giveUp } from "./flow";
import { attemptRow, judge, settle, solutionOf } from "./submit";

const type = (id: string) => {
  const found = taskTypes.find((candidate) => candidate.id === id);
  if (!found) throw new Error(id);
  return found;
};
const vertexType = type("normalparabel-scheitelpunkt-ablesen");
const termType = type("normalparabel-funktionsterm");
const choiceType = type("normalparabel-richtung");

describe("judge: one answer through the checker", () => {
  // A seed whose vertex has no 0, so that a sign can be turned.
  const seed = Array.from({ length: 30 }, (_value, index) => index + 1).find((candidate) => generate(vertexType, candidate).values.h !== 0 && generate(vertexType, candidate).values.k !== 0) ?? 1;
  const task = generate(vertexType, seed);
  const h = String(task.values.h);
  const k = String(task.values.k);

  it("calls the right boxes correct", () => {
    expect(judge(vertexType, task, { xs: h, ys: k })).toEqual({ status: "correct" });
  });

  it("names the typical error of the boxes and says which box is wrong", () => {
    const wrongX = String(-(task.values.h ?? 0));
    const judgement = judge(vertexType, task, { xs: wrongX, ys: k });
    expect(judgement).toMatchObject({ status: "wrong", errorKind: "vorzeichen-klammer", boxes: { xs: "wrong", ys: "correct" } });
    expect(judgement.status === "wrong" && judgement.hint).toMatch(/x-Koordinate/);
  });

  it("is wrong without a name when no stored error stands for it", () => {
    const judgement = judge(vertexType, task, { xs: "100", ys: "200" });
    expect(judgement).toMatchObject({ status: "wrong" });
    expect(judgement.status === "wrong" && judgement.errorKind).toBeUndefined();
  });

  it("reports a box that cannot be read as an input problem, never as wrong (FR-008)", () => {
    const judgement = judge(vertexType, task, { xs: h, ys: "2 +" });
    expect(judgement.status).toBe("unreadable");
    expect(judgement.status === "unreadable" && Object.keys(judgement.problems)).toEqual(["ys"]);
  });

  it("treats a box left empty as an input problem", () => {
    expect(judge(vertexType, task, { xs: h, ys: "" }).status).toBe("unreadable");
  });

  it("judges a term, with or without 'y ='", () => {
    const termTask = generate(termType, 3);
    const solution = termType.solve(termTask).correct;
    expect(judge(termType, termTask, solution)).toEqual({ status: "correct" });
    expect(judge(termType, termTask, `y = ${solution}`)).toEqual({ status: "correct" });
    expect(judge(termType, termTask, "x^2").status).toBe("wrong");
    const broken = judge(termType, termTask, "(x +");
    expect(broken.status).toBe("unreadable");
    expect(broken.status === "unreadable" && Object.keys(broken.problems)).toEqual(["answer"]);
  });

  it("judges a choice by the id of the option, and names the confusion behind a wrong option", () => {
    const choiceTask = generate(choiceType, 5);
    const solution = choiceType.solve(choiceTask);
    expect(judge(choiceType, choiceTask, solution.correct)).toEqual({ status: "correct" });
    const wrong = Object.keys(solution.choiceErrors ?? {})[0] ?? "";
    expect(judge(choiceType, choiceTask, wrong)).toMatchObject({ status: "wrong", errorKind: solution.choiceErrors?.[wrong]?.id });
    expect(judge(choiceType, choiceTask, "").status).toBe("unreadable");
  });
});

describe("settle: what a judgement does to the progress of a task", () => {
  const wrong = { status: "wrong" } as const;

  it("counts a right answer as a submission and finishes the task", () => {
    expect(settle("freePractice", FRESH_TASK, { status: "correct" })).toEqual({ progress: { ...FRESH_TASK, submissions: 1 }, finished: true });
  });

  it("lets a wrong answer in a practice phase be corrected: counted, but not finished", () => {
    expect(settle("guidedPractice", FRESH_TASK, wrong)).toEqual({ progress: { ...FRESH_TASK, submissions: 1 }, finished: false });
    expect(settle("freePractice", FRESH_TASK, wrong).finished).toBe(false);
  });

  it("lets the final recall be corrected once: the first wrong answer does not finish it, the second does (FR-012)", () => {
    const first = settle("finalRecall", FRESH_TASK, wrong);
    expect(first).toEqual({ progress: { ...FRESH_TASK, submissions: 1 }, finished: false });
    expect(settle("finalRecall", first.progress, wrong)).toEqual({ progress: { ...FRESH_TASK, submissions: 2 }, finished: true });
    expect(settle("finalRecall", first.progress, { status: "correct" }).finished).toBe(true);
    expect(settle("finalRecall", FRESH_TASK, { status: "correct" }).finished).toBe(true);
  });

  it("does not count an input problem as a submission", () => {
    const problem = { status: "unreadable", problems: { answer: { reason: "empty", where: { start: 0, end: 0 } } } } as const;
    expect(settle("freePractice", FRESH_TASK, problem)).toEqual({ progress: FRESH_TASK, finished: false });
    expect(settle("finalRecall", FRESH_TASK, { status: "unverifiable", reason: "outside the exact domain" })).toEqual({ progress: FRESH_TASK, finished: false });
  });
});

describe("attemptRow: the row of the learning record", () => {
  const task = generate(vertexType, 2);
  const context = { id: "attempt-1", unitId: "unit-1", areaId: "area-1", phase: "free", helpLevel: 0, submissionNo: 1, attemptedAt: 1000 } as const;

  it("writes a right first answer as solved, without error name", () => {
    const row = attemptRow(task, { xs: "1", ys: "2" }, { status: "correct" }, context);
    expect(row).toMatchObject({ id: "attempt-1", taskTypeId: vertexType.id, taskSeed: 2, unitId: "unit-1", areaId: "area-1", phase: "free", helpLevel: 0, outcome: "solved", firstErrorLine: null, errorKind: null, submissionNo: 1, attemptedAt: 1000 });
    expect(JSON.parse(row.answerJson)).toEqual({ xs: "1", ys: "2" });
  });

  it("writes a wrong answer with the name of the error", () => {
    const row = attemptRow(task, "x", { status: "wrong", errorKind: "vorzeichen-e" }, { ...context, submissionNo: 2 });
    expect(row).toMatchObject({ outcome: "wrong", errorKind: "vorzeichen-e", submissionNo: 2 });
    expect(JSON.parse(row.answerJson)).toBe("x");
  });

  it("writes giving up as gave_up", () => {
    expect(attemptRow(task, "", undefined, context)).toMatchObject({ outcome: "gave_up", errorKind: null });
  });

  it("refuses to make a row from an input problem: that is no answer", () => {
    expect(() => attemptRow(task, "(", { status: "unreadable", problems: {} }, context)).toThrow();
  });
});

describe("solutionOf", () => {
  it("gives the model solution lines of the task", () => {
    const task = generate(vertexType, 4);
    expect(solutionOf(vertexType, task).modelSteps?.length).toBeGreaterThanOrEqual(3);
  });

  it("is what giveUp opens: the same task and the help ladder at the last rung", () => {
    expect(giveUp(FRESH_TASK, "freePractice").helpLevel).toBe(3);
  });
});

describe("errorLabelOf: the words for a named error", () => {
  it("finds the label of a typical error, and of the error behind a wrong option", async () => {
    const { errorLabelOf } = await import("./submit");
    const task = generate(vertexType, 1);
    expect(errorLabelOf(vertexType, task, "vorzeichen-klammer")).toMatch(/Klammer/);
    const choiceTask = generate(choiceType, 1);
    expect(errorLabelOf(choiceType, choiceTask, "vorzeichen-e")).toMatch(/hinten/);
  });

  it("gives nothing for no name or an unknown one", async () => {
    const { errorLabelOf } = await import("./submit");
    const task = generate(vertexType, 1);
    expect(errorLabelOf(vertexType, task, undefined)).toBeNull();
    expect(errorLabelOf(vertexType, task, "gibt-es-nicht")).toBeNull();
  });
});
