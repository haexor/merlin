/**
 * The check of a solution path, line by line (contracts/checker.md section 5). The checker always
 * judges the whole path; the page decides when to show it (FR-037, `lesson/submission.ts`).
 *
 * - Rule 1: the first line is compared with the task. Rule 2: every other line must follow from the
 *   line before it in its branch: the same solutions do (steps may be put together or skipped), fewer
 *   do when the line is a branch of its own. Rule 3: the smallest index of a line that does not is
 *   `firstInvalid`. Rule 4: a later line that follows from a wrong line is a `followUp`. Rule 5: the
 *   wrong lines a typical error makes from the line before are compared with the first invalid line;
 *   no match, no name. Rule 6: a note is compared with the step it names and only hints. Rule 7: the
 *   parts. Rule 8: `complete`.
 * - A line is `unreadable` (an input problem) or `unverifiable` (outside the exact domain) and then
 *   never wrong. The same holds for a step that cannot be decided against a line it could follow.
 * - Lines about the givens (`D = 4`, a probe) have numbers only. They are true or not and are not
 *   the line the next one follows from; that stays the last line about the unknown.
 * - One level of branches: a line with a branch follows from the last line of that branch, or from
 *   the main path; a line without one follows from the last line without one.
 */
import type { CheckContext } from "./context";
import { compareSets } from "./equation";
import { normalForm } from "./equal";
import { matchTypicalError, type TypicalError } from "./errors";
import { noteMatches, prepareContext, readLine, readNote, withGivens, type LineRole, type PathContext, type PathLineInput, type ReadLine } from "./line";
import { Unverifiable, type Num } from "./number";
import { parse, type Expr, type Parsed, type Span, type UnreadableReason } from "./parse";
import { constantValue } from "./polynomial";
import { followsFrom, sameLine, solutionsOf, truthOf, type Step } from "./relate";

export type { PathLineInput };

export type LineVerdict = "valid" | "invalid" | "followUp" | "unreadable" | "unverifiable";
/** What a note is, compared with the step it names; `unchecked` when there is nothing to compare or it cannot be decided. */
export type NoteVerdict = "none" | "matches" | "mismatch" | "unreadable" | "unchecked";

export const PART_IDS = ["approach", "transformations", "result", "solutionSet", "check", "answerSentence"] as const;
export type PartId = (typeof PART_IDS)[number];
/** `unchecked`: there, but nothing to judge it by (free text, or only lines the checker could not decide). */
export type PartStatus = "ok" | "faulty" | "missing" | "unchecked";
/** Only the parts the task asks for (FR-030). */
export type Parts = Readonly<Partial<Record<PartId, PartStatus>>>;

/** What counts as the solution: the solutions of the equation as a set in the students' notation, such as `L = {2; -2}` or `L = {}`. */
export interface PathGoal {
  readonly kind: "solutionSet";
  readonly set: string;
}

export interface PathTask {
  /** The equation the task gives, in the students' notation. The first line is compared with it. */
  readonly start: string;
  readonly goal: PathGoal;
  readonly parts: readonly PartId[];
  readonly context: CheckContext;
  readonly typicalErrors: readonly TypicalError[];
}

export interface LineProblem {
  readonly reason: UnreadableReason;
  readonly where: Span;
}

export interface PathVerdict {
  /** One verdict per line, in the order they were given. */
  readonly lines: readonly LineVerdict[];
  readonly notes: readonly NoteVerdict[];
  /** For a line that cannot be read, why and where. */
  readonly problems: readonly (LineProblem | undefined)[];
  /** The index in `lines`, counting from 0, of the first line that is invalid. */
  readonly firstInvalid?: number;
  /** The name of the error behind the first invalid line, only if a typical error of the task makes exactly that line. */
  readonly errorKind?: string;
  readonly hint?: string;
  readonly parts: Parts;
  readonly complete: boolean;
}

// ---------------------------------------------------------------- the task

interface Prepared {
  readonly context: PathContext;
  readonly start: Parsed;
  readonly goal: readonly Num[];
}

/** The number a term is once the givens are put in, or `undefined` if it has a variable or lies outside the exact domain. */
function numberOf(expr: Expr, context: PathContext): Num | undefined {
  const put = withGivens({ kind: "expression", expr }, context);
  try {
    return put.kind === "expression" ? constantValue(normalForm(put.expr)) : undefined;
  } catch (error) {
    if (error instanceof Unverifiable) return undefined;
    throw error;
  }
}

/** The task read once. Throws `Error` for what is wrong in the content, which is nothing a student wrote. */
function prepare(task: PathTask): Prepared {
  const context = prepareContext(task.context);
  const start = parse(task.start, { variables: context.variables });
  if (start.kind === "unreadable") throw new Error(`the start of the task cannot be read: "${task.start}" (${start.reason})`);
  const set = parse(task.goal.set, { variables: context.variables });
  if (set.kind !== "solutionSet") throw new Error(`the goal of the task is no solution set: "${task.goal.set}"`);
  const goal = set.elements.map((element) => {
    const value = numberOf(element, context);
    if (!value) throw new Error(`an element of the goal is no number: "${task.goal.set}"`);
    return value;
  });
  return { context, start: withGivens(start, context), goal };
}

