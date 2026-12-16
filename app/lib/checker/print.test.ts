import { describe, expect, it } from "vitest";
import { createRandom } from "~/lib/tasks/random";
import { compareParsed } from "./equal";
import { parse, type AnyLine, type Parsed } from "./parse";
import { printLine } from "./print";

const read = (text: string): Parsed => {
  const parsed = parse(text, { variables: ["x", "p", "q", "D"] });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
};

describe("printLine: a line in the students' notation", () => {
  it("writes simple lines as they are usually written", () => {
    expect(printLine(read("x^2 - 6x + 5 = 0"))).toBe("x^2 - 6 * x + 5 = 0");
    expect(printLine(read("x = -3 + √4"))).toBe("x = -3 + √4");
    expect(printLine(read("L = {5; -5}"))).toBe("L = {5; -5}");
    expect(printLine(read("L = {}"))).toBe("L = {}");
  });

  it("puts brackets where the order of the operations needs them", () => {
    expect(printLine(read("(x - 3)^2 = 4"))).toBe("(x - 3)^2 = 4");
    expect(printLine(read("x = 1 - (2 - 3)"))).toBe("x = 1 - (2 - 3)");
    expect(printLine(read("x = 6/(2*3)"))).toBe("x = 6/(2 * 3)");
    expect(printLine(read("x = (-2)^2"))).toBe("x = (-2)^2");
    expect(printLine(read("x = 5 - -3"))).toBe("x = 5 - (-3)");
    expect(printLine(read("x = √(1/4)"))).toBe("x = √(1/4)");
    expect(printLine(read("x = 1/4 + 2"))).toBe("x = 1/4 + 2");
    expect(printLine(read("x = 2 * (1/4)"))).toBe("x = 2 * 1/4");
  });

  it("writes a point", () => {
    expect(printLine(read("S(2 | -1)"))).toBe("S(2 | -1)");
  });

  it("gives back a line that is equal to the one that was written, for lines of many shapes (property, fixed seed)", () => {
    const random = createRandom(11);
    const atoms = ["x", "2", "3", "-1", "1/2", "√3", "(x - 1)", "p", "D"];
    const operators = [" + ", " - ", " * ", " / "];
    const term = (depth: number): string => {
      if (depth === 0) return random.pick(atoms);
      const [left, right] = [term(depth - 1), term(depth - 1)];
      const joined = `(${left})${random.pick(operators)}(${right})`;
      return random.pick([joined, `(${joined})^2`, `√(${joined})`, `-(${joined})`, joined]);
    };
    let compared = 0;
    for (let round = 0; round < 400; round += 1) {
      const text = `${term(2)} = ${term(1)}`;
      const original = parse(text, { variables: ["x", "p", "q", "D"] });
      if (original.kind === "unreadable") continue;
      const again = parse(printLine(original), { variables: ["x", "p", "q", "D"] });
      expect(again.kind, text).not.toBe("unreadable");
      const verdict = compareParsed(original as AnyLine, again as AnyLine);
      // Lines outside the exact domain (a division by zero, say) cannot be compared; the others must be equal.
      if (verdict !== "unverifiable") expect(verdict, `${text} -> ${printLine(original)}`).toBe("equal");
      compared += 1;
    }
    expect(compared).toBeGreaterThan(300);
  });

  it("does not write the boxes of a numbers answer, which have no notation of their own", () => {
    expect(() => printLine({ kind: "numbers", fields: {} })).toThrow();
  });
});
