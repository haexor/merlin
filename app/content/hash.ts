/**
 * The hash of a task type for the content gate (contracts/content-format.md section 4). It is not
 * the text of the type's functions, which differs between the build and a script, but what the type
 * gives: its data, and for a few fixed seeds the task, whether the properties hold, the solution and
 * the wrong lines of every typical error. A change of any of these asks for a new run of
 * `pnpm content:verify`; a rewrite that gives the same results does not.
 *
 * The hash is for finding changes, not for security, so a small non-cryptographic hash is enough
 * and it needs no async API.
 */
import { readAnswer } from "~/lib/checker/answer";
import { readNumbers } from "~/lib/checker/numbers";
import { wrongPathLines } from "./pathTask";
import type { Solution, Task, TaskType } from "./schema";

/** The seeds the hash looks at. Changing them changes every hash. */
export const HASH_SEEDS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const VERSION = "c1";

/** cyrb53: a 53-bit hash of a string, as 14 hexadecimal digits. */
function cyrb53(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const value = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return value.toString(16).padStart(14, "0");
}

/** JSON with the keys in order, so that how an object was written does not matter, and with room for the exact numbers (bigint) of the checker's lines. */
function stringify(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (typeof item === "bigint") return `${item}n`;
    if (item !== null && typeof item === "object" && !Array.isArray(item)) {
      return Object.fromEntries(Object.entries(item).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
    }
    return item;
  });
}

/** The wrong lines each typical error makes from the correct answer of a solution. */
function wrongLines(type: TaskType, solution: Solution): Record<string, unknown> {
  if (type.answerForm === "choice") return {};
  if (type.answerForm === "path") {
    const lines = wrongPathLines(type, solution);
    return Object.fromEntries(type.typicalErrors.map((error) => [error.id, lines.filter((line) => line.errorId === error.id).map((line) => [line.at, line.inputs])]));
  }
  if (type.answerForm === "numbers") {
    const boxes = solution.fields ? readNumbers(solution.fields, solution.context) : undefined;
    if (!boxes?.ok) return { unreadable: solution.fields ?? solution.correct };
    return Object.fromEntries(type.typicalErrors.map((error) => [error.id, error.produce(boxes.line)]));
  }
  const correct = readAnswer(type.answerForm, solution.correct, solution.context);
  if (!correct.ok) return { unreadable: solution.correct };
  return Object.fromEntries(type.typicalErrors.map((error) => [error.id, error.produce(correct.line)]));
}

function describeVariant(type: TaskType, seed: number): unknown {
  try {
    const task: Task = type.generate(seed);
    const solution = type.solve(task);
    return {
      task,
      properties: type.properties.map((property) => [property.id, property.holds(task)]),
      solution,
      wrong: wrongLines(type, solution),
    };
  } catch (error) {
    return { failed: error instanceof Error ? error.message : String(error) };
  }
}

/** The hash of what a task type is and gives. */
export function contentHash(type: TaskType): string {
  const description = {
    id: type.id,
    skillId: type.skillId,
    kind: type.kind,
    aids: type.aids,
    answerForm: type.answerForm,
    parameters: type.parameters,
    hints: type.hints,
    typicalErrors: type.typicalErrors.map(({ id, label, hint }) => ({ id, label, hint })),
    properties: type.properties.map(({ id, description: text }) => ({ id, description: text })),
    variants: HASH_SEEDS.map((seed) => describeVariant(type, seed)),
  };
  return `${VERSION}-${cyrb53(stringify(description))}`;
}
