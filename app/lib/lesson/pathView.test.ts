import { describe, expect, it } from "vitest";
import type { TypicalError } from "~/lib/checker/errors";
import type { PathTask } from "~/lib/checker/path";
import { lineOf } from "~~/tests/helpers/lines";
import { blankLine, submission, type DraftLine } from "./pathDraft";
import { pathShown, type LineView, type PathResult } from "./pathView";
import { submitPath } from "./submission";

const signError: TypicalError = {
  id: "fehlendes-plusminus",
  label: "Nur eine Lösung",
  hint: "Prüfe, ob beim Wurzelziehen beide Vorzeichen vorkommen.",
  produce: (correct) => (correct.kind === "equation" ? [lineOf("x = 4")] : []),
};
const task: PathTask = {
  start: "x^2 - 16 = 0",
  goal: { kind: "solutionSet", set: "L = {4; -4}" },
  parts: ["approach", "transformations", "result", "solutionSet", "answerSentence"],
  context: { variables: ["x"] },
  typicalErrors: [signError],
};
const labelOf = (kind: string | undefined): string | null => (kind === "fehlendes-plusminus" ? "Nur eine Lösung" : null);

const lines = (...texts: string[]): DraftLine[] => texts.map((text) => ({ ...blankLine, text }));
const faulty = lines("x^2 - 16 = 0", "x^2 = 16", "x = 4", "L = {4}");
const right = lines("x^2 - 16 = 0", "x^2 = 16", "x₁ = 4", "x₂ = -4", "L = {4; -4}");
const states = (views: readonly LineView[]): string[] => views.map((view) => view.state);

/** What the page holds after the student handed `written` in. */
function handedIn(written: DraftLine[], sentence = ""): PathResult {
  const { answer, origin } = submission({ pages: [written], sentence });
  return { answer, origin, judgement: submitPath(task, answer.lines, sentence) };
}

describe("before handing in, outside the guided practice (FR-037)", () => {
  it("shows every line neutral, a wrong one as well as a right one, and no evaluation", () => {
    for (const phase of ["free", "final", "check"] as const) {
      const shown = pathShown({ task, phase, lines: faulty, sentence: "", labelOf });
      expect(states(shown.views), phase).toEqual(["neutral", "neutral", "neutral", "neutral"]);
      expect(shown.evaluation).toBeUndefined();
    }
  });

  it("does not show a line that cannot be read as anything but neutral: the field reports it when the student leaves it", () => {
    expect(states(pathShown({ task, phase: "free", lines: lines("x^2 =", "x = 4"), sentence: "", labelOf }).views)).toEqual(["neutral", "neutral"]);
  });
});

describe("in the guided practice each line is judged at once", () => {
  it("marks the first wrong line with its error and the lines that follow from it quietly", () => {
    const shown = pathShown({ task, phase: "guided", lines: faulty, sentence: "", labelOf });
    expect(states(shown.views)).toEqual(["valid", "valid", "firstFault", "followUp"]);
    expect(shown.views[2]!.label).toBe("Nur eine Lösung");
    expect(shown.views[3]!.label).toBeUndefined();
  });

  it("leaves a line neutral that is empty or cannot be read yet, and judges the others", () => {
    const shown = pathShown({ task, phase: "guided", lines: lines("x^2 - 16 = 0", "", "x^2 ="), sentence: "", labelOf });
    expect(states(shown.views)).toEqual(["valid", "neutral", "neutral"]);
  });

  it("shows a right path as right", () => {
    expect(states(pathShown({ task, phase: "guided", lines: right, sentence: "", labelOf }).views)).toEqual(["valid", "valid", "valid", "valid", "valid"]);
  });
});

