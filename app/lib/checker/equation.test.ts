import { describe, expect, it } from "vitest";
import { createRandom } from "~/lib/tasks/random";
import { Unverifiable, roundToDecimals, toText, type Num } from "./number";
import { parse } from "./parse";
import { compareEquations, compareSets, equivalentEquations, solve, type Equation, type SolutionSet } from "./equation";

const eq = (text: string, variables: readonly string[] = ["x"]): Equation => {
  const parsed = parse(text, { variables });
  if (parsed.kind !== "equation") throw new Error(`not an equation: ${text}`);
  return { left: parsed.left, right: parsed.right };
};

/** The roots as text, sorted, so that a test reads like the set it expects; "all" for every number. */
function roots(set: SolutionSet): string[] | "all" {
  return set.kind === "all" ? "all" : set.roots.map((root) => toText(root)).sort();
}
const solved = (text: string) => roots(solve(eq(text)));

/** An approximate value, for the cross-check only: the exact value rounded to 12 places. */
const approx = (value: Num): number => {
  const fraction = roundToDecimals(value, 12);
  return Number(fraction.n) / Number(fraction.d);
};

describe("solving linear equations", () => {
  it.each([
    ["x + 3 = 5", ["2"]],
    ["2x - 6 = 0", ["3"]],
    ["3x = 1", ["1/3"]],
    ["1/2 x + 1/3 = 5/6", ["1"]],
    ["5 - x = 2x + 8", ["-1"]],
    ["x/4 = 1,5", ["6"]],
    ["√2 x = 2", ["√2"]],
  ])("%s", (text, expected) => {
    expect(solved(text)).toEqual(expected);
  });

  it("calls an equation that is true for every number 'all', and one that is true for none the empty set", () => {
    expect(solved("x + 1 = 1 + x")).toBe("all");
    expect(solved("2 = 2")).toBe("all");
    expect(solved("x + 1 = x + 2")).toEqual([]);
    expect(solved("3 = 4")).toEqual([]);
  });
});

describe("solving quadratic equations exactly", () => {
  it.each([
    ["two solutions, whole: x^2 - 6x + 5 = 0", "x^2 - 6x + 5 = 0", ["1", "5"]],
    ["D = 0 gives one solution: x^2 - 6x + 9 = 0", "x^2 - 6x + 9 = 0", ["3"]],
    ["D < 0 gives the empty set: x^2 + 2x + 5 = 0", "x^2 + 2x + 5 = 0", []],
    ["p = 0, two solutions: x^2 - 16 = 0", "x^2 - 16 = 0", ["-4", "4"]],
    ["p = 0, D < 0: x^2 + 9 = 0", "x^2 + 9 = 0", []],
    ["p = 0, one solution: x^2 = 0", "x^2 = 0", ["0"]],
    ["q = 0: x^2 - 6x = 0", "x^2 - 6x = 0", ["0", "6"]],
    ["q = 0 and p = 0 together: 3x^2 = 0", "3x^2 = 0", ["0"]],
    ["a other than 1: 2x^2 - 5x - 3 = 0", "2x^2 - 5x - 3 = 0", ["-1/2", "3"]],
    ["negative a: -x^2 + 4 = 0", "-x^2 + 4 = 0", ["-2", "2"]],
    ["fractions: x^2 - 1/2 x - 1/2 = 0", "x^2 - 1/2 x - 1/2 = 0", ["-1/2", "1"]],
    ["roots stay roots: x^2 - 2 = 0", "x^2 - 2 = 0", ["-√2", "√2"]],
    ["roots with a rational part: x^2 - 2x - 4 = 0", "x^2 - 2x - 4 = 0", ["1 + √5", "1 - √5"].sort()],
    ["a square root is simplified: x^2 = 8", "x^2 = 8", ["-2√2", "2√2"]],
    ["brackets: (x - 3)^2 = 4", "(x - 3)^2 = 4", ["1", "5"]],
    ["both sides with x: x^2 = 3x + 4", "x^2 = 3x + 4", ["-1", "4"]],
    ["a product of brackets: (x - 2)(x + 7) = 0", "(x - 2)(x + 7) = 0", ["-7", "2"]],
    ["a decimal: 0,5x^2 = 2", "0,5x^2 = 2", ["-2", "2"]],
  ])("%s", (_name, text, expected) => {
    expect(solved(text)).toEqual(expected);
  });

  it("agrees with a float computation on 300 seeded quadratics with whole coefficients", () => {
    const random = createRandom(2026);
    for (let index = 0; index < 300; index++) {
      const [a, b, c] = [random.int(-5, 5) || 1, random.int(-9, 9), random.int(-9, 9)];
      const set = solve(eq(`${a}x^2 + ${b}x + ${c} = 0`));
      const d = b * b - 4 * a * c;
      const expected = d < 0 ? [] : d === 0 ? [-b / (2 * a)] : [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)];
      if (set.kind !== "finite") throw new Error("a quadratic with a != 0 has a finite set");
      expect(set.roots.map(approx).sort((l, r) => l - r), `${a}x^2+${b}x+${c}`).toHaveLength(expected.length);
      set.roots.map(approx).sort((l, r) => l - r).forEach((value, i) => expect(value).toBeCloseTo(expected.sort((l, r) => l - r)[i]!, 9));
    }
  });
});

