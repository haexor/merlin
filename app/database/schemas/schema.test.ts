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
    expect(Object.keys(tables).sort()).toEqual(["attempts", "settings", "sessions", "starAwards", "unitRuns"].sort());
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

  it("has no column for credentials or for personal data (FR-020)", () => {
    for (const table of Object.values(tables)) {
      const names = [getTableName(table).split("__").pop()!, ...columnNames(table)];
      expect(names.filter((name) => CREDENTIALS.test(name) || PERSONAL.test(name)), getTableName(table)).toEqual([]);
    }
  });

  it("keeps every field that can change on its own in a column of its own", () => {
    expect(columnNames(tables.attempts)).toEqual([
      "id", "task_type_id", "task_seed", "unit_id", "area_id", "phase", "help_level", "outcome",
      "answer_json", "first_error_line", "error_kind", "submission_no", "attempted_at",
    ]);
    expect(columnNames(tables.starAwards)).toEqual(["id", "area_id", "star", "earned_at", "evidence_attempt_id"]);
    expect(columnNames(tables.sessions)).toEqual(["id", "day", "goal", "started_at", "goal_reached_at"]);
    expect(columnNames(tables.unitRuns)).toEqual(["unit_id", "phase_index", "step_index", "draft_json", "updated_at"]);
    expect(columnNames(tables.settings)).toEqual(["id", "animations_enabled", "default_daily_goal", "repetition_intervals_json"]);
  });

  it("allows a null only where the data model says null", () => {
    const nullable = (table: (typeof tables)[keyof typeof tables]) =>
      Object.values(getTableColumns(table)).filter((column) => !column.notNull && !column.primary).map((column) => column.name);
    expect(nullable(tables.attempts)).toEqual(["first_error_line", "error_kind"]);
    expect(nullable(tables.sessions)).toEqual(["goal_reached_at"]);
    expect(nullable(tables.settings)).toEqual(["repetition_intervals_json"]);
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
