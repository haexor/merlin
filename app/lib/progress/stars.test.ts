import { describe, expect, it } from "vitest";
import { starDisplay } from "./stars";
import type { StarAwardRow } from "./validators";
import type { Star } from "./vocabulary";

const award = (areaId: string, star: Star): StarAwardRow => ({ id: `${areaId}:${star}`, areaId, star, earnedAt: 1, evidenceAttemptId: "a" });

describe("starDisplay", () => {
  it("shows nothing earned for an area without awards, and no deepening", () => {
    expect(starDisplay([], "area")).toEqual({ earned: [], deepeningVisible: false });
  });

  it("lists the stars of the area in order and ignores other areas", () => {
    const awards = [award("area", 3), award("other", 1), award("area", 1)];
    expect(starDisplay(awards, "area").earned).toEqual([1, 3]);
  });

  it("shows the group Vertiefung only when star 3 is there", () => {
    expect(starDisplay([award("area", 1), award("area", 2)], "area").deepeningVisible).toBe(false);
    expect(starDisplay([award("area", 3)], "area").deepeningVisible).toBe(true);
    expect(starDisplay([award("other", 3)], "area").deepeningVisible).toBe(false);
  });

  it("counts a star once even when the rows were doubled", () => {
    expect(starDisplay([award("area", 1), award("area", 1)], "area").earned).toEqual([1]);
  });
});

describe("starSlots: the stars a display shows", () => {
  it("shows three stars, reached or open, and no group Vertiefung before the third star", async () => {
    const { starSlots } = await import("./stars");
    expect(starSlots({ earned: [1], deepeningVisible: false })).toEqual([
      { star: 1, reached: true, group: "basis" },
      { star: 2, reached: false, group: "basis" },
      { star: 3, reached: false, group: "basis" },
    ]);
  });

  it("adds the stars 4 and 5 as their own group from the third star on", async () => {
    const { starSlots } = await import("./stars");
    const slots = starSlots({ earned: [1, 2, 3, 4], deepeningVisible: true });
    expect(slots.map((slot) => slot.star)).toEqual([1, 2, 3, 4, 5]);
    expect(slots.filter((slot) => slot.group === "vertiefung").map((slot) => slot.star)).toEqual([4, 5]);
    expect(slots.filter((slot) => slot.reached).map((slot) => slot.star)).toEqual([1, 2, 3, 4]);
  });
});
