/**
 * The shape of the fixtures for the measuring tests of the path checker (SC-010, SC-011). A case is
 * one task with a correct path, the mistakes that can be built into single lines of it, and paths
 * that deviate from it and are still right. All of it is written for these tests: the paths, the
 * numbers and the mistakes are the author's own. They are not taken from any student's notes.
 */
import type { PathLineInput, PathTask } from "~/lib/checker/path";

/** One error built into a correct path: it replaces `replaces` lines from the step it belongs to with `lines`. */
export interface Mistake {
  readonly id: string;
  readonly replaces: number;
  readonly lines: readonly PathLineInput[];
}

/** A line of the correct path with the wrong versions of it. */
export interface Step {
  readonly line: PathLineInput;
  readonly mistakes?: readonly Mistake[];
}

/** A path that goes another way, put together or skipped, and is still right. */
export interface Alternative {
  readonly name: string;
  readonly lines: readonly PathLineInput[];
}

export interface PathCase {
  readonly name: string;
  readonly task: PathTask;
  /** The numbers behind the names the task gives (`p`, `q`, `D`), for the oracle of the tests. */
  readonly given: Readonly<Record<string, number>>;
  readonly correct: readonly Step[];
  readonly alternatives: readonly Alternative[];
}

/** One mistaken path: the correct path with one error built in, and where that error is. */
export interface MistakenPath {
  readonly caseName: string;
  readonly mistake: string;
  /** The index of the first line the error changed. */
  readonly index: number;
  readonly lines: readonly PathLineInput[];
  readonly task: PathTask;
  readonly given: Readonly<Record<string, number>>;
  /** The correct path, for the oracle. */
  readonly correct: readonly PathLineInput[];
  readonly replaces: number;
  readonly replacement: readonly PathLineInput[];
}

/** Every mistaken path of the cases: each mistake of each step, one at a time. */
export function mistakenPaths(cases: readonly PathCase[]): MistakenPath[] {
  return cases.flatMap((pathCase) => {
    const correct = pathCase.correct.map((step) => step.line);
    return pathCase.correct.flatMap((step, index) =>
      (step.mistakes ?? []).map(
        (mistake): MistakenPath => ({
          caseName: pathCase.name,
          mistake: mistake.id,
          index,
          lines: [...correct.slice(0, index), ...mistake.lines, ...correct.slice(index + mistake.replaces)],
          task: pathCase.task,
          given: pathCase.given,
          correct,
          replaces: mistake.replaces,
          replacement: mistake.lines,
        }),
      ),
    );
  });
}
