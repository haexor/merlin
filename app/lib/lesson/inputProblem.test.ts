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
