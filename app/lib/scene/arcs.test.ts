import { describe, expect, it } from "vitest";
import { angleAt, ARC_ITEMS, curveAt, curveOf, dotsOf, GROUND, LEFT, opensDownwards, RIGHT, TOP } from "./arcs";

describe("the curves of the examples", () => {
  it("lets the ball and the jet fly in an arch and the half pipe be a hollow", () => {
    expect(opensDownwards("ball")).toBe(true);
    expect(opensDownwards("jet")).toBe(true);
    expect(opensDownwards("halfpipe")).toBe(false);
  });

  it("starts and ends an arch on the ground, with the top in the middle", () => {
    for (const item of ["ball", "jet"] as const) {
      expect(curveAt(item, 0)).toEqual({ x: LEFT, y: GROUND });
      expect(curveAt(item, 1).y).toBeCloseTo(GROUND, 9);
      expect(curveAt(item, 0.5)).toEqual({ x: (LEFT + RIGHT) / 2, y: TOP });
    }
  });

  it("makes the hollow the mirror image of the arch: rims at the top, lowest point on the ground", () => {
    expect(curveAt("halfpipe", 0).y).toBe(TOP);
    expect(curveAt("halfpipe", 0.5).y).toBe(GROUND);
    for (const t of [0.1, 0.3, 0.45]) expect(curveAt("halfpipe", t).y + curveAt("ball", t).y).toBeCloseTo(TOP + GROUND, 9);
  });

  it("is symmetric about the middle, as a parabola is", () => {
    for (const item of ARC_ITEMS) for (const t of [0.1, 0.25, 0.4]) expect(curveAt(item, t).y).toBeCloseTo(curveAt(item, 1 - t).y, 9);
  });

  it("stays inside the picture", () => {
    for (const item of ARC_ITEMS) for (const point of curveOf(item)) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(200);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(140);
    }
  });

  it("tilts what rides on the hollow along its slope, and lies flat at the lowest point", () => {
    expect(angleAt("halfpipe", 0.5)).toBeCloseTo(0, 0);
    // y counts downwards in the picture: on the left wall the surface runs down to the right (clockwise), on the right wall up.
    expect(angleAt("halfpipe", 0.2)).toBeGreaterThan(0);
    expect(angleAt("halfpipe", 0.8)).toBeLessThan(0);
  });

  it("puts the dots on the first part of the arch", () => {
    const dots = dotsOf("ball", 5, 0.4);
    expect(dots).toHaveLength(5);
    expect(dots.at(-1)).toEqual(curveAt("ball", 0.4));
  });
});
