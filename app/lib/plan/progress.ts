/**
 * What the route knows about a skill, derived from the record and never stored (data-model.md
 * section 3): its stars, whether it was begun, whether it needs "Auffrischen", and whether the student
 * has taken a stage check on it. The stars of all plans come from one place, so a station done in one
 * plan is done in all of them (FR-024, SC-009).
 */
import type { AttemptRow, StarAwardRow, UnitRunRow } from "~/lib/progress/validators";
import { refreshSkills } from "~/lib/schedule/repetition";

export interface SkillProgress {
  /** 0 to 5; a star is never taken away. */
  readonly stars: number;
  /** An attempt or a run of one of its modules. */
  readonly started: boolean;
  /** The last repetition failed. */
  readonly refresh: boolean;
  /** An attempt in a stage check was made on it. */
  readonly checked: boolean;
}

/** The progress of every skill that has a trace in the record, by skill id. */
export function skillProgressOf(input: {
  readonly awards: readonly StarAwardRow[];
  readonly attempts: readonly AttemptRow[];
  readonly runs: readonly UnitRunRow[];
  /** Which skill a module teaches, by module id. */
  readonly skillOfUnit: (unitId: string) => string | undefined;
}): Map<string, SkillProgress> {
  const stars = new Map<string, number>();
  for (const award of input.awards) stars.set(award.areaId, Math.max(stars.get(award.areaId) ?? 0, award.star));
  const started = new Set<string>();
  const checked = new Set<string>();
  for (const attempt of input.attempts) {
    started.add(attempt.areaId);
    if (attempt.phase === "check") checked.add(attempt.areaId);
  }
  for (const run of input.runs) {
    const skill = input.skillOfUnit(run.unitId);
    if (skill !== undefined) started.add(skill);
  }
  const refresh = refreshSkills(input.attempts);
  const progress = new Map<string, SkillProgress>();
  for (const skill of new Set([...stars.keys(), ...started, ...checked, ...refresh])) {
    progress.set(skill, { stars: stars.get(skill) ?? 0, started: started.has(skill), refresh: refresh.has(skill), checked: checked.has(skill) });
  }
  return progress;
}

/** The progress of a skill with nothing in the record. */
export const NO_PROGRESS: SkillProgress = { stars: 0, started: false, refresh: false, checked: false };

export const progressOf = (progress: ReadonlyMap<string, SkillProgress>, skill: string): SkillProgress => progress.get(skill) ?? NO_PROGRESS;
