import * as v from "valibot";
import { describe, expect, it } from "vitest";
import type { PathSpec } from "~/content/schema";
import {
  FREE_START_LINES,
  PAGE_CAPACITY,
  addLine,
  addPage,
  flatLines,
  initialPathDraft,
  lineCount,
  locate,
  lockedLines,
  namedBranch,
  pathDraftSchema,
  removeLine,
  setLine,
  setSentence,
  submission,
  type PathDraft,
} from "./pathDraft";

const spec: Pick<PathSpec, "model" | "gaps"> = {
  model: [{ text: "x^2 - 16 = 0", note: "+ 16" }, { text: "x^2 = 16", note: "√" }, { text: "x₁ = 4" }, { text: "x₂ = -4", branch: "x₂" }, { text: "L = {4; -4}" }],
  gaps: [1, 3],
};

const texts = (draft: PathDraft): string[] => flatLines(draft).map((line) => line.text);
const draftOf = (...pages: string[][]): PathDraft => ({ pages: pages.map((page) => page.map((text) => ({ text, note: "", branch: "" }))), sentence: "" });

describe("the start of a path", () => {
  it("is a free page with a few empty lines", () => {
    const draft = initialPathDraft(spec, false);
    expect(draft.pages).toHaveLength(1);
    expect(lineCount(draft)).toBe(FREE_START_LINES);
    expect(texts(draft).every((text) => text === "")).toBe(true);
    expect(lockedLines(spec, false).size).toBe(0);
  });

  it("is, in the guided practice, the model path with the gaps left empty and everything else given", () => {
    const draft = initialPathDraft(spec, true);
    expect(draft.pages).toHaveLength(1);
    expect(texts(draft)).toEqual(["x^2 - 16 = 0", "", "x₁ = 4", "", "L = {4; -4}"]);
    expect(flatLines(draft)[0]).toMatchObject({ note: "+ 16" });
    expect(flatLines(draft)[3]).toMatchObject({ branch: "x2" });
    expect([...lockedLines(spec, true)].sort()).toEqual([0, 2, 4]);
  });

  it("sets the branch of a guided line from the model, or from the branch the model line names itself, so the two branches stand apart from the start", () => {
    const lines = flatLines(initialPathDraft({ model: [{ text: "x(-x + 6) = 0" }, { text: "x₁ = 0" }, { text: "-x + 6 = 0", branch: "x₂" }, { text: "x₂ = 6" }], gaps: [1] }, true));
    expect(lines.map((line) => line.branch)).toEqual(["", "x1", "x2", "x2"]);
  });

  it("locks nothing when the task has no gaps", () => {
    expect(lockedLines({ model: spec.model }, true).size).toBe(0);
  });
});

