/**
 * What the page shows of a solution path, as pure functions (FR-030, FR-037, DESIGN.md section 6). The
 * checker always judges the whole path; what a line shows now depends on the phase and on whether the
 * student has handed in:
 *
 * - guided practice: each line is judged at once, from what is written now;
 * - every other phase: every line is neutral until the student hands the path in, and only then the
 *   verdict is shown. Nothing about right or wrong, and no hint, before that.
 *
 * A line that cannot be read is no verdict. It is reported at its field when the student leaves it, and
 * after handing in it is named with its reason. After the evaluation the student may change lines; a
 * line that was changed since is neutral again, because the verdict was about what it said before, and
 * the evaluation says it is the one of the last handing in.
 */
import type { PartId, PartStatus, PathTask, PathVerdict } from "~/lib/checker/path";
import { checkPath, PART_IDS } from "~/lib/checker/path";
import type { UnreadableReason } from "~/lib/checker/parse";
import type { AttemptPhase } from "~/lib/progress/vocabulary";
import { inputOf, type DraftLine } from "./pathDraft";
import { shownLines, shownParts, type PathJudgement } from "./submission";
import type { PathAnswer } from "./submit";

export type LineState = "neutral" | "valid" | "firstFault" | "fault" | "followUp" | "unreadable" | "unverifiable";

export interface LineView {
  readonly state: LineState;
  /** For `unreadable`: why. */
  readonly problem?: UnreadableReason;
  /** The name of the typical error behind the first wrong line, when the task knows one. */
  readonly label?: string;
  /** The note beside the line does not give the next line. Only after handing in. */
  readonly note?: "mismatch";
}

/** What was handed in and what the checker said, kept until the next handing in. */
export interface PathResult {
  readonly answer: PathAnswer;
  /** For each line handed in, its number in the whole path (`submission`). */
  readonly origin: readonly number[];
  readonly judgement: PathJudgement;
}

export interface PathEvaluation {
  /** The parts the task asks for, each with its status (FR-030). */
  readonly parts: readonly { readonly id: PartId; readonly status: PartStatus }[];
  /** The number, in the whole path, of the first wrong line. */
  readonly firstFault?: number;
  readonly complete: boolean;
  /** The student changed the path since handing in: the evaluation is the one of the last handing in. */
  readonly outdated: boolean;
}

export interface PathShown {
  /** One view per line of the whole path, in order. */
  readonly views: readonly LineView[];
  readonly evaluation?: PathEvaluation;
}

export interface PathShownInput {
  readonly task: PathTask;
  readonly phase: AttemptPhase;
  /** All lines of the path, in the order of the pages. */
  readonly lines: readonly DraftLine[];
  readonly sentence: string;
  readonly result?: PathResult;
  /** The words for the error the checker named. */
  readonly labelOf: (errorKind: string | undefined) => string | null;
}

const NEUTRAL: LineView = { state: "neutral" };

/** The view of each line handed in, put at the number it had in the whole path. */
function fromVerdict(verdict: PathVerdict, origin: readonly number[], size: number, shown: ReturnType<typeof shownLines>, input: PathShownInput, withProblems: boolean): LineView[] {
  const views: LineView[] = Array.from({ length: size }, () => NEUTRAL);
  shown.forEach((entry, position) => {
    const at = origin[position]!;
    const note = verdict.notes[position] === "mismatch" ? { note: "mismatch" as const } : {};
    switch (entry) {
      case "hidden":
        return;
      case "valid":
      case "followUp":
      case "unverifiable":
        views[at] = { state: entry, ...note };
        return;
      case "invalid": {
        const first = verdict.firstInvalid === position;
        const label = first ? input.labelOf(verdict.errorKind) : null;
        views[at] = { state: first ? "firstFault" : "fault", ...(label ? { label } : {}), ...note };
        return;
      }
      case "unreadable": {
        const problem = verdict.problems[position];
        if (withProblems && problem) views[at] = { state: "unreadable", problem: problem.reason };
        return;
      }
    }
  });
  return views;
}

/** The lines that are not empty, with the number each has in the whole path. */
function written(lines: readonly DraftLine[]): { inputs: ReturnType<typeof inputOf>[]; origin: number[] } {
  const origin: number[] = [];
  const inputs: ReturnType<typeof inputOf>[] = [];
  lines.forEach((line, index) => {
    if (line.text.trim() === "") return;
    origin.push(index);
    inputs.push(inputOf(line));
  });
  return { inputs, origin };
}

const same = (left: ReturnType<typeof inputOf>, right: ReturnType<typeof inputOf>): boolean => left.text === right.text && (left.note ?? "") === (right.note ?? "") && (left.branch ?? "") === (right.branch ?? "");

/** Which lines of the path differ from what was handed in; and whether something that was handed in is gone. */
function changes(lines: readonly DraftLine[], result: PathResult): { stale: boolean[]; gone: boolean } {
  const submitted = new Map(result.origin.map((at, position) => [at, result.answer.lines[position]!]));
  const stale = lines.map((line, index) => {
    if (line.text.trim() === "") return false;
    const before = submitted.get(index);
    return before === undefined || !same(inputOf(line), before);
  });
  const gone = result.origin.some((at) => at >= lines.length || lines[at]!.text.trim() === "");
  return { stale, gone };
}

export function pathShown(input: PathShownInput): PathShown {
  const { task, phase, lines, sentence, result } = input;
  const guided = phase === "guided";
  let views: LineView[] = lines.map(() => NEUTRAL);

  if (guided) {
    const { inputs, origin } = written(lines);
    if (inputs.length > 0) {
      const verdict = checkPath(task, inputs, "");
      views = fromVerdict(verdict, origin, lines.length, shownLines(phase, verdict, false), input, false);
    }
  }
  if (!result) return { views };

  const { stale, gone } = changes(lines, result);
  const judgement = result.judgement;
  let handed: LineView[] | undefined;
  if (judgement.status === "correct" || judgement.status === "wrong") {
    handed = fromVerdict(judgement.verdict, result.origin, lines.length, shownLines(phase, judgement.verdict, true), input, true);
  } else if (judgement.status === "unreadable") {
    handed = lines.map((_line, index) => {
      const position = result.origin.indexOf(index);
      const problem = position < 0 ? undefined : judgement.problems[String(position)];
      return problem ? { state: "unreadable" as const, problem: problem.reason } : NEUTRAL;
    });
  }
  if (handed) {
    const shownNow = handed;
    views = views.map((view, index) => {
      if (stale[index]) return view;
      const old = shownNow[index]!;
      return guided && old.state !== "unreadable" ? { ...view, ...(old.note ? { note: old.note } : {}) } : old;
    });
  }
  if (judgement.status !== "correct" && judgement.status !== "wrong") return { views };

  const verdict = judgement.verdict;
  const statuses = shownParts(phase, verdict, true) ?? {};
  const at = verdict.firstInvalid === undefined ? undefined : result.origin[verdict.firstInvalid];
  const first = at === undefined || stale[at] ? undefined : at;
  const evaluation: PathEvaluation = {
    parts: PART_IDS.flatMap((id) => (statuses[id] === undefined ? [] : [{ id, status: statuses[id] }])),
    ...(first === undefined ? {} : { firstFault: first }),
    complete: verdict.complete,
    outdated: stale.some(Boolean) || gone || result.answer.sentence !== sentence,
  };
  return { views, evaluation };
}
