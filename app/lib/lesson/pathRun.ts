/**
 * Handing in a path from the draft of the page, and the model solution of a task with a path: the
 * glue between what the student wrote (`pathDraft`), the checker (`submission`) and the words the page
 * works with (`Judgement`). No rule of its own; the rules are in `submission.ts` and `pathView.ts`.
 */
import { pathTaskOf } from "~/content/pathTask";
import type { Solution, TaskType } from "~/content/schema";
import type { PathDraft } from "./pathDraft";
import { submission } from "./pathDraft";
import type { PathResult } from "./pathView";
import { submitPath, type PathJudgement } from "./submission";
import { SINGLE_ANSWER, type Judgement, type PathAnswer } from "./submit";

/** What the student wrote, as it is written to the learning record. */
export const pathAnswerOf = (draft: PathDraft): PathAnswer => submission(draft).answer;

/** Judge the path in the draft. The result is kept by the page until the next handing in. */
export function handIn(type: Pick<TaskType, "typicalErrors">, solution: Solution, draft: PathDraft): PathResult {
  const { answer, origin } = submission(draft);
  return { answer, origin, judgement: submitPath(pathTaskOf(type, solution), answer.lines, answer.sentence) };
}

/** The judgement as the page shows it in the note beside the task; a path with nothing written is an input that is missing. */
export function asJudgement(judgement: PathJudgement): Judgement {
  switch (judgement.status) {
    case "correct":
      return { status: "correct" };
    case "wrong":
      return { status: "wrong", ...(judgement.errorKind ? { errorKind: judgement.errorKind } : {}), ...(judgement.hint ? { hint: judgement.hint } : {}) };
    case "unreadable":
      return { status: "unreadable", problems: judgement.problems };
    case "unverifiable":
      return { status: "unverifiable", reason: judgement.reason };
    case "empty":
      return { status: "unreadable", problems: { [SINGLE_ANSWER]: { reason: "empty", where: { start: 0, end: 0 } } } };
  }
}

/**
 * The lines of the model solution, in the notation the page sets as formulas (FR-010). A task with a
 * path shows its model path, each line with the note beside it; any other task shows its own steps.
 */
export function modelStepsOf(solution: Solution): string[] {
  if (solution.modelSteps) return [...solution.modelSteps];
  return (solution.path?.model ?? []).map((line) => `$${line.text}$` + (line.note ? `  $| ${line.note}$` : ""));
}
