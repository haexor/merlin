/**
 * The rules for the stars 1 and 2 (FR-033, data-model.md section 3). A star is earned only by shown
 * understanding: a task solved on the first submission, without any help (`help_level` 0), and for a
 * task with a solution path without a faulty line. A wrong, skipped or given-up task, a task with help
 * and a corrected resubmission prove nothing, however many there are (SC-014, FR-037). The rules only
 * add: more attempts never take a star away, because `starsEarned` looks for evidence and a star that
 * was proven stays proven.
 *
 * - Star 1: the final recall of as many units as `criteria.recallUnits` says is passed; a unit's recall
 *   is passed when `requiredCorrect` of its task types are solved this way. A task type counts once.
 * - Star 2: with star 1, `criteria.freeTasks` different free tasks or tasks of the topic check (mixed
 *   tasks) are solved this way.
 *
 * The attempts of one student come from different runs and are not grouped by run, so a final recall
 * may be put together from two runs. Each task of it was solved alone and without help, so each is
 * evidence of its own.
 *
 * Stars 3 to 5 have their own rules (repetition after days, deepening tasks) and are not here.
 * The evidence of a star is the attempt that completed it, so two devices that look at the same
 * attempts name the same one.
 */
import type { Area } from "~/content/schema";
import type { AttemptRow } from "~/lib/progress/validators";
import type { Star } from "~/lib/progress/vocabulary";

/** What a unit's final recall asks for, from the unit's content. */
export interface RecallRequirement {
  readonly unitId: string;
  readonly taskTypeIds: readonly string[];
  readonly requiredCorrect: number;
}

export interface StarInput {
  readonly areaId: string;
  readonly criteria: Area["starCriteria"];
  readonly recalls: readonly RecallRequirement[];
  readonly attempts: readonly AttemptRow[];
}

export interface StarEvidence {
  readonly star: Star;
  /** The attempt that completed the star. */
  readonly attempt: AttemptRow;
}

/** The order attempts happened in; the id breaks a tie so that the order is the same on every device. */
const byTime = (left: AttemptRow, right: AttemptRow): number => left.attemptedAt - right.attemptedAt || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);

/** Solved on the first submission, without help, and without a faulty line. */
const isUnaided = (attempt: AttemptRow): boolean =>
  attempt.outcome === "solved" && attempt.submissionNo === 1 && attempt.helpLevel === 0 && attempt.firstErrorLine === null;

/** The attempt that made the `count`-th different key solved, in time order; `undefined` if there are fewer. */
function completing(attempts: readonly AttemptRow[], count: number, keyOf: (attempt: AttemptRow) => string): AttemptRow | undefined {
  const seen = new Set<string>();
  for (const attempt of attempts) {
    seen.add(keyOf(attempt));
    if (seen.size >= count) return attempt;
  }
  return undefined;
}

/** The attempt that completed the final recall of a unit, or `undefined` if it is not passed. */
function recallPassedBy(recall: RecallRequirement, attempts: readonly AttemptRow[]): AttemptRow | undefined {
  const own = attempts.filter((attempt) => attempt.phase === "final" && attempt.unitId === recall.unitId && recall.taskTypeIds.includes(attempt.taskTypeId));
  return completing(own, recall.requiredCorrect, (attempt) => attempt.taskTypeId);
}

/** The stars 1 and 2 the attempts prove, each with the attempt that completed it. */
export function starsEarned(input: StarInput): StarEvidence[] {
  const unaided = input.attempts.filter((attempt) => attempt.areaId === input.areaId && isUnaided(attempt)).sort(byTime);

  const passes = input.recalls.flatMap((recall) => recallPassedBy(recall, unaided) ?? []).sort(byTime);
  const first = passes[input.criteria.recallUnits - 1];
  if (!first) return [];
  const earned: StarEvidence[] = [{ star: 1, attempt: first }];

  const mixed = unaided.filter((attempt) => attempt.phase === "free" || attempt.phase === "check");
  const lastFree = completing(mixed, input.criteria.freeTasks, (attempt) => `${attempt.taskTypeId}#${attempt.taskSeed}`);
  if (lastFree) earned.push({ star: 2, attempt: byTime(first, lastFree) >= 0 ? first : lastFree });
  return earned;
}
