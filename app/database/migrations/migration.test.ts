import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getTableColumns, getTableName } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { tables } from "~/database/schemas";

const DIR = __dirname;

/** The migrations in the order they were made, split into their statements. */
function statements(): string[] {
  return readdirSync(DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .flatMap((file) => readFileSync(join(DIR, file), "utf8").split("--> statement-breakpoint"));
}

function migrated(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  for (const statement of statements()) db.exec(statement);
  return db;
}

interface ColumnInfo {
  name: string;
  type: string;
  notnull: number;
  pk: number;
}

describe("migration of the learning record", () => {
  it("makes exactly the tables of the schema, with their columns, types and keys", () => {
    const db = migrated();
    const made = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((row) => row.name);
    expect(made).toEqual(Object.values(tables).map((table) => getTableName(table)).sort());

    for (const table of Object.values(tables)) {
      const info = db.prepare(`PRAGMA table_info("${getTableName(table)}")`).all() as unknown as ColumnInfo[];
      const expected = Object.values(getTableColumns(table)).map((column) => ({
        name: column.name,
        type: column.getSQLType(),
        notnull: column.notNull ? 1 : 0,
        pk: column.primary ? 1 : 0,
      }));
      expect(info.map(({ name, type, notnull, pk }) => ({ name, type: type.toLowerCase(), notnull, pk })), getTableName(table)).toEqual(expected);
    }
  });

  it("has no foreign key, no index and no CHECK in the database either", () => {
    const db = migrated();
    for (const table of Object.values(tables)) {
      const name = getTableName(table);
      expect(db.prepare(`PRAGMA foreign_key_list("${name}")`).all(), name).toEqual([]);
      // Only the automatic index of the primary key may exist.
      const indexes = db.prepare(`PRAGMA index_list("${name}")`).all() as { origin: string }[];
      expect(indexes.filter((index) => index.origin !== "pk"), name).toEqual([]);
    }
    expect(statements().join("\n")).not.toMatch(/\bCHECK\b|\bFOREIGN KEY\b|\bUNIQUE\b/i);
  });

  it("takes a row with the values the schema allows, and the settings default", () => {
    const db = migrated();
    const settings = getTableName(tables.settings);
    db.exec(`INSERT INTO "${settings}" (id) VALUES ('me')`);
    expect(db.prepare(`SELECT animations_enabled, default_daily_goal, repetition_intervals_json FROM "${settings}"`).all()).toEqual([
      { animations_enabled: 1, default_daily_goal: "one_unit", repetition_intervals_json: null },
    ]);
  });
});
