/**
 * Typical errors (contracts/checker.md section 5, rule 5; data-model.md `TypicalError`). A typical
 * error makes its wrong lines from the correct line before it. The checker compares what the
 * student wrote with those lines: when one matches, the error is named and its hint is shown. When
 * none matches there is no name. The checker never guesses a cause.
 */
import { compareParsed, type TermComparison } from "./equal";
import type { AnyLine } from "./parse";

/** What a student writes on one line, as read by the parser; for the form `numbers`, the boxes of the answer. */
export type Line = AnyLine;

export interface TypicalError {
  readonly id: string;
  /** Short name of the misconception, for the content and the report. */
  readonly label: string;
  /** Neutral hint for the student (FR-009, FR-011). */
  readonly hint: string;
  /** The wrong lines this error makes from the correct line before it (or, for an answer, from the correct answer). */
  produce(correct: Line): readonly Line[];
}

export interface ErrorMatch {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
}

/**
 * The first error in the list, in list order, that produces a line equal to `input`. Input outside
 * the exact domain matches nothing: an unverifiable line is not evidence for a cause. `compare` says
 * when two lines are the same; by default the exact comparison of `compareParsed`.
 */
export function matchTypicalError(
  input: Line,
  correct: Line,
  errors: readonly TypicalError[],
  compare: (first: Line, second: Line) => TermComparison = compareParsed,
): ErrorMatch | undefined {
  for (const error of errors) {
    if (error.produce(correct).some((wrong) => compare(input, wrong) === "equal")) {
      return { id: error.id, label: error.label, hint: error.hint };
    }
  }
  return undefined;
}
