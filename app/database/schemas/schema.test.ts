import { getTableColumns, getTableName } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { tables } from "./index";

const columnNames = (table: (typeof tables)[keyof typeof tables]) =>
  Object.values(getTableColumns(table)).map((column) => column.name);

/** Words that would turn a column or table into a place for credentials. */
const CREDENTIALS = /password|passwort|secret|token|credential|apikey|api_key|private_?key/i;
/** Words for personal data. Merlin asks for none (FR-020). */
const PERSONAL = /(^|_)(name|email|mail|age|alter|birth|birthday|geburt\w*|first_?name|last_?name|vorname|nachname|phone|telefon|address|adresse|school|schule|class|klasse)(_|$)/i;

describe("schema of the learning record", () => {
  it("has exactly these tables", () => {
    expect(Object.keys(tables).sort()).toEqual(["attempts", "plans", "settings", "sessions", "starAwards", "unitRuns"].sort());
  });

  it("prefixes every table with the public key and the package name", () => {
    for (const table of Object.values(tables)) {
      expect(getTableName(table)).toMatch(/^[0-9a-f]{64}__merlin__[a-z_]+$/);
    }
  });

  it("has no foreign key, CHECK or unique constraint: a row from another device must not be refused", () => {
    for (const table of Object.values(tables)) {
      const config = getTableConfig(table);
      expect(config.foreignKeys, getTableName(table)).toEqual([]);
      expect(config.checks, getTableName(table)).toEqual([]);
      expect(config.uniqueConstraints, getTableName(table)).toEqual([]);
      expect(config.indexes, getTableName(table)).toEqual([]);
    }
  });

  it("has a primary key made of the one id column, and nothing else", () => {
    for (const table of Object.values(tables)) {
      const columns = Object.values(getTableColumns(table));
      expect(columns.filter((column) => column.primary).length, getTableName(table)).toBe(1);
      expect(getTableConfig(table).primaryKeys, getTableName(table)).toEqual([]);
    }
  });

  /**
   * `plans.sender_name` is the name from the card of the sender in the vault (a teacher who sent a plan),
   * `plans.for_class` is a switch of the author of a plan. Neither says anything about a student (FR-044).
   */
  const NOT_ABOUT_A_STUDENT = new Set(["plans.sender_name", "plans.for_class"]);

  it("has no column for credentials or for personal data of a student (FR-020)", () => {
    for (const table of Object.values(tables)) {
      const tableId = getTableName(table).split("__").pop()!;
      const names = [tableId, ...columnNames(table).map((name) => `${tableId}.${name}`)];
      expect(names.filter((name) => !NOT_ABOUT_A_STUDENT.has(name) && (CREDENTIALS.test(name.split(".").pop()!) || PERSONAL.test(name.split(".").pop()!))), getTableName(table)).toEqual([]);
    }
  });

  it("has a table of plans, one column for each field that can change on its own (data-model.md section 2)", () => {
    expect(columnNames(tables.plans)).toEqual([
      "id", "version", "title", "origin", "sender_name", "sender_contact_id", "license", "date", "entries_json", "created_at", "updated_at", "for_class", "archived_at",
    ]);
    const nullable = Object.values(getTableColumns(tables.plans)).filter((column) => !column.notNull && !column.primary).map((column) => column.name);
    expect(nullable).toEqual(["sender_name", "sender_contact_id", "date", "archived_at"]);
    expect(Object.values(getTableColumns(tables.plans)).find((column) => column.name === "for_class")!.dataType).toBe("boolean");
    expect(columnNames(tables.plans).filter((name) => /student|schueler|learner|pupil/.test(name))).toEqual([]);
  });

  it("has the current plan and the choices of the plans, both optional, in the settings", () => {
    expect(columnNames(tables.settings)).toEqual(["id", "animations_enabled", "default_daily_goal", "repetition_intervals_json", "current_plan_id", "plan_choices_json"]);
    const nullable = Object.values(getTableColumns(tables.settings)).filter((column) => !column.notNull && !column.primary).map((column) => column.name);
    expect(nullable).toEqual(["repetition_intervals_json", "current_plan_id", "plan_choices_json"]);
  });

  it("keeps every field that can change on its own in a column of its own", () => {
    expect(columnNames(tables.attempts)).toEqual([
      "id", "task_type_id", "task_seed", "unit_id", "area_id", "phase", "help_level", "outcome",
      "answer_json", "first_error_line", "error_kind", "submission_no", "attempted_at",
    ]);
    expect(columnNames(tables.starAwards)).toEqual(["id", "area_id", "star", "earned_at", "evidence_attempt_id"]);
    expect(columnNames(tables.sessions)).toEqual(["id", "day", "goal", "started_at", "goal_reached_at"]);
    expect(columnNames(tables.unitRuns)).toEqual(["unit_id", "phase_index", "step_index", "draft_json", "updated_at"]);
  });

  it("allows a null only where the data model says null", () => {
    const nullable = (table: (typeof tables)[keyof typeof tables]) =>
      Object.values(getTableColumns(table)).filter((column) => !column.notNull && !column.primary).map((column) => column.name);
    expect(nullable(tables.attempts)).toEqual(["first_error_line", "error_kind"]);
    expect(nullable(tables.sessions)).toEqual(["goal_reached_at"]);
    expect(nullable(tables.settings)).toEqual(["repetition_intervals_json", "current_plan_id", "plan_choices_json"]);
    expect(nullable(tables.starAwards)).toEqual([]);
    expect(nullable(tables.unitRuns)).toEqual([]);
  });

  it("stores times as whole milliseconds and the switch as a boolean", () => {
    const type = (table: (typeof tables)[keyof typeof tables], name: string) =>
      Object.values(getTableColumns(table)).find((column) => column.name === name)!.dataType;
    expect(type(tables.attempts, "attempted_at")).toBe("number");
    expect(type(tables.attempts, "task_seed")).toBe("number");
    expect(type(tables.starAwards, "earned_at")).toBe("number");
    expect(type(tables.sessions, "started_at")).toBe("number");
    expect(type(tables.settings, "animations_enabled")).toBe("boolean");
  });
});
