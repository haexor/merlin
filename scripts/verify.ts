/**
 * The checks of the content gate for one task type (contracts/content-format.md section 4):
 * variants from fixed seeds, the properties, the solution through the checker, the cross-check of
 * the typical errors' wrong lines, and that each error is named as itself. `content-verify.ts` runs
 * this for every type and writes the hashes. Only here and in tests do cross-checks run; the app
 * does not.
 */
import { checkAnswer, readAnswer, type AnswerTask } from "~/lib/checker/answer";
import { compareParsed } from "~/lib/checker/equal";
import type { Line } from "~/lib/checker/errors";
import { checkNumbers, readNumbers } from "~/lib/checker/numbers";
import { matchTypicalError } from "~/lib/checker/errors";
import { checkPath, type PathTask, type PathVerdict } from "~/lib/checker/path";
import { pathTaskOf, wrongPathLines } from "~/content/pathTask";
import { GenerateError, generate, variantKey } from "~/lib/tasks/generate";
import type { Solution, Task, TaskType } from "~/content/schema";
import { crossCheck } from "~~/tests/helpers/crosscheck";

export interface VerifyReport {
  readonly typeId: string;
  /** How many variants were made and looked at. */
  readonly variants: number;
  /** How many of them differ for the student (SC-012). */
  readonly distinct: number;
  /** Every problem, one sentence each; empty when the type passes. */
  readonly problems: readonly string[];
}

export interface VerifyOptions {
  readonly variants?: number;
  readonly firstSeed?: number;
}

const MIN_VARIANTS = 25;
const MIN_DISTINCT = 10;
const CROSS_CHECK_SEED = 1;

const message = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Variants, properties and determinism of `generate`. Returns the tasks that could be made. */
function makeVariants(type: TaskType, firstSeed: number, count: number, problems: string[]): Task[] {
  const tasks: Task[] = [];
  for (let seed = firstSeed; seed < firstSeed + count; seed++) {
    try {
      const task = generate(type, seed);
      if (JSON.stringify(type.generate(seed)) !== JSON.stringify(task)) problems.push(`seed ${seed}: generate does not give the same task for the same seed`);
      tasks.push(task);
    } catch (error) {
      problems.push(error instanceof GenerateError ? error.message : `seed ${seed}: generate failed: ${message(error)}`);
    }
  }
  const distinct = new Set(tasks.map(variantKey)).size;
  if (count >= MIN_DISTINCT && tasks.length > 0 && distinct < MIN_DISTINCT) {
    problems.push(`only ${distinct} different variants in ${tasks.length}, at least ${MIN_DISTINCT} are needed`);
  }
  return tasks;
}

function checkChoice(type: TaskType, task: Task, correct: string, choiceErrors: Readonly<Record<string, unknown>> | undefined, problems: string[]): void {
  const ids = task.options?.map((option) => option.id) ?? [];
  if (!ids.includes(correct)) problems.push(`seed ${task.seed}: the right answer ${correct} is not among the options`);
  for (const key of Object.keys(choiceErrors ?? {})) {
    if (!ids.includes(key) || key === correct) problems.push(`seed ${task.seed}: choiceErrors names ${key}, which is not a wrong option`);
  }
  void type;
}

/** The model path of a task of the form path, and the wrong lines of the typical errors put into it. */
function checkPathSolution(type: TaskType, task: Task, solution: Solution, used: Set<string>, problems: string[]): void {
  const where = `seed ${task.seed}`;
  const spec = solution.path;
  if (!spec || spec.model.length === 0) {
    problems.push(`${where}: a task of the form path needs a path with a model solution`);
    return;
  }
  const gaps = spec.gaps ?? [];
  if (gaps.some((gap) => !Number.isInteger(gap) || gap < 0 || gap >= spec.model.length) || new Set(gaps).size !== gaps.length || gaps.length >= spec.model.length) {
    problems.push(`${where}: the gaps ${JSON.stringify(gaps)} are not different lines of the model path, or leave no line given`);
  }
  let pathTask: PathTask;
  let model: PathVerdict;
  try {
    pathTask = pathTaskOf(type, solution);
    model = checkPath(pathTask, spec.model, solution.correct);
  } catch (error) {
    problems.push(`${where}: the start or the goal of the path cannot be read (${message(error)})`);
    return;
  }
  model.lines.forEach((verdict, index) => {
    if (verdict !== "valid") problems.push(`${where}: line ${index + 1} of the model path is not valid (${verdict})`);
  });
  model.notes.forEach((note, index) => {
    if (note === "mismatch" || note === "unreadable") problems.push(`${where}: the note of line ${index + 1} of the model path is ${note === "mismatch" ? "not what the next line does" : "not readable"}`);
  });
  if (model.lines.every((verdict) => verdict === "valid")) {
    if (!model.complete) problems.push(`${where}: the model path does not reach the solution ${spec.goal}`);
    for (const part of spec.parts) {
      if (model.parts[part] === "missing" || model.parts[part] === "faulty") problems.push(`${where}: the model path has no ${part}, which the task asks for`);
    }
  } else {
    return;
  }

  for (const wrong of wrongPathLines(type, solution)) {
    used.add(wrong.errorId);
    const outcomes = wrong.inputs.map((input) => ({ input, verdict: checkPath(pathTask, [...spec.model.slice(0, wrong.at), input], solution.correct) }));
    const recognised = outcomes.filter(({ verdict }) => verdict.firstInvalid === wrong.at && verdict.lines[wrong.at] === "invalid");
    if (recognised.length === 0) {
      const shown = outcomes.map(({ input, verdict }) => `"${input.text}": ${verdict.lines[wrong.at] ?? "none"}`).join(", ");
      problems.push(`${where}: the wrong line of ${wrong.errorId} at line ${wrong.at + 1} is not invalid in the path (${shown})`);
      continue;
    }
    for (const { input, verdict } of recognised) {
      if (verdict.errorKind !== wrong.errorId) {
        problems.push(`${where}: the wrong line "${input.text}" of ${wrong.errorId} is named ${verdict.errorKind ?? "nothing"}, not ${wrong.errorId}`);
      }
    }
  }
}

