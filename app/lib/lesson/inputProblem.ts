/**
 * Whether what a student typed can be read (FR-008). Used by the answer components when the student
 * leaves a field: an input that cannot be read is reported at the field as an input problem, never
 * as a wrong answer. It reads through the same parser as the checker, so what is reported here is
 * what the checker would not read either. The reason is a code; the words are in the locale files.
 */
import { readAnswer, type AnswerUnreadableReason } from "~/lib/checker/answer";

export type InputProblem = AnswerUnreadableReason;

/** The reason `text` cannot be read, or `null` if it can, or if there is nothing typed yet. */
export function problemOf(form: "number" | "term", text: string, variables: readonly string[]): InputProblem | null {
  if (text.trim() === "") return null;
  const read = readAnswer(form, text, { variables });
  if (read.ok) return null;
  return read.verdict.status === "unreadable" ? read.verdict.reason : null;
}