describe("solving biquadratic equations by substitution", () => {
  it.each([
    ["x^4 - 5x^2 + 4 = 0", ["-1", "-2", "1", "2"].sort()],
    ["x^4 - 13x^2 + 36 = 0", ["-2", "-3", "2", "3"].sort()],
    ["x^4 - 16 = 0", ["-2", "2"]],
    ["x^4 = 0", ["0"]],
    ["x^4 - 3x^2 = 0", ["-√3", "0", "√3"].sort()],
  ])("%s", (text, expected) => {
    expect(solved(text)).toEqual(expected);
  });

  it("drops the inner solution that is negative: x^4 - x^2 - 12 = 0 has z = 4 and z = -3, so only x = ±2", () => {
    expect(solved("x^4 - x^2 - 12 = 0")).toEqual(["-2", "2"]);
  });

  it("gives the empty set when both inner solutions are negative or there are none", () => {
    expect(solved("x^4 + 5x^2 + 4 = 0")).toEqual([]);
    expect(solved("x^4 + x^2 + 1 = 0")).toEqual([]);
  });

  it("solves what factors with x: x^3 - 4x = 0", () => {
    expect(solved("x^3 - 4x = 0")).toEqual(["-2", "0", "2"].sort());
  });
});

describe("what the solver does not decide", () => {
  it.each([
    ["a cubic", "x^3 - 2 = 0"],
    ["a degree 4 that is not biquadratic", "x^4 + x - 1 = 0"],
    ["degree 5", "x^5 - x - 1 = 0"],
    ["two unknowns", "x + y = 2"],
  ])("calls %s unverifiable", (_name, text) => {
    expect(() => solve(eq(text, ["x", "y"]))).toThrow(Unverifiable);
  });

  it("calls an irrational coefficient under a quadratic unverifiable instead of guessing", () => {
    expect(() => solve(eq("x^2 - √2 x - √3 = 0"))).toThrow(Unverifiable);
  });

  it("still solves a quadratic with an irrational coefficient when its discriminant is rational", () => {
    // D = 2 + 4 = 6, so x = (√2 ± √6)/2
    expect(solved("x^2 - √2 x - 1 = 0")).toEqual(["1/2√2 + 1/2√6", "1/2√2 - 1/2√6"].sort());
    expect(solved("x^2 - √2 x + 1 = 0")).toEqual([]);
  });

  it("calls a root of a term with the unknown unverifiable", () => {
    expect(() => solve(eq("√x = 2"))).toThrow(Unverifiable);
  });
});

