import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getTableName } from "drizzle-orm";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { describe, expect, it } from "vitest";
import * as schema from "~/database/schemas";
import { awardStar } from "./starAwards";
import { beginSession, reachGoal } from "./sessions";
import { recordAttempt, listAttempts } from "./attempts";
import type { AttemptRow } from "./validators";
import { finishRun, resumeRun, saveRun } from "./unitRuns";
import { vaultAttempts, vaultSessions, vaultStarAwards, vaultUnitRuns } from "./vaultStorage";

/** The database of the vault is a sqlite proxy; here the proxy talks to an in-memory SQLite with the real migration. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  const dir = join(__dirname, "../../database/migrations");
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) sqlite.exec(statement);
  }
  const statements: string[] = [];
  const orm = drizzle<typeof schema>(
    async (sql, params, method) => {
      statements.push(sql);
      const statement = sqlite.prepare(sql);
      const values = params as (string | number | null)[];
      if (method === "run") {
        statement.run(...values);
        return { rows: [] };
      }
      const rows = statement.all(...values).map((row) => Object.values(row as Record<string, unknown>));
      return { rows: method === "get" ? (rows[0] ?? []) : rows } as { rows: unknown[] };
    },
    { schema },
  );
  return { orm, sqlite, statements };
}

const attempt = (overrides: Partial<AttemptRow> = {}): AttemptRow => ({
  id: "a1",
  taskTypeId: "t",
  taskSeed: 1,
  unitId: "u",
  areaId: "area",
  phase: "free",
  helpLevel: 0,
  outcome: "solved",
  answerJson: '{"d":2}',
  firstErrorLine: null,
  errorKind: null,
  submissionNo: 1,
  attemptedAt: 1000,
  ...overrides,
});

describe("storage over the vault database", () => {
  it("writes an attempt and reads it back as it was", async () => {
    const { orm } = database();
    const storage = vaultAttempts(orm);
    await recordAttempt(storage, attempt({ firstErrorLine: 2, errorKind: "sign" }));
    await recordAttempt(storage, attempt({ id: "a2", taskSeed: 2, attemptedAt: 500 }));
    expect((await listAttempts(storage)).map((row) => row.id)).toEqual(["a2", "a1"]);
    expect((await storage.all()).find((row) => row.id === "a1")).toEqual(attempt({ firstErrorLine: 2, errorKind: "sign" }));
  });

  it("collapses two writes of the same star to one row and keeps the first", async () => {
    const { orm, sqlite } = database();
    const storage = vaultStarAwards(orm);
    await storage.putIfAbsent({ id: "area:1", areaId: "area", star: 1, earnedAt: 100, evidenceAttemptId: "first" });
    await storage.putIfAbsent({ id: "area:1", areaId: "area", star: 1, earnedAt: 200, evidenceAttemptId: "second" });
    const rows = sqlite.prepare(`SELECT earned_at, evidence_attempt_id FROM "${getTableName(schema.starAwards)}"`).all();
    expect(rows).toEqual([{ earned_at: 100, evidence_attempt_id: "first" }]);
    expect(await awardStar(storage, { id: "area:1", areaId: "area", star: 1, earnedAt: 300, evidenceAttemptId: "third" })).toBe("exists");
  });

  it("has no function that deletes a star or an attempt", () => {
    const { orm } = database();
    for (const storage of [vaultAttempts(orm), vaultStarAwards(orm), vaultSessions(orm)]) {
      expect(Object.keys(storage).filter((name) => /delete|remove|clear|reset|update/i.test(name))).toEqual([]);
    }
  });

  it("starts a session, takes it over on the same day and sets the goal time once", async () => {
    const { orm, sqlite } = database();
    const storage = vaultSessions(orm);
    const first = await beginSession(storage, { id: "s1", day: "2026-03-14", goal: "one_unit", startedAt: 1000, goalReachedAt: null });
    expect((await beginSession(storage, { id: "s2", day: "2026-03-14", goal: "two_units", startedAt: 2000, goalReachedAt: null })).id).toBe("s1");
    const reached = await reachGoal(storage, first, 5000);
    await storage.setGoalReachedIfEmpty("s1", 9000);
    expect(reached.goalReachedAt).toBe(5000);
    expect(sqlite.prepare(`SELECT id, goal_reached_at FROM "${getTableName(schema.sessions)}"`).all()).toEqual([{ id: "s1", goal_reached_at: 5000 }]);
    expect(await storage.latestOfDay("2026-03-15")).toBeUndefined();
  });

  it("keeps one row per unit for the run and writes over it, and a finished run is not resumed", async () => {
    const { orm, sqlite } = database();
    const storage = vaultUnitRuns(orm);
    await saveRun(storage, { unitId: "u", phaseIndex: 3, stepIndex: 0, draftJson: '{"baseSeed":1,"tasks":{}}', updatedAt: 1000 });
    await saveRun(storage, { unitId: "u", phaseIndex: 3, stepIndex: 1, draftJson: '{"baseSeed":1,"tasks":{}}', updatedAt: 2000 });
    expect(sqlite.prepare(`SELECT unit_id, step_index, updated_at FROM "${getTableName(schema.unitRuns)}"`).all()).toEqual([{ unit_id: "u", step_index: 1, updated_at: 2000 }]);
    expect(await resumeRun(storage, "u")).toMatchObject({ unitId: "u", phaseIndex: 3, stepIndex: 1 });
    await finishRun(storage, "u", 3000);
    expect(await resumeRun(storage, "u")).toBeUndefined();
    expect(await resumeRun(storage, "other")).toBeUndefined();
  });

  it("names the conflict column plainly: the vault's SQL check refuses a table-qualified one", async () => {
    const { orm, statements } = database();
    await saveRun(vaultUnitRuns(orm), { unitId: "u", phaseIndex: 1, stepIndex: 0, draftJson: "{}", updatedAt: 1 });
    const upsert = statements.find((sql) => sql.includes("on conflict"));
    expect(upsert).toBeDefined();
    expect(upsert).toMatch(/on conflict \("unit_id"\)/);
  });
});