describe("after handing in (FR-030, FR-037)", () => {
  it("marks the first wrong line with its error, the follow-up quietly, and the right lines as right", () => {
    const shown = pathShown({ task, phase: "free", lines: faulty, sentence: "", result: handedIn(faulty), labelOf });
    expect(states(shown.views)).toEqual(["valid", "valid", "firstFault", "followUp"]);
    expect(shown.views[2]!.label).toBe("Nur eine Lösung");
    expect(shown.evaluation).toMatchObject({ firstFault: 2, outdated: false, complete: false });
  });

  it("names the parts apart, only those the task asks for, and says which is faulty or missing", () => {
    const shown = pathShown({ task, phase: "free", lines: faulty, sentence: "", result: handedIn(faulty), labelOf });
    const parts = Object.fromEntries((shown.evaluation?.parts ?? []).map((part) => [part.id, part.status]));
    expect(Object.keys(parts)).toEqual(["approach", "transformations", "result", "solutionSet", "answerSentence"]);
    expect(parts.approach).toBe("ok");
    expect(parts.answerSentence).toBe("missing");
  });

  it("puts the verdict back at the line it is about when lines in between are empty", () => {
    const written = [...lines("x^2 - 16 = 0", "x^2 = 16"), blankLine, ...lines("x = 4"), blankLine, ...lines("L = {4}")];
    const shown = pathShown({ task, phase: "free", lines: written, sentence: "", result: handedIn(written), labelOf });
    expect(states(shown.views)).toEqual(["valid", "valid", "neutral", "firstFault", "neutral", "followUp"]);
    expect(shown.evaluation?.firstFault).toBe(3);
  });

  it("is complete for a right path, with no line marked wrong", () => {
    const shown = pathShown({ task, phase: "free", lines: right, sentence: "", result: handedIn(right), labelOf });
    expect(shown.evaluation?.complete).toBe(true);
    expect(shown.evaluation?.firstFault).toBeUndefined();
  });

  it("shows the lines that could not be read, with the reason, and gives no evaluation", () => {
    const written = lines("x^2 - 16 = 0", "x^2 =", "x = 4");
    const shown = pathShown({ task, phase: "free", lines: written, sentence: "", result: handedIn(written), labelOf });
    expect(states(shown.views)).toEqual(["neutral", "unreadable", "neutral"]);
    expect(shown.views[1]!.problem).toBe("missing-operand");
    expect(shown.evaluation).toBeUndefined();
  });

  it("tells a note that does not fit the next line, and only after handing in", () => {
    const written: DraftLine[] = [{ ...blankLine, text: "x^2 - 16 = 0", note: "- 16" }, ...lines("x^2 = 16", "x₁ = 4", "x₂ = -4", "L = {4; -4}")];
    expect(pathShown({ task, phase: "free", lines: written, sentence: "", labelOf }).views[0]!.note).toBeUndefined();
    expect(pathShown({ task, phase: "free", lines: written, sentence: "", result: handedIn(written), labelOf }).views[0]!.note).toBe("mismatch");
  });
});

describe("improving after the evaluation", () => {
  it("takes the mark from a line the student changed, keeps the others, and says the evaluation is of the last handing in", () => {
    const result = handedIn(faulty);
    const improved = faulty.map((line, index) => (index === 2 ? { ...line, text: "x₁ = 4" } : line));
    const shown = pathShown({ task, phase: "free", lines: improved, sentence: "", result, labelOf });
    expect(states(shown.views)).toEqual(["valid", "valid", "neutral", "followUp"]);
    expect(shown.evaluation).toMatchObject({ outdated: true });
  });

  it("counts a new line and a removed line as a change", () => {
    const result = handedIn(faulty);
    expect(pathShown({ task, phase: "free", lines: [...faulty, ...lines("x₂ = -4")], sentence: "", result, labelOf }).evaluation?.outdated).toBe(true);
    expect(pathShown({ task, phase: "free", lines: faulty.slice(0, 3), sentence: "", result, labelOf }).evaluation?.outdated).toBe(true);
  });

  it("counts a changed answer sentence as a change", () => {
    const result = handedIn(faulty, "Alt.");
    expect(pathShown({ task, phase: "free", lines: faulty, sentence: "Neu.", result, labelOf }).evaluation?.outdated).toBe(true);
  });
});

describe("the first wrong line, once the student has changed it", () => {
  it("is no longer pointed at, because it is no longer marked", () => {
    const improved = faulty.map((line, index) => (index === 2 ? { ...line, text: "x₁ = 4" } : line));
    expect(pathShown({ task, phase: "free", lines: improved, sentence: "", result: handedIn(faulty), labelOf }).evaluation?.firstFault).toBeUndefined();
  });
});
