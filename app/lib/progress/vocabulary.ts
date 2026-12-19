/**
 * The words the learning record uses (data-model.md section 2). The schema types its columns with
 * them and the validators check against them, so a value in the database is always one of these.
 */
/** `placement` is the Sprungtest of feature 002; its attempts can give the stars 1 and 2 together (research.md R7). */
export const ATTEMPT_PHASES = ["guided", "free", "final", "check", "repetition", "deepening", "placement"] as const;
export type AttemptPhase = (typeof ATTEMPT_PHASES)[number];

export const ATTEMPT_OUTCOMES = ["solved", "wrong", "skipped", "gave_up"] as const;
export type AttemptOutcome = (typeof ATTEMPT_OUTCOMES)[number];

/** 0 means no help was used; 1 to 3 are the steps of the help ladder (FR-010). */
export const HELP_LEVELS = [0, 1, 2, 3] as const;
export type HelpLevel = (typeof HELP_LEVELS)[number];

export const STARS = [1, 2, 3, 4, 5] as const;
export type Star = (typeof STARS)[number];

export const DAILY_GOALS = ["repetition_only", "one_unit", "two_units"] as const;
export type DailyGoal = (typeof DAILY_GOALS)[number];

/** The one row of the settings table. */
export const SETTINGS_ID = "me";

/** Where a stored plan comes from: built by the student or teacher, received from a contact, read from a file. Plans of Merlin are never stored (data-model.md section 2). */
export const PLAN_ORIGINS = ["self", "contact", "file"] as const;
export type PlanOrigin = (typeof PLAN_ORIGINS)[number];
