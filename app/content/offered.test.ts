import { describe, expect, it } from "vitest";
import { skillOfUnit, recallsOf } from "~/lib/stars/recalls";
import { loadContent } from "./index";
import type { Verified } from "./gate";
import verifiedJson from "./verified.json";

/**
 * What the app offers of the content of this repository (T072): a unit that is not released can be
 * tried in development, through its address, and is not offered otherwise. The overview must hold when
 * areas of the topic have no unit yet.
 */
const modules = {
  topics: import.meta.glob<{ topic: unknown }>("./**/topic.ts", { eager: true }),
  units: import.meta.glob<{ unit: unknown }>("./**/unit.ts", { eager: true }),
  taskTypes: import.meta.glob<{ taskTypes: readonly unknown[] }>("./**/tasks.ts", { eager: true }),
};
const verified = verifiedJson as Verified;
const EQUATIONS = "quadratische-gleichungen-loesen";

describe("the unit Quadratische Gleichungen lösen", () => {
  const development = loadContent(modules, { verified, devMode: true });

  it("is offered in development although it is not released, so `/unit/<id>` reaches it", () => {
    const unit = development.units.find((candidate) => candidate.id === EQUATIONS);
    expect(unit?.released).toBe(false);
  });

  it("is not offered when it is not development, as long as nobody has released it", () => {
    expect(loadContent(modules, { verified, devMode: false }).units.map((unit) => unit.id)).not.toContain(EQUATIONS);
  });

  it("has a skill and a final recall for the stars, and uses only task types that are offered", () => {
    const unit = development.allUnits.find((candidate) => candidate.id === EQUATIONS)!;
    const area = skillOfUnit(development.topics, unit);
    expect(area?.id).toBe("quadratische-gleichungen");
    expect(recallsOf(development.allUnits, area!).map((recall) => recall.unitId)).toContain(EQUATIONS);
    expect(development.problems).toEqual([]);
  });

  it("has tasks with a solution path in the guided practice, the free practice and the final recall", () => {
    const unit = development.units.find((candidate) => candidate.id === EQUATIONS)!;
    for (const phase of unit.phases) {
      if (phase.kind !== "guidedPractice" && phase.kind !== "freePractice" && phase.kind !== "finalRecall") continue;
      const forms = phase.taskTypeIds.map((id) => development.taskTypes.find((type) => type.id === id)?.answerForm);
      expect(forms, phase.kind).toContain("path");
    }
  });
});
