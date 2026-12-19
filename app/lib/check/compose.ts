/**
 * The tasks of a stage check and of a repetition (FR-013, FR-015 of 001): mixed over several skills,
 * always new variants, and an evaluation for each skill. Pure: the base seed comes in as a parameter.
 * A variant is new when the task type has not given its seed to the student before, which is also what
 * the record demands of a repetition (`validateAttempt`).
 */
import type { TaskType, Unit } from "~/content/schema";
import { generate } from "~/lib/tasks/generate";
import type { AttemptRow } from "~/lib/progress/validators";

/** What the composition takes of a unit: the task types its free practice and its final recall use. */
export interface Source {
  readonly unitId: string;
  readonly skillId: string;
  readonly freeTypeIds: readonly string[];
  readonly finalTypeIds: readonly string[];
}

export const sourcesOf = (units: readonly Unit[]): Source[] =>
  units.map((unit) => ({ unitId: unit.id, skillId: unit.skillId, freeTypeIds: unit.phases[4].taskTypeIds, finalTypeIds: unit.phases[5].taskTypeIds }));

export type ComposeMode = "check" | "repetition";

/** Tasks per skill in a stage check, and the size of a repetition (three to five tasks). */
export const CHECK_TASKS_PER_SKILL = 2;
export const REPETITION_MIN_TASKS = 3;
export const REPETITION_MAX_TASKS = 5;

export interface CheckItem {
  /** Unique in a composition; the result of the task is kept under it. */
  readonly key: string;
  readonly skillId: string;
  readonly unitId: string;
  readonly taskTypeId: string;
  readonly seed: number;
}

export interface ComposeInput {
  readonly mode: ComposeMode;
  /** The skills to ask about: the skills of the stage, or the skills that are due. */
  readonly skills: readonly string[];
  readonly sources: readonly Source[];
  readonly typeOf: (id: string) => TaskType | undefined;
  readonly attempts: readonly AttemptRow[];
  readonly baseSeed: number;
}

/** How far past the base seed a task type is searched for a seed that makes a valid new variant. */
const SEED_SEARCH = 200;

function newSeed(type: TaskType, from: number, taken: ReadonlySet<number>): number | undefined {
  for (let seed = from; seed < from + SEED_SEARCH; seed++) {
    if (taken.has(seed)) continue;
    try {
      generate(type, seed);
      return seed;
    } catch {
      // A variant that breaks a property is never given to a student; the next seed.
    }
  }
  return undefined;
}

/** The tasks, one skill after the other in turns, so the skills are mixed. */
export function compose(input: ComposeInput): CheckItem[] {
  const seen = new Map<string, Set<number>>();
  for (const attempt of input.attempts) {
    const seeds = seen.get(attempt.taskTypeId);
    if (seeds) seeds.add(attempt.taskSeed);
    else seen.set(attempt.taskTypeId, new Set([attempt.taskSeed]));
  }

  const perSkill = input.mode === "check" ? CHECK_TASKS_PER_SKILL : Math.max(1, Math.ceil(REPETITION_MIN_TASKS / Math.max(1, input.skills.length)));
  const limit = input.mode === "check" ? Number.POSITIVE_INFINITY : REPETITION_MAX_TASKS;

  // The task types of each skill, free practice first and then the final recall, each type once.
  const typesOf = (skill: string): { unitId: string; typeId: string }[] => {
    const found: { unitId: string; typeId: string }[] = [];
    for (const source of input.sources.filter((candidate) => candidate.skillId === skill)) {
      for (const typeId of [...source.freeTypeIds, ...source.finalTypeIds]) {
        if (!found.some((entry) => entry.typeId === typeId) && input.typeOf(typeId)) found.push({ unitId: source.unitId, typeId });
      }
    }
    return found;
  };

  const skills = input.skills.filter((skill) => typesOf(skill).length > 0);
  const items: CheckItem[] = [];
  for (let round = 0; round < perSkill; round++) {
    for (const skill of skills) {
      if (items.length >= limit) return items;
      const types = typesOf(skill);
      const { unitId, typeId } = types[round % types.length]!;
      const type = input.typeOf(typeId)!;
      const taken = new Set([...(seen.get(typeId) ?? []), ...items.filter((item) => item.taskTypeId === typeId).map((item) => item.seed)]);
      const seed = newSeed(type, input.baseSeed + items.length, taken);
      if (seed !== undefined) items.push({ key: `${items.length}:${typeId}:${seed}`, skillId: skill, unitId, taskTypeId: typeId, seed });
    }
  }
  return items;
}

/** What happened to a task of the composition. */
export interface ItemResult {
  readonly solved: boolean;
  /** A hint or a step of the help ladder was used. */
  readonly helped: boolean;
}

export interface SkillVerdict {
  readonly skillId: string;
  /** A module that teaches the skill, to point to when it was not mastered. */
  readonly unitId: string;
  readonly solved: number;
  readonly total: number;
  readonly passed: boolean;
}

/** The result for each skill, in the order the skills first appear. A task counts when it was solved without help; a skill passes when all its tasks count. */
export function evaluate(items: readonly CheckItem[], results: ReadonlyMap<string, ItemResult>): SkillVerdict[] {
  const verdicts = new Map<string, { unitId: string; solved: number; total: number }>();
  for (const item of items) {
    const entry = verdicts.get(item.skillId) ?? { unitId: item.unitId, solved: 0, total: 0 };
    const result = results.get(item.key);
    entry.total += 1;
    if (result?.solved && !result.helped) entry.solved += 1;
    verdicts.set(item.skillId, entry);
  }
  return [...verdicts].map(([skillId, entry]) => ({ skillId, ...entry, passed: entry.solved === entry.total }));
}
