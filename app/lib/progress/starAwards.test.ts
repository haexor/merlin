import { describe, expect, it } from "vitest";
import { memoryStarAwards } from "~~/tests/helpers/progressStorage";
import * as module from "./starAwards";
import { RecordError, awardStar, listStarAwards, starsOf } from "./starAwards";
import type { StarAwardRow } from "./validators";

const award = (star: 1 | 2 | 3 | 4 | 5, overrides: Partial<StarAwardRow> = {}): StarAwardRow => ({
  id: `area:${star}`,
  areaId: "area",
  star,
  earnedAt: 1000,
  evidenceAttemptId: "a1",
  ...overrides,
});

describe("awardStar", () => {
  it("writes a star once", async () => {
    const storage = memoryStarAwards();
    expect(await awardStar(storage, award(1))).toBe("awarded");
    expect(await listStarAwards(storage)).toEqual([award(1)]);
  });

  it("lets the same key collapse: a second award of the same star changes nothing", async () => {
    const storage = memoryStarAwards();
    await awardStar(storage, award(1, { earnedAt: 1000, evidenceAttemptId: "first" }));
    expect(await awardStar(storage, award(1, { earnedAt: 9999, evidenceAttemptId: "second" }))).toBe("exists");
    expect(storage.rows.size).toBe(1);
    expect(storage.rows.get("area:1")).toEqual(award(1, { earnedAt: 1000, evidenceAttemptId: "first" }));
  });

  it("collapses in the storage too, when two devices write the same key after each other", async () => {
    const storage = memoryStarAwards();
    await storage.putIfAbsent(award(2, { earnedAt: 1 }));
    await storage.putIfAbsent(award(2, { earnedAt: 2 }));
    expect(storage.rows.get("area:2")!.earnedAt).toBe(1);
  });

  it("refuses star 4 and 5 without star 3 of the area, and gives them with it", async () => {
    const storage = memoryStarAwards();
    await expect(awardStar(storage, award(4))).rejects.toBeInstanceOf(RecordError);
    await expect(awardStar(storage, award(5))).rejects.toBeInstanceOf(RecordError);
    expect(storage.rows.size).toBe(0);
    await awardStar(storage, award(3));
    expect(await awardStar(storage, award(4))).toBe("awarded");
    expect(await awardStar(storage, award(5))).toBe("awarded");
  });

  it("refuses an invalid row and writes nothing", async () => {
    const storage = memoryStarAwards();
    await expect(awardStar(storage, award(1, { id: "wrong" }))).rejects.toBeInstanceOf(RecordError);
    expect(storage.rows.size).toBe(0);
  });

  it("has no way to delete a star or to clear its time (FR-033, SC-014)", () => {
    expect(Object.keys(module).filter((name) => /delete|remove|clear|reset|revoke|withdraw|update|edit|overwrite/i.test(name))).toEqual([]);
    const storage = memoryStarAwards();
    expect(Object.keys(storage).filter((name) => /delete|remove|clear|reset|update/i.test(name))).toEqual([]);
  });
});

describe("starsOf", () => {
  it("lists the stars of one area in order", () => {
    const rows = [award(3), award(1), { ...award(2), id: "other:2", areaId: "other" }];
    expect(starsOf(rows, "area")).toEqual([1, 3]);
    expect(starsOf(rows, "other")).toEqual([2]);
    expect(starsOf(rows, "none")).toEqual([]);
  });
});
