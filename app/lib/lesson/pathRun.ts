/**
 * Handing in a path from the draft of the page, and the model solution of a task with a path: the
 * glue between what the student wrote (`pathDraft`), the checker (`submission`) and the words the page
 * works with (`Judgement`). No rule of its own; the rules are in `submission.ts` and `pathView.ts`.
 */
import { pathTaskOf } from "~/content/pathTask";
import type { Solution, TaskType } from "~/content/schema";
import { prepareContext } from "~/lib/checker/line";
import { attemptPhaseOf, type PhaseKind } from "./flow";
import { lockedLines, submission, type PathDraft } from "./pathDraft";
import { branchChoices } from "./pathLayout";
import { pathShown, type PathResult, type PathShown } from "./pathView";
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

/** Everything the page needs to show a task with a path: what is written, and what may be shown of it. */
export interface PathPractice {
  readonly draft: PathDraft;
  readonly guided: boolean;
  /** The numbers of the lines that are given. */
  readonly locked: ReadonlySet<number>;
  readonly shown: PathShown;
  /** What the parser accepts in a line. */
  readonly variables: readonly string[];
  /** The branches a line can be set to. */
  readonly branches: readonly string[];
  readonly askSentence: boolean;
}

/** The path practice of a task, or `undefined` if the task has no path. `result` is the last handing in, if there was one. */
export function practiceOf(
  type: Pick<TaskType, "typicalErrors">,
  solution: Solution,
  kind: PhaseKind,
  draft: PathDraft,
  result: PathResult | null,
  labelOf: (errorKind: string | undefined) => string | null,
): PathPractice | undefined {
  const spec = solution.path;
  const phase = attemptPhaseOf(kind);
  if (!spec || !phase) return undefined;
  const guided = phase === "guided";
  const shown = pathShown({ task: pathTaskOf(type, solution), phase, lines: draft.pages.flat(), sentence: draft.sentence, ...(result ? { result } : {}), labelOf });
  return {
    draft,
    guided,
    locked: lockedLines(spec, guided),
    shown,
    variables: prepareContext(solution.context).variables,
    branches: branchChoices(solution.context),
    askSentence: spec.parts.includes("answerSentence"),
  };
}
