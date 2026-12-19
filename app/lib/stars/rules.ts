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
 * - The placement test (Sprungtest, phase `placement`): when `requiredCorrect` task types of the final
 *   recall of a unit are solved this way, that proves the stars 1 and 2 together, with the same attempt
 *   as the evidence (research.md R7). A failed placement test proves nothing and takes nothing away.
 * - Star 3: with star 2, a repetition (phase `repetition`) solved this way on a day at least
 *   `criteria.repetitionAfterDays` calendar days after the evidence of star 2 (research.md R6).
 *
 * Stars 4 and 5 have their own rules (deepening tasks) and are not here.
 * The evidence of a star is the attempt that completed it, so two devices that look at the same
 * attempts name the same one. `areaId` of a row and of the input is the id of the skill (R1).
 */
import type { Skill } from "~/content/schema";
import { addDays, localDay } from "~/lib/schedule/days";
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
  readonly criteria: Skill["starCriteria"];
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

/** The attempt that completed the final recall of a unit in `phase` (the recall itself or the placement test), or `undefined` if it is not passed. */
function recallPassedBy(recall: RecallRequirement, attempts: readonly AttemptRow[], phase: "final" | "placement"): AttemptRow | undefined {
  const own = attempts.filter((attempt) => attempt.phase === phase && attempt.unitId === recall.unitId && recall.taskTypeIds.includes(attempt.taskTypeId));
  return completing(own, recall.requiredCorrect, (attempt) => attempt.taskTypeId);
}

/** The attempt that came first. */
const earliest = (...candidates: (AttemptRow | undefined)[]): AttemptRow | undefined =>
  candidates.filter((candidate): candidate is AttemptRow => candidate !== undefined).sort(byTime)[0];

/** The stars the attempts prove, each with the attempt that completed it. */
export function starsEarned(input: StarInput): StarEvidence[] {
  const unaided = input.attempts.filter((attempt) => attempt.areaId === input.areaId && isUnaided(attempt)).sort(byTime);

  const passes = input.recalls.flatMap((recall) => recallPassedBy(recall, unaided, "final") ?? []).sort(byTime);
  const regular1 = passes[input.criteria.recallUnits - 1];
  const mixed = unaided.filter((attempt) => attempt.phase === "free" || attempt.phase === "check");
  const lastFree = completing(mixed, input.criteria.freeTasks, (attempt) => `${attempt.taskTypeId}#${attempt.taskSeed}`);
  const regular2 = regular1 && lastFree ? (byTime(regular1, lastFree) >= 0 ? regular1 : lastFree) : undefined;
  // The placement test proves what the final recall and the free tasks prove together.
  const placed = input.recalls.flatMap((recall) => recallPassedBy(recall, unaided, "placement") ?? []).sort(byTime)[input.criteria.recallUnits - 1];

  const star1 = earliest(regular1, placed);
  const star2 = earliest(regular2, placed);
  const earned: StarEvidence[] = [];
  if (star1) earned.push({ star: 1, attempt: star1 });
  if (star2) earned.push({ star: 2, attempt: star2 });
  if (!star2) return earned;

  const notBefore = addDays(localDay(star2.attemptedAt), input.criteria.repetitionAfterDays);
  const repetition = unaided.find((attempt) => attempt.phase === "repetition" && localDay(attempt.attemptedAt) >= notBefore);
  if (repetition) earned.push({ star: 3, attempt: repetition });
  return earned;
}
