import { describe, expect, it } from "vitest";
import type { TypicalError } from "~/lib/checker/errors";
import type { PathLineInput, PathTask } from "~/lib/checker/path";
import { validateAttempt } from "~/lib/progress/validators";
import { FRESH_TASK, modelSolutionVisible, nextHelpLevel } from "./flow";
import { canResubmit, feedbackTiming, pathAttemptRow, readability, settlePath, shownLines, shownParts, submitPath } from "./submission";
import { lineOf } from "~~/tests/helpers/lines";

const given = (text: string, extra: Partial<PathLineInput> = {}): PathLineInput => ({ text, ...extra });

/** `x² = 16` style tasks: the solutions are a set, and a typical error is named for a lost solution. */
const signError: TypicalError = {
  id: "fehlendes-plusminus",
  label: "Nur eine Lösung",
  hint: "Prüfe, ob beim Wurzelziehen beide Vorzeichen vorkommen.",
  produce: (correct) => (correct.kind === "equation" ? [lineOf("x = 4")] : []),
};
const task: PathTask = {
  start: "x^2 - 16 = 0",
  goal: { kind: "solutionSet", set: "L = {4; -4}" },
  parts: ["approach", "result", "solutionSet", "answerSentence"],
  context: { variables: ["x"] },
  typicalErrors: [signError],
};
const right = [given("x^2 - 16 = 0"), given("x^2 = 16"), given("x₁ = 4"), given("x₂ = -4"), given("L = {4; -4}")];
const faulty = [given("x^2 - 16 = 0"), given("x^2 = 16"), given("x = 4"), given("L = {4}")];

describe("feedbackTiming: when the lines of a path are judged (FR-037)", () => {
  it("is immediate in the guided practice and after handing in everywhere else", () => {
    expect(feedbackTiming("guided")).toBe("immediate");
    for (const phase of ["free", "final", "check", "repetition", "deepening"] as const) expect(feedbackTiming(phase)).toBe("afterSubmit");
  });
});

describe("readability: all that is shown before handing in", () => {
  it("reports a line that cannot be read, with the reason, and says nothing about the others", () => {
    const report = readability(task, [given("x^2 - 16 = 0"), given("x^2 ="), given("x = 4")]);
    expect(report.map((entry) => entry?.reason !== undefined)).toEqual([false, true, false]);
  });

  it("does not tell a wrong line from a right one", () => {
    expect(readability(task, faulty)).toEqual(faulty.map(() => undefined));
    expect(readability(task, right)).toEqual(right.map(() => undefined));
  });

  it("leaves a line that is not typed yet alone", () => {
    expect(readability(task, [given("x^2 - 16 = 0"), given("")])).toEqual([undefined, undefined]);
  });
});

describe("shownLines and shownParts: what the page may show of a verdict", () => {
  const verdictOf = (lines: readonly PathLineInput[]) => {
    const judgement = submitPath(task, lines, "");
    if (judgement.status !== "correct" && judgement.status !== "wrong") throw new Error(judgement.status);
    return judgement.verdict;
  };

  it("shows each line at once in the guided practice", () => {
    expect(shownLines("guided", verdictOf(faulty), false)).toEqual(["valid", "valid", "invalid", "followUp"]);
  });

  it("shows nothing but unreadable lines before handing in, in every other phase", () => {
    const verdict = verdictOf(faulty);
    for (const phase of ["free", "final", "check", "repetition", "deepening"] as const) {
      expect(shownLines(phase, verdict, false)).toEqual(faulty.map(() => "hidden"));
    }
  });

  it("shows the verdicts of all lines after handing in", () => {
    const verdict = verdictOf(faulty);
    for (const phase of ["guided", "free", "final", "check", "repetition", "deepening"] as const) {
      expect(shownLines(phase, verdict, true)).toEqual(verdict.lines);
    }
    expect(verdict.lines[2]).toBe("invalid");
  });

  it("shows the parts only after handing in", () => {
    const verdict = verdictOf(right);
    for (const phase of ["guided", "free", "final"] as const) {
      expect(shownParts(phase, verdict, false)).toBeUndefined();
      expect(shownParts(phase, verdict, true)).toEqual(verdict.parts);
    }
  });
});

