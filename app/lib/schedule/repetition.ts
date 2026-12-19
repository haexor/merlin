/**
 * When a skill is due for a repetition, and when it needs "Auffrischen" (research.md R6). Pure: the
 * stars, the attempts, the intervals and today's day come in as parameters.
 *
 * A skill is due from two stars on. Its next interval counts from the last proof of understanding: an
 * attempt without help, solved on the first submission, or a failed repetition. The intervals are
 * the days between the repetitions: after a success the next one is longer, after a failed repetition
 * the sequence starts from the first again. Nothing here is stored.
 */
import type { AttemptRow } from "~/lib/progress/validators";
import { addDays, localDay } from "./days";

/** Next day, 3, 10 and 28 days (docs/research/02-lernwissenschaft.md); the settings can replace them (FR-015 of 001). */
export const DEFAULT_INTERVALS: readonly number[] = [1, 3, 10, 28];

/** From this many stars on a skill is repeated. */
export const FIRST_DUE_STAR = 2;

const isFirstSubmission = (attempt: AttemptRow): boolean => attempt.submissionNo === 1;
const isUnaided = (attempt: AttemptRow): boolean =>
  attempt.outcome === "solved" && isFirstSubmission(attempt) && attempt.helpLevel === 0 && attempt.firstErrorLine === null;

/** The order attempts happened in; the id breaks a tie so that every device agrees. */
const byTime = (left: AttemptRow, right: AttemptRow): number => left.attemptedAt - right.attemptedAt || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);

function bySkill(attempts: readonly AttemptRow[]): Map<string, AttemptRow[]> {
  const grouped = new Map<string, AttemptRow[]>();
  for (const attempt of [...attempts].sort(byTime)) {
    const list = grouped.get(attempt.areaId);
    if (list) list.push(attempt);
    else grouped.set(attempt.areaId, [attempt]);
  }
  return grouped;
}

/** A repetition counts as failed when its first submission was not solved without help. */
const failedRepetition = (attempt: AttemptRow): boolean => attempt.phase === "repetition" && isFirstSubmission(attempt) && !isUnaided(attempt);

/** The day a skill is due: after the last proof or failed repetition, as many days as its place in the sequence says. */
function dueDay(attempts: readonly AttemptRow[], intervals: readonly number[]): string | undefined {
  let base: AttemptRow | undefined;
  let streak = 0;
  for (const attempt of attempts) {
    if (failedRepetition(attempt)) {
      base = attempt;
      streak = 0;
    } else if (isUnaided(attempt)) {
      base = attempt;
      if (attempt.phase === "repetition") streak += 1;
    }
  }
  if (!base) return undefined;
  return addDays(localDay(base.attemptedAt), intervals[Math.min(streak, intervals.length - 1)] ?? 1);
}

/**
 * The skills that are due on `today`, the longest overdue first and then by id. `stars` is the number
 * of stars of each skill; a skill with fewer than two is never due.
 */
export function dueSkills(stars: ReadonlyMap<string, number>, attempts: readonly AttemptRow[], intervals: readonly number[], today: string): string[] {
  const due: { skill: string; day: string }[] = [];
  for (const [skill, own] of bySkill(attempts)) {
    if ((stars.get(skill) ?? 0) < FIRST_DUE_STAR) continue;
    const day = dueDay(own, intervals.length > 0 ? intervals : DEFAULT_INTERVALS);
    if (day !== undefined && day <= today) due.push({ skill, day });
  }
  return due.sort((left, right) => (left.day < right.day ? -1 : left.day > right.day ? 1 : left.skill < right.skill ? -1 : 1)).map((entry) => entry.skill);
}

/** The skills whose last repetition failed: they need "Auffrischen" until a repetition succeeds. */
export function refreshSkills(attempts: readonly AttemptRow[]): Set<string> {
  const refresh = new Set<string>();
  for (const [skill, own] of bySkill(attempts)) {
    const repetitions = own.filter((attempt) => attempt.phase === "repetition" && isFirstSubmission(attempt));
    const last = repetitions[repetitions.length - 1];
    if (last && failedRepetition(last)) refresh.add(skill);
  }
  return refresh;
}