/** The wrong lines of every typical error: not equal to the correct line, not equal at any point of the cross-check, and named as the error itself. */
function checkErrors(type: TaskType, task: Task, correct: Line, used: Set<string>, problems: string[]): void {
  for (const error of type.typicalErrors) {
    for (const wrong of error.produce(correct)) {
      used.add(error.id);
      if (compareParsed(wrong, correct) === "equal") {
        problems.push(`seed ${task.seed}: the wrong line of ${error.id} is equal to the correct line`);
        continue;
      }
      if (wrong.kind === "expression" && correct.kind === "expression" && crossCheck(wrong.expr, correct.expr, { seed: CROSS_CHECK_SEED }) === "equal") {
        problems.push(`seed ${task.seed}: the wrong line of ${error.id} is equal to the correct line at every point of the cross-check`);
        continue;
      }
      const named = matchTypicalError(wrong, correct, type.typicalErrors);
      if (named?.id !== error.id) {
        problems.push(`seed ${task.seed}: the wrong line of ${error.id} is named ${named ? named.id : "nothing"}, not ${error.id}`);
      }
    }
  }
}

/** The boxes of a `numbers` task: the solution names every box of the task, the checker calls it correct, then the errors. */
function checkNumbersSolution(type: TaskType, task: Task, solution: Solution, used: Set<string>, problems: string[]): void {
  const boxes = (task.fields ?? []).map((field) => field.id).sort().join(",");
  const given = Object.keys(solution.fields ?? {}).sort().join(",");
  if (!solution.fields || boxes === "" || boxes !== given) {
    problems.push(`seed ${task.seed}: the solution needs fields for exactly the boxes of the task (task: ${boxes || "none"}, solution: ${given || "none"})`);
    return;
  }
  const correct = readNumbers(solution.fields, solution.context);
  if (!correct.ok) {
    problems.push(`seed ${task.seed}: the checker cannot read the correct numbers ${JSON.stringify(solution.fields)}`);
    return;
  }
  const verdict = checkNumbers({ correct: solution.fields, context: solution.context, typicalErrors: type.typicalErrors }, solution.fields);
  if (verdict.status !== "correct") {
    problems.push(`seed ${task.seed}: the checker does not call the correct answer ${JSON.stringify(solution.fields)} correct (${verdict.status})`);
    return;
  }
  checkErrors(type, task, correct.line, used, problems);
}

/** The solution through the checker, and the wrong lines of every typical error. */
function checkSolutionAndErrors(type: TaskType, task: Task, used: Set<string>, problems: string[]): void {
  const solution = type.solve(task);
  if (JSON.stringify(type.solve(task)) !== JSON.stringify(solution)) problems.push(`seed ${task.seed}: solve does not give the same solution for the same task`);

  if (type.answerForm === "choice") return checkChoice(type, task, solution.correct, solution.choiceErrors, problems);
  if (type.answerForm === "path") return checkPathSolution(type, task, solution, used, problems);
  if (type.answerForm === "numbers") return checkNumbersSolution(type, task, solution, used, problems);

  const answerTask: AnswerTask = {
    answerForm: type.answerForm,
    correct: solution.correct,
    context: solution.context,
    typicalErrors: type.typicalErrors,
  };
  const verdict = checkAnswer(answerTask, solution.correct);
  if (verdict.status !== "correct") {
    problems.push(`seed ${task.seed}: the checker does not call the correct answer "${solution.correct}" correct (${verdict.status})`);
    return;
  }
  const correct = readAnswer(type.answerForm, solution.correct, solution.context);
  if (correct.ok) checkErrors(type, task, correct.line, used, problems);
}

/** Run the gate's checks for one task type. */
export function verifyTaskType(type: TaskType, options: VerifyOptions = {}): VerifyReport {
  const count = options.variants ?? MIN_VARIANTS;
  const problems: string[] = [];
  const tasks = makeVariants(type, options.firstSeed ?? 1, count, problems);
  const used = new Set<string>();
  for (const task of tasks) {
    try {
      checkSolutionAndErrors(type, task, used, problems);
    } catch (error) {
      problems.push(`seed ${task.seed}: ${message(error)}`);
    }
  }
  if (type.answerForm !== "choice" && tasks.length > 0) {
    for (const error of type.typicalErrors) {
      if (!used.has(error.id)) problems.push(`the typical error ${error.id} never produces a line, so nothing shows that the checker names it`);
    }
  }
  return { typeId: type.id, variants: tasks.length, distinct: new Set(tasks.map(variantKey)).size, problems };
}
