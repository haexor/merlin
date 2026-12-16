import { describe, expect, it } from "vitest";
import { unit as unitOne } from "~/content/mathematik/sachsen/klasse-9/quadratische-funktionen/01-normalparabel-verschieben/unit";
import { topic } from "~/content/mathematik/sachsen/klasse-9/quadratische-funktionen/topic";
import { areaOfUnit, recallsOf } from "./recalls";

const area = topic.areas[0]!;

describe("areaOfUnit", () => {
  it("finds the area whose goals include the goal of the unit", () => {
    expect(areaOfUnit([topic], unitOne)?.id).toBe(area.id);
  });

  it("is undefined for a unit whose goal no topic has", () => {
    expect(areaOfUnit([topic], { ...unitOne, goalId: "gibt-es-nicht" })).toBeUndefined();
  });
});

describe("recallsOf: what the final recalls of an area ask for, for the star rules", () => {
  it("takes the final recall of every unit that has a goal of the area", () => {
    const other = { ...unitOne, id: "other", goalId: "gibt-es-nicht" };
    expect(recallsOf([unitOne, other], area)).toEqual([{ unitId: unitOne.id, taskTypeIds: unitOne.phases[5].taskTypeIds, requiredCorrect: unitOne.phases[5].requiredCorrect }]);
  });
});
