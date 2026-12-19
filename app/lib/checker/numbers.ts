/**
 * The check of an answer in named number boxes (form `numbers`, contracts/checker.md section 4): the
 * two coordinates of a vertex, `x₁` and `x₂`, any task whose answer is a few numbers that belong to
 * different places. Each box is read as a `number`, so a fraction, a decimal and a root form of one
 * value agree in every box (FR-008). The boxes are named: a value in the wrong box is wrong.
 *
 * The verdict follows the rules of a single answer. A box that cannot be read makes the answer
 * `unreadable`, never wrong; a decided difference makes it `wrong`; a box the exact domain cannot decide
 * makes it `unverifiable` when nothing else is decided. A typical error is named only when the whole
 * answer equals one of the wrong answers the error produces (FR-009).
 */
import { readAnswer, type AnswerUnreadableReason } from "./answer";
import type { CheckContext } from "./context";
import { compareTerms } from "./equal";
import { matchTypicalError, type TypicalError } from "./errors";
import type { Expr, NumbersLine, Span } from "./parse";

export type { NumbersLine };

export interface NumbersTask {
  /** The correct number in the students' notation, per box. */
  readonly correct: Readonly<Record<string, string>>;
  readonly context: CheckContext;
  readonly typicalErrors: readonly TypicalError[];
}

export type BoxVerdict = "correct" | "wrong" | "unverifiable";
export type BoxProblem = { readonly reason: AnswerUnreadableReason; readonly where: Span };

export type NumbersVerdict =
  | { readonly status: "correct" }
  | { readonly status: "wrong"; readonly fields: Readonly<Record<string, BoxVerdict>>; readonly errorKind?: string; readonly hint?: string }
  | { readonly status: "unreadable"; readonly fields: Readonly<Record<string, BoxProblem>> }
  | { readonly status: "unverifiable"; readonly reason: string };

export type ReadNumbers =
  | { readonly ok: true; readonly line: NumbersLine }
  | { readonly ok: false; readonly unreadable: Readonly<Record<string, BoxProblem>> };

/** Read every box as a number. The names and the order of `fields` are kept; a box that cannot be read is named. */
export function readNumbers(fields: Readonly<Record<string, string>>, context: CheckContext): ReadNumbers {
  const read: Record<string, Expr> = {};
  const unreadable: Record<string, BoxProblem> = {};
  for (const [name, text] of Object.entries(fields)) {
    const box = readAnswer("number", text, context);
    if (box.ok && box.line.kind === "expression") read[name] = box.line.expr;
    else if (!box.ok && box.verdict.status === "unreadable") unreadable[name] = { reason: box.verdict.reason, where: box.verdict.where };
    else unreadable[name] = { reason: "wrong-form", where: { start: 0, end: text.length } };
  }
  return Object.keys(unreadable).length > 0 ? { ok: false, unreadable } : { ok: true, line: { kind: "numbers", fields: read } };
}

/**
 * Judge the boxes. `answer` has the text of every box by name; a box that is missing counts as empty.
 * Throws if the task's own correct numbers cannot be read: that is a mistake of the content.
 */
export function checkNumbers(task: NumbersTask, answer: Readonly<Record<string, string>>): NumbersVerdict {
  const correct = readNumbers(task.correct, task.context);
  if (!correct.ok) throw new Error(`the correct answer of the task cannot be read: ${JSON.stringify(task.correct)} (${JSON.stringify(correct.unreadable)})`);

  const given = readNumbers(Object.fromEntries(Object.keys(task.correct).map((name) => [name, answer[name] ?? ""])), task.context);
  if (!given.ok) return { status: "unreadable", fields: given.unreadable };

  const boxes = Object.fromEntries(
    Object.keys(correct.line.fields).map((name): [string, BoxVerdict] => {
      const result = compareTerms(given.line.fields[name]!, correct.line.fields[name]!);
      return [name, result === "equal" ? "correct" : result === "different" ? "wrong" : "unverifiable"];
    }),
  );
  const values = Object.values(boxes);
  if (values.every((box) => box === "correct")) return { status: "correct" };
  if (!values.includes("wrong")) return { status: "unverifiable", reason: "outside the exact domain" };
  const error = matchTypicalError(given.line, correct.line, task.typicalErrors);
  return error ? { status: "wrong", fields: boxes, errorKind: error.id, hint: error.hint } : { status: "wrong", fields: boxes };
}
