import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import type { SessionStorage } from "~/lib/progress/sessions";
import type { SessionRow } from "~/lib/progress/validators";
import { useSessionStore } from "./session";

function memory(): SessionStorage & { rows: SessionRow[] } {
  const rows: SessionRow[] = [];
  return {
    rows,
    latestOfDay: async (day) => rows.find((row) => row.day === day),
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

beforeEach(() => setActivePinia(createPinia()));

describe("session store", () => {
  it("has no session before one is started", () => {
    const store = useSessionStore();
    expect(store.current).toBeNull();
    expect(store.goalReached).toBe(false);
  });

  it("starts a session from the id, the day and the time it is given", async () => {
    const storage = memory();
    const store = useSessionStore();
    await store.begin(storage, { id: "s1", day: "2026-03-14", goal: "one_unit", now: 1000 });
    expect(store.current).toEqual({ id: "s1", day: "2026-03-14", goal: "one_unit", startedAt: 1000, goalReachedAt: null });
    expect(storage.rows).toHaveLength(1);
  });

  it("takes over the session of the day", async () => {
    const storage = memory();
    const store = useSessionStore();
    await store.begin(storage, { id: "s1", day: "2026-03-14", goal: "two_units", now: 1000 });
    setActivePinia(createPinia());
    const again = useSessionStore();
    await again.begin(storage, { id: "s2", day: "2026-03-14", goal: "one_unit", now: 2000 });
    expect(again.current?.id).toBe("s1");
    expect(again.current?.goal).toBe("two_units");
  });

  it("notes that the goal is reached, once", async () => {
    const storage = memory();
    const store = useSessionStore();
    await store.begin(storage, { id: "s1", day: "2026-03-14", goal: "one_unit", now: 1000 });
    await store.reachGoal(storage, 5000);
    await store.reachGoal(storage, 9000);
    expect(store.goalReached).toBe(true);
    expect(store.current?.goalReachedAt).toBe(5000);
    expect(storage.rows[0]!.goalReachedAt).toBe(5000);
  });

  it("cannot reach a goal without a session", async () => {
    await expect(useSessionStore().reachGoal(memory(), 5000)).rejects.toThrow(/no session/);
  });
});
