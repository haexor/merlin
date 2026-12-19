import { describe, expect, it } from "vitest";
import { deviation, describeShift, parabola, plotPoints, pointOf, valueAt, vertexOf, zerosOf } from "./model";

describe("the vertex and the value of y = a·(x − h)² + k", () => {
  it("has the vertex S(h | k) and its value there is k", () => {
    const p = parabola({ a: 1, h: -3, k: 2 });
    expect(vertexOf(p)).toEqual({ x: -3, y: 2 });
    expect(valueAt(p, -3)).toBe(2);
  });

  it("is the normal parabola for a = 1, h = 0 and k = 0", () => {
    const p = parabola({ a: 1, h: 0, k: 0 });
    expect([-3, -1, 0, 1, 3].map((x) => valueAt(p, x))).toEqual([9, 1, 0, 1, 9]);
  });

  it("is symmetric about x = h", () => {
    const p = parabola({ a: 1, h: 4, k: -1 });
    for (const distance of [0.5, 1, 2, 5]) expect(valueAt(p, 4 - distance)).toBe(valueAt(p, 4 + distance));
  });

  it("is shifted by the written form y = (x + d)² + e to S(−d | e)", () => {
    const written = parabola({ d: 3, e: -2 });
    expect(vertexOf(written)).toEqual({ x: -3, y: -2 });
    expect(valueAt(written, 0)).toBe(7);
    expect(parabola({ d: -4, e: 0 })).toEqual(parabola({ a: 1, h: 4, k: 0 }));
  });
});

describe("stretching, compressing and mirroring with the factor a", () => {
  it("stretches for |a| > 1, compresses for 0 < |a| < 1 and mirrors for a < 0", () => {
    expect(valueAt(parabola({ a: 2, h: 0, k: 0 }), 3)).toBe(18);
    expect(valueAt(parabola({ a: 0.5, h: 0, k: 0 }), 4)).toBe(8);
    expect(valueAt(parabola({ a: -1, h: 0, k: 0 }), 3)).toBe(-9);
  });

  it("opens upwards for a > 0 and downwards for a < 0, and refuses a = 0", () => {
    expect(parabola({ a: 2, h: 0, k: 0 }).opens).toBe("up");
    expect(parabola({ a: -2, h: 0, k: 0 }).opens).toBe("down");
    expect(() => parabola({ a: 0, h: 0, k: 0 })).toThrow(/a/);
  });
});

describe("zeros", () => {
  it("has two zeros when the parabola opens towards the x-axis: S(−3 | −2) gives x = −3 ± √2", () => {
    const zeros = zerosOf(parabola({ a: 1, h: -3, k: -2 }));
    expect(zeros.kind).toBe("two");
    if (zeros.kind !== "two") return;
    expect(zeros.radicand).toBe(2);
    expect(zeros.xs[0]).toBeCloseTo(-3 - Math.SQRT2, 12);
    expect(zeros.xs[1]).toBeCloseTo(-3 + Math.SQRT2, 12);
  });

  it("has one zero when the vertex is on the axis", () => {
    expect(zerosOf(parabola({ a: 1, h: 4, k: 0 }))).toEqual({ kind: "one", xs: [4] });
  });

  it("has none when the parabola does not reach the axis", () => {
    expect(zerosOf(parabola({ a: 1, h: 0, k: 1 }))).toEqual({ kind: "none", xs: [] });
    expect(zerosOf(parabola({ a: -1, h: 0, k: -1 }))).toEqual({ kind: "none", xs: [] });
  });

  it("takes the factor a into account: 2(x − 1)² − 8 has the zeros −1 and 3", () => {
    expect(zerosOf(parabola({ a: 2, h: 1, k: -8 }))).toMatchObject({ kind: "two", xs: [-1, 3], radicand: 4 });
  });
});

describe("points of the parabola", () => {
  it("gives the points at whole x values, exactly", () => {
    expect(pointOf(parabola({ a: 1, h: 1, k: 1 }), 3)).toEqual({ x: 3, y: 5 });
  });

  it("plots a window with the vertex among the points and no point outside the window", () => {
    const p = parabola({ a: 1, h: -3, k: 2 });
    const points = plotPoints(p, { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }, 0.5);
    expect(points).toContainEqual({ x: -3, y: 2 });
    expect(points.map((point) => point.x)).toEqual([...points.map((point) => point.x)].sort((a, b) => a - b));
    for (const point of points) {
      expect(point.y).toBeLessThanOrEqual(8);
      expect(point.y).toBeGreaterThanOrEqual(-8);
      expect(point.x).toBeGreaterThanOrEqual(-8);
      expect(point.x).toBeLessThanOrEqual(8);
    }
  });
});

describe("the deviation between a prediction and the result", () => {
  it("is none when the prediction is right", () => {
    expect(deviation({ x: -3, y: 2 }, { x: -3, y: 2 })).toEqual({ dx: 0, dy: 0, matches: true, mirroredX: false, mirroredY: false });
  });

  it("says by how much and in which direction the prediction was off", () => {
    expect(deviation({ x: 3, y: 2 }, { x: -3, y: 2 })).toMatchObject({ dx: -6, dy: 0, matches: false });
  });

  it("recognises a sign confusion: the right number with the wrong sign", () => {
    expect(deviation({ x: 3, y: 2 }, { x: -3, y: 2 })).toMatchObject({ mirroredX: true, mirroredY: false });
    expect(deviation({ x: -3, y: -2 }, { x: -3, y: 2 })).toMatchObject({ mirroredX: false, mirroredY: true });
  });

  it("does not call a zero or a plain miss a sign confusion", () => {
    expect(deviation({ x: 0, y: 2 }, { x: 0, y: 2 }).mirroredX).toBe(false);
    expect(deviation({ x: 5, y: 2 }, { x: -3, y: 2 }).mirroredX).toBe(false);
  });
});

describe("the shift in words", () => {
  it("names the direction of each shift of the normal parabola", () => {
    expect(describeShift({ x: -3, y: 2 })).toEqual({ horizontal: { direction: "left", by: 3 }, vertical: { direction: "up", by: 2 } });
    expect(describeShift({ x: 4, y: -1 })).toEqual({ horizontal: { direction: "right", by: 4 }, vertical: { direction: "down", by: 1 } });
    expect(describeShift({ x: 0, y: 0 })).toEqual({ horizontal: null, vertical: null });
    expect(describeShift({ x: 0, y: -2 })).toEqual({ horizontal: null, vertical: { direction: "down", by: 2 } });
  });
});
