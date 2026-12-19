import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { getTableName } from "@haex-space/vault-sdk";
import manifest from "../../../haextension/manifest.json";
import packageJson from "../../../package.json";
import type { AttemptOutcome, AttemptPhase, DailyGoal, HelpLevel, PlanOrigin, Star } from "~/lib/progress/vocabulary";

/**
 * Tables of the learning record (data-model.md section 2). Every field that can change on its own
 * has its own column, because the vault merges column by column. There is no foreign key, CHECK or
 * unique constraint: a row that arrives from another device must not be refused. The rules (help
 * level 0 to 3, star 4 only after star 3, ...) are kept by the validators in `app/lib/progress/`
 * and their tests, not by SQL. Times are whole milliseconds. There is no column for a name, an
 * e-mail or an age: Merlin asks for no personal data (FR-020).
 */
const tableName = (name: string) => getTableName(manifest.publicKey, packageJson.name, name);

/** Every try of a student at a task. Appended once, never changed (SC-013). */
export const attempts = sqliteTable(tableName("attempts"), {
  /** Random, made on the device, so rows of two devices never clash. */
  id: text().primaryKey(),
  taskTypeId: text("task_type_id").notNull(),
  /** The seed of the variant, so that it can be made again. */
  taskSeed: integer("task_seed").notNull(),
  unitId: text("unit_id").notNull(),
  areaId: text("area_id").notNull(),
  phase: text().$type<AttemptPhase>().notNull(),
  /** The highest step of the help ladder used; 0 is none. */
  helpLevel: integer("help_level").$type<HelpLevel>().notNull(),
  outcome: text().$type<AttemptOutcome>().notNull(),
  /** The answer or the solution path, written once. */
  answerJson: text("answer_json").notNull(),
  firstErrorLine: integer("first_error_line"),
  /** The id of the named typical error, if the checker named one. */
  errorKind: text("error_kind"),
  /** 1 is the first submission of the task, more is a corrected one after the evaluation; only 1 earns stars (FR-037). */
  submissionNo: integer("submission_no").notNull(),
  attemptedAt: integer("attempted_at").notNull(),
});

/** A star, earned once. The id is `<area_id>:<star>`, so two devices that earn it write the same row. Never deleted (FR-033). */
export const starAwards = sqliteTable(tableName("star_awards"), {
  id: text().primaryKey(),
  areaId: text("area_id").notNull(),
  star: integer().$type<Star>().notNull(),
  earnedAt: integer("earned_at").notNull(),
  /** The attempt that justifies the star. */
  evidenceAttemptId: text("evidence_attempt_id").notNull(),
});

/** A day's session: which goal was chosen and when it was reached. */
export const sessions = sqliteTable(tableName("sessions"), {
  id: text().primaryKey(),
  /** The calendar day in local time, `YYYY-MM-DD`. */
  day: text().notNull(),
  goal: text().$type<DailyGoal>().notNull(),
  startedAt: integer("started_at").notNull(),
  /** Written once when the goal is reached. */
  goalReachedAt: integer("goal_reached_at"),
});

/** Where a unit was left, so it can be continued (FR-014). A state of work, not of learning. */
export const unitRuns = sqliteTable(tableName("unit_runs"), {
  unitId: text("unit_id").primaryKey(),
  phaseIndex: integer("phase_index").notNull(),
  stepIndex: integer("step_index").notNull(),
  /** Lines of a solution path that were begun. */
  draftJson: text("draft_json").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/** The one row `me`. */
export const settings = sqliteTable(tableName("settings"), {
  id: text().primaryKey(),
  animationsEnabled: integer("animations_enabled", { mode: "boolean" }).notNull().default(true),
  defaultDailyGoal: text("default_daily_goal").$type<DailyGoal>().notNull().default("one_unit"),
  repetitionIntervalsJson: text("repetition_intervals_json"),
  /** The plan the route follows; a plan of Merlin by its id (FR-008). */
  currentPlanId: text("current_plan_id"),
  /** The groups chosen in the stages with a choice: plan id, stage index, group index. */
  planChoicesJson: text("plan_choices_json"),
});

/**
 * The plans of the student: built by themselves, received from a contact or read from a file (R4). A
 * row is written over when a plan changes, and a plan is archived, never deleted. The stages are one
 * JSON column that is replaced as a whole. No column says anything about a student: `sender_name` is
 * the name on the card of the sender in the vault.
 */
export const plans = sqliteTable(tableName("plans"), {
  id: text().primaryKey(),
  version: integer().notNull(),
  title: text().notNull(),
  origin: text().$type<PlanOrigin>().notNull(),
  /** From the card of the sender, only for `contact`. */
  senderName: text("sender_name"),
  senderContactId: text("sender_contact_id"),
  license: text().notNull(),
  /** The day the plan is for, `YYYY-MM-DD`. */
  date: text(),
  /** `context` and `stages` of the plan format. */
  entriesJson: text("entries_json").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  /** "Für meine Klasse": only such a plan can be passed on; only for `self`. */
  forClass: integer("for_class", { mode: "boolean" }).notNull(),
  archivedAt: integer("archived_at"),
});

export const tables = { attempts, starAwards, sessions, unitRuns, settings, plans };
