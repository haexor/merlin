/**
 * The rules of the learning record (data-model.md section 2). They live here and not in the SQL:
 * a constraint in the database could refuse a row that arrives from another device, and the vault
 * merges what the devices wrote. These functions check a row before this device writes it, and
 * they say every problem, not only the first.
 */
import type { attempts, sessions, starAwards, unitRuns } from "~/database/schemas";
import { ATTEMPT_OUTCOMES, ATTEMPT_PHASES, DAILY_GOALS, HELP_LEVELS, STARS } from "./vocabulary";

export type AttemptRow = typeof attempts.$inferSelect;
export type StarAwardRow = typeof starAwards.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type UnitRunRow = typeof unitRuns.$inferSelect;

export type Validation = { readonly ok: true } | { readonly ok: false; readonly problems: readonly string[] };

const result = (problems: readonly string[]): Validation => (problems.length === 0 ? { ok: true } : { ok: false, problems });

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const isWhole = (value: unknown, min: number): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= min;
const oneOf = <T extends string | number>(list: readonly T[], value: unknown): boolean => list.includes(value as T);

function isJson(text: unknown): boolean {
  if (typeof text !== "string" || text === "") return false;
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check an attempt before it is written. `earlier` are the attempts this device knows; they decide
 * whether a repetition got a seed the type has not had before (FR-015).
 */
export function validateAttempt(attempt: AttemptRow, earlier: readonly AttemptRow[]): Validation {
  const problems: string[] = [];
  for (const [name, value] of [["id", attempt.id], ["task_type_id", attempt.taskTypeId], ["unit_id", attempt.unitId], ["area_id", attempt.areaId]] as const) {
    if (!isText(value)) problems.push(`${name} must not be empty`);
  }
  if (!isWhole(attempt.taskSeed, Number.MIN_SAFE_INTEGER)) problems.push("task_seed must be a whole number");
  if (!oneOf(ATTEMPT_PHASES, attempt.phase)) problems.push(`phase must be one of ${ATTEMPT_PHASES.join(", ")}`);
  if (!oneOf(HELP_LEVELS, attempt.helpLevel)) problems.push("help_level must be 0, 1, 2 or 3");
  if (!oneOf(ATTEMPT_OUTCOMES, attempt.outcome)) problems.push(`outcome must be one of ${ATTEMPT_OUTCOMES.join(", ")}`);
  if (!isJson(attempt.answerJson)) problems.push("answer_json must be JSON");
  if (attempt.firstErrorLine !== null && !isWhole(attempt.firstErrorLine, 1)) problems.push("first_error_line must be null or a whole number from 1");
  if (attempt.errorKind !== null && !isText(attempt.errorKind)) problems.push("error_kind must be null or a name");
  if (!isWhole(attempt.submissionNo, 1)) problems.push("submission_no must be a whole number from 1");
  if (!isWhole(attempt.attemptedAt, 0)) problems.push("attempted_at must be whole milliseconds from 0");

  if (attempt.phase === "repetition" && problems.length === 0) {
    const seenBefore = earlier.some((other) => other.taskTypeId === attempt.taskTypeId && other.taskSeed === attempt.taskSeed);
    if (attempt.submissionNo === 1 && seenBefore) problems.push("a repetition needs a seed the task type has not had before");
    if (attempt.submissionNo > 1 && !seenBefore) problems.push("a resubmission needs the seed of its first submission");
  }
  return result(problems);
}

/**
 * Check a star award before it is written. `existingIds` are the ids of the awards this device
 * knows. The rules are about stars, never about taking one away: there is no such function.
 */
export function validateStarAward(award: StarAwardRow, existingIds: ReadonlySet<string>): Validation {
  const problems: string[] = [];
  if (!isText(award.areaId)) problems.push("area_id must not be empty");
  if (!oneOf(STARS, award.star)) problems.push("star must be 1, 2, 3, 4 or 5");
  if (award.id !== `${award.areaId}:${award.star}`) problems.push("id must be <area_id>:<star>");
  if (!isText(award.evidenceAttemptId)) problems.push("evidence_attempt_id must not be empty");
  if (!isWhole(award.earnedAt, 0)) problems.push("earned_at must be whole milliseconds from 0");
  if ((award.star === 4 || award.star === 5) && !existingIds.has(`${award.areaId}:3`)) {
    problems.push(`star ${award.star} needs star 3 of the area first`);
  }
  return result(problems);
}

/** A calendar day `YYYY-MM-DD` that exists. */
function isDay(text: unknown): boolean {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateSession(session: SessionRow): Validation {
  const problems: string[] = [];
  if (!isText(session.id)) problems.push("id must not be empty");
  if (!isDay(session.day)) problems.push("day must be a day written YYYY-MM-DD");
  if (!oneOf(DAILY_GOALS, session.goal)) problems.push(`goal must be one of ${DAILY_GOALS.join(", ")}`);
  if (!isWhole(session.startedAt, 0)) problems.push("started_at must be whole milliseconds from 0");
  if (session.goalReachedAt !== null) {
    if (!isWhole(session.goalReachedAt, 0)) problems.push("goal_reached_at must be null or whole milliseconds");
    else if (isWhole(session.startedAt, 0) && session.goalReachedAt < session.startedAt) problems.push("goal_reached_at must not be before started_at");
  }
  return result(problems);
}

/** Check the run of a unit before it is written: the phase index goes one past the last phase for a finished run. */
export function validateUnitRun(run: UnitRunRow): Validation {
  const problems: string[] = [];
  if (!isText(run.unitId)) problems.push("unit_id must not be empty");
  if (!isWhole(run.phaseIndex, 0) || run.phaseIndex > 6) problems.push("phase_index must be a whole number from 0 to 6");
  if (!isWhole(run.stepIndex, 0)) problems.push("step_index must be a whole number from 0");
  if (!isJson(run.draftJson)) problems.push("draft_json must be JSON");
  if (!isWhole(run.updatedAt, 0)) problems.push("updated_at must be whole milliseconds from 0");
  return result(problems);
}
