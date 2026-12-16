/**
 * Making a task from a type and a seed (contracts/content-format.md section 3). The type's
 * `generate` does the work; this keeps what the contract promises: the task belongs to the type and
 * the seed it was asked for, its numbers are finite, and it keeps every `property` of the type
 * (FR-031). A variant that breaks a property is never delivered; it is a `GenerateError`.
 */
import type { Task, TaskType } from "~/content/schema";

/** A variant the type made that must not reach a student. The message names the type, the seed and why. */
export class GenerateError extends Error {
  constructor(typeId: string, seed: number, reason: string) {
    super(`task type ${typeId}, seed ${seed}: ${reason}`);
    this.name = "GenerateError";
  }
}

function assertSeed(seed: number): void {
  if (!Number.isSafeInteger(seed)) throw new RangeError(`a seed is a whole number, not ${seed}`);
}

/** The task of `type` for `seed`: the same seed always gives the same task. */
export function generate(type: TaskType, seed: number): Task {
  assertSeed(seed);
  const task = type.generate(seed);
  if (task.typeId !== type.id) throw new GenerateError(type.id, seed, `the task says it is of type ${task.typeId}`);
  if (task.seed !== seed) throw new GenerateError(type.id, seed, `the task carries the seed ${task.seed}`);
  for (const [name, value] of Object.entries(task.values)) {
    if (!Number.isFinite(value)) throw new GenerateError(type.id, seed, `the value ${name} is not a finite number`);
  }
  const broken = type.properties.filter((property) => !property.holds(task)).map((property) => property.id);
  if (broken.length > 0) throw new GenerateError(type.id, seed, `breaks the properties ${broken.join(", ")}`);
  return task;
}

/**
 * What makes two variants the same for the student: the numbers and the text, not the seed. Used
 * to count how many different variants a type gives (SC-012).
 */
export function variantKey(task: Task): string {
  const values = Object.entries(task.values).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
  return JSON.stringify([task.typeId, values, task.statement, task.options ?? null]);
}

/** How many seeds `generateMany` looks at per task it is asked for, before it gives up. */
const SEEDS_PER_TASK = 20;

/**
 * `count` tasks from the seeds `firstSeed`, `firstSeed + 1`, … A seed whose variant breaks a
 * property is skipped, as a student's session would skip it; the content gate does not skip but
 * calls `generate` itself, so that a type which breaks its own properties is caught there. Throws
 * a `GenerateError` when the type gives too few valid variants.
 */
export function generateMany(type: TaskType, firstSeed: number, count: number): Task[] {
  assertSeed(firstSeed);
  const tasks: Task[] = [];
  const lastSeed = firstSeed + count * SEEDS_PER_TASK;
  let lastError: GenerateError | undefined;
  for (let seed = firstSeed; seed < lastSeed && tasks.length < count; seed++) {
    try {
      tasks.push(generate(type, seed));
    } catch (error) {
      if (!(error instanceof GenerateError)) throw error;
      lastError = error;
    }
  }
  if (tasks.length < count) {
    throw new GenerateError(type.id, firstSeed, `only ${tasks.length} of ${count} valid variants in ${count * SEEDS_PER_TASK} seeds (${lastError?.message ?? "no seed tried"})`);
  }
  return tasks;
}