describe("comparing solution sets", () => {
  const set = (text: string) => solve(eq(text));
  it("calls the same solutions equal whatever the order, and the empty sets equal", () => {
    expect(compareSets(set("x^2 = 4"), set("(x - 2)(x + 2) = 0"))).toBe("equal");
    expect(compareSets(set("x^2 + 1 = 0"), set("x + 1 = x + 5"))).toBe("equal");
  });

  it("finds a part of the other set, in both directions", () => {
    expect(compareSets(set("x - 2 = 0"), set("x^2 = 4"))).toBe("subset");
    expect(compareSets(set("x^2 = 4"), set("x - 2 = 0"))).toBe("superset");
    expect(compareSets(set("x^2 = 4"), set("x^2 + 1 = 0"))).toBe("superset");
    expect(compareSets(set("x^2 + 1 = 0"), set("x^2 = 4"))).toBe("subset");
  });

  it("calls overlapping or distant sets different", () => {
    expect(compareSets(set("x^2 = 4"), set("x^2 - x - 6 = 0"))).toBe("different");
    expect(compareSets(set("x = 1"), set("x = 2"))).toBe("different");
  });

  it("puts 'all' above every finite set, and equal to itself", () => {
    expect(compareSets(set("x = 1"), set("x = x"))).toBe("subset");
    expect(compareSets(set("x = x"), set("x + 1 = 1 + x"))).toBe("equal");
    expect(compareSets(set("x = x"), set("x = 1"))).toBe("superset");
  });
});

describe("equivalent equations", () => {
  it.each([
    ["x + 3 = 5", "x = 2"],
    ["x^2 - 6x + 5 = 0", "(x - 1)(x - 5) = 0"],
    ["x^2 - 6x + 5 = 0", "(x - 3)^2 = 4"],
    ["2x^2 = 8", "x^2 = 4"],
    ["x^2 = 4", "4 = x^2"],
    ["x^2 + 5 = 0", "x^2 + 1 = 0"],
    ["x(x - 6) = 0", "x^2 - 6x = 0"],
  ])("sees %s and %s as equivalent", (left, right) => {
    expect(equivalentEquations(eq(left), eq(right))).toBe(true);
  });

  it.each([
    ["x^2 = 4", "x = 2"],
    ["x^2 = 4", "x = 2 + 2"],
    ["(x - 3)^2 = 4", "x - 3 = 2"],
    ["x^2 - 6x = 0", "x - 6 = 0"],
    ["x + 3 = 5", "x = 8"],
    ["x^2 = 9", "x^2 = 4"],
  ])("sees %s and %s as different", (left, right) => {
    expect(equivalentEquations(eq(left), eq(right))).toBe(false);
  });

  it("is exact: x^2 = 2 differs from x^2 = 2.0000001 and equals x^2 = 4/2", () => {
    expect(equivalentEquations(eq("x^2 = 2"), eq("x^2 = 2,0000001"))).toBe(false);
    expect(equivalentEquations(eq("x^2 = 2"), eq("x^2 = 4/2"))).toBe(true);
  });

  it("compares equations with several unknowns only up to a factor that is not zero", () => {
    const vars = ["x", "y", "a"];
    expect(equivalentEquations(eq("y = 2x + 1", vars), eq("2y = 4x + 2", vars))).toBe(true);
    expect(equivalentEquations(eq("y = 2x + 1", vars), eq("y - 1 = 2x", vars))).toBe(true);
    expect(equivalentEquations(eq("y = 2x + 1", vars), eq("y = 2x + 2", vars))).toBe(false);
  });

  it("throws Unverifiable where the solver cannot decide, and compareEquations says so as a value", () => {
    expect(() => equivalentEquations(eq("x^3 = 2"), eq("x^3 = 3"))).toThrow(Unverifiable);
    expect(compareEquations(eq("x^3 = 2"), eq("x^3 = 3"))).toBe("unverifiable");
    expect(compareEquations(eq("x^2 = 4"), eq("x = 2"))).toBe("superset");
    expect(compareEquations(eq("x = 2"), eq("x^2 = 4"))).toBe("subset");
    expect(compareEquations(eq("x^2 = 4"), eq("x^2 = 9"))).toBe("different");
    expect(compareEquations(eq("x^2 = 4"), eq("(x-2)(x+2) = 0"))).toBe("equal");
  });

  it("finds proportional equations equal even where the solver would give up", () => {
    expect(compareEquations(eq("x^3 = 2"), eq("2x^3 = 4"))).toBe("equal");
  });
});