describe("submitPath: handing in a path", () => {
  it("calls a complete path without a wrong line correct", () => {
    const judgement = submitPath(task, right, "Die Lösungen sind 4 und -4.");
    expect(judgement.status).toBe("correct");
    expect(judgement.status === "correct" && judgement.verdict.parts).toMatchObject({ approach: "ok", solutionSet: "ok", answerSentence: "unchecked" });
  });

  it("calls a path with a wrong line wrong and names the error only when a stored error makes that line", () => {
    const judgement = submitPath(task, faulty, "");
    expect(judgement).toMatchObject({ status: "wrong", errorKind: "fehlendes-plusminus" });
    expect(judgement.status === "wrong" && judgement.verdict.firstInvalid).toBe(2);
    const unnamed = submitPath(task, [given("x^2 - 16 = 0"), given("x = 7")], "");
    expect(unnamed.status).toBe("wrong");
    expect(unnamed.status === "wrong" && unnamed.errorKind).toBeUndefined();
  });

  it("calls a path that stops before the solution not correct, but without a faulty line", () => {
    const judgement = submitPath(task, right.slice(0, 2), "");
    expect(judgement.status).toBe("wrong");
    expect(judgement.status === "wrong" && judgement.verdict.firstInvalid).toBeUndefined();
    expect(judgement.status === "wrong" && judgement.verdict.complete).toBe(false);
  });

  it("is an input problem when a line cannot be read, and nothing is judged (FR-008)", () => {
    const judgement = submitPath(task, [given("x^2 - 16 = 0"), given("x^2 ="), given("x = 4")], "");
    expect(judgement.status).toBe("unreadable");
    expect(judgement.status === "unreadable" && Object.keys(judgement.problems)).toEqual(["1"]);
  });

  it("drops lines left empty at the end, and says there is nothing to hand in when there are only those", () => {
    expect(submitPath(task, [...right, given(""), given("  ")], "").status).toBe("correct");
    expect(submitPath(task, [given(""), given("")], "").status).toBe("empty");
    expect(submitPath(task, [], "").status).toBe("empty");
  });

  it("never calls a path wrong because a line is outside what the checker can decide", () => {
    const hard = submitPath(task, [given("x^2 - 16 = 0"), given("x^7 + x = 0")], "");
    expect(hard.status).toBe("unverifiable");
  });
});

describe("settlePath and canResubmit: what handing in does to the task", () => {
  const wrong = submitPath(task, faulty, "");
  const correct = submitPath(task, right, "");

  it("counts a submission whether the path is right or wrong, and finishes the task only by a right one in a practice phase", () => {
    expect(settlePath("freePractice", FRESH_TASK, wrong)).toEqual({ progress: { ...FRESH_TASK, submissions: 1 }, finished: false });
    expect(settlePath("freePractice", FRESH_TASK, correct)).toEqual({ progress: { ...FRESH_TASK, submissions: 1 }, finished: true });
    expect(settlePath("guidedPractice", FRESH_TASK, wrong).finished).toBe(false);
  });

  it("lets the final recall be corrected once, and finishes it by the second submission (FR-012)", () => {
    const first = settlePath("finalRecall", FRESH_TASK, wrong);
    expect(first.finished).toBe(false);
    expect(settlePath("finalRecall", first.progress, wrong).finished).toBe(true);
  });

  it("counts nothing for an input problem, an empty path or an undecided path", () => {
    for (const judgement of [submitPath(task, [given("x ="), given("x")], ""), submitPath(task, [], ""), submitPath(task, [given("x^2 - 16 = 0"), given("x^7 + x = 0")], "")]) {
      expect(settlePath("freePractice", FRESH_TASK, judgement)).toEqual({ progress: FRESH_TASK, finished: false });
    }
  });

  it("allows an improved path to be handed in again until the task is finished", () => {
    expect(canResubmit("freePractice", settlePath("freePractice", FRESH_TASK, wrong))).toBe(true);
    expect(canResubmit("guidedPractice", settlePath("guidedPractice", FRESH_TASK, wrong))).toBe(true);
    expect(canResubmit("freePractice", settlePath("freePractice", FRESH_TASK, correct))).toBe(false);
    const first = settlePath("finalRecall", FRESH_TASK, wrong);
    expect(canResubmit("finalRecall", first)).toBe(true);
    expect(canResubmit("finalRecall", settlePath("finalRecall", first.progress, wrong))).toBe(false);
  });

  it("offers the model solution only after the first evaluation (FR-010)", () => {
    const afterTwo = { ...FRESH_TASK, helpLevel: 2 as const };
    expect(nextHelpLevel(afterTwo, "freePractice")).toBeNull();
    const evaluated = settlePath("freePractice", afterTwo, wrong).progress;
    expect(nextHelpLevel(evaluated, "freePractice")).toBe(3);
    const first = settlePath("finalRecall", FRESH_TASK, wrong);
    expect(modelSolutionVisible(first.progress, "finalRecall")).toBe(false);
    expect(modelSolutionVisible(settlePath("finalRecall", first.progress, wrong).progress, "finalRecall")).toBe(true);
    expect(modelSolutionVisible(FRESH_TASK, "finalRecall")).toBe(false);
  });
});

