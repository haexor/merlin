import { describe, expect, it } from "vitest";
import { anchorOf, jointsOf, poseAt } from "./puppet";
import { stateAt, RELEASE_AT } from "./throw";
import { paramProblems } from "./contract";
import { WORLDS, figureOf, heldBallAt, modelOf, throwContract, valuesOf } from "./throwScene";

/** The scene of the throw as the pieces fit together: the views, the figure and the ball in its hand. */

describe("the values of a view", () => {
  it("are those of the view, with the overrides on top", () => {
    expect(valuesOf({}, "freethrow")).toEqual({ h0: 2.2, peak: 4, distance: 4.225, targetHeight: 3.05 });
    expect(valuesOf({ peak: 5 }, "freekick")).toEqual({ h0: 0.11, peak: 5, distance: 20, targetHeight: 1.5 });
  });
});

describe("the model of a view", () => {
  it("hits the target at the free throw and the free kick as given", () => {
    for (const view of ["freethrow", "freekick"]) {
      const model = modelOf({}, view);
      expect(model, view).not.toBeNull();
      if (model) expect(stateAt(model.setup, 3.6).hit, view).toBe(true);
    }
  });

  it("has no model when the highest point is not above the target", () => {
    expect(modelOf({ peak: 1.6, targetHeight: 2.5 }, "freekick")).toBeNull();
  });

  it("puts the ring at the distance and the height given, and the goal at 20 m", () => {
    expect(modelOf({ distance: 5 }, "freethrow")?.setup.gate).toMatchObject({ x: 5, yHigh: 3.05, entry: "top" });
    expect(modelOf({}, "freekick")?.setup.gate).toMatchObject({ x: 20, yHigh: 2.44, entry: "side" });
  });

  it("stands a wall of the rules at 9.15 m in the free kick, and none at the free throw", () => {
    expect(modelOf({}, "freekick")?.setup.obstacles).toEqual([{ x: 9.15, height: 1.8 }]);
    expect(modelOf({}, "freethrow")?.setup.obstacles).toEqual([]);
  });

  it("is blocked by the wall for a low kick, and goes over the bar for a high aim", () => {
    const low = modelOf({ peak: 1.9 }, "freekick");
    expect(low && stateAt(low.setup, 3.6).verdict?.outcome).toBe("blocked");
    const high = modelOf({ targetHeight: 2.8 }, "freekick");
    expect(high && stateAt(high.setup, 3.6).verdict?.outcome).toBe("over");
  });

  it("finishes every flight the sliders allow before the end of the scene", () => {
    for (const view of throwContract.views) {
      for (const peak of [view.ranges?.peak?.min ?? 2, view.ranges?.peak?.max ?? 6]) {
        for (const targetHeight of [view.ranges?.targetHeight?.min ?? 1, view.ranges?.targetHeight?.max ?? 3]) {
          for (const distance of [view.ranges?.distance?.min ?? 3, view.ranges?.distance?.max ?? 7]) {
            const model = modelOf({ peak, targetHeight, distance }, view.id);
            if (model) expect(stateAt(model.setup, throwContract.time.end).finished, `${view.id} ${peak} ${targetHeight} ${distance}`).toBe(true);
          }
        }
      }
    }
  });
});

describe("the free kick from the ground, as a unit of the mathematics sets it", () => {
  // The ball as a point on the ground: y(0) = 0 makes y = -x²/40 + 0.6 x, with the zeros 0 and 24 and the vertex S(12 | 3.6).
  const kick = { h0: 0, peak: 3.6, distance: 20, targetHeight: 2 };

  it("allows the ball to start at ground level, and no higher than its radius", () => {
    expect(paramProblems(throwContract, { h0: 0 }, "freekick")).toEqual([]);
    expect(paramProblems(throwContract, { h0: 0.11 }, "freekick")).toEqual([]);
    expect(paramProblems(throwContract, { h0: 0.5 }, "freekick")).toHaveLength(1);
  });

  it("is the parabola y = -0.025 (x - 12)² + 3.6 that goes over the wall and into the goal", () => {
    const model = modelOf(kick, "freekick");
    expect(model?.solution.a).toBeCloseTo(-0.025, 12);
    expect(model?.solution.xs).toBeCloseTo(12, 12);
    expect(model?.solution.ys).toBe(3.6);
    if (!model) throw new Error("no model");
    expect(stateAt(model.setup, 3.6).verdict?.outcome).toBe("hit");
  });
});

describe("the figure meets the ball where the model starts it", () => {
  it("lets go of the ball at the height of release of each view, within 10 cm", () => {
    expect(Math.abs((anchorOf("throws")?.height ?? 0) - valuesOf({}, "freethrow").h0)).toBeLessThan(0.1);
    expect(Math.abs((anchorOf("kicks")?.height ?? 0) - valuesOf({}, "freekick").h0)).toBeLessThan(0.1);
  });

  it("throws in the view with a ring, and kicks in the view with a goal", () => {
    expect(WORLDS.freethrow?.action).toBe("throw");
    expect(WORLDS.freekick?.action).toBe("kick");
  });
});

describe("the figure over the time", () => {
  const model = modelOf({}, "freethrow");

  it("winds up, then follows through: the pose of the throw", () => {
    if (!model) throw new Error("no model");
    expect(figureOf(model, 0.2).pose).toEqual(poseAt("throws", 0.2));
    expect(figureOf(model, RELEASE_AT + 0.1).kind).toBe("throws");
  });

  it("cheers at the end when the target was hit, and thinks when it was not", () => {
    if (!model) throw new Error("no model");
    expect(figureOf(model, 3.6).kind).toBe("cheers");
    const miss = modelOf({ peak: 1.9 }, "freekick");
    if (!miss) throw new Error("no model");
    expect(figureOf(miss, 3.6).kind).toBe("thinks");
  });

  it("changes over to the last pose in a short time, not at once", () => {
    if (!model) throw new Error("no model");
    const done = RELEASE_AT + (stateAt(model.setup, 3.6).verdict?.t ?? 0);
    const early = figureOf(model, done + 0.1).pose;
    expect(early).not.toEqual(poseAt("cheers", 0.1));
    expect(early).not.toEqual(poseAt("throws", done + 0.1));
  });
});

describe("the ball before the release", () => {
  it("is in the hand of the thrower, and at the foot of the kicker", () => {
    const throwModel = modelOf({}, "freethrow");
    const kickModel = modelOf({}, "freekick");
    if (!throwModel || !kickModel) throw new Error("no model");
    const early = heldBallAt(throwModel, 0.3);
    const hand = jointsOf(poseAt("throws", 0.3)).handFront;
    expect(early.x).toBeCloseTo(-(anchorOf("throws")?.forward ?? 0) + hand.x / 100, 9);
    expect(early.y).toBeCloseTo(-hand.y / 100, 9);
    expect(heldBallAt(kickModel, 0.3)).toEqual({ x: 0, y: 0.11 });
  });

  it("is at the start of the path at the release", () => {
    const throwModel = modelOf({}, "freethrow");
    if (!throwModel) throw new Error("no model");
    const at = heldBallAt(throwModel, RELEASE_AT);
    expect(at.x).toBeCloseTo(0, 9);
    expect(at.y).toBeCloseTo(anchorOf("throws")?.height ?? 0, 9);
  });
});
