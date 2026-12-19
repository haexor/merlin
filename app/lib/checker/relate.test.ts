import { describe, expect, it } from "vitest";
import { lineOf } from "~~/tests/helpers/lines";
import { followsFrom, relation, sameLine, truthOf } from "./relate";

const line = (text: string) => lineOf(text, ["x", "y", "a"]);

describe("how two lines stand to each other", () => {
  it.each([
    ["x^2 = 4", "(x - 2)(x + 2) = 0", "equal"],
    ["x^2 = 4", "L = {2; -2}", "equal"],
    ["L = {2; -2}", "x^2 = 4", "equal"],
    ["L = {-2; 2}", "L = {2; -2}", "equal"],
    ["x^2 = 4", "x = 2", "superset"],
    ["x = 2", "x^2 = 4", "subset"],
    ["L = {2}", "x^2 = 4", "subset"],
    ["x^2 = 4", "x = 3", "different"],
    ["x^3 = 2", "x^3 = 3", "unverifiable"],
    ["x^2 - 4", "(x - 2)(x + 2)", "equal"],
    ["x^2 - 4", "x^2 + 4", "different"],
    ["x^2 - 4", "(x^2 - 4)/(x - 2)", "unverifiable"],
    ["y = x^2 + 6x + 2", "x^2 + 6x + 2", "equal"],
    ["x^2 + 6x + 2", "y = (x + 3)^2 - 7", "equal"],
    ["x^2 + 6x + 2", "y = (x + 3)^2 - 6", "different"],
    ["S(1 | 2)", "S(1 | 2)", "equal"],
    ["S(1 | 2)", "S(2 | 1)", "different"],
    ["x^2 = 4", "x^2 - 4", "unrelated"],
    ["x^2 - 4", "L = {2; -2}", "unrelated"],
  ])("%s against %s is %s", (first, second, expected) => {
    expect(relation(line(first), line(second))).toBe(expected);
  });
});

describe("does a line follow from the line before", () => {
  it("follows with the same solutions; with fewer only as a branch; never with more or other ones", () => {
    expect(followsFrom(line("x^2 = 4"), line("4 = x^2"), false)).toBe("follows");
    expect(followsFrom(line("x^2 = 4"), line("x = 2"), false)).toBe("differs");
    expect(followsFrom(line("x^2 = 4"), line("x = 2"), true)).toBe("follows");
    expect(followsFrom(line("x = 2"), line("x^2 = 4"), true)).toBe("differs");
    expect(followsFrom(line("x^2 = 4"), line("x = 3"), true)).toBe("differs");
    expect(followsFrom(line("x^3 = 4"), line("x^3 = 5"), true)).toBe("unverifiable");
  });

  it("names the line the same only when it has exactly the same solutions", () => {
    expect(sameLine(line("x^2 = 4"), line("x = 2"))).toBe("different");
    expect(sameLine(line("x^2 = 4"), line("L = {2; -2}"))).toBe("equal");
    expect(sameLine(line("x^3 = 4"), line("x^3 = 5"))).toBe("unverifiable");
  });

  it("compares two statements of numbers side by side: every false one has no solutions, but they are not the same line", () => {
    expect(sameLine(line("4 = 14"), line("4 = 31"))).toBe("different");
    expect(sameLine(line("4 = 14"), line("L = {}"))).toBe("different");
    expect(sameLine(line("4 = 14"), line("2^2 = 10 + 4"))).toBe("equal");
    expect(sameLine(line("4 = 14"), line("14 = 4"))).toBe("equal");
    expect(sameLine(line("4 = 4"), line("2 = 2"))).toBe("different");
    expect(sameLine(line("x = 4"), line("4 = 4"))).toBe("different");
  });
});

describe("is an equation of numbers true", () => {
  it("decides by the exact values", () => {
    expect(truthOf(line("2^2 - 4 = 0"))).toBe("true");
    expect(truthOf(line("2^2 - 4 = 1"))).toBe("false");
    expect(truthOf(line("√8 = 2√2"))).toBe("true");
    expect(truthOf(line("1/3 = 0,3333333"))).toBe("false");
    expect(truthOf(line("√(-4) = 2"))).toBe("unverifiable");
  });
});
