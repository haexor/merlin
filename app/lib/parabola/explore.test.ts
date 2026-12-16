import { describe, expect, it } from "vitest";
import { SHIFT_RANGE, begin, commitPrediction, matchesTarget, outcomeOf, reveal, setShift } from "./explore";

const target = { d: 3, e: 1 }; // y = (x + 3)^2 + 1, vertex S(-3 | 1)

describe("the exploration: first a prediction, then the sliders, then the deviation (FR-003)", () => {
  it("begins at the prediction, with the normal parabola and no prediction made", () => {
    expect(begin()).toEqual({ stage: "predict", prediction: null, d: 0, e: 0, revealed: false });
  });

  it("opens the sliders only after a prediction is committed", () => {
    const state = setShift(begin(), { d: 2, e: 2 });
    expect(state).toEqual(begin());
    const committed = commitPrediction(begin(), { x: 3, y: 1 });
    expect(committed).toMatchObject({ stage: "explore", prediction: { x: 3, y: 1 } });
    expect(setShift(committed, { d: 2, e: 2 })).toMatchObject({ d: 2, e: 2 });
  });

  it("keeps the shift inside the range of the sliders", () => {
    const committed = commitPrediction(begin(), { x: 0, y: 0 });
    expect(setShift(committed, { d: 99, e: -99 })).toMatchObject({ d: SHIFT_RANGE.max, e: SHIFT_RANGE.min });
  });

  it("knows when the explored parabola is the one asked for", () => {
    const committed = commitPrediction(begin(), { x: 3, y: 1 });
    expect(matchesTarget(committed, target)).toBe(false);
    expect(matchesTarget(setShift(committed, target), target)).toBe(true);
  });

  it("shows the deviation once the target is found, or when the student asks for the result", () => {
    const committed = commitPrediction(begin(), { x: 3, y: 1 });
    expect(outcomeOf(committed, target)).toBeNull();
    expect(outcomeOf(setShift(committed, target), target)).not.toBeNull();
    expect(outcomeOf(reveal(committed), target)).not.toBeNull();
  });

  it("describes a prediction with the right number and the wrong sign as such, not as 'wrong'", () => {
    const outcome = outcomeOf(reveal(commitPrediction(begin(), { x: 3, y: 1 })), target);
    expect(outcome).toMatchObject({ kind: "mirrored", vertex: { x: -3, y: 1 }, prediction: { x: 3, y: 1 }, mirroredX: true, mirroredY: false });
  });

  it("recognises a prediction that hit, and one that is off in another way", () => {
    expect(outcomeOf(reveal(commitPrediction(begin(), { x: -3, y: 1 })), target)).toMatchObject({ kind: "hit" });
    expect(outcomeOf(reveal(commitPrediction(begin(), { x: 0, y: 5 })), target)).toMatchObject({ kind: "off", dx: -3, dy: -4 });
  });
});

describe("termOfShift: the term of the parabola the sliders show", () => {
  it("writes y = (x + d)^2 + e in the notation of the notes, without terms that are zero", async () => {
    const { termOfShift } = await import("./explore");
    expect(termOfShift({ d: 3, e: 1 })).toBe("(x + 3)^2 + 1");
    expect(termOfShift({ d: -4, e: -2 })).toBe("(x - 4)^2 - 2");
    expect(termOfShift({ d: 0, e: 5 })).toBe("x^2 + 5");
    expect(termOfShift({ d: 2, e: 0 })).toBe("(x + 2)^2");
    expect(termOfShift({ d: 0, e: 0 })).toBe("x^2");
  });
});
