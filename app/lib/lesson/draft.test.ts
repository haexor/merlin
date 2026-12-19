import { describe, expect, it } from "vitest";
import { FRESH_TASK } from "./flow";
import { emptyDraft, parseDraft, serializeDraft, taskKey, withTask } from "./draft";

describe("the draft of a run (FR-014)", () => {
  it("names a task by its phase and its place in it", () => {
    expect(taskKey(3, 1)).toBe("3:1");
  });

  it("goes through JSON and back unchanged", () => {
    const draft = withTask(emptyDraft(4711), taskKey(3, 0), {
      answer: { xs: "-3", ys: "" },
      progress: { helpLevel: 1, submissions: 0, gaveUp: false },
      finished: false,
    });
    expect(parseDraft(serializeDraft(draft))).toEqual(draft);
  });

  it("holds a single answer as text and the named boxes as an object", () => {
    const draft = withTask(withTask(emptyDraft(1), "4:0", { answer: "(x+3)^2", progress: FRESH_TASK, finished: false }), "4:1", {
      answer: { xs: "1", ys: "2" },
      progress: FRESH_TASK,
      finished: true,
    });
    expect(parseDraft(serializeDraft(draft)).tasks["4:0"]!.answer).toBe("(x+3)^2");
    expect(parseDraft(serializeDraft(draft)).tasks["4:1"]!.answer).toEqual({ xs: "1", ys: "2" });
  });

  it("does not change the draft it was given", () => {
    const before = emptyDraft(7);
    withTask(before, "3:0", { answer: "x", progress: FRESH_TASK, finished: false });
    expect(before.tasks).toEqual({});
  });

  it("takes anything that is not a valid draft as no draft, with the seed it is given, instead of failing the page", () => {
    for (const broken of ["", "not json", "[]", "null", '{"baseSeed":"x","tasks":{}}', '{"baseSeed":1,"tasks":{"3:0":{"answer":5}}}']) {
      expect(parseDraft(broken, 99)).toEqual(emptyDraft(99));
    }
  });

  it("reads the draft of an empty run as an empty draft", () => {
    expect(parseDraft("{}", 5)).toEqual(emptyDraft(5));
  });
});

describe("seedOf: the seed of the task at a place of a run", () => {
  it("is different for every task of a run and the same when the run is resumed", async () => {
    const { seedOf } = await import("./draft");
    const seeds = [0, 1, 2].flatMap((step) => [3, 4, 5].map((phase) => seedOf(1000, phase, step)));
    expect(new Set(seeds).size).toBe(seeds.length);
    expect(seedOf(1000, 3, 1)).toBe(seedOf(1000, 3, 1));
  });

  it("is a whole number a task type can use", async () => {
    const { seedOf } = await import("./draft");
    expect(Number.isSafeInteger(seedOf(123456, 5, 2))).toBe(true);
  });
});

describe("the path of a task in the draft (FR-026, FR-038)", () => {
  const path = { pages: [[{ text: "x^2 = 16", note: "√", branch: "" }], [{ text: "x₁ = 4", note: "", branch: "x1" }]], sentence: "Der Ball trifft nach 4 m auf." } as const;

  it("is saved with the task and comes back unchanged, with all its pages", () => {
    const draft = withTask(emptyDraft(5), "4:0", { answer: "", path, progress: FRESH_TASK, finished: false });
    expect(parseDraft(serializeDraft(draft)).tasks["4:0"]!.path).toEqual(path);
  });

  it("is not there for a task that has none", () => {
    const draft = withTask(emptyDraft(5), "4:0", { answer: "x", progress: FRESH_TASK, finished: false });
    expect(parseDraft(serializeDraft(draft)).tasks["4:0"]!.path).toBeUndefined();
  });

  it("makes a draft with a broken path no draft, instead of failing the page", () => {
    const broken = JSON.stringify({ baseSeed: 1, tasks: { "4:0": { answer: "", path: { pages: [], sentence: "" }, progress: { helpLevel: 0, submissions: 0, gaveUp: false }, finished: false } } });
    expect(parseDraft(broken, 9)).toEqual(emptyDraft(9));
  });
});
