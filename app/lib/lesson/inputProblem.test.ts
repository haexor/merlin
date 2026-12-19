import { describe, expect, it } from "vitest";
import { problemOf } from "./inputProblem";

describe("problemOf: whether what a student typed can be read (FR-008)", () => {
  it("finds no problem in a number in any of the usual notations", () => {
    for (const text of ["3", "-3", "−3", "3,5", "1/2", "√2", "-(3)"]) expect(problemOf("number", text, []), text).toBeNull();
  });

  it("names the reason for input that cannot be read", () => {
    expect(problemOf("number", "2 +", [])).toBe("missing-operand");
    expect(problemOf("number", "(2", [])).toBe("unbalanced-parenthesis");
    expect(problemOf("number", "2 3", [])).toBe("missing-operator");
    expect(problemOf("number", "§", [])).toBe("unexpected-character");
  });

  it("says nothing about an empty box: it is not yet an input, only checked when handed in", () => {
    expect(problemOf("number", "", [])).toBeNull();
    expect(problemOf("number", "   ", [])).toBeNull();
  });

  it("knows the variables a task allows, and finds a term that is not a term", () => {
    expect(problemOf("term", "(x + 3)^2 - 2", ["x", "y"])).toBeNull();
    expect(problemOf("term", "y = (x + 3)^2", ["x", "y"])).toBeNull();
    expect(problemOf("term", "(z + 3)^2", ["x", "y"])).toBe("unknown-variable");
    expect(problemOf("term", "x = 3", ["x", "y"])).toBe("wrong-form");
  });

  it("reports a variable in a number box", () => {
    expect(problemOf("number", "x", [])).toBe("unknown-variable");
  });
});

describe("problemOf for the form line: a line of a solution path", () => {
  const variables = ["x", "p", "q", "D", "x1", "x2"];

  it("reads a term, an equation and a set, which a path line may be", () => {
    for (const text of ["x^2 - 16", "x^2 - 16 = 0", "x₁ = 4", "D = (p/2)^2 - q", "L = {4; -4}"]) expect(problemOf("line", text, variables), text).toBeNull();
  });

  it("names the reason for a line that cannot be read, as for any input", () => {
    expect(problemOf("line", "x^2 =", variables)).toBe("missing-operand");
    expect(problemOf("line", "x = z", variables)).toBe("unknown-variable");
    expect(problemOf("line", "x = 1 = 2", variables)).toBe("multiple-equals");
  });

  it("says nothing about a line that is not typed yet", () => {
    expect(problemOf("line", "  ", variables)).toBeNull();
  });
});