describe("pages and lines", () => {
  it("finds the page and the place of a line by its number in the whole path", () => {
    const draft = draftOf(["a", "b"], ["c"], ["d", "e"]);
    expect(locate(draft, 0)).toEqual({ page: 0, line: 0 });
    expect(locate(draft, 2)).toEqual({ page: 1, line: 0 });
    expect(locate(draft, 4)).toEqual({ page: 2, line: 1 });
    expect(locate(draft, 5)).toBeUndefined();
  });

  it("keeps the order of the lines across the pages when it flattens them", () => {
    expect(texts(draftOf(["a", "b"], ["c"], ["d"]))).toEqual(["a", "b", "c", "d"]);
  });

  it("changes one line and nothing else, and does not change the draft it was given", () => {
    const before = draftOf(["a", "b"], ["c"]);
    const after = setLine(before, 2, { text: "z", note: "| √" });
    expect(texts(after)).toEqual(["a", "b", "z"]);
    expect(flatLines(after)[2]).toMatchObject({ note: "| √" });
    expect(texts(before)).toEqual(["a", "b", "c"]);
  });

  it("adds a line to the end of a page, and opens the next page when the page is full", () => {
    const draft = draftOf(["a"]);
    const added = addLine(draft, 0);
    expect(added.page).toBe(0);
    expect(lineCount(added.draft)).toBe(2);

    const full = draftOf(Array.from({ length: PAGE_CAPACITY }, (_value, index) => `l${index}`));
    const overflow = addLine(full, 0);
    expect(overflow.draft.pages).toHaveLength(2);
    expect(overflow.page).toBe(1);
    expect(texts(overflow.draft).slice(0, PAGE_CAPACITY)).toEqual(texts(full));
  });

  it("adds an empty page at the end, never losing a line", () => {
    const before = draftOf(["a", "b"]);
    const after = addPage(before);
    expect(after.pages).toHaveLength(2);
    expect(after.pages[1]).toHaveLength(1);
    expect(texts(after).slice(0, 2)).toEqual(["a", "b"]);
  });

  it("removes a line, drops a page that became empty, and always keeps one empty line to write in", () => {
    expect(texts(removeLine(draftOf(["a", "b"], ["c"]), 1))).toEqual(["a", "c"]);
    expect(removeLine(draftOf(["a"], ["b"]), 1).pages).toHaveLength(1);
    const last = removeLine(draftOf(["a"]), 0);
    expect(last.pages).toHaveLength(1);
    expect(lineCount(last)).toBe(1);
    expect(texts(last)).toEqual([""]);
  });

  it("keeps the answer sentence apart from the lines", () => {
    const draft = setSentence(draftOf(["a"]), "Der Ball trifft nach 4 m auf.");
    expect(draft.sentence).toBe("Der Ball trifft nach 4 m auf.");
    expect(texts(draft)).toEqual(["a"]);
  });
});

describe("what is handed in", () => {
  it("leaves out the empty lines and says where each line of the path stood", () => {
    const draft = setLine(draftOf(["x^2 = 4", "", "x = 2"], ["", "L = {2}"]), 2, { note: "| √", branch: "x1" });
    const { answer, origin } = submission(draft);
    expect(answer.lines.map((line) => line.text)).toEqual(["x^2 = 4", "x = 2", "L = {2}"]);
    expect(origin).toEqual([0, 2, 4]);
    expect(answer.lines[1]).toEqual({ text: "x = 2", note: "| √", branch: "x1" });
  });

  it("writes a note and a branch only where there is one, as the checker reads them", () => {
    const { answer } = submission(draftOf(["x = 2"]));
    expect(answer.lines).toEqual([{ text: "x = 2" }]);
  });

  it("carries the answer sentence", () => {
    expect(submission(setSentence(draftOf(["x = 2"]), "Es ist 2.")).answer.sentence).toBe("Es ist 2.");
  });

  it("is an empty path for a draft with nothing written", () => {
    expect(submission(initialPathDraft(spec, false)).answer.lines).toEqual([]);
  });
});

describe("the saved form of a path draft", () => {
  it("is checked when it is read back", () => {
    const draft = setLine(draftOf(["a"], ["b"]), 0, { branch: "x1" });
    expect(v.parse(pathDraftSchema, JSON.parse(JSON.stringify(draft)))).toEqual(draft);
    expect(v.safeParse(pathDraftSchema, { pages: [], sentence: "" }).success).toBe(false);
    expect(v.safeParse(pathDraftSchema, { pages: [[{ text: 1 }]], sentence: "" }).success).toBe(false);
  });
});

describe("namedBranch: the branch a line names itself with `x₁ = …`", () => {
  it("is the index form of the unknown, however it is written", () => {
    expect(namedBranch("x₁ = 4")).toBe("x1");
    expect(namedBranch("x_2 = -4")).toBe("x2");
    expect(namedBranch("  x1 = 4")).toBe("x1");
  });

  it("is empty for every other line", () => {
    for (const text of ["x = 4", "x^2 = 16", "x₁ + 3 = 4", "L = {4}", ""]) expect(namedBranch(text), text).toBe("");
  });
});
