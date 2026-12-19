import { describe, expect, it } from "vitest";
import { findCycle, missingPrerequisites, type Library } from "./graph";
import type { Plan } from "~/content/curriculum";
import type { SkillProgress } from "./progress";

const plan = (...stages: string[][]): Plan => ({
  format: "merlin-plan/1",
  id: "p",
  version: 1,
  title: "Plan",
  license: "CC0-1.0",
  stages: stages.map((modules, index) => ({ title: `E${index}`, modules })),
});

/** a <- b <- c: c needs b, b needs a. Each skill has a module `m-<skill>`. */
const library: Library = {
  skills: [
    { id: "a", requires: [] },
    { id: "b", requires: ["a"] },
    { id: "c", requires: ["b"] },
    { id: "d", requires: ["a", "b"] },
  ],
  units: ["a", "b", "c", "d"].map((skill) => ({ id: `m-${skill}`, skillId: skill })),
};

const progress = (stars: Record<string, number>): ReadonlyMap<string, SkillProgress> =>
  new Map(Object.entries(stars).map(([id, count]) => [id, { stars: count, started: count > 0, refresh: false, checked: false }]));

describe("findCycle", () => {
  it("finds no cycle in a chain, in a diamond, and in no skill at all", () => {
    expect(findCycle(library.skills)).toBeNull();
    expect(findCycle([])).toBeNull();
  });

  it("names the skills of a cycle", () => {
    const cycle = findCycle([
      { id: "a", requires: ["c"] },
      { id: "b", requires: ["a"] },
      { id: "c", requires: ["b"] },
      { id: "z", requires: [] },
    ]);
    expect([...(cycle ?? [])].sort()).toEqual(["a", "b", "c"]);
  });

  it("finds a skill that requires itself and a cycle next to a fine chain", () => {
    expect(findCycle([{ id: "a", requires: ["a"] }])).toEqual(["a"]);
    expect(findCycle([{ id: "x", requires: [] }, { id: "y", requires: ["x"] }, { id: "p", requires: ["q"] }, { id: "q", requires: ["p"] }])).not.toBeNull();
  });

  it("ignores a requirement on an id that is not there", () => {
    expect(findCycle([{ id: "a", requires: ["nowhere"] }])).toBeNull();
  });
});

describe("missingPrerequisites (FR-018, SC-005)", () => {
  it("says nothing when the prerequisites stand before in the plan", () => {
    expect(missingPrerequisites(plan(["m-a", "m-b", "m-c"]), library, progress({}))).toEqual([]);
    expect(missingPrerequisites(plan(["m-a"], ["m-b"]), library, progress({}))).toEqual([]);
  });

  it("reports a prerequisite that stands nowhere before and has fewer than two stars, with the module that teaches it", () => {
    const found = missingPrerequisites(plan(["m-c"]), library, progress({ a: 2 }));
    expect(found).toEqual([{ moduleId: "m-c", skillId: "c", missingSkillId: "b", teachingModuleId: "m-b" }]);
  });

  it("reports a prerequisite that only comes after the module", () => {
    expect(missingPrerequisites(plan(["m-b", "m-a"]), library, progress({})).map((hint) => `${hint.moduleId}:${hint.missingSkillId}`)).toEqual(["m-b:a"]);
  });

  it("does not report a prerequisite with two stars, but one with one star", () => {
    expect(missingPrerequisites(plan(["m-b"]), library, progress({ a: 2 }))).toEqual([]);
    expect(missingPrerequisites(plan(["m-b"]), library, progress({ a: 1 }))).toHaveLength(1);
    expect(missingPrerequisites(plan(["m-b"]), library, progress({ a: 5 }))).toEqual([]);
  });

  it("reports every missing prerequisite of a module, once for each", () => {
    expect(missingPrerequisites(plan(["m-d"]), library, progress({})).map((hint) => hint.missingSkillId)).toEqual(["a", "b"]);
  });

  it("gives no teaching module when no module of the library teaches it", () => {
    const small: Library = { skills: library.skills, units: [{ id: "m-b", skillId: "b" }] };
    expect(missingPrerequisites(plan(["m-b"]), small, progress({}))).toEqual([{ moduleId: "m-b", skillId: "b", missingSkillId: "a", teachingModuleId: undefined }]);
  });

  it("leaves out an unknown module, and counts modules of detours and choices as standing in the plan", () => {
    expect(missingPrerequisites(plan(["unknown"]), library, progress({}))).toEqual([]);
    const withOptional: Plan = { ...plan(["m-b"]), stages: [{ title: "E", modules: ["m-b"], optional: ["m-a"] }] };
    expect(missingPrerequisites(withOptional, library, progress({})).map((hint) => hint.moduleId)).toEqual(["m-b"]);
    const withChoice: Plan = { ...plan([]), stages: [{ title: "E", modules: [], choices: [{ title: "G", modules: ["m-a", "m-b"] }] }] };
    expect(missingPrerequisites(withChoice, library, progress({}))).toEqual([]);
  });
});
