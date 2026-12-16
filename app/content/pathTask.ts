/**
 * The bridge from the content of a path task to the checker (contracts/checker.md section 5): the
 * task for `checkPath` made from a task type and its solution, and the wrong lines the type's typical
 * errors make from the lines of the model path. The page uses the first to judge a path; the content
 * gate uses both, and the hash of a type looks at the second.
 */
import type { PathLineInput, PathTask } from "~/lib/checker/path";
import { prepareContext, readLine } from "~/lib/checker/line";
import { printLine } from "~/lib/checker/print";
import type { Solution, TaskType } from "./schema";

/** The task for the checker. A solution without a path is a mistake in the content. */
export function pathTaskOf(type: Pick<TaskType, "typicalErrors">, solution: Solution): PathTask {
  if (!solution.path) throw new Error("a task of the form path needs a path");
  return {
    start: solution.path.start,
    goal: { kind: "solutionSet", set: solution.path.goal },
    parts: solution.path.parts,
    context: solution.context,
    typicalErrors: type.typicalErrors,
  };
}

/**
 * A wrong line a typical error makes, and where it goes: it replaces the model line `at`, after the
 * model lines before it. A student may write it on the main path or on the branch of the line it
 * replaces, so both are given (once, if they are the same); the error must be named wherever the
 * checker calls the line wrong.
 */
export interface WrongPathLine {
  readonly errorId: string;
  readonly at: number;
  readonly inputs: readonly PathLineInput[];
}

/** The index of a branch written as `x₁ = …`, if the line is written like that. */
const indexedName = (input: PathLineInput): string | undefined => /^\s*(x[_₀-₉\d]+)\s*=/.exec(input.text)?.[1];

type Read = ReturnType<typeof readLine>;

/** The model line a line follows from: the last line about the unknown in its branch, else the last on the main path. */
function predecessorOf(read: readonly Read[], index: number): number | undefined {
  const item = read[index];
  if (!item?.ok) return undefined;
  let own: number | undefined;
  let trunk: number | undefined;
  for (let earlier = 0; earlier < index; earlier += 1) {
    const candidate = read[earlier];
    if (!candidate?.ok || candidate.role !== "chain") continue;
    if (candidate.branch === undefined) trunk = earlier;
    else if (candidate.branch === item.branch) own = earlier;
  }
  return own ?? trunk;
}

/**
 * For every line of the model path that is about the unknown, the wrong lines each typical error
 * makes from the line it follows from. The checker compares a wrong line with exactly that line.
 */
export function wrongPathLines(type: Pick<TaskType, "typicalErrors">, solution: Solution): WrongPathLine[] {
  const path = solution.path;
  if (!path) return [];
  const read = path.model.map((input) => readLine(input, prepareContext(solution.context)));
  const wrong: WrongPathLine[] = [];
  read.forEach((item, index) => {
    if (!item.ok || item.role !== "chain") return;
    const before = predecessorOf(read, index);
    const origin = before === undefined ? undefined : read[before];
    if (!origin?.ok) return;
    const own = path.model[index]!;
    const name = indexedName(own);
    for (const error of type.typicalErrors) {
      for (const line of error.produce(origin.line)) {
        const text = printLine(line);
        const inputs: PathLineInput[] = [{ text }];
        if (own.branch !== undefined) inputs.unshift({ text, branch: own.branch });
        else if (name !== undefined && line.kind === "equation" && line.left.kind === "var" && line.left.name === "x") inputs.unshift({ text: text.replace(/^x\b/, name) });
        wrong.push({ errorId: error.id, at: index, inputs });
      }
    }
  });
  return wrong;
}
