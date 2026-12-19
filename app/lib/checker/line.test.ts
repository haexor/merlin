import { describe, expect, it } from "vitest";
import type { CheckContext } from "./context";
import { equalTerms } from "./equal";
import { prepareContext, readLine, readNote, noteMatches, type NoteOperation, type PathContext } from "./line";
import { parse, type Parsed } from "./parse";

const plain: CheckContext = { variables: ["x", "y"] };
const withGivens: CheckContext = { variables: ["x", "p", "q", "D"], relations: ["p = -6", "q = 5", "D = (p/2)^2 - q"] };

const context = (source: CheckContext = plain): PathContext => prepareContext(source);
const read = (text: string, source?: CheckContext, extra: { note?: string; branch?: string } = {}) => readLine({ text, ...extra }, context(source));

function line(text: string, source: CheckContext = plain): Parsed {
  const parsed = parse(text, { variables: source.variables });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}

describe("reading a line of a solution path", () => {
  it("reads a term, an equation and a solution set, and keeps what the reader makes of them", () => {
    expect(read("x^2 - 4").ok && read("x^2 - 4")).toMatchObject({ ok: true, line: { kind: "expression" }, role: "chain" });
    expect(read("x^2 = 4")).toMatchObject({ ok: true, line: { kind: "equation" }, role: "chain" });
    expect(read("L = {2; -2}")).toMatchObject({ ok: true, line: { kind: "solutionSet" }, role: "chain" });
  });

  it("calls an empty line and an unreadable line unreadable, with a reason and the place, never wrong", () => {
    expect(read("")).toMatchObject({ ok: false, reason: "empty" });
    expect(read("   ")).toMatchObject({ ok: false, reason: "empty" });
    expect(read("x^2 = (")).toMatchObject({ ok: false, reason: "unbalanced-parenthesis" });
    expect(read("x + z = 3")).toMatchObject({ ok: false, reason: "unknown-variable" });
    expect(read("x = 1 = 2")).toMatchObject({ ok: false, reason: "multiple-equals" });
  });

  it("accepts the unknown with an index in every spelling", () => {
    for (const text of ["x₁ = 3", "x_1 = 3", "x1 = 3"]) expect(read(text).ok, text).toBe(true);
  });
});

describe("a branch of the path", () => {
  it("takes the branch the student named, in one spelling", () => {
    expect(read("x = 3", plain, { branch: "x₁" })).toMatchObject({ ok: true, branch: "x1" });
    expect(read("x = 3", plain, { branch: " x_2 " })).toMatchObject({ ok: true, branch: "x2" });
    expect(read("x = 3", plain, { branch: "" })).toMatchObject({ ok: true });
    expect(read("x = 3", plain, { branch: "" }).ok && (read("x = 3", plain, { branch: "" }) as { branch?: string }).branch).toBeUndefined();
  });

  it("sees a line of the form x₁ = value as a branch of its own and writes it as an equation in x", () => {
    const result = read("x₁ = 3");
    expect(result).toMatchObject({ ok: true, branch: "x1", line: { kind: "equation", left: { kind: "var", name: "x" } } });
    expect(read("x₂ = -3")).toMatchObject({ ok: true, branch: "x2" });
  });

  it("does not take x₁ for the unknown when the line says more than a value of it", () => {
    const result = read("x₁ + x₂ = 4");
    expect(result).toMatchObject({ ok: true, line: { kind: "equation", left: { kind: "add" } } });
    expect((result as { branch?: string }).branch).toBeUndefined();
    const declared = read("x1 = 3", { variables: ["x", "x1", "x2"] });
    expect(declared).toMatchObject({ ok: true, line: { kind: "equation", left: { kind: "var", name: "x1" } } });
    expect((declared as { branch?: string }).branch).toBeUndefined();
    const dependent = read("x₁ = 2x");
    expect(dependent).toMatchObject({ ok: true, line: { kind: "equation", left: { kind: "var", name: "x1" } } });
  });
});

