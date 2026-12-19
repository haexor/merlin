import { describe, expect, it } from "vitest";
import { parabola, valueAt, vertexOf, zerosOf } from "~/lib/parabola/model";
import {
  G, RELEASE_AT, crossingDistance, heightAt, judge, landingDistance, launchThrough, positionAt, stateAt, vertexForm,
  type Gate, type Launch, type Obstacle, type ThrowSetup,
} from "./throw";

/**
 * The model of a throw or a kick (task T120): without air resistance, g = 9.81 m/s². The numbers
 * below were worked out by hand from the formulas, not copied from the code:
 *   y(x) = h0 + x·tanθ − g·x² / (2·v²·cos²θ),  x(t) = v·cosθ·t,  y(t) = h0 + v·sinθ·t − g·t²/2
 *   a = −g / (2·v²·cos²θ),  xs = v²·sinθ·cosθ / g,  ys = h0 + v²·sin²θ / (2g)
 */

const close = (actual: number, expected: number, digits = 6): void => expect(actual).toBeCloseTo(expected, digits);

describe("the physics", () => {
  it("uses g = 9.81 m/s²", () => {
    expect(G).toBe(9.81);
  });

  it("gives the vertex form of a throw at 45° with v = 10 m/s from the ground", () => {
    // sin 45° cos 45° = 1/2: a = −9.81 / (2·100·½) = −0.0981, xs = 100·½ / 9.81, ys = 100·½ / (2·9.81)
    const launch: Launch = { h0: 0, v: 10, angleDeg: 45 };
    const form = vertexForm(launch);
    close(form.a, -0.0981);
    close(form.xs, 5.09683995922528);
    close(form.ys, 2.5484199796126394);
  });

  it("gives the vertex form of a throw from 1.5 m at 30° with v = 8 m/s", () => {
    // cos²30° = ¾, sin 30° cos 30° = √3/4, sin²30° = ¼
    const form = vertexForm({ h0: 1.5, v: 8, angleDeg: 30 });
    close(form.a, -9.81 / (2 * 64 * 0.75));
    close(form.a, -0.10218749999999999);
    close(form.xs, 2.8249554455761503);
    close(form.ys, 2.315494393476045);
  });

  it("has the height of the ball at the start as h0", () => {
    expect(heightAt({ h0: 1.5, v: 8, angleDeg: 30 }, 0)).toBe(1.5);
  });

  it("puts the ball at x(t) and y(t): v = 10 m/s at 45° from the ground", () => {
    const launch: Launch = { h0: 0, v: 10, angleDeg: 45 };
    const half = positionAt(launch, 0.5);
    close(half.x, 3.5355339059327378);
    close(half.y, 2.3092839059327375);
    const one = positionAt(launch, 1);
    close(one.x, 7.0710678118654755);
    close(one.y, 2.1660678118654744);
  });

  it("puts the ball at x(t) and y(t): from 1.5 m, 30°, 8 m/s", () => {
    const launch: Launch = { h0: 1.5, v: 8, angleDeg: 30 };
    const early = positionAt(launch, 0.4);
    close(early.x, 2.771281292110204);
    close(early.y, 2.3152);
    const late = positionAt(launch, 0.8);
    close(late.x, 5.542562584220408);
    close(late.y, 1.5608);
  });

  it("lands at v²/g when it starts on the ground at 45°", () => {
    close(landingDistance({ h0: 0, v: 10, angleDeg: 45 }), 10.19367991845056);
  });

  it("lands at 7.5851 m when it starts at 1.5 m, 30°, 8 m/s", () => {
    close(landingDistance({ h0: 1.5, v: 8, angleDeg: 30 }), 7.585131109567886, 5);
  });

  it("is the same path whether it is given by x or by t", () => {
    const launch: Launch = { h0: 2.2, v: 7.2, angleDeg: 55 };
    for (const t of [0, 0.3, 0.7, 1.1]) {
      const { x, y } = positionAt(launch, t);
      close(heightAt(launch, x), y, 9);
    }
  });
});

