import { describe, expect, it } from "vitest";
import * as module from "./sessions";
import { RecordError, beginSession, reachGoal, type SessionStorage } from "./sessions";
import type { SessionRow } from "./validators";

function memory(): SessionStorage & { rows: SessionRow[] } {
  const rows: SessionRow[] = [];
  return {
    rows,
    latestOfDay: async (day) => rows.filter((row) => row.day === day).sort((a, b) => b.startedAt - a.startedAt)[0],
    insert: async (row) => {
      rows.push({ ...row });
    },
    setGoal: async (id, goal) => {
      const row = rows.find((candidate) => candidate.id === id);
      if (row) row.goal = goal;
    },
    setGoalReachedIfEmpty: async (id, at) => {
      const row = rows.find((candidate) => candidate.id === id);
      if (row && row.goalReachedAt === null) row.goalReachedAt = at;
    },
  };
}

const session = (overrides: Partial<SessionRow> = {}): SessionRow => ({
  id: "s1",
  day: "2026-03-14",
  goal: "one_unit",
  startedAt: 1000,
  goalReachedAt: null,
  ...overrides,
});

describe("beginSession", () => {
  it("writes a new session", async () => {
    const storage = memory();
    expect(await beginSession(storage, session())).toEqual(session());
    expect(storage.rows).toHaveLength(1);
  });

  it("takes over the session of the same day instead of starting a second one", async () => {
    const storage = memory();
    await beginSession(storage, session({ id: "first", goal: "two_units" }));
    const taken = await beginSession(storage, session({ id: "second" }));
    expect(taken.id).toBe("first");
    expect(taken.goal).toBe("two_units");
    expect(storage.rows).toHaveLength(1);
  });

  it("starts a new session on a new day", async () => {
    const storage = memory();
    await beginSession(storage, session());
    await beginSession(storage, session({ id: "s2", day: "2026-03-15" }));
    expect(storage.rows).toHaveLength(2);
  });

  it("refuses an invalid session and writes nothing", async () => {
    const storage = memory();
    await expect(beginSession(storage, session({ day: "14.03.2026" }))).rejects.toBeInstanceOf(RecordError);
    expect(storage.rows).toEqual([]);
  });
});

describe("reachGoal", () => {
  it("writes the time once", async () => {
    const storage = memory();
    const started = await beginSession(storage, session());
    const reached = await reachGoal(storage, started, 5000);
    expect(reached.goalReachedAt).toBe(5000);
    expect(storage.rows[0]!.goalReachedAt).toBe(5000);
  });

  it("leaves the first time when called again", async () => {
    const storage = memory();
    const reached = await reachGoal(storage, await beginSession(storage, session()), 5000);
    const again = await reachGoal(storage, reached, 9000);
    expect(again.goalReachedAt).toBe(5000);
    expect(storage.rows[0]!.goalReachedAt).toBe(5000);
  });

  it("refuses a time before the start of the session", async () => {
    const storage = memory();
    await expect(reachGoal(storage, await beginSession(storage, session({ startedAt: 4000 })), 1000)).rejects.toBeInstanceOf(RecordError);
    expect(storage.rows[0]!.goalReachedAt).toBeNull();
  });

  it("has no way to remove a session", () => {
    expect(Object.keys(module).filter((name) => /delete|remove|clear|reset/i.test(name))).toEqual([]);
  });
});
