import { describe, expect, it } from "vitest";
import type { Task, TaskType } from "~/content/schema";
import { GenerateError, generate, generateMany, variantKey } from "./generate";
import { createRandom } from "./random";

/** A small task type: y = a·x² + b·x + c with whole numbers, a ≠ 0 and D ≠ 0 kept by construction. */
function quadraticType(overrides: Partial<Pick<TaskType, "properties" | "generate">> = {}): TaskType {
  const make = (seed: number): Task => {
    const random = createRandom(seed);
    const a = random.pick([-3, -2, -1, 1, 2, 3]);
    const x1 = random.int(-6, 6);
    const x2 = random.int(-6, 6);
    // a·(x − x1)(x − x2): D = a²(x1 − x2)², zero only when x1 = x2.
    const [b, c] = [-a * (x1 + x2), a * x1 * x2];
    return { typeId: "nullstellen", seed, values: { a, b, c }, statement: `y = ${a}x² + ${b}x + ${c}` };
  };
  return {
    id: "nullstellen",
    skillId: "nullstellen",
    kind: "procedure",
    aids: "none",
    answerForm: "solutionSet",
    parameters: {},
    hints: ["a", "b", "c"],
    typicalErrors: [],
    properties: [
      { id: "a-nonzero", description: "a is not zero", holds: (task) => task.values.a !== 0 },
      { id: "d-positive", description: "D is greater than zero", holds: (task) => (task.values.b ?? 0) ** 2 - 4 * (task.values.a ?? 0) * (task.values.c ?? 0) > 0 },
    ],
    generate: make,
    solve: () => ({ correct: "{1}", context: { variables: ["x"] } }),
    ...overrides,
  };
}

describe("generate", () => {
  it("gives the same task for the same seed, today and in every call", () => {
    const type = quadraticType();
    for (const seed of [1, 2, 3, 99, 12345]) {
      expect(generate(type, seed)).toEqual(generate(type, seed));
    }
  });

  it("keeps the property of every variant, and never gives a degenerate one", () => {
    const type = quadraticType();
    let delivered = 0;
    for (let seed = 1; seed <= 400; seed++) {
      let task: Task;
      try {
        task = generate(type, seed);
      } catch (error) {
        // The type above does not exclude D = 0 itself, so the call must refuse those seeds.
        expect(error).toBeInstanceOf(GenerateError);
        continue;
      }
      delivered++;
      expect(task.values.a).not.toBe(0);
      expect((task.values.b ?? 0) ** 2 - 4 * (task.values.a ?? 0) * (task.values.c ?? 0)).toBeGreaterThan(0);
    }
    expect(delivered).toBeGreaterThan(300);
  });

  it("refuses a variant that breaks a property and names the property and the seed", () => {
    const type = quadraticType({
      generate: (seed) => ({ typeId: "nullstellen", seed, values: { a: 0, b: 1, c: 1 }, statement: "y = x + 1" }),
    });
    try {
      generate(type, 5);
      expect.unreachable("must throw");
    } catch (error) {
      expect(error).toBeInstanceOf(GenerateError);
      const message = (error as GenerateError).message;
      expect(message).toContain("a-nonzero");
      expect(message).toContain("nullstellen");
      expect(message).toContain("5");
    }
  });

  it("refuses a task that carries another type or another seed than it was asked for", () => {
    const wrongType = quadraticType({ generate: (seed) => ({ typeId: "other", seed, values: { a: 1, b: -3, c: 2 }, statement: "s" }) });
    const wrongSeed = quadraticType({ generate: () => ({ typeId: "nullstellen", seed: 0, values: { a: 1, b: -3, c: 2 }, statement: "s" }) });
    expect(() => generate(wrongType, 3)).toThrow(GenerateError);
    expect(() => generate(wrongSeed, 3)).toThrow(GenerateError);
  });

  it("refuses values that are not finite numbers", () => {
    const type = quadraticType({
      properties: [],
      generate: (seed) => ({ typeId: "nullstellen", seed, values: { a: Number.NaN }, statement: "s" }),
    });
    expect(() => generate(type, 1)).toThrow(GenerateError);
  });

  it("refuses a seed that is not a whole number", () => {
    expect(() => generate(quadraticType(), 1.5)).toThrow(RangeError);
    expect(() => generate(quadraticType(), Number.NaN)).toThrow(RangeError);
  });

  it("does not let a property that throws pass as fulfilled", () => {
    const type = quadraticType({
      properties: [{ id: "boom", description: "fails", holds: () => { throw new Error("boom"); } }],
    });
    expect(() => generate(type, 1)).toThrow();
  });
});

describe("generateMany", () => {
  it("gives at least ten different variants for different seeds (SC-012)", () => {
    const type = quadraticType();
    const tasks = generateMany(type, 1, 25);
    expect(tasks).toHaveLength(25);
    expect(new Set(tasks.map(variantKey)).size).toBeGreaterThanOrEqual(10);
  });

  it("skips seeds the type refuses and still gives the number asked for", () => {
    const tasks = generateMany(quadraticType(), 1, 40);
    expect(tasks).toHaveLength(40);
    expect(new Set(tasks.map((task) => task.seed)).size).toBe(40);
    expect(tasks.every((task) => task.seed >= 1)).toBe(true);
  });

  it("gives up when a type delivers no valid variant at all", () => {
    const type = quadraticType({ properties: [{ id: "never", description: "never holds", holds: () => false }] });
    expect(() => generateMany(type, 1, 5)).toThrow(GenerateError);
  });
});

describe("variantKey", () => {
  it("is the same for equal variants and differs when the values differ", () => {
    const base: Task = { typeId: "t", seed: 1, values: { a: 1, b: 2 }, statement: "s" };
    expect(variantKey(base)).toBe(variantKey({ ...base, seed: 2 }));
    expect(variantKey(base)).not.toBe(variantKey({ ...base, values: { a: 1, b: 3 } }));
    expect(variantKey(base)).not.toBe(variantKey({ ...base, statement: "t" }));
    expect(variantKey(base)).toBe(variantKey({ ...base, values: { b: 2, a: 1 } }));
  });
});
