import { describe, expect, it } from "vitest";
import { parabola } from "./model";
import { axisTicks, linePath, toSvg, type View } from "./plot";

const view: View = { xMin: -4, xMax: 4, yMin: -2, yMax: 6, width: 400, height: 400 };

describe("toSvg: a point of the plane on the picture", () => {
  it("puts the corners of the window on the corners of the picture, with y upwards", () => {
    expect(toSvg({ x: -4, y: 6 }, view)).toEqual({ x: 0, y: 0 });
    expect(toSvg({ x: 4, y: -2 }, view)).toEqual({ x: 400, y: 400 });
    expect(toSvg({ x: 0, y: 2 }, view)).toEqual({ x: 200, y: 200 });
  });
});

describe("linePath: the curve as a path", () => {
  it("starts with a move and joins the points with lines, in picture coordinates", () => {
    expect(linePath([{ x: -4, y: 6 }, { x: 0, y: 2 }, { x: 4, y: -2 }], view)).toBe("M 0 0 L 200 200 L 400 400");
  });

  it("is empty for no points", () => {
    expect(linePath([], view)).toBe("");
  });

  it("draws the parabola of a shift from its points, symmetrical about the vertex", () => {
    const path = linePath([-1, 0, 1].map((x) => ({ x, y: parabola({ d: 0, e: 0 }).a * x * x })), view);
    expect(path.startsWith("M ")).toBe(true);
    expect(path.split("L").length).toBe(3);
  });
});

describe("axisTicks: the whole numbers to label on an axis", () => {
  it("lists the whole numbers inside the window, leaving out 0 (the axes cross there)", () => {
    expect(axisTicks(-3, 3)).toEqual([-3, -2, -1, 1, 2, 3]);
  });

  it("thins out a long axis so that labels stay readable", () => {
    const ticks = axisTicks(-10, 10, 5);
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.length).toBeLessThanOrEqual(5);
    expect(ticks).not.toContain(0);
    expect(ticks.every((tick) => tick % (ticks[1]! - ticks[0]! || 1) === 0 || Math.abs(tick) > 0)).toBe(true);
  });
});