describe("pathAttemptRow: every submission is an attempt of its own", () => {
  const typed = { id: "path-1", unitId: "unit-5", areaId: "area-5", phase: "free" as const, helpLevel: 0 as const, attemptedAt: 5_000 };
  const taskRef = { typeId: "pq-formel", seed: 7, values: {}, statement: "Löse x² = 16." };

  it("writes the lines, the sentence, the first faulty line counted from 1 and the name of the error", () => {
    const judgement = submitPath(task, faulty, "Antwort");
    if (judgement.status !== "wrong") throw new Error(judgement.status);
    const row = pathAttemptRow(taskRef, { lines: faulty, sentence: "Antwort" }, judgement, { ...typed, submissionNo: 1 });
    expect(row).toMatchObject({ outcome: "wrong", firstErrorLine: 3, errorKind: "fehlendes-plusminus", submissionNo: 1, phase: "free", helpLevel: 0, taskTypeId: "pq-formel", taskSeed: 7 });
    expect(JSON.parse(row.answerJson)).toEqual({ lines: faulty, sentence: "Antwort" });
  });

  it("writes a right path as solved without a faulty line", () => {
    const judgement = submitPath(task, right, "");
    if (judgement.status !== "correct") throw new Error(judgement.status);
    expect(pathAttemptRow(taskRef, { lines: right, sentence: "" }, judgement, { ...typed, submissionNo: 1 })).toMatchObject({ outcome: "solved", firstErrorLine: null, errorKind: null });
  });

  it("writes a path that stops early as wrong without a faulty line", () => {
    const judgement = submitPath(task, right.slice(0, 2), "");
    if (judgement.status !== "wrong") throw new Error(judgement.status);
    expect(pathAttemptRow(taskRef, { lines: right.slice(0, 2), sentence: "" }, judgement, { ...typed, submissionNo: 1 })).toMatchObject({ outcome: "wrong", firstErrorLine: null });
  });

  it("counts the resubmission as submission 2 with its own row, and both rows are valid", () => {
    const first = submitPath(task, faulty, "");
    const second = submitPath(task, right, "");
    if (first.status !== "wrong" || second.status !== "correct") throw new Error("setup");
    const one = pathAttemptRow(taskRef, { lines: faulty, sentence: "" }, first, { ...typed, id: "a", submissionNo: 1 });
    const two = pathAttemptRow(taskRef, { lines: right, sentence: "" }, second, { ...typed, id: "b", submissionNo: 2, attemptedAt: 6_000 });
    expect([one.submissionNo, two.submissionNo]).toEqual([1, 2]);
    expect(validateAttempt(one, [])).toEqual({ ok: true });
    expect(validateAttempt(two, [one])).toEqual({ ok: true });
  });
});
