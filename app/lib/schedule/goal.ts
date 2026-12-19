/**
 * The daily goal (FR-017 of 001): when it is reached, from what the student did on the day. Pure; the
 * day comes in as a parameter. Reaching it only lets Merlin say "für heute fertig" calmly; the student
 * can go on, and nothing is counted against anyone (FR-018 of 001).
 */
import { FINISHED_PHASE } from "~/lib/progress/unitRuns";
import type { AttemptRow, UnitRunRow } from "~/lib/progress/validators";
import type { DailyGoal } from "~/lib/progress/vocabulary";
import { localDay } from "./days";

export interface TodayCounts {
  /** Modules finished on the day. */
  readonly modules: number;
  /** Tasks of repetitions on the day. */
  readonly repetitions: number;
}

/** A repetition is three tasks at least (`REPETITION_MIN_TASKS`). */
const REPETITION_TASKS = 3;

export function todayCounts(runs: readonly UnitRunRow[], attempts: readonly AttemptRow[], today: string): TodayCounts {
  return {
    modules: runs.filter((run) => run.phaseIndex === FINISHED_PHASE && localDay(run.updatedAt) === today).length,
    repetitions: attempts.filter((attempt) => attempt.phase === "repetition" && localDay(attempt.attemptedAt) === today).length,
  };
}

/** `dueLeft` says whether a repetition is waiting: with none waiting, "only repetition" is done. */
export function goalReached(goal: DailyGoal, counts: TodayCounts, dueLeft: boolean): boolean {
  switch (goal) {
    case "one_unit":
      return counts.modules >= 1;
    case "two_units":
      return counts.modules >= 2;
    default:
      return counts.repetitions >= REPETITION_TASKS || !dueLeft;
  }
}
