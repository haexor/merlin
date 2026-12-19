/**
 * An independent judge of a solution path for the measuring tests (SC-010, SC-011): it works with
 * floating point numbers and the quadratic formula, not with the exact numbers and solver of the
 * checker. It says whether a line is a legitimate step from the correct lines before it.
 */
import type { PathLineInput, PathTask } from "~/lib/checker/path";
import { parse, type Parsed } from "~/lib/checker/parse";
import { containedRoots, floatLine, sameRoots, type FloatLine } from "./floatLine";

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

/** The branch a line belongs to: its label, or the index of `x₁ = …`; undefined on the main path. */
export function branchKey(input: PathLineInput): string | undefined {
  const text = input.branch ?? /^\s*(x[_₀-₉\d]+)\s*=/.exec(input.text)?.[1];
  if (text === undefined) return undefined;
  return [...text].map((char) => (SUBSCRIPTS.includes(char) ? String(SUBSCRIPTS.indexOf(char)) : char)).filter((char) => char !== "_").join("");
}

/** The line as the oracle reads it. A line the parser cannot read is a mistake in the fixture. */
export function read(task: PathTask, text: string): Parsed {
  const parsed = parse(text, { variables: [...task.context.variables, "x1", "x2", "x3"] });
  if (parsed.kind === "unreadable") throw new Error(`the fixture has a line that cannot be read: ${text}`);
  return parsed;
}

export function meaning(task: PathTask, given: Readonly<Record<string, number>>, text: string): FloatLine {
  return floatLine(read(task, text), given);
}

/**
 * Is `input` a legitimate step after the lines in `before`? A statement about numbers must be true. A
 * line on the main path must have the same solutions as the last such line before it (or the task);
 * a line of a branch may have fewer.
 */
export function legitimate(task: PathTask, given: Readonly<Record<string, number>>, before: readonly PathLineInput[], input: PathLineInput): boolean {
  const line = meaning(task, given, input.text);
  if (line.kind === "statement") return line.holds;
  const key = branchKey(input);
  let reference: FloatLine = meaning(task, given, task.start);
  for (const earlier of before) {
    const other = meaning(task, given, earlier.text);
    if (other.kind !== "roots") continue;
    const earlierKey = branchKey(earlier);
    if (earlierKey === undefined || earlierKey === key) reference = other;
  }
  if (reference.kind !== "roots") return false;
  return key === undefined ? sameRoots(line.roots, reference.roots) : containedRoots(line.roots, reference.roots);
}