// ---------------------------------------------------------------- the lines

/** A line the next ones can follow from: about the unknown, readable. */
interface Entry {
  readonly index: number;
  readonly line: Parsed;
  readonly branch: string | undefined;
  /** The entry this one was checked against; `undefined` for the first, which is checked against the task. */
  readonly after: Entry | undefined;
  verdict: LineVerdict;
}

const last = <T>(items: readonly T[], test: (item: T) => boolean): T | undefined => {
  for (let index = items.length - 1; index >= 0; index--) if (test(items[index]!)) return items[index];
  return undefined;
};

/** The line a new line follows from: in its branch the last line of that branch, otherwise the last line of the main path. */
function predecessorOf(entries: readonly Entry[], branch: string | undefined): Entry | undefined {
  const own = branch === undefined ? undefined : last(entries, (entry) => entry.branch === branch);
  return own ?? last(entries, (entry) => entry.branch === undefined);
}

/** The newest line in the same branch, or on the main path, that was valid; the task itself if there is none. */
function lastValid(entries: readonly Entry[], branch: string | undefined, start: Parsed): Parsed {
  return last(entries, (entry) => entry.verdict === "valid" && (entry.branch === branch || entry.branch === undefined))?.line ?? start;
}

interface Judged {
  readonly verdict: LineVerdict;
}

/** The verdict of a line about the unknown. Valid beats a follow-up, which beats undecided, which beats invalid. */
function judgeChain(entries: readonly Entry[], line: Parsed, branch: string | undefined, start: Parsed, sawInvalid: boolean): Judged & { after: Entry | undefined } {
  const after = predecessorOf(entries, branch);
  const trusted = after !== undefined && (after.verdict === "valid" || after.verdict === "unverifiable");
  const reference = lastValid(entries, branch, start);
  const candidates = trusted && after.line !== reference ? [after.line, reference] : [trusted ? after.line : reference];
  const steps: Step[] = candidates.map((candidate) => followsFrom(candidate, line, branch !== undefined));
  if (steps.includes("follows")) return { verdict: "valid", after };
  const fromWrong: Step | undefined = !trusted && after && sawInvalid ? followsFrom(after.line, line, branch !== undefined) : undefined;
  if (fromWrong === "follows") return { verdict: "followUp", after };
  return { verdict: steps.includes("unverifiable") || fromWrong === "unverifiable" ? "unverifiable" : "invalid", after };
}

function judgeNumbersOnly(line: Parsed, sawInvalid: boolean): LineVerdict {
  const truth = truthOf(line);
  if (truth === "true") return "valid";
  if (truth === "unverifiable") return "unverifiable";
  return sawInvalid ? "followUp" : "invalid";
}

// ---------------------------------------------------------------- notes, parts, complete

/** `x = value` (the unknown alone on the left, a number on the right), the way a solution is written on its own line. */
function valueOf(line: Parsed, context: PathContext): Num | undefined {
  if (line.kind !== "equation" || line.left.kind !== "var" || !context.unknowns.has(line.left.name)) return undefined;
  return numberOf(line.right, context);
}

type Role = PartId | "other";

function roleOf(role: LineRole, line: Parsed, first: boolean, context: PathContext): Role {
  if (role === "probe") return "check";
  if (role === "auxiliary") return "transformations";
  if (first) return "approach";
  if (line.kind === "solutionSet") return "solutionSet";
  return valueOf(line, context) ? "result" : "transformations";
}

function statusOf(verdicts: readonly LineVerdict[]): PartStatus {
  if (verdicts.length === 0) return "missing";
  if (verdicts.some((verdict) => verdict === "invalid" || verdict === "followUp")) return "faulty";
  return verdicts.every((verdict) => verdict === "unverifiable") ? "unchecked" : "ok";
}

/**
 * Several solutions written one under the other (`x = 4`, then `x = -4`) are the cases of the line
 * before them, as if each stood in its own branch (`x₁`, `x₂`): the student does not have to know the
 * branch button. It takes a run of two or more lines `unknown = number` with no branch and different
 * numbers; equal numbers share a branch. A single such line stays on the main path and is still
 * wrong when it drops a solution. Lines that cannot be read do not break a run.
 */