describe("the relations a task gives", () => {
  it("replaces the givens in every line, so a line with p, q and D is the numbers it stands for", () => {
    const given = read("D = 4", withGivens);
    expect(given).toMatchObject({ ok: true, role: "auxiliary" });
    const equation = given.ok && given.line.kind === "equation" ? given.line : undefined;
    expect(equation && equalTerms(equation.left, equation.right)).toBe(true);
  });

  it("replaces nested relations: D is written with p and q, which are numbers", () => {
    const wrong = read("D = 5", withGivens);
    const equation = wrong.ok && wrong.line.kind === "equation" ? wrong.line : undefined;
    expect(equation && equalTerms(equation.left, equation.right)).toBe(false);
  });

  it("leaves the unknown alone and reads the formula with p and q as the equation of the task", () => {
    const formula = read("x = -p/2 + √D", withGivens);
    expect(formula).toMatchObject({ ok: true, role: "chain" });
    const equation = formula.ok && formula.line.kind === "equation" ? formula.line : undefined;
    const expected = line("x = 3 + √4");
    expect(equation && expected.kind === "equation" && equalTerms(equation.right, expected.right)).toBe(true);
  });

  it("calls a line without any variable a probe, and a line that has the givens but no unknown an auxiliary line", () => {
    expect(read("2^2 - 4 = 0", withGivens)).toMatchObject({ ok: true, role: "probe" });
    expect(read("p = -6", withGivens)).toMatchObject({ ok: true, role: "auxiliary" });
    expect(read("x - 2 = 0", withGivens)).toMatchObject({ ok: true, role: "chain" });
  });

  it.each([
    ["a relation that is no equation", ["p + 1"]],
    ["a relation whose left side is not one variable", ["p + q = 1"]],
    ["two relations for one variable", ["p = 1", "p = 2"]],
    ["a cycle", ["p = q", "q = p"]],
    ["a relation that cannot be read", ["p = ("]],
  ])("refuses %s as a mistake of the content", (_name, relations) => {
    expect(() => prepareContext({ variables: ["x", "p", "q"], relations })).toThrow(Error);
  });
});

describe("reading the note of a step", () => {
  const op = (text: string): NoteOperation => {
    const note = readNote(text, context());
    if (note.kind !== "operation") throw new Error(`no operation: ${text} -> ${note.kind}`);
    return note.operation;
  };

  it.each([
    ["| − 3", "subtract"],
    ["- 3", "subtract"],
    ["| + 2x", "add"],
    ["|·(−1)", "multiply"],
    ["| * (−1)", "multiply"],
    ["| : 2", "divide"],
    ["|/2", "divide"],
    ["| √", "root"],
    ["|sqrt", "root"],
  ])("reads %s as %s", (text, type) => {
    expect(op(text).type).toBe(type);
  });

  it("is none for nothing, and unreadable for words and for an operation without its number", () => {
    expect(readNote("", context()).kind).toBe("none");
    expect(readNote("   ", context()).kind).toBe("none");
    expect(readNote("| ausklammern", context()).kind).toBe("unreadable");
    expect(readNote("| −", context()).kind).toBe("unreadable");
    expect(readNote("| : (", context()).kind).toBe("unreadable");
    expect(readNote("| √ 4", context()).kind).toBe("unreadable");
  });
});

describe("does a line come out of the operation the note names", () => {
  const matches = (before: string, note: string, after: string) => {
    const read_ = readNote(note, context());
    if (read_.kind !== "operation") throw new Error(note);
    return noteMatches(line(before), read_.operation, line(after));
  };

  it.each([
    ["x + 3 = 5", "| − 3", "x = 2"],
    ["x - 3 = 5", "| + 3", "x = 8"],
    ["2x = 6", "| : 2", "x = 3"],
    ["x/2 = 6", "| · 2", "x = 12"],
    ["-x = 3", "| ·(−1)", "x = -3"],
    ["x^2 + 3 = 7", "| − 3", "x^2 = 4"],
    ["3x + 2 = 2x + 7", "| − 2x", "x + 2 = 7"],
    ["x^2 = 4", "| √", "x = 2"],
    ["x^2 = 4", "| √", "x = -2"],
    ["(x - 3)^2 = 4", "| √", "x - 3 = 2"],
    ["(x - 3)^2 = 4", "| √", "x - 3 = -2"],
    ["x^2 + 6x", "| + 9", "x^2 + 6x + 9"],
  ])("%s %s gives %s", (before, note, after) => {
    expect(matches(before, note, after)).toBe("matches");
  });

  it.each([
    ["x + 3 = 5", "| − 4", "x = 2"],
    ["x + 3 = 5", "| − 3", "x = 8"],
    ["2x = 6", "| : 3", "x = 3"],
    ["x^2 = 4", "| √", "x = 3"],
    ["x^2 = 4", "| − 4", "x = 2"],
    ["-x = 3", "| ·(−1)", "x = 3"],
  ])("%s %s does not give %s", (before, note, after) => {
    expect(matches(before, note, after)).toBe("mismatch");
  });

  it("does not judge what it cannot apply: a note on a solution set or a point is unchecked", () => {
    expect(matches("x^2 = 4", "| − 3", "L = {2; -2}")).toBe("unchecked");
  });

  it("does not judge what lies outside the exact domain", () => {
    expect(matches("x = 1/2", "| : 0", "x = 1")).toBe("unchecked");
  });
});
