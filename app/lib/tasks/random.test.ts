import { describe, expect, it } from "vitest";
import { createRandom } from "./random";

describe("createRandom", () => {
  it("gives the same sequence for the same seed", () => {
    const a = createRandom(42);
    const b = createRandom(42);
    expect(Array.from({ length: 20 }, () => a.float())).toEqual(Array.from({ length: 20 }, () => b.float()));
  });

  it("gives different sequences for different seeds", () => {
    const first = (seed: number) => Array.from({ length: 5 }, ((r) => () => r.float())(createRandom(seed)));
    expect(first(1)).not.toEqual(first(2));
  });

  it("keeps its algorithm: the first values of seed 1 are pinned, so stored seeds keep meaning the same task", () => {
    const random = createRandom(1);
    expect([random.float(), random.float(), random.float()]).toEqual([
      0.6270739405881613, 0.002735721180215478, 0.5274470399599522,
    ]);
  });

  it("stays in [0, 1)", () => {
    const random = createRandom(7);
    for (let i = 0; i < 5000; i++) {
      const value = random.float();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("draws whole numbers in a closed range and reaches both ends", () => {
    const random = createRandom(3);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(random.int(-2, 3));
    expect([...seen].sort((x, y) => x - y)).toEqual([-2, -1, 0, 1, 2, 3]);
  });

  it("draws the only number of a range with one value", () => {
    expect(createRandom(5).int(4, 4)).toBe(4);
  });

  it("rejects a range that is empty or not whole", () => {
    expect(() => createRandom(1).int(3, 2)).toThrow(RangeError);
    expect(() => createRandom(1).int(0.5, 2)).toThrow(RangeError);
  });

  it("picks an element and rejects an empty list", () => {
    const random = createRandom(9);
    const items = ["a", "b", "c"] as const;
    const seen = new Set(Array.from({ length: 100 }, () => random.pick(items)));
    expect(seen).toEqual(new Set(items));
    expect(() => random.pick([])).toThrow(RangeError);
  });

  it("accepts any integer seed, also zero and negative ones", () => {
    expect(createRandom(0).float()).toBeTypeOf("number");
    expect(createRandom(-5).float()).not.toBe(createRandom(5).float());
  });
});
