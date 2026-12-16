/**
 * Which area a unit belongs to, and what the final recalls of an area's units ask for: the input of
 * the star rules that comes from the content (rules.ts takes it as `recalls`).
 */
import type { Area, Topic, Unit } from "~/content/schema";
import type { RecallRequirement } from "./rules";

/** The area whose goals include the goal of `unit`. */
export const areaOfUnit = (topics: readonly Topic[], unit: Unit): Area | undefined =>
  topics.flatMap((topic) => topic.areas).find((area) => area.goals.some((goal) => goal.id === unit.goalId));

/** The final recall of every unit that has a goal of `area`. */
export const recallsOf = (units: readonly Unit[], area: Area): RecallRequirement[] =>
  units
    .filter((unit) => area.goals.some((goal) => goal.id === unit.goalId))
    .map((unit) => ({ unitId: unit.id, taskTypeIds: unit.phases[5].taskTypeIds, requiredCorrect: unit.phases[5].requiredCorrect }));
