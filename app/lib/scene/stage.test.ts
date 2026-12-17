import { describe, expect, it } from "vitest";
import { axisTicks, linePath, project, scaleOf, type Stage } from "./stage";

/** The stage: from the world of a scene (x to the right, y upwards) to the picture (y downwards). */
const stage: Stage = { width: 720, height: 512, world: { xMin: -1.5, xMax: 7.5, yMin: -0.4, yMax: 6 }, axes: true };

describe("projecting the world onto the picture", () => {
  it("has one scale for both axes: 80 picture units to the metre", () => {
    expect(scaleOf(stage)).toBeCloseTo(80, 9);
  });

  it("puts the corners of the world on the corners of the picture, with y turned over", () => {
    expect(project(stage, { x: -1.5, y: 6 })).toEqual({ x: 0, y: 0 });
    expect(project(stage, { x: 7.5, y: -0.4 })).toEqual({ x: 720, y: 512 });
  });

  it("puts the origin 120 units from the left and 32 from the bottom", () => {
    expect(project(stage, { x: 0, y: 0 })).toEqual({ x: 120, y: 480 });
  });

  it("rounds to a hundredth, so a path stays short and the same everywhere", () => {
    expect(project(stage, { x: 1 / 3, y: 0 }).x).toBe(146.67);
  });
});

describe("a path through points", () => {
  it("starts with M and goes on with L", () => {
    expect(linePath(stage, [{ x: 0, y: 0 }, { x: 1, y: 1 }])).toBe("M 120 480 L 200 400");
  });

  it("is empty for no points", () => {
    expect(linePath(stage, [])).toBe("");
  });
});

describe("the numbers at an axis", () => {
  it("are the whole numbers in the range, without 0", () => {
    expect(axisTicks(-2, 3, 12)).toEqual([-2, -1, 1, 2, 3]);
  });

  it("are thinned to about the number asked for", () => {
    const ticks = axisTicks(-3, 27, 8);
    expect(ticks.length).toBeLessThanOrEqual(8);
    expect(ticks).toContain(8);
    expect(ticks).not.toContain(0);
  });
});
