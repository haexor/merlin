/**
 * The check of an answer (contracts/checker.md section 4): a number, a choice, a term or a
 * solution set. It decides by exact equality, so a fraction, a decimal and a root form of one value
 * agree, solutions may come in any order and a term may be written in any equal form.
 *
 * The verdict is `correct`, `wrong`, `unreadable` or `unverifiable`. Input that cannot be read, and
 * input the exact domain cannot decide, is never called wrong (FR-008). A wrong answer carries a
 * name and a hint only when it equals a wrong answer a typical error produces (FR-009); otherwise it
 * is plain wrong, with no text that has no proven cause.
 */
import type { CheckContext } from "./context";
import { compareParsed, normalForm, type TermComparison } from "./equal";
import { matchTypicalError, type ErrorMatch, type Line, type TypicalError } from "./errors";
import { Unverifiable, fromFraction, numEquals, roundToDecimals } from "./number";
import { parse, type Parsed, type Span, type UnreadableReason } from "./parse";
import { constantValue } from "./polynomial";

export interface AnswerTask {
  readonly answerForm: "number" | "choice" | "term" | "solutionSet";
  /** The correct answer in the students' notation; for a choice, the id of the right option. */
  readonly correct: string;
  readonly context: CheckContext;
  readonly typicalErrors: readonly TypicalError[];
  /** For a choice: the error that choosing a certain wrong option stands for. */
  readonly choiceErrors?: Readonly<Record<string, ErrorMatch>>;
}

/** The reasons of the parser, and the one only an answer has: it was read, but is not the kind asked for. */
export type AnswerUnreadableReason = UnreadableReason | "wrong-form";

export type AnswerVerdict =
  | { readonly status: "correct" }
  | { readonly status: "wrong"; readonly errorKind?: string; readonly hint?: string }
  | { readonly status: "unreadable"; readonly reason: AnswerUnreadableReason; readonly where: Span }
  | { readonly status: "unverifiable"; readonly reason: string };

type Read = { readonly ok: true; readonly line: Parsed } | { readonly ok: false; readonly verdict: AnswerVerdict };

const wrongForm = (text: string): Read => ({
  ok: false,
  verdict: { status: "unreadable", reason: "wrong-form", where: { start: 0, end: text.length } },
});

/** Read an answer of a form that is a line; a choice is not read. */
function read(form: "number" | "term" | "solutionSet", text: string, context: CheckContext): Read {
  const variables = form === "number" ? [] : context.variables;
  const parsed = parse(text, { variables });
  if (form === "solutionSet") {
    if (parsed.kind === "solutionSet") return { ok: true, line: parsed };
    // A set written without braces ("2; -2") is read as the set it means.
    const bare = parse(`{${text}}`, { variables });
    if (bare.kind === "solutionSet") return { ok: true, line: bare };
  }
  if (parsed.kind === "unreadable") return { ok: false, verdict: { status: "unreadable", reason: parsed.reason, where: parsed.where } };
  if (parsed.kind === "expression" && form !== "solutionSet") return { ok: true, line: parsed };
  // "y = term" is the usual way to write a function term; the term is what counts.
  if (form === "term" && parsed.kind === "equation" && parsed.left.kind === "var" && parsed.left.name === "y") {
    return { ok: true, line: { kind: "expression", expr: parsed.right } };
  }
  return wrongForm(text);
}

/** Does the answer equal the correct one? A number is compared after rounding the exact value if the task asks for it. */
function compare(task: AnswerTask, input: Line, correct: Line): TermComparison {
  const rounding = task.context.rounding;
  if (task.answerForm !== "number" || !rounding || input.kind !== "expression" || correct.kind !== "expression") {
    return compareParsed(input, correct);
  }
  try {
    const given = constantValue(normalForm(input.expr));
    const exact = constantValue(normalForm(correct.expr));
    if (!given || !exact) return "unverifiable";
    return numEquals(given, fromFraction(roundToDecimals(exact, rounding.decimals))) ? "equal" : "different";
  } catch (error) {
    if (error instanceof Unverifiable) return "unverifiable";
    throw error;
  }
}

function checkChoice(task: AnswerTask, choice: string): AnswerVerdict {
  if (choice === "") return { status: "unreadable", reason: "empty", where: { start: 0, end: 0 } };
  if (choice === task.correct) return { status: "correct" };
  const error = task.choiceErrors?.[choice];
  return error ? { status: "wrong", errorKind: error.id, hint: error.hint } : { status: "wrong" };
}

/** Judge an answer. Throws if the task's own correct answer cannot be read: that is a mistake of the content. */
export function checkAnswer(task: AnswerTask, answer: string): AnswerVerdict {
  if (task.answerForm === "choice") return checkChoice(task, answer);

  const correct = read(task.answerForm, task.correct, task.context);
  if (!correct.ok) {
    throw new Error(`the correct answer of the task cannot be read: "${task.correct}" (${JSON.stringify(correct.verdict)})`);
  }
  const given = read(task.answerForm, answer, task.context);
  if (!given.ok) return given.verdict;

  const comparison = compare(task, given.line, correct.line);
  if (comparison === "equal") return { status: "correct" };
  if (comparison === "unverifiable") return { status: "unverifiable", reason: "outside the exact domain" };
  const error = matchTypicalError(given.line, correct.line, task.typicalErrors);
  return error ? { status: "wrong", errorKind: error.id, hint: error.hint } : { status: "wrong" };
}

/** Read an answer of a form that is a line, as `checkAnswer` does; the content gate uses it to get the lines a task's errors start from. */
export { read as readAnswer };
export type { Read as ReadAnswer };
