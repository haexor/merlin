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