describe("the path is the parabola of the unit (app/lib/parabola/model.ts)", () => {
  const launches: Launch[] = [{ h0: 0, v: 10, angleDeg: 45 }, { h0: 1.5, v: 8, angleDeg: 30 }, { h0: 2.2, v: 7.2, angleDeg: 56 }, { h0: 0.3, v: 20, angleDeg: 20 }];

  it("has the same values as y = a·(x − xs)² + ys", () => {
    for (const launch of launches) {
      const { a, xs, ys } = vertexForm(launch);
      const p = parabola({ a, h: xs, k: ys });
      for (const x of [0, 0.5, 1, 2.5, 4, 7, 12]) close(heightAt(launch, x), valueAt(p, x), 9);
    }
  });

  it("has the vertex S(xs | ys), and its zeros are the places where the ball is on the ground", () => {
    for (const launch of launches) {
      const { a, xs, ys } = vertexForm(launch);
      const p = parabola({ a, h: xs, k: ys });
      expect(vertexOf(p).x).toBe(xs);
      const zeros = zerosOf(p);
      expect(zeros.kind).toBe("two");
      close(Math.max(...zeros.xs), landingDistance(launch), 9);
    }
  });

  it("opens downwards", () => {
    for (const launch of launches) expect(parabola({ a: vertexForm(launch).a, h: 0, k: 0 }).opens).toBe("down");
  });
});

describe("from the highest point and the target to the throw (the other way round)", () => {
  // h0 = 2.2, ys = 4.0, target at d = 4.2 and ht = 3.05:
  // (d − xs)²/xs² = (ht − ys)/(h0 − ys) = 0.95/1.8, xs = d / (1 + √(0.95/1.8)) = 2.4327, a = (h0 − ys)/xs² = −0.30416
  // slope at the start 2·a·(0 − xs) = 1.4800, θ = atan(1.48) = 55.95°, v = √(−g / (2·a·cos²θ)) = 7.172 m/s
  const solution = launchThrough({ h0: 2.2, peak: 4, distance: 4.2, targetHeight: 3.05 });

  it("finds a solution for the free throw", () => {
    expect(solution).not.toBeNull();
  });

  it("has the vertex form a ≈ −0.3042, xs ≈ 2.433, ys = 4", () => {
    close(solution?.a ?? 0, -0.30415756043789144, 9);
    close(solution?.xs ?? 0, 2.4326909778102954, 9);
    expect(solution?.ys).toBe(4);
  });

  it("starts at about 56° and 7.17 m/s", () => {
    close(solution?.launch.angleDeg ?? 0, 55.95123762854954, 6);
    close(solution?.launch.v ?? 0, 7.172343424386547, 6);
  });

  it("has the zeros x ≈ −1.19 and x ≈ 6.06", () => {
    const p = parabola({ a: solution?.a ?? -1, h: solution?.xs ?? 0, k: solution?.ys ?? 0 });
    const [left, right] = zerosOf(p).xs;
    close(left ?? 0, -1.19375061861254, 6);
    close(right ?? 0, 6.05913257423313, 6);
  });

  it("is the same parabola as the physics of the launch it returns", () => {
    const launch = solution?.launch;
    if (!launch) throw new Error("no solution");
    const form = vertexForm(launch);
    close(form.a, solution?.a ?? 0, 9);
    close(form.xs, solution?.xs ?? 0, 9);
    close(form.ys, solution?.ys ?? 0, 9);
    close(launch.h0, 2.2);
  });

  it("passes through the target", () => {
    close(heightAt(solution?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, 4.2), 3.05, 9);
  });

  it("passes through every target it is asked for, on the way down", () => {
    for (const input of [
      { h0: 0, peak: 4, distance: 20, targetHeight: 1.5 },
      { h0: 0, peak: 3.5, distance: 22, targetHeight: 2 },
      { h0: 1.8, peak: 5, distance: 6, targetHeight: 3.05 },
    ]) {
      const found = launchThrough(input);
      expect(found, JSON.stringify(input)).not.toBeNull();
      if (!found) continue;
      close(heightAt(found.launch, input.distance), input.targetHeight, 9);
      expect(found.xs).toBeLessThan(input.distance);
      expect(found.ys).toBe(input.peak);
    }
  });

  it("matches the hand-worked free kick: peak 4 m, target 20 m away at 1.5 m", () => {
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 1.5 });
    close(found?.a ?? 0, -0.032061388300841896, 9);
    close(found?.launch.angleDeg ?? 0, 35.61128982546842, 6);
    close(found?.launch.v ?? 0, 15.214064567575177, 6);
  });

  it("has no solution when the highest point is not above the start and the target", () => {
    expect(launchThrough({ h0: 2.2, peak: 2.2, distance: 4.2, targetHeight: 3.05 })).toBeNull();
    expect(launchThrough({ h0: 2.2, peak: 3, distance: 4.2, targetHeight: 3.05 })).toBeNull();
    expect(launchThrough({ h0: 2.2, peak: 1, distance: 4.2, targetHeight: 0.5 })).toBeNull();
  });

  it("has no solution for a distance that is not positive, or for numbers that are not numbers", () => {
    expect(launchThrough({ h0: 2.2, peak: 4, distance: 0, targetHeight: 3.05 })).toBeNull();
    expect(launchThrough({ h0: 2.2, peak: 4, distance: -1, targetHeight: 3.05 })).toBeNull();
    expect(launchThrough({ h0: Number.NaN, peak: 4, distance: 4.2, targetHeight: 3.05 })).toBeNull();
  });
});

