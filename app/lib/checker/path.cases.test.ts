import { describe, expect, it } from "vitest";
import { checkPath, type PathTask } from "./path";

const square: PathTask = { start: "x^2 - 16 = 0", goal: { kind: "solutionSet", set: "L = {4; -4}" }, parts: [], context: { variables: ["x"] }, typicalErrors: [] };
const verdict = (lines: string[], task: PathTask = square) => checkPath(task, lines.map((text) => ({ text })));

describe("solutions written one under the other", () => {
  it("are the cases of the line before, without a branch set", () => {
    const result = verdict(["x^2 = 16", "x = 4", "x = -4"]);
    expect(result.lines).toEqual(["valid", "valid", "valid"]);
    expect(result.complete).toBe(true);
  });

  it("let a solution set follow from the line before the cases", () => {
    expect(verdict(["x^2 = 16", "x = 4", "x = -4", "L = {4; -4}"]).lines).toEqual(["valid", "valid", "valid", "valid"]);
  });

  it("are not interrupted by a line that cannot be read", () => {
    expect(verdict(["x^2 = 16", "x = 4", "", "x = -4"]).lines).toEqual(["valid", "valid", "unreadable", "valid"]);
  });

  it("still call a single solution wrong when the other one is left out", () => {
    const result = verdict(["x^2 = 16", "x = 4"]);
    expect(result.lines).toEqual(["valid", "invalid"]);
    expect(result.firstInvalid).toBe(1);
  });

  it("still call a line wrong that is no solution", () => {
    expect(verdict(["x^2 = 16", "x = 4", "x = 3"]).lines).toEqual(["valid", "valid", "invalid"]);
  });

  it("do not make a repeated solution a second case", () => {
    expect(verdict(["x^2 = 16", "x = 4", "x = 4"]).lines).toEqual(["valid", "invalid", "followUp"]);
  });
});

describe("a solution written with ±", () => {
  it("stands for both solutions in one line", () => {
    const result = verdict(["x^2 = 16", "x = ±4"]);
    expect(result.lines).toEqual(["valid", "valid"]);
    expect(result.complete).toBe(true);
    expect(verdict(["x^2 = 16", "x = +-4"]).lines).toEqual(["valid", "valid"]);
    expect(verdict(["x^2 = 16", "x = +/-4"]).lines).toEqual(["valid", "valid"]);
  });

  it("is wrong when the numbers are not the solutions", () => {
    expect(verdict(["x^2 = 16", "x = ±3"]).lines).toEqual(["valid", "invalid"]);
  });

  it("works with a number before the sign", () => {
    const quadratic: PathTask = { ...square, start: "x^2 - 6x + 5 = 0", goal: { kind: "solutionSet", set: "L = {1; 5}" } };
    expect(verdict(["x^2 - 6x + 5 = 0", "(x - 3)^2 = 4", "x = 3 ± 2"], quadratic).complete).toBe(true);
  });

  it("is unreadable with two signs or none of an unknown on the left", () => {
    expect(verdict(["x^2 = 16", "x = ±4 ± 1"]).lines[1]).toBe("unreadable");
    expect(verdict(["x^2 = 16", "x + 1 = ±4"]).lines[1]).toBe("unreadable");
  });
});
