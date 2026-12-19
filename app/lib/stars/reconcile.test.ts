import { describe, expect, it } from "vitest";
import { attempt } from "~~/tests/helpers/attempts";
import { memoryStarAwards } from "~~/tests/helpers/progressStorage";
import { reconcileStars } from "./reconcile";
import type { StarInput } from "./rules";

const criteria = { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } };
const recall = { unitId: "unit-1", taskTypeIds: ["type-a", "type-b"], requiredCorrect: 2 };

const input = (attempts: StarInput["attempts"]): StarInput => ({ areaId: "area-1", criteria, recalls: [recall], attempts });
const passed = () => [attempt({ phase: "final", taskTypeId: "type-a" }), attempt({ phase: "final", taskTypeId: "type-b" })];

describe("reconcileStars", () => {
  it("awards the stars the attempts prove, with the attempt as evidence and its time as the time earned", async () => {
    const storage = memoryStarAwards();
    const attempts = passed();
    expect(await reconcileStars(storage, input(attempts))).toEqual({ awarded: [1] });
    expect(storage.rows.get("area-1:1")).toEqual({
      id: "area-1:1",
      areaId: "area-1",
      star: 1,
      earnedAt: attempts[1]!.attemptedAt,
      evidenceAttemptId: attempts[1]!.id,
    });
  });

  it("is idempotent: a second run awards nothing and changes nothing", async () => {
    const storage = memoryStarAwards();
    const attempts = [...passed(), attempt({ phase: "free", taskTypeId: "type-a" }), attempt({ phase: "free", taskTypeId: "type-b" })];
    expect((await reconcileStars(storage, input(attempts))).awarded).toEqual([1, 2]);
    const before = JSON.stringify([...storage.rows.values()]);
    expect(await reconcileStars(storage, input(attempts))).toEqual({ awarded: [] });
    expect(JSON.stringify([...storage.rows.values()])).toBe(before);
  });

  it("gives the missing stars after attempts arrive from another device", async () => {
    const storage = memoryStarAwards();
    const mine = passed();
    await reconcileStars(storage, input(mine));
    const theirs = [attempt({ phase: "free", taskTypeId: "type-a" }), attempt({ phase: "free", taskTypeId: "type-b" })];
    expect(await reconcileStars(storage, input([...mine, ...theirs]))).toEqual({ awarded: [2] });
  });

  it("never takes a star away, even when the attempts that proved it are no longer there", async () => {
    const storage = memoryStarAwards();
    await reconcileStars(storage, input(passed()));
    expect(await reconcileStars(storage, input([]))).toEqual({ awarded: [] });
    expect([...storage.rows.keys()]).toEqual(["area-1:1"]);
  });

  it("has no way to remove a star: the storage it works with has none", () => {
    expect(Object.keys(memoryStarAwards())).not.toContain("delete");
  });

  it("writes nothing for attempts that prove nothing", async () => {
    const storage = memoryStarAwards();
    const hopeless = Array.from({ length: 50 }, () => attempt({ phase: "final", taskTypeId: "type-a", outcome: "wrong" }));
    expect(await reconcileStars(storage, input(hopeless))).toEqual({ awarded: [] });
    expect(storage.rows.size).toBe(0);
  });
});
