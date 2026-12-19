import { describe, expect, it } from "vitest";
import { SHIFT_RANGE, begin, matchesTarget, setShift, termOfShift, vertexOfShift } from "./explore";

const target = { d: 3, e: 1 }; // y = (x + 3)^2 + 1, vertex S(-3 | 1)

describe("the exploration: two sliders and the picture follows at once (FR-003)", () => {
  it("begins with the normal parabola", () => {
    expect(begin()).toEqual({ d: 0, e: 0 });
  });

  it("moves each slider at once, with no step before", () => {
    expect(setShift(begin(), { d: 2, e: -4 })).toEqual({ d: 2, e: -4 });
  });

  it("keeps the sliders inside their range", () => {
    expect(setShift(begin(), { d: 99, e: -99 })).toEqual({ d: SHIFT_RANGE.max, e: SHIFT_RANGE.min });
  });

  it("finds the vertex of the shifted parabola: the bracket holds the opposite of the x of the vertex", () => {
    expect(vertexOfShift({ d: 3, e: 1 })).toEqual({ x: -3, y: 1 });
    expect(vertexOfShift({ d: -3, e: -4 })).toEqual({ x: 3, y: -4 });
  });

  it("knows when the sliders show the parabola the task asks for", () => {
    expect(matchesTarget(begin(), target)).toBe(false);
    expect(matchesTarget(setShift(begin(), target), target)).toBe(true);
  });
});

describe("the term of the parabola as the notes write it", () => {
  it("leaves out the zeros", () => {
    expect(termOfShift({ d: 0, e: 0 })).toBe("x^2");
    expect(termOfShift({ d: 3, e: 0 })).toBe("(x + 3)^2");
    expect(termOfShift({ d: 0, e: -2 })).toBe("x^2 - 2");
  });

  it("writes the signs", () => {
    expect(termOfShift({ d: -3, e: 1 })).toBe("(x - 3)^2 + 1");
    expect(termOfShift({ d: 3, e: -4 })).toBe("(x + 3)^2 - 4");
  });
});
