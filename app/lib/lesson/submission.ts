/**
 * Handing in a solution path, as pure rules (FR-030, FR-037, FR-010). The checker always judges the
 * whole path (`checkPath`); what is decided here is when the page may show it: in the guided
 * practice at once, line by line, so that mistakes are not practised; in every other phase only
 * after "Abgeben", and until then only whether a line can be read. After the evaluation the student
 * may improve the path and hand it in again. Each handing in is an attempt of its own, with its
 * `submission_no`, the `help_level` and the phase; only the first counts for the stars. The model
 * solution is offered after the first evaluation (`flow.ts`).
 *
 * A path that cannot be read is an input problem, and one the checker cannot decide is not judged:
 * neither is a submission, and nothing is written for it, the same as for a single answer (`submit.ts`).
 */
import type { Task } from "~/content/schema";
import type { PathLineInput } from "~/lib/checker/line";
import { prepareContext, readLine } from "~/lib/checker/line";
import type { Span, UnreadableReason } from "~/lib/checker/parse";
import { checkPath, type LineProblem, type LineVerdict, type PartId, type PartStatus, type PathTask, type PathVerdict } from "~/lib/checker/path";
import type { AttemptRow } from "~/lib/progress/validators";
import type { AttemptPhase } from "~/lib/progress/vocabulary";
import type { PhaseKind, TaskProgress } from "./flow";
import { attemptRow, settle, type AttemptContext, type PathAnswer } from "./submit";

export type { PathAnswer };

/** When the lines of a path are judged: at once, or after the student hands the path in. */
export type FeedbackTiming = "immediate" | "afterSubmit";

export const feedbackTiming = (phase: AttemptPhase): FeedbackTiming => (phase === "guided" ? "immediate" : "afterSubmit");

/**
 * The lines that cannot be read, with the reason and where; the others are `undefined`. A line that is
 * not typed yet is not reported. This is all the student sees about the lines before handing in.
 */
export function readability(task: PathTask, lines: readonly PathLineInput[]): (LineProblem | undefined)[] {
  const context = prepareContext(task.context);
  return lines.map((entry) => {
    if (entry.text.trim() === "") return undefined;
    const read = readLine(entry, context);
    return read.ok ? undefined : { reason: read.reason, where: read.where };
  });
}

/** What the page may show of a line: nothing, or the verdict. */
export type ShownLine = "hidden" | LineVerdict;

/** The verdicts the page may show now. Before handing in (and not guided) only an unreadable line is shown. */
export function shownLines(phase: AttemptPhase, verdict: PathVerdict, submitted: boolean): ShownLine[] {
  if (submitted || feedbackTiming(phase) === "immediate") return [...verdict.lines];
  return verdict.lines.map((line): ShownLine => (line === "unreadable" ? "unreadable" : "hidden"));
}

/** The parts (FR-030) are shown with the evaluation, in every phase. */
export const shownParts = (_phase: AttemptPhase, verdict: PathVerdict, submitted: boolean): Readonly<Partial<Record<PartId, PartStatus>>> | undefined => (submitted ? verdict.parts : undefined);

export type PathJudgement =
  | { readonly status: "correct"; readonly verdict: PathVerdict }
  | { readonly status: "wrong"; readonly verdict: PathVerdict; readonly errorKind?: string; readonly hint?: string }
  | { readonly status: "unreadable"; readonly problems: Readonly<Record<string, { readonly reason: UnreadableReason; readonly where: Span }>> }
  | { readonly status: "unverifiable"; readonly reason: string }
  | { readonly status: "empty" };

/** Lines at the end that are empty are not part of the path. */
function withoutTrailingBlanks(lines: readonly PathLineInput[]): readonly PathLineInput[] {
  let end = lines.length;
  while (end > 0 && lines[end - 1]!.text.trim() === "") end -= 1;
  return lines.slice(0, end);
}

/**
 * Judge a path that is handed in. The keys of `problems` are the indices of the lines, counted from 0.
 * A path is correct when it is complete and has no wrong line; it is wrong when it has a wrong line or
 * stops before the solution. A path with a line the checker cannot decide is not judged, unless it is
 * complete anyway.
 */
export function submitPath(task: PathTask, lines: readonly PathLineInput[], sentence: string): PathJudgement {
  const path = withoutTrailingBlanks(lines);
  if (path.length === 0) return { status: "empty" };
  const verdict = checkPath(task, path, sentence);
  const problems: Record<string, { reason: UnreadableReason; where: Span }> = {};
  verdict.problems.forEach((problem, index) => {
    if (problem) problems[String(index)] = problem;
  });
  if (Object.keys(problems).length > 0) return { status: "unreadable", problems };
  if (verdict.firstInvalid !== undefined) {
    return { status: "wrong", verdict, ...(verdict.errorKind ? { errorKind: verdict.errorKind } : {}), ...(verdict.hint ? { hint: verdict.hint } : {}) };
  }
  if (verdict.complete) return { status: "correct", verdict };
  if (verdict.lines.includes("unverifiable")) return { status: "unverifiable", reason: "a line of the path is outside what the checker can decide" };
  return { status: "wrong", verdict };
}

/** What handing in does to the task: the same as for any answer, and nothing for an empty path. */
export function settlePath(kind: PhaseKind, progress: TaskProgress, judgement: PathJudgement): { progress: TaskProgress; finished: boolean } {
  if (judgement.status === "empty") return { progress, finished: false };
  return settle(kind, progress, judgement);
}

/** May the student improve the path and hand it in again? Until the task is finished: a right path finishes it, and so does the last try of the final recall. */
export const canResubmit = (_kind: PhaseKind, settled: { readonly finished: boolean }): boolean => !settled.finished;

/** The row for a handed-in path: `first_error_line` is counted from 1, `null` if no line was wrong. */
export function pathAttemptRow(task: Task, answer: PathAnswer, judgement: Extract<PathJudgement, { status: "correct" | "wrong" }>, context: AttemptContext): AttemptRow {
  const row = attemptRow(task, answer, judgement, context);
  const first = judgement.verdict.firstInvalid;
  return { ...row, firstErrorLine: first === undefined ? null : first + 1 };
}
