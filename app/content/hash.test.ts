import { describe, expect, it } from "vitest";
import { lineOf } from "~~/tests/helpers/lines";
import type { TaskType } from "./schema";
import { HASH_SEEDS, contentHash } from "./hash";

function type(overrides: Partial<TaskType> = {}): TaskType {
  const wrongOf = (shift: number) => () => [lineOf(`x + ${shift}`)];
  return {
    id: "t",
    goalId: "g",
    kind: "recall",
    aids: "none",
    answerForm: "term",
    parameters: { d: { min: 1, max: 3 } },
    hints: ["eins", "zwei", "drei"],
    typicalErrors: [{ id: "shift", label: "Shift", hint: "Prüfe die Zahl.", produce: wrongOf(2) }],
    properties: [{ id: "small", description: "d is small", holds: (task) => (task.values.d ?? 0) < 4 }],
    generate: (seed) => ({ typeId: "t", seed, values: { d: (seed % 3) + 1 }, statement: `d = ${(seed % 3) + 1}` }),
    solve: (task) => ({ correct: `x + ${task.values.d}`, context: { variables: ["x"] } }),
    ...overrides,
  };
}

describe("contentHash", () => {
  it("is the same for the same type, from one call to the next", () => {
    expect(contentHash(type())).toBe(contentHash(type()));
    expect(contentHash(type())).toMatch(/^c1-[0-9a-f]{14}$/);
  });

  it("changes when a hint, a label or a property description changes", () => {
    const base = contentHash(type());
    expect(contentHash(type({ hints: ["eins", "zwei", "vier"] }))).not.toBe(base);
    expect(contentHash(type({ goalId: "h" }))).not.toBe(base);
    expect(contentHash(type({ parameters: { d: { min: 1, max: 4 } } }))).not.toBe(base);
    expect(contentHash(type({ aids: "calculator" }))).not.toBe(base);
  });

  it("changes when what the type generates, solves or counts as an error changes", () => {
    const base = contentHash(type());
    expect(contentHash(type({ generate: (seed) => ({ typeId: "t", seed, values: { d: (seed % 3) + 2 }, statement: "d" }) }))).not.toBe(base);
    expect(contentHash(type({ solve: (task) => ({ correct: `x - ${task.values.d}`, context: { variables: ["x"] } }) }))).not.toBe(base);
    const other = type().typicalErrors[0]!;
    expect(contentHash(type({ typicalErrors: [{ ...other, produce: () => [lineOf("x + 5")] }] }))).not.toBe(base);
    expect(contentHash(type({ properties: [{ id: "small", description: "d is small", holds: () => false }] }))).not.toBe(base);
  });

  it("does not depend on how the functions are written, only on what they give", () => {
    const rewritten = type({ solve: (task) => ({ context: { variables: ["x"] }, correct: "x + " + String(task.values.d) }) });
    expect(contentHash(rewritten)).toBe(contentHash(type()));
  });

  it("gives a hash for a type whose functions throw, and a different one than for a working type", () => {
    const broken = type({ solve: () => { throw new Error("no solution"); } });
    expect(contentHash(broken)).toMatch(/^c1-/);
    expect(contentHash(broken)).not.toBe(contentHash(type()));
  });

  it("looks at several seeds", () => {
    expect(HASH_SEEDS.length).toBeGreaterThanOrEqual(5);
  });
});
