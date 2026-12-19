import { describe, expect, it } from "vitest";
import { blankLine, type DraftLine } from "./pathDraft";
import { branchChoices, branchLabel, pageItems, segments } from "./pathLayout";

const line = (text: string, branch = ""): DraftLine => ({ ...blankLine, text, branch });
const items = (...lines: DraftLine[]) => lines.map((entry, index) => ({ index, line: entry }));

describe("branches of a path (x₁ and x₂ as two branches)", () => {
  it("writes the name of a branch with its index as a subscript", () => {
    expect(branchLabel("x1")).toBe("x₁");
    expect(branchLabel("x12")).toBe("x₁₂");
    expect(branchLabel("")).toBe("");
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
    const list = items(line("a"), line("x₁ = 0", "x1"), line("t", "x2"), line("x₂ = 6", "x2"));
    const result = segments(list);
    expect(result.map((segment) => segment.kind)).toEqual(["trunk", "fork"]);
    const fork = result[1];
    if (fork?.kind !== "fork") throw new Error("a fork");
    expect(fork.branches.map((branch) => branch.branch)).toEqual(["x1", "x2"]);
    expect(fork.branches[0]!.items.map((entry) => entry.index)).toEqual([1]);
    expect(fork.branches[1]!.items.map((entry) => entry.index)).toEqual([2, 3]);
  });

  it("goes back to the main path after a fork, and keeps every line exactly once", () => {
    const list = items(line("a"), line("x₁ = 0", "x1"), line("x₂ = 6", "x2"), line("L = {0; 6}"));
    const result = segments(list);
    expect(result.map((segment) => segment.kind)).toEqual(["trunk", "fork", "trunk"]);
    const seen = result.flatMap((segment) => (segment.kind === "trunk" ? segment.items : segment.branches.flatMap((branch) => branch.items))).map((entry) => entry.index);
    expect(seen.sort()).toEqual([0, 1, 2, 3]);
  });

  it("goes by the branch a line is set to, not by what it says, so a line does not jump while it is typed", () => {
    expect(segments(items(line("x₁ = 4"))).map((segment) => segment.kind)).toEqual(["trunk"]);
  });

  it("gives an empty page no segment", () => {
    expect(segments([])).toEqual([]);
  });
});

describe("pageItems: the lines of one page, each with its number in the whole path", () => {
  const draft = { pages: [[line("a"), line("b")], [line("c")], [line("d"), line("e")]], sentence: "" };
  const views = ["valid", "neutral", "firstFault", "neutral", "followUp"].map((state) => ({ state })) as Parameters<typeof pageItems>[2];

  it("numbers the lines from the first page on, so a page in the middle does not start at 1", () => {
    expect(pageItems(draft, 2, views, new Set()).map((item) => [item.index, item.line.text, item.view.state])).toEqual([
      [3, "d", "neutral"],
      [4, "e", "followUp"],
    ]);
  });

  it("marks the lines that are given, by their number in the whole path", () => {
    expect(pageItems(draft, 0, views, new Set([1])).map((item) => item.locked)).toEqual([false, true]);
  });

  it("has no lines for a page that is not there", () => {
    expect(pageItems(draft, 5, views, new Set())).toEqual([]);
  });
});
