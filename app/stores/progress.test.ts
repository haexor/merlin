import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { memoryAttempts, memoryStarAwards } from "~~/tests/helpers/progressStorage";
import { RecordError } from "~/lib/progress/recordError";
import type { AttemptRow, StarAwardRow } from "~/lib/progress/validators";
import { useProgressStore } from "./progress";

const attempt = (overrides: Partial<AttemptRow> = {}): AttemptRow => ({
  id: "a1",
  taskTypeId: "t",
  taskSeed: 1,
  unitId: "u",
  areaId: "area",
  phase: "free",
  helpLevel: 0,
  outcome: "solved",
  answerJson: "{}",
  firstErrorLine: null,
  errorKind: null,
  submissionNo: 1,
  attemptedAt: 1000,
  ...overrides,
});

const award = (star: 1 | 2 | 3 | 4 | 5): StarAwardRow => ({ id: `area:${star}`, areaId: "area", star, earnedAt: 1000, evidenceAttemptId: "a1" });

beforeEach(() => setActivePinia(createPinia()));

describe("progress store", () => {
  it("is empty and not loaded before it is connected", () => {
    const store = useProgressStore();
    expect(store.isLoaded).toBe(false);
    expect(store.attempts).toEqual([]);
    expect(store.display("area")).toEqual({ earned: [], deepeningVisible: false });
  });

  it("loads attempts in the order they were made and the awards", async () => {
    const store = useProgressStore();
    await store.connect({
      attempts: memoryAttempts([attempt({ id: "b", attemptedAt: 2000 }), attempt({ id: "a", attemptedAt: 1000 })]),
      starAwards: memoryStarAwards([award(1)]),
    });
    expect(store.isLoaded).toBe(true);
    expect(store.attempts.map((row) => row.id)).toEqual(["a", "b"]);
    expect(store.display("area").earned).toEqual([1]);
  });

  it("records an attempt in the storage and in the list", async () => {
    const attempts = memoryAttempts();
    const store = useProgressStore();
    await store.connect({ attempts, starAwards: memoryStarAwards() });
    await store.record(attempt());
    expect(store.attempts).toHaveLength(1);
    expect(attempts.rows).toHaveLength(1);
  });

  it("refuses an invalid attempt and changes neither the list nor the storage", async () => {
    const attempts = memoryAttempts();
    const store = useProgressStore();
    await store.connect({ attempts, starAwards: memoryStarAwards() });
    await expect(store.record(attempt({ helpLevel: 5 as 0 }))).rejects.toBeInstanceOf(RecordError);
    expect(store.attempts).toEqual([]);
    expect(attempts.rows).toEqual([]);
  });

  it("awards a star once and shows it; star 4 comes into view with star 3", async () => {
    const store = useProgressStore();
    await store.connect({ attempts: memoryAttempts(), starAwards: memoryStarAwards() });
    expect(await store.award(award(1))).toBe("awarded");
    expect(await store.award(award(1))).toBe("exists");
    expect(store.display("area")).toEqual({ earned: [1], deepeningVisible: false });
    await store.award(award(3));
    expect(store.display("area")).toEqual({ earned: [1, 3], deepeningVisible: true });
  });

  it("has no action that removes a star", () => {
    const store = useProgressStore();
    // `$reset` belongs to Pinia itself; a store written with the setup syntax cannot reset its state.
    expect(Object.keys(store).filter((name) => !name.startsWith("$") && /delete|remove|clear|reset|revoke/i.test(name))).toEqual([]);
  });

  it("gives the seeds a task type has had, for the repetition (FR-015)", async () => {
    const store = useProgressStore();
    await store.connect({ attempts: memoryAttempts([attempt({ taskSeed: 4 })]), starAwards: memoryStarAwards() });
    expect([...store.seedsSeenOf("t")]).toEqual([4]);
  });

  it("refuses to record before it is connected", async () => {
    await expect(useProgressStore().record(attempt())).rejects.toThrow(/not connected/);
  });
});
