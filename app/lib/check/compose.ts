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
  /** How many tasks of the final recall must be solved without help to pass it. */
  readonly finalRequired: number;
}

export const sourcesOf = (units: readonly Unit[]): Source[] =>
  units.map((unit) => ({ unitId: unit.id, skillId: unit.skillId, freeTypeIds: unit.phases[4].taskTypeIds, finalTypeIds: unit.phases[5].taskTypeIds, finalRequired: unit.phases[5].requiredCorrect }));

export type ComposeMode = "check" | "repetition" | "placement";

/** A minute or two for a task of the final recall: the estimate shown before a placement test begins. */
const MINUTES_PER_TASK = 2;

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
  /** Placement test only: how many tasks of the skill must be solved without help for it to pass. */
  readonly required?: number;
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

/**
 * The tasks of a placement test: for each skill, in the order given, all tasks of the final recall of
 * the module that teaches it, one skill after the other, because the test ends at the first skill that
 * cannot pass (`shouldStop`).
 */
function composePlacement(input: ComposeInput, seen: ReadonlyMap<string, ReadonlySet<number>>): CheckItem[] {
  const items: CheckItem[] = [];
  for (const skill of input.skills) {
    const source = input.sources.find((candidate) => candidate.skillId === skill && candidate.finalTypeIds.some((id) => input.typeOf(id)));
    if (!source) continue;
    for (const typeId of source.finalTypeIds) {
      const type = input.typeOf(typeId);
      if (!type) continue;
      const taken = new Set([...(seen.get(typeId) ?? []), ...items.filter((item) => item.taskTypeId === typeId).map((item) => item.seed)]);
      const seed = newSeed(type, input.baseSeed + items.length, taken);
      if (seed !== undefined) items.push({ key: `${items.length}:${typeId}:${seed}`, skillId: skill, unitId: source.unitId, taskTypeId: typeId, seed, required: source.finalRequired });
    }
  }
  return items;
}

/** The estimated minutes of a placement test for these skills, before any task is made: for the route, which names it at the start of a stage. */
export const placementMinutes = (sources: readonly Source[], skills: readonly string[]): number =>
  skills.reduce((sum, skill) => sum + (sources.find((source) => source.skillId === skill)?.finalTypeIds.length ?? 0) * MINUTES_PER_TASK, 0);

/** The estimated minutes of a composition, to say before it begins. */
export const estimatedMinutes = (items: readonly CheckItem[]): number => items.length * MINUTES_PER_TASK;

/** The tasks, one skill after the other in turns, so the skills are mixed. */
export function compose(input: ComposeInput): CheckItem[] {
  const seen = new Map<string, Set<number>>();
  for (const attempt of input.attempts) {
    const seeds = seen.get(attempt.taskTypeId);
    if (seeds) seeds.add(attempt.taskSeed);
    else seen.set(attempt.taskTypeId, new Set([attempt.taskSeed]));
  }

  if (input.mode === "placement") return composePlacement(input, seen);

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

/**
 * The result for each skill that was asked, in the order the skills first appear. A task counts when it
 * was solved without help. A skill passes when all its tasks count, or, in a placement test, as many as
 * its final recall requires.
 */
export function evaluate(items: readonly CheckItem[], results: ReadonlyMap<string, ItemResult>): SkillVerdict[] {
  const verdicts = new Map<string, { unitId: string; solved: number; total: number; required: number; asked: boolean }>();
  for (const item of items) {
    const entry = verdicts.get(item.skillId) ?? { unitId: item.unitId, solved: 0, total: 0, required: item.required ?? 0, asked: false };
    const result = results.get(item.key);
    entry.total += 1;
    if (result) entry.asked = true;
    if (result?.solved && !result.helped) entry.solved += 1;
    verdicts.set(item.skillId, entry);
  }
  return [...verdicts]
    .filter(([, entry]) => entry.asked)
    .map(([skillId, entry]) => ({ skillId, unitId: entry.unitId, solved: entry.solved, total: entry.total, passed: entry.solved >= (entry.required > 0 ? entry.required : entry.total) }));
}

/**
 * A placement test ends at the first skill that cannot pass any more: more of its tasks were missed
 * than the final recall allows. A check and a repetition never end early.
 */
export function shouldStop(items: readonly CheckItem[], results: ReadonlyMap<string, ItemResult>): boolean {
  const bySkill = new Map<string, { total: number; required: number; missed: number }>();
  for (const item of items) {
    if (item.required === undefined) continue;
    const entry = bySkill.get(item.skillId) ?? { total: 0, required: item.required, missed: 0 };
    entry.total += 1;
    const result = results.get(item.key);
    if (result && !(result.solved && !result.helped)) entry.missed += 1;
    bySkill.set(item.skillId, entry);
  }
  return [...bySkill.values()].some((entry) => entry.missed > entry.total - entry.required);
}
