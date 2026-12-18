import { describe, expect, it } from "vitest";
import { loadContent } from "./index";
import type { Verified } from "./gate";
import { MAX_HOOK_SENTENCES, MAX_SENTENCE_WORDS, sentencesOf, styleProblemsOfUnit, wordCount } from "./style";
import verifiedJson from "./verified.json";

describe("how sentences are counted (DESIGN.md section 11)", () => {
  it("counts a formula between dollar signs as one word", () => {
    expect(wordCount(sentencesOf("Der Scheitelpunkt von $y = (x + 3)^2 - 2$ liegt bei $S(-3 | -2)$.")[0] ?? "")).toBe(7);
  });

  it("does not end a sentence at a decimal point or at a full stop inside a formula", () => {
    expect(sentencesOf("Der Ring hängt in 3.05 m Höhe. Der Ball fliegt $x = 1.5$ weit.")).toHaveLength(2);
  });

  it("ends a sentence at a full stop, a question mark and an exclamation mark", () => {
    expect(sentencesOf("Wo liegt er? Dort! Genau da.")).toEqual(["Wo liegt er?", "Dort!", "Genau da."]);
  });
});

describe("the texts of every unit read like speech (FR-046)", () => {
  const modules = {
    topics: import.meta.glob<{ topic: unknown }>("./**/topic.ts", { eager: true }),
    units: import.meta.glob<{ unit: unknown }>("./**/unit.ts", { eager: true }),
    taskTypes: import.meta.glob<{ taskTypes: readonly unknown[] }>("./**/tasks.ts", { eager: true }),
  };
  const { allUnits } = loadContent(modules, { verified: verifiedJson as Verified, devMode: true });

  it("has units to look at", () => {
    expect(allUnits.length).toBeGreaterThan(0);
  });

  for (const unit of allUnits) {
    it(`keeps every sentence of ${unit.id} to ${MAX_SENTENCE_WORDS} words and the hook to ${MAX_HOOK_SENTENCES} short sentences`, () => {
      expect(styleProblemsOfUnit(unit).map((problem) => `${problem.where}: ${problem.message}`)).toEqual([]);
    });
  }
});