function withCases(read: readonly ReadLine[], context: PathContext): ReadLine[] {
  const result = [...read];
  let run: { index: number; name: string; value: Num }[] = [];
  const close = (): void => {
    const values: Num[] = [];
    for (const member of run) if (!values.some((known) => compareSets({ kind: "finite", roots: [known] }, { kind: "finite", roots: [member.value] }) === "equal")) values.push(member.value);
    if (values.length >= 2) {
      for (const member of run) {
        const at = values.findIndex((known) => compareSets({ kind: "finite", roots: [known] }, { kind: "finite", roots: [member.value] }) === "equal");
        const item = result[member.index]!;
        if (item.ok) result[member.index] = { ...item, branch: `${member.name}${at + 1}` };
      }
    }
    run = [];
  };
  read.forEach((item, index) => {
    if (!item.ok) return;
    const value = item.role === "chain" && item.branch === undefined ? valueOf(item.line, context) : undefined;
    const name = item.line.kind === "equation" && item.line.left.kind === "var" ? item.line.left.name : undefined;
    if (value && name && (run.length === 0 || run[0]!.name === name)) run.push({ index, name, value });
    else {
      close();
      if (value && name) run.push({ index, name, value });
    }
  });
  close();
  return result;
}

export function checkPath(task: PathTask, input: readonly PathLineInput[], answerSentence = ""): PathVerdict {
  const { context, start, goal } = prepare(task);
  const read = withCases(input.map((entry) => readLine(entry, context)), context);
  const verdicts: LineVerdict[] = [];
  const problems: (LineProblem | undefined)[] = [];
  const entries: Entry[] = [];
  const roles: Role[] = [];
  const entryOf = new Map<number, Entry>();
  let firstInvalid: number | undefined;
  let errorKind: { id: string; hint: string } | undefined;

  read.forEach((item, index) => {
    if (!item.ok) {
      verdicts.push("unreadable");
      problems.push({ reason: item.reason, where: item.where });
      roles.push("other");
      return;
    }
    problems.push(undefined);
    const sawInvalid = firstInvalid !== undefined;
    let verdict: LineVerdict;
    let before: Parsed;
    if (item.role === "chain") {
      const judged = judgeChain(entries, item.line, item.branch, start, sawInvalid);
      verdict = judged.verdict;
      before = judged.after?.line ?? start;
      const entry: Entry = { index, line: item.line, branch: item.branch, after: judged.after, verdict };
      entries.push(entry);
      entryOf.set(index, entry);
    } else {
      verdict = judgeNumbersOnly(item.line, sawInvalid);
      before = last(entries, (entry) => entry.verdict === "valid" || entry.verdict === "unverifiable")?.line ?? start;
    }
    verdicts.push(verdict);
    roles.push(roleOf(item.role, item.line, item.role === "chain" && entries.length === 1, context));
    if (verdict === "invalid" && firstInvalid === undefined) {
      firstInvalid = index;
      const match = matchTypicalError(item.line, before, task.typicalErrors, sameLine);
      if (match) errorKind = { id: match.id, hint: match.hint };
    }
  });

  const notes = input.map((entry, index): NoteVerdict => {
    const note = readNote(entry.note ?? "", context);
    if (note.kind !== "operation") return note.kind;
    const own = entryOf.get(index);
    const next = [...entryOf.values()].filter((candidate) => candidate.after === own);
    if (!own || next.length === 0) return "unchecked";
    const results = next.map((candidate) => noteMatches(own.line, note.operation, candidate.line));
    if (results.includes("mismatch")) return "mismatch";
    return results.every((result) => result === "matches") ? "matches" : "unchecked";
  });

  const parts: Partial<Record<PartId, PartStatus>> = {};
  for (const part of task.parts) {
    parts[part] = part === "answerSentence" ? (answerSentence.trim() === "" ? "missing" : "unchecked") : statusOf(verdicts.filter((_verdict, index) => roles[index] === part));
  }

  return {
    lines: verdicts,
    notes,
    problems,
    ...(firstInvalid === undefined ? {} : { firstInvalid }),
    ...(errorKind ? { errorKind: errorKind.id, hint: errorKind.hint } : {}),
    parts,
    complete: firstInvalid === undefined && !verdicts.includes("followUp") && reaches(goal, read, verdicts, context),
  };
}

/** Do the valid lines that give solutions (a value, or a set) give exactly the solutions of the goal, and is there such a line? */
function reaches(goal: readonly Num[], read: readonly ReturnType<typeof readLine>[], verdicts: readonly LineVerdict[], context: PathContext): boolean {
  const given: Num[] = [];
  let lines = 0;
  read.forEach((item, index) => {
    if (!item.ok || item.role !== "chain" || verdicts[index] !== "valid") return;
    const value = valueOf(item.line, context);
    if (value) {
      lines++;
      given.push(value);
    } else if (item.line.kind === "solutionSet") {
      try {
        const set = solutionsOf(item.line);
        lines++;
        if (set.kind === "finite") given.push(...set.roots);
      } catch (error) {
        if (!(error instanceof Unverifiable)) throw error;
      }
    }
  });
  return lines > 0 && compareSets({ kind: "finite", roots: given }, { kind: "finite", roots: goal }) === "equal";
}
