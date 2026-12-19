import { describe, expect, it } from "vitest";
import { loadContent } from "./index";
import type { Verified } from "./gate";
import { understandingProblemsOfUnit } from "./understanding";
import verifiedJson from "./verified.json";

const modules = {
  topics: import.meta.glob<{ topic: unknown }>("./**/topic.ts", { eager: true }),
  units: import.meta.glob<{ unit: unknown }>("./**/unit.ts", { eager: true }),
  taskTypes: import.meta.glob<{ taskTypes: readonly unknown[] }>("./**/tasks.ts", { eager: true }),
};
const { allUnits, allTaskTypes } = loadContent(modules, { verified: verifiedJson as Verified, devMode: true });

describe("every unit explains instead of asking to memorise (FR-047)", () => {
  it("has units to look at", () => {
    expect(allUnits.length).toBeGreaterThan(0);
  });

  for (const unit of allUnits) {
    it(`${unit.id} shows where the rule comes from, where it stops, and asks one question that needs reasoning`, () => {
      expect(understandingProblemsOfUnit(unit, allTaskTypes)).toEqual([]);
    });
  }
});

describe("how the check finds what is missing", () => {
  const unit = allUnits[0]!;

  it("names a unit whose theory has neither a step for the origin nor one for the limit", () => {
    const [activation, theory, ...rest] = unit.phases;
    const bare = { ...unit, phases: [activation, { ...theory, steps: theory.steps.map(({ role: _role, ...step }) => step) }, ...rest] } as typeof unit;
    const problems = understandingProblemsOfUnit(bare, allTaskTypes);
    expect(problems.some((problem) => problem.includes("origin"))).toBe(true);
    expect(problems.some((problem) => problem.includes("limit"))).toBe(true);
  });

  it("names a unit whose practice has no task of the kind deepening", () => {
    const problems = understandingProblemsOfUnit(unit, allTaskTypes.filter((type) => type.kind !== "deepening"));
    expect(problems.some((problem) => problem.includes("deepening"))).toBe(true);
  });
});
