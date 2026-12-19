/**
 * Which skill a unit teaches, and what the final recalls of a skill's units ask for: the input of the
 * star rules that comes from the content (rules.ts takes it as `recalls`).
 */
import type { Skill, Topic, Unit } from "~/content/schema";
import type { RecallRequirement } from "./rules";

/** The skill a unit teaches. */
export const skillOfUnit = (topics: readonly Topic[], unit: Unit): Skill | undefined =>
  topics.flatMap((topic) => topic.skills).find((skill) => skill.id === unit.skillId);

/** The final recall of every unit that teaches `skill`. */
export const recallsOf = (units: readonly Unit[], skill: Skill): RecallRequirement[] =>
  units
    .filter((unit) => unit.skillId === skill.id)
    .map((unit) => ({ unitId: unit.id, taskTypeIds: unit.phases[5].taskTypeIds, requiredCorrect: unit.phases[5].requiredCorrect }));
