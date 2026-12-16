import { describe, expect, it } from "vitest";
import { taskTypes } from "~/content/mathematik/sachsen/klasse-9/quadratische-funktionen/05-quadratische-gleichungen/tasks";
import { wrongPathLines } from "~/content/pathTask";
import type { Solution, Task, TaskType } from "~/content/schema";
import { blankLine, initialPathDraft, setLine, setSentence, type DraftLine, type PathDraft } from "./pathDraft";
import { asJudgement, handIn, modelStepsOf, pathAnswerOf, practiceOf } from "./pathRun";
import { SINGLE_ANSWER } from "./submit";

const type = (id: string): TaskType => {
  const found = taskTypes.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no task type ${id}`);
  return found;
};
const taskOf = (kind: TaskType, seed: number): { task: Task; solution: Solution } => {
  const task = kind.generate(seed);
  return { task, solution: kind.solve(task) };
};
/** The draft of a path that has these lines, one page. */
const draftOf = (lines: readonly DraftLine[], sentence = ""): PathDraft => ({ pages: [lines], sentence });
const modelDraft = (solution: Solution): PathDraft =>
  draftOf((solution.path?.model ?? []).map((line) => ({ text: line.text, note: line.note ?? "", branch: line.branch === undefined ? "" : line.branch.replace("₂", "2").replace("₁", "1") })), solution.correct);

describe("the model solution of a task with a path", () => {
  const { solution } = taskOf(type("quadgl-rein"), 3);

  it("is the model path, line for line, with the note beside the line it belongs to", () => {
    const steps = modelStepsOf(solution);
    expect(steps).toHaveLength(solution.path?.model.length ?? -1);
    expect(steps[0]).toMatch(/^\$.+\$ {2}\$\| .+\$$/);
    expect(steps.at(-1)).toMatch(/^\$L = \{.*\}\$$/);
  });

  it("is the steps of the solution itself when it has some", () => {
    const given: Solution = { correct: "x", context: { variables: ["x"] }, modelSteps: ["$a$", "$b$"] };
    expect(modelStepsOf(given)).toEqual(["$a$", "$b$"]);
  });

  it("is empty for a solution with neither", () => {
    expect(modelStepsOf({ correct: "x", context: { variables: ["x"] } })).toEqual([]);
  });
});

describe("handing in a path", () => {
  const kind = type("quadgl-rein");

  it("is right for the model path of any variant", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { solution } = taskOf(kind, seed);
      expect(handIn(kind, solution, modelDraft(solution)).judgement.status, `seed ${seed}`).toBe("correct");
    }
  });

  it("names the error behind a wrong line a typical error makes", () => {
    const { solution } = taskOf(kind, 4);
    const wrong = wrongPathLines(kind, solution)[0];
    if (!wrong) throw new Error("the type has no wrong line to try");
    let draft = modelDraft(solution);
    draft = { pages: [draft.pages[0]!.slice(0, wrong.at)], sentence: "" };
    const lines = [...draft.pages[0]!, { ...blankLine, text: wrong.inputs[0]!.text, branch: wrong.inputs[0]!.branch ?? "" }];
    const result = handIn(kind, solution, { pages: [lines], sentence: "" });
    expect(result.judgement.status).toBe("wrong");
    if (result.judgement.status === "wrong") expect(result.judgement.errorKind).toBe(wrong.errorId);
    expect(result.origin).toEqual(lines.map((_line, index) => index));
  });

  it("is an empty path when nothing is written, and that is no handing in", () => {
    const { solution } = taskOf(kind, 2);
    expect(handIn(kind, solution, initialPathDraft(solution.path!, false)).judgement.status).toBe("empty");
  });

  it("reports a line that cannot be read, by its number in the path as written", () => {
    const { solution } = taskOf(kind, 2);
    const draft = setLine(setLine(initialPathDraft(solution.path!, false), 0, { text: solution.path!.start }), 2, { text: "x^2 =" });
    const result = handIn(kind, solution, draft);
    expect(result.judgement.status).toBe("unreadable");
    expect(result.origin).toEqual([0, 2]);
  });

  it("hands the answer sentence in with the lines", () => {
    const { solution } = taskOf(kind, 2);
    const draft = setSentence(setLine(initialPathDraft(solution.path!, false), 0, { text: solution.path!.start }), "Satz.");
    expect(handIn(kind, solution, draft).answer).toEqual({ lines: [{ text: solution.path!.start }], sentence: "Satz." });
    expect(pathAnswerOf(draft)).toEqual({ lines: [{ text: solution.path!.start }], sentence: "Satz." });
  });
});

describe("the judgement of a path in the words the page works with", () => {
  const { solution } = taskOf(type("quadgl-rein"), 3);

  it("is correct for a right path and wrong, with the error and the hint, for a wrong one", () => {
    const right = handIn(type("quadgl-rein"), solution, modelDraft(solution)).judgement;
    expect(asJudgement(right)).toEqual({ status: "correct" });
    const wrong = asJudgement({ status: "wrong", verdict: (right as Extract<typeof right, { verdict: unknown }>).verdict, errorKind: "e", hint: "h" });
    expect(wrong).toEqual({ status: "wrong", errorKind: "e", hint: "h" });
  });

  it("keeps an input problem and a line that cannot be decided as they are, and reads an empty path as nothing typed yet", () => {
    expect(asJudgement({ status: "unverifiable", reason: "r" })).toEqual({ status: "unverifiable", reason: "r" });
    expect(asJudgement({ status: "unreadable", problems: { "1": { reason: "missing-operand", where: { start: 0, end: 1 } } } })).toMatchObject({ status: "unreadable" });
    expect(asJudgement({ status: "empty" })).toMatchObject({ status: "unreadable", problems: { [SINGLE_ANSWER]: { reason: "empty" } } });
  });
});

describe("practiceOf: everything the page needs to show a task with a path", () => {
  const kind = type("quadgl-ausklammern");
  const { solution } = taskOf(kind, 5);
  const labelOf = (): string | null => null;

  it("starts a free task with empty lines, nothing given, and the branches and the variables of the task", () => {
    const practice = practiceOf(kind, solution, "freePractice", initialPathDraft(solution.path!, false), null, labelOf);
    expect(practice).toMatchObject({ guided: false, askSentence: true, branches: ["x1", "x2"] });
    expect(practice?.locked.size).toBe(0);
    expect(practice?.variables).toContain("x2");
    expect(practice?.shown.views.every((view) => view.state === "neutral")).toBe(true);
  });

  it("gives a guided task its model path with the gaps, judged at once", () => {
    const practice = practiceOf(kind, solution, "guidedPractice", initialPathDraft(solution.path!, true), null, labelOf);
    expect(practice?.guided).toBe(true);
    expect([...(practice?.locked ?? [])].sort()).toEqual([0, 2, 3, 5]);
    expect(practice?.shown.views.map((view) => view.state)).toEqual(["valid", "neutral", "valid", "valid", "neutral", "valid"]);
  });

  it("is nothing for a task without a path", () => {
    expect(practiceOf(type("quadgl-anzahl-loesungen"), { correct: "x", context: { variables: ["x"] } }, "freePractice", { pages: [[blankLine]], sentence: "" }, null, labelOf)).toBeUndefined();
  });
});