describe("where the ball is at a given height", () => {
  it("is the place on the way down, or none when the ball never gets that high", () => {
    // from the ground, v = 10 m/s, 45°: ys = 2.548, so the ball is at 2 m at xs ± √((ys − 2)/0.0981)
    const launch: Launch = { h0: 0, v: 10, angleDeg: 45 };
    close(crossingDistance(launch, 2) ?? 0, 5.09683995922528 + Math.sqrt((2.5484199796126394 - 2) / 0.0981), 9);
    expect(crossingDistance(launch, 3)).toBeNull();
  });
});

describe("hit and miss", () => {
  // The free throw: the ring is 0.45 m wide at 3.05 m, 4.2 m away; the ball is 0.24 m across.
  const ring: Gate = { x: 4.2, yLow: 3.05, yHigh: 3.05, width: 0.45, entry: "top" };
  // The free kick: the goal is 2.44 m high, 20 m away, and a wall 1.8 m high stands 9.15 m from the ball.
  const goal: Gate = { x: 20, yLow: 0, yHigh: 2.44, width: 7.32, entry: "side" };
  const wall: Obstacle = { x: 9.15, height: 1.8 };

  const verdictOf = (launch: Launch, gate: Gate, obstacles: readonly Obstacle[], ballRadius: number) => judge({ launch, gate, obstacles, ballRadius });

  it("hits the ring with the throw worked out for it", () => {
    const found = launchThrough({ h0: 2.2, peak: 4, distance: 4.2, targetHeight: 3.05 });
    expect(verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, ring, [], 0.12).outcome).toBe("hit");
  });

  it("hits the ring when the ball crosses it a little off the centre, within the room the ball leaves", () => {
    // v = 7.18, θ = 55.95°: the ball is at the ring height at 4.2107 m, 0.0107 m past the centre; room: (0.45 − 0.24)/2 = 0.105 m
    expect(verdictOf({ h0: 2.2, v: 7.18, angleDeg: 55.95 }, ring, [], 0.12).outcome).toBe("hit");
  });

  it("is too far when the ball crosses the ring height past the ring", () => {
    // v = 8, 50°: the ball is at 3.05 m on the way down at 5.6077 m
    const verdict = verdictOf({ h0: 2.2, v: 8, angleDeg: 50 }, ring, [], 0.12);
    expect(verdict.outcome).toBe("long");
    close(verdict.x, 5.607671843245052, 6);
  });

  it("is too short when the ball is at the ring height before the ring", () => {
    // v = 6.8, 55°: at 3.05 m on the way down at 3.7208 m
    const verdict = verdictOf({ h0: 2.2, v: 6.8, angleDeg: 55 }, ring, [], 0.12);
    expect(verdict.outcome).toBe("short");
    close(verdict.x, 3.7207857960445674, 6);
  });

  it("is too short when the ball never gets as high as the ring", () => {
    // v = 4.5, 60°: ys = 2.2 + 20.25·0.75/19.62 = 2.974 m, below 3.05 m
    expect(verdictOf({ h0: 2.2, v: 4.5, angleDeg: 60 }, ring, [], 0.12).outcome).toBe("short");
  });

  it("hits the goal with the kick worked out for it, over the wall", () => {
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 1.5 });
    expect(verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, goal, [wall], 0.11).outcome).toBe("hit");
  });

  it("is blocked by the wall when the kick is too low there, and ends at the wall", () => {
    // peak 1.9 m, target 1.5 m at 20 m: at 9.15 m the ball is 1.6898 m high, under 1.8 m
    const found = launchThrough({ h0: 0, peak: 1.9, distance: 20, targetHeight: 1.5 });
    const verdict = verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, goal, [wall], 0.11);
    expect(verdict.outcome).toBe("blocked");
    close(verdict.x, 9.15, 9);
    close(verdict.y, 1.6898362148673591, 6);
    close(verdict.t, 0.4153875882609648, 6);
  });

  it("counts the radius of the ball at the wall: a ball 0.05 m over the wall with a radius of 0.11 m touches it", () => {
    // ys = 4, d = 20, ht = 2.8: 3.659 m at the wall: clear; the same kick against a 3.6 m wall: 3.659 < 3.6 + 0.11
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 2.8 });
    const launch = found?.launch ?? { h0: 0, v: 1, angleDeg: 1 };
    expect(verdictOf(launch, goal, [{ x: 9.15, height: 3.5 }], 0.11).outcome).not.toBe("blocked");
    expect(verdictOf(launch, goal, [{ x: 9.15, height: 3.6 }], 0.11).outcome).toBe("blocked");
  });

  it("is over the crossbar when the ball is above the bar at the goal", () => {
    // ht = 2.8 m: above 2.44 m
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 2.8 });
    const verdict = verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, goal, [wall], 0.11);
    expect(verdict.outcome).toBe("over");
    close(verdict.y, 2.8, 6);
  });

  it("is too short when the ball lands before the goal, and ends where it lands", () => {
    const verdict = verdictOf({ h0: 0, v: 10, angleDeg: 45 }, goal, [], 0.11);
    expect(verdict.outcome).toBe("short");
    close(verdict.x, 10.19367991845056, 6);
    close(verdict.y, 0, 9);
    close(verdict.t, 1.4416040391163047, 6);
  });

  it("is blocked by the wall when the ball is still low there, even if it would also be short", () => {
    // v = 10 m/s at 45°: 0.9368 m high at 9.15 m
    expect(verdictOf({ h0: 0, v: 10, angleDeg: 45 }, goal, [wall], 0.11).outcome).toBe("blocked");
  });

  it("is short, not blocked, when the ball lands before the wall", () => {
    // v = 5 m/s at 45° lands at 2.548 m
    expect(verdictOf({ h0: 0, v: 5, angleDeg: 45 }, goal, [wall], 0.11).outcome).toBe("short");
  });

  it("ignores a wall behind the goal", () => {
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 1.5 });
    expect(verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, goal, [{ x: 25, height: 5 }], 0.11).outcome).toBe("hit");
  });

  it("takes the first wall on the way", () => {
    const found = launchThrough({ h0: 0, peak: 1.9, distance: 20, targetHeight: 1.5 });
    const verdict = verdictOf(found?.launch ?? { h0: 0, v: 1, angleDeg: 1 }, goal, [{ x: 12, height: 9 }, wall], 0.11);
    expect(verdict.outcome).toBe("blocked");
    close(verdict.x, 9.15, 9);
  });
});

