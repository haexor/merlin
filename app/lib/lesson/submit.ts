/**
 * An answer handed in, as pure rules (FR-008 to FR-012, FR-037): the judgement of the checker in the
 * words the page works with, what it does to the progress of a task, and the row of the learning
 * record it becomes. An answer that cannot be read is an input problem: it is neither a submission nor
 * a wrong answer, and nothing is written for it.
 */
import type { Solution, Task, TaskType } from "~/content/schema";
import { checkAnswer, type AnswerUnreadableReason } from "~/lib/checker/answer";
import { checkNumbers, type BoxVerdict } from "~/lib/checker/numbers";
import type { PathLineInput } from "~/lib/checker/line";
import type { Span } from "~/lib/checker/parse";
import type { AttemptRow } from "~/lib/progress/validators";
import type { AttemptPhase, HelpLevel } from "~/lib/progress/vocabulary";
import { FINAL_RECALL_TRIES, submitted, type PhaseKind, type TaskProgress } from "./flow";

/** What the student typed: one text, or the text of each named box. */
export type Answer = string | Readonly<Record<string, string>>;

/** What the student wrote for a solution path: the lines with their notes and branches, and the answer sentence. */
export interface PathAnswer {
  readonly lines: readonly PathLineInput[];
  readonly sentence: string;
}

/** The key of the problem of a single answer; boxes are named by their id. */
export const SINGLE_ANSWER = "answer";

export type Judgement =
  | { readonly status: "correct" }
  | { readonly status: "wrong"; readonly errorKind?: string; readonly hint?: string; readonly boxes?: Readonly<Record<string, BoxVerdict>> }
  | { readonly status: "unreadable"; readonly problems: Readonly<Record<string, { readonly reason: AnswerUnreadableReason; readonly where: Span }>> }
  | { readonly status: "unverifiable"; readonly reason: string };

export const solutionOf = (type: TaskType, task: Task): Solution => type.solve(task);

/** Judge an answer to a task of `type`. A task of the form `path` is judged by the solution path, not here. */
export function judge(type: TaskType, task: Task, answer: Answer): Judgement {
  const solution = solutionOf(type, task);
  if (type.answerForm === "path") throw new Error("a solution path is judged line by line, not as one answer");

  if (type.answerForm === "numbers") {
    if (typeof answer === "string" || !solution.fields) throw new Error("the form numbers needs the text of each box");
    const verdict = checkNumbers({ correct: solution.fields, context: solution.context, typicalErrors: type.typicalErrors }, answer);
    if (verdict.status === "wrong") return { status: "wrong", boxes: verdict.fields, ...(verdict.errorKind ? { errorKind: verdict.errorKind } : {}), ...(verdict.hint ? { hint: verdict.hint } : {}) };
    if (verdict.status === "unreadable") return { status: "unreadable", problems: verdict.fields };
    return verdict;
  }

  if (typeof answer !== "string") throw new Error(`the form ${type.answerForm} needs one text`);
  const verdict = checkAnswer(
    {
      answerForm: type.answerForm,
      correct: solution.correct,
      context: solution.context,
      typicalErrors: type.typicalErrors,
      ...(solution.choiceErrors ? { choiceErrors: solution.choiceErrors } : {}),
    },
    answer,
  );
  if (verdict.status === "unreadable") return { status: "unreadable", problems: { [SINGLE_ANSWER]: { reason: verdict.reason, where: verdict.where } } };
  if (verdict.status === "wrong") return { status: "wrong", ...(verdict.errorKind ? { errorKind: verdict.errorKind } : {}), ...(verdict.hint ? { hint: verdict.hint } : {}) };
  return verdict;
}

/**
 * What a judgement does to a task: a right or wrong answer is a submission, an input problem is not.
 * A task is finished by a right answer. A wrong answer can be corrected and handed in again; in the
 * final recall there is one correction, and a wrong second answer finishes the task (FR-012).
 */
export function settle(kind: PhaseKind, progress: TaskProgress, judgement: Judgement): { progress: TaskProgress; finished: boolean } {
  if (judgement.status === "unreadable" || judgement.status === "unverifiable") return { progress, finished: false };
  const counted = submitted(progress);
  return { progress: counted, finished: judgement.status === "correct" || (kind === "finalRecall" && counted.submissions >= FINAL_RECALL_TRIES) };
}

export interface AttemptContext {
  readonly id: string;
  readonly unitId: string;
  readonly areaId: string;
  readonly phase: AttemptPhase;
  readonly helpLevel: HelpLevel;
  /** 1 for the first handing in of the task. */
  readonly submissionNo: number;
  readonly attemptedAt: number;
}

/** The row for a handed-in answer, or, with no judgement, for giving the task up. */
export function attemptRow(task: Task, answer: Answer | PathAnswer, judgement: Judgement | undefined, context: AttemptContext): AttemptRow {
  if (judgement && judgement.status !== "correct" && judgement.status !== "wrong") throw new Error("an input problem is no answer and is not written to the record");
  return {
    id: context.id,
    taskTypeId: task.typeId,
    taskSeed: task.seed,
    unitId: context.unitId,
    areaId: context.areaId,
    phase: context.phase,
    helpLevel: context.helpLevel,
    outcome: judgement === undefined ? "gave_up" : judgement.status === "correct" ? "solved" : "wrong",
    answerJson: JSON.stringify(answer),
    firstErrorLine: null,
    errorKind: judgement?.status === "wrong" ? (judgement.errorKind ?? null) : null,
    submissionNo: context.submissionNo,
    attemptedAt: context.attemptedAt,
  };
}

/** The words for the error the checker named, from the type's typical errors or from the errors behind the wrong options of a choice; `null` if there is no name. */
export function errorLabelOf(type: TaskType, task: Task, errorKind: string | undefined): string | null {
  if (errorKind === undefined) return null;
  const typical = type.typicalErrors.find((error) => error.id === errorKind);
  if (typical) return typical.label;
  const behindOption = Object.values(solutionOf(type, task).choiceErrors ?? {}).find((error) => error.id === errorKind);
  return behindOption?.label ?? null;
}
