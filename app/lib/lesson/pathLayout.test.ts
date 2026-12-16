import { describe, expect, it } from "vitest";
import { blankLine, type DraftLine } from "./pathDraft";
import { branchChoices, branchLabel, branchOf, segments } from "./pathLayout";

const line = (text: string, branch = ""): DraftLine => ({ ...blankLine, text, branch });
const items = (...lines: DraftLine[]) => lines.map((entry, index) => ({ index, line: entry }));

describe("branches of a path (x₁ and x₂ as two branches)", () => {
  it("writes the name of a branch with its index as a subscript", () => {
    expect(branchLabel("x1")).toBe("x₁");
    expect(branchLabel("x12")).toBe("x₁₂");
    expect(branchLabel("")).toBe("");
  });

  it("takes the branch a line is set to, or the one it names itself with `x₁ = …`", () => {
    expect(branchOf(line("-x + 6 = 0", "x2"))).toBe("x2");
    expect(branchOf(line("x₁ = 4"))).toBe("x1");
    expect(branchOf(line("x_2 = -4"))).toBe("x2");
    expect(branchOf(line("x = 4"))).toBe("");
    expect(branchOf(line("x^2 = 16"))).toBe("");
    expect(branchOf(line("x₁ + 3 = 4"))).toBe("");
  });

  it("offers two branches named for the unknown of the task, not the ones a relation defines", () => {
    expect(branchChoices({ variables: ["x", "p", "q", "D"], relations: ["p = 2", "q = 3", "D = (p/2)^2 - q"] })).toEqual(["x1", "x2"]);
    expect(branchChoices({ variables: ["t"] })).toEqual(["t1", "t2"]);
  });
});

describe("segments: the lines of a page as the main path and its branches", () => {
  it("keeps the main path as one run, in order", () => {
    expect(segments(items(line("a"), line("b")))).toEqual([{ kind: "trunk", items: items(line("a"), line("b")) }]);
  });

  it("puts lines of two branches that follow each other side by side as one fork, each branch in order", () => {
    const list = items(line("a"), line("x₁ = 0"), line("t", "x2"), line("x₂ = 6"));
    const result = segments(list);
    expect(result.map((segment) => segment.kind)).toEqual(["trunk", "fork"]);
    const fork = result[1];
    if (fork?.kind !== "fork") throw new Error("a fork");
    expect(fork.branches.map((branch) => branch.branch)).toEqual(["x1", "x2"]);
    expect(fork.branches[0]!.items.map((entry) => entry.index)).toEqual([1]);
    expect(fork.branches[1]!.items.map((entry) => entry.index)).toEqual([2, 3]);
  });

  it("goes back to the main path after a fork, and keeps every line exactly once", () => {
    const list = items(line("a"), line("x₁ = 0"), line("x₂ = 6"), line("L = {0; 6}"));
    const result = segments(list);
    expect(result.map((segment) => segment.kind)).toEqual(["trunk", "fork", "trunk"]);
    const seen = result.flatMap((segment) => (segment.kind === "trunk" ? segment.items : segment.branches.flatMap((branch) => branch.items))).map((entry) => entry.index);
    expect(seen.sort()).toEqual([0, 1, 2, 3]);
  });

  it("gives an empty page no segment", () => {
    expect(segments([])).toEqual([]);
  });
});