describe("the state of the scene at the time t", () => {
  // A kick from the ground, v = 10 m/s at 45°, a far gate: the ball lands at 10.19 m after 1.4416 s of flight.
  const farGate: Gate = { x: 100, yLow: 0, yHigh: 2.44, width: 7.32, entry: "side" };
  const setup: ThrowSetup = { launch: { h0: 0, v: 10, angleDeg: 45 }, gate: farGate, obstacles: [], ballRadius: 0.11 };

  it("holds the ball at the start before it is released, with no trail", () => {
    const state = stateAt(setup, 0.1);
    expect(state.ball).toEqual({ x: 0, y: 0 });
    expect(state.flying).toBe(false);
    expect(state.trail).toEqual([]);
    expect(state.phase).toBe("runup");
    expect(state.hit).toBe(false);
    expect(state.finished).toBe(false);
  });

  it("releases the ball at RELEASE_AT, with the first point of the trail at the start", () => {
    const state = stateAt(setup, RELEASE_AT);
    expect(state.ball).toEqual({ x: 0, y: 0 });
    expect(state.phase).toBe("release");
    expect(state.trail).toEqual([{ x: 0, y: 0 }]);
  });

  it("has the ball at x(t) and y(t) after the release", () => {
    const state = stateAt(setup, RELEASE_AT + 0.5);
    close(state.ball.x, 3.5355339059327378);
    close(state.ball.y, 2.3092839059327375);
    expect(state.flying).toBe(true);
    const later = stateAt(setup, RELEASE_AT + 1);
    close(later.ball.x, 7.0710678118654755);
    close(later.ball.y, 2.1660678118654744);
  });

  it("is in the phase of the follow-through after the release", () => {
    expect(stateAt(setup, RELEASE_AT + 0.5).phase).toBe("follow");
  });

  it("draws a trail that is the path so far: every point on the parabola, from the start to the ball", () => {
    const state = stateAt(setup, RELEASE_AT + 1);
    expect(state.trail.length).toBeGreaterThan(5);
    expect(state.trail[0]).toEqual({ x: 0, y: 0 });
    expect(state.trail.at(-1)).toEqual(state.ball);
    const p = parabola({ a: vertexForm(setup.launch).a, h: vertexForm(setup.launch).xs, k: vertexForm(setup.launch).ys });
    for (const point of state.trail) close(point.y, valueAt(p, point.x), 9);
    for (let index = 1; index < state.trail.length; index++) expect(state.trail[index]?.x).toBeGreaterThan(state.trail[index - 1]?.x ?? 0);
  });

  it("grows the trail with time", () => {
    const earlier = stateAt(setup, RELEASE_AT + 0.4).trail;
    const later = stateAt(setup, RELEASE_AT + 1.2).trail;
    expect(later.length).toBeGreaterThan(earlier.length);
    expect(later.at(-1)?.x).toBeGreaterThan(earlier.at(-1)?.x ?? 0);
  });

  it("stops the ball where the flight ends, and keeps the whole path as the trail", () => {
    const state = stateAt(setup, 99);
    close(state.ball.x, 10.19367991845056, 6);
    close(state.ball.y, 0, 9);
    expect(state.flying).toBe(false);
    expect(state.finished).toBe(true);
    expect(state.verdict?.outcome).toBe("short");
    expect(state.hit).toBe(false);
  });

  it("does not know the result before the ball has got there", () => {
    expect(stateAt(setup, RELEASE_AT + 0.5).verdict).toBeUndefined();
    expect(stateAt(setup, RELEASE_AT + 0.5).finished).toBe(false);
  });

  it("knows the hit once the ball has reached the target", () => {
    const found = launchThrough({ h0: 0, peak: 4, distance: 20, targetHeight: 1.5 });
    const kick: ThrowSetup = { launch: found?.launch ?? setup.launch, gate: { x: 20, yLow: 0, yHigh: 2.44, width: 7.32, entry: "side" }, obstacles: [{ x: 9.15, height: 1.8 }], ballRadius: 0.11 };
    expect(stateAt(kick, RELEASE_AT + 1.0).hit).toBe(false);
    const done = stateAt(kick, RELEASE_AT + 1.62);
    expect(done.hit).toBe(true);
    expect(done.finished).toBe(true);
    close(done.ball.x, 20, 6);
    close(done.ball.y, 1.5, 6);
  });

  it("stops the ball at the wall when it is blocked", () => {
    const found = launchThrough({ h0: 0, peak: 1.9, distance: 20, targetHeight: 1.5 });
    const kick: ThrowSetup = { launch: found?.launch ?? setup.launch, gate: { x: 20, yLow: 0, yHigh: 2.44, width: 7.32, entry: "side" }, obstacles: [{ x: 9.15, height: 1.8 }], ballRadius: 0.11 };
    const done = stateAt(kick, 99);
    close(done.ball.x, 9.15, 9);
    expect(done.verdict?.outcome).toBe("blocked");
    expect(done.hit).toBe(false);
  });

  it("is a pure function: the same time gives the same state, in any order", () => {
    const times = [RELEASE_AT + 1, 0.2, RELEASE_AT + 0.3, 99, RELEASE_AT];
    const first = times.map((t) => stateAt(setup, t));
    const again = [...times].reverse().map((t) => stateAt(setup, t)).reverse();
    expect(again).toEqual(first);
  });

  it("holds the ball for a negative time and for a time that is not a number", () => {
    expect(stateAt(setup, -5).ball).toEqual({ x: 0, y: 0 });
    expect(stateAt(setup, Number.NaN).ball).toEqual({ x: 0, y: 0 });
  });
});
