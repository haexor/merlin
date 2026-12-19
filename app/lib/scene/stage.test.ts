import { describe, expect, it } from "vitest";
import { axisTicks, fitStage, linePath, project, scaleOf, tickStep, type Stage } from "./stage";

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

  it("are in steps of 1, 2, 5 or 10, never 3 or 4, and thinned to about the number asked for", () => {
    const ticks = axisTicks(-3, 27, 8);
    expect(ticks.length).toBeLessThanOrEqual(8);
    expect(ticks).not.toContain(0);
    expect(ticks.every((tick) => tick % 5 === 0)).toBe(true);
    for (const [min, max] of [[-3, 27], [0, 9], [-1.5, 7.5], [0, 60], [-10, 100]] as const) {
      const step = tickStep(min, max, 8);
      expect([1, 2, 5, 10, 20, 50, 100]).toContain(step);
      for (const tick of axisTicks(min, max, 8)) expect(tick % step).toBe(0);
    }
  });
});

describe("a stage that fits a box and fills the picture", () => {
  const fit = { margin: 0.05, minRatio: 0.28, maxRatio: 0.75 };

  it("keeps the box inside the world, with the ground below the zero line", () => {
    const stage = fitStage({ xMin: -1, xMax: 21, yMin: 0, yMax: 4 }, 840, fit, true);
    expect(stage.world.xMin).toBeLessThan(-1);
    expect(stage.world.xMax).toBeGreaterThan(21);
    expect(stage.world.yMin).toBeLessThan(0);
    expect(stage.world.yMax).toBeGreaterThan(4);
  });

  it("is as high as the box needs, and keeps one scale in both directions", () => {
    const stage = fitStage({ xMin: -1, xMax: 5, yMin: 0, yMax: 4.5 }, 720, fit, true);
    const worldRatio = (stage.world.yMax - stage.world.yMin) / (stage.world.xMax - stage.world.xMin);
    expect(stage.height / stage.width).toBeCloseTo(worldRatio, 2);
  });

  it("makes a flat box higher than the lowest ratio, by room above, and a tall box wider than the highest, by room at the sides", () => {
    const flat = fitStage({ xMin: 0, xMax: 30, yMin: 0, yMax: 1 }, 800, fit, false);
    expect(flat.height / flat.width).toBeCloseTo(0.28, 2);
    expect(flat.world.yMax).toBeGreaterThan(1.1);
    const tall = fitStage({ xMin: 0, xMax: 2, yMin: 0, yMax: 8 }, 800, fit, false);
    expect(tall.height / tall.width).toBeCloseTo(0.75, 2);
    expect(tall.world.xMin).toBeLessThan(-0.5);
  });
});
