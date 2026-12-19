import { describe, expect, it } from "vitest";
import { unit as unitOne } from "~/content/mathematik/quadratische-funktionen/01-normalparabel-verschieben/unit";
import { topic } from "~/content/mathematik/quadratische-funktionen/topic";
import { recallsOf, skillOfUnit } from "./recalls";

const skill = topic.skills[0]!;

describe("skillOfUnit", () => {
  it("finds the skill the unit teaches", () => {
    expect(skillOfUnit([topic], unitOne)?.id).toBe(skill.id);
  });

  it("is undefined for a unit whose skill no topic has", () => {
    expect(skillOfUnit([topic], { ...unitOne, skillId: "gibt-es-nicht" })).toBeUndefined();
  });
});

describe("recallsOf: what the final recalls of a skill ask for, for the star rules", () => {
  it("takes the final recall of every unit that teaches the skill", () => {
    const other = { ...unitOne, id: "other", skillId: "gibt-es-nicht" };
    expect(recallsOf([unitOne, other], skill)).toEqual([{ unitId: unitOne.id, taskTypeIds: unitOne.phases[5].taskTypeIds, requiredCorrect: unitOne.phases[5].requiredCorrect }]);
  });
});
