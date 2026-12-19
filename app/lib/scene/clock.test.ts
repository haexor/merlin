import { describe, expect, it } from "vitest";
import { activeStep, applyClock, clockDelta, initialClock, rateOf, type ClockAction, type ClockConfig, type ClockState } from "./clock";

/**
 * The clock of a scene (task T119, FR-036, SC-016). It is a reducer: a state, an action and the
 * time that has passed give the next state. No timer runs here; a test hands in the time, so
 * every run is the same.
 */

const config: ClockConfig = { start: 0, end: 4, defaultDuration: 8, speeds: [0.5, 1, 2], endState: 4, steps: [0, 1, 3] };
const run = (state: ClockState, ...actions: ClockAction[]): ClockState => actions.reduce((current, action) => applyClock(config, current, action), state);
const started = (): ClockState => initialClock(config, true);

describe("the start of the clock", () => {
  it("stands at the start of the time domain and does not play", () => {
    expect(started()).toMatchObject({ t: 0, playing: false, speed: 1 });
  });

  it("moves at the rate the normal duration gives: the domain in defaultDuration seconds", () => {
    expect(rateOf(config, 1)).toBeCloseTo(0.5, 12);
    expect(rateOf(config, 2)).toBeCloseTo(1, 12);
    expect(rateOf(config, 0.5)).toBeCloseTo(0.25, 12);
  });
});

describe("playing", () => {
  it("advances by the time that has passed times the rate", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: 2 });
    expect(state.t).toBeCloseTo(1, 12);
    expect(state.playing).toBe(true);
  });

  it("gives the same state for the same actions: it is reproducible", () => {
    const actions: ClockAction[] = [{ type: "play" }, { type: "tick", dt: 0.5 }, { type: "setSpeed", speed: 2 }, { type: "tick", dt: 0.5 }, { type: "pause" }, { type: "tick", dt: 3 }];
    expect(run(started(), ...actions)).toEqual(run(started(), ...actions));
  });

  it("does not depend on how the time is cut into frames", () => {
    const frames = run(started(), { type: "play" }, ...Array.from({ length: 20 }, () => ({ type: "tick", dt: 0.1 }) as const));
    const once = run(started(), { type: "play" }, { type: "tick", dt: 2 });
    expect(frames.t).toBeCloseTo(once.t, 9);
  });

  it("stops at the end and stays inside the domain", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: 100 });
    expect(state).toMatchObject({ t: 4, playing: false });
  });

  it("starts again from the beginning when played at the end", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: 100 }, { type: "play" });
    expect(state).toMatchObject({ t: 0, playing: true });
  });

  it("does not move while paused", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: 2 }, { type: "pause" }, { type: "tick", dt: 2 });
    expect(state.t).toBeCloseTo(1, 12);
    expect(state.playing).toBe(false);
  });

  it("does not move when it was never started", () => {
    expect(run(started(), { type: "tick", dt: 5 }).t).toBe(0);
  });

  it("ignores a negative or a missing time step", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: -3 }, { type: "tick", dt: Number.NaN });
    expect(state.t).toBe(0);
  });
});

describe("replaying", () => {
  it("goes back to the start and plays from there", () => {
    const state = run(started(), { type: "play" }, { type: "tick", dt: 100 }, { type: "replay" });
    expect(state).toMatchObject({ t: 0, playing: true });
  });
});

describe("the speed", () => {
  it("changes how fast t moves and nothing else", () => {
    const slow = run(started(), { type: "setSpeed", speed: 0.5 }, { type: "play" }, { type: "tick", dt: 2 });
    const fast = run(started(), { type: "setSpeed", speed: 2 }, { type: "play" }, { type: "tick", dt: 2 });
    expect(slow.t).toBeCloseTo(0.5, 12);
    expect(fast.t).toBeCloseTo(2, 12);
  });

  it("leaves t and the playing state where they are when it is changed", () => {
    const before = run(started(), { type: "play" }, { type: "tick", dt: 2 });
    const after = run(before, { type: "setSpeed", speed: 2 });
    expect(after.t).toBe(before.t);
    expect(after.playing).toBe(before.playing);
    expect(after.speed).toBe(2);
  });

  it("takes only the speeds of the scene", () => {
    expect(run(started(), { type: "setSpeed", speed: 3 }).speed).toBe(1);
  });
});

describe("the slider (seek)", () => {
  it("puts t where it is asked and pauses, so the hand can hold it", () => {
    const state = run(started(), { type: "play" }, { type: "seek", t: 2.5 });
    expect(state).toMatchObject({ t: 2.5, playing: false });
  });

  it("keeps t inside the domain", () => {
    expect(run(started(), { type: "seek", t: -3 }).t).toBe(0);
    expect(run(started(), { type: "seek", t: 99 }).t).toBe(4);
  });

  it("ignores a value that is not a number", () => {
    expect(run(started(), { type: "seek", t: 1 }, { type: "seek", t: Number.NaN }).t).toBe(1);
  });
});

describe("the steps", () => {
  it("goes to the next step, and stops at the end", () => {
    expect(run(started(), { type: "stepNext" }).t).toBe(1);
    expect(run(started(), { type: "stepNext" }, { type: "stepNext" }).t).toBe(3);
    expect(run(started(), { type: "stepNext" }, { type: "stepNext" }, { type: "stepNext" }).t).toBe(4);
    expect(run(started(), { type: "stepNext" }, { type: "stepNext" }, { type: "stepNext" }, { type: "stepNext" }).t).toBe(4);
  });

  it("goes back to the step before, and stops at the start", () => {
    const at = (t: number) => run(started(), { type: "seek", t });
    expect(applyClock(config, at(3.5), { type: "stepPrev" }).t).toBe(3);
    expect(applyClock(config, at(3), { type: "stepPrev" }).t).toBe(1);
    expect(applyClock(config, at(1), { type: "stepPrev" }).t).toBe(0);
    expect(applyClock(config, at(0), { type: "stepPrev" }).t).toBe(0);
  });

  it("goes from a place between two steps to the one after, and back to the one before", () => {
    const at = run(started(), { type: "seek", t: 2 });
    expect(applyClock(config, at, { type: "stepNext" }).t).toBe(3);
    expect(applyClock(config, at, { type: "stepPrev" }).t).toBe(1);
  });

  it("pauses when it steps", () => {
    expect(run(started(), { type: "play" }, { type: "stepNext" }).playing).toBe(false);
  });

  it("steps in even parts of the domain when the scene has no steps", () => {
    const plain: ClockConfig = { ...config, steps: undefined };
    const state = applyClock(plain, initialClock(plain, true), { type: "stepNext" });
    expect(state.t).toBeGreaterThan(0);
    expect(state.t).toBeLessThan(1);
  });

  it("says which step is the current one", () => {
    expect(activeStep([0, 1, 3], -1)).toBe(-1);
    expect(activeStep([0, 1, 3], 0)).toBe(0);
    expect(activeStep([0, 1, 3], 0.99)).toBe(0);
    expect(activeStep([0, 1, 3], 1)).toBe(1);
    expect(activeStep([0, 1, 3], 4)).toBe(2);
    expect(activeStep([], 2)).toBe(-1);
  });
});

describe("without motion (FR-036, SC-016)", () => {
  const still = (): ClockState => initialClock(config, false);

  it("starts at the end state, which carries the point of the scene, and does not play", () => {
    expect(still()).toMatchObject({ t: 4, playing: false });
  });

  it("jumps to the end state when play or replay is asked for", () => {
    expect(run(still(), { type: "seek", t: 1 }, { type: "play" })).toMatchObject({ t: 4, playing: false });
    expect(run(still(), { type: "replay" })).toMatchObject({ t: 4, playing: false });
  });

  it("does not move on a tick", () => {
    expect(run(still(), { type: "seek", t: 1 }, { type: "tick", dt: 5 }).t).toBe(1);
  });

  it("keeps the slider and the steps usable", () => {
    expect(run(still(), { type: "seek", t: 1.5 }).t).toBe(1.5);
    expect(run(still(), { type: "seek", t: 0 }, { type: "stepNext" }).t).toBe(1);
    expect(run(still(), { type: "seek", t: 3 }, { type: "stepPrev" }).t).toBe(1);
  });

  it("jumps to the end state when motion is switched off while it plays, and does not restart when it is switched on", () => {
    const playing = run(started(), { type: "play" }, { type: "tick", dt: 1 });
    const off = applyClock(config, playing, { type: "setMotion", allowed: false });
    expect(off).toMatchObject({ t: 4, playing: false });
    const on = applyClock(config, off, { type: "setMotion", allowed: true });
    expect(on).toMatchObject({ t: 4, playing: false });
  });

  it("uses an end state that is not the end of the domain", () => {
    const half: ClockConfig = { ...config, endState: 2.5 };
    expect(initialClock(half, false).t).toBe(2.5);
  });
});

describe("t stays in the time domain", () => {
  it("whatever happens, in a fixed random order", () => {
    let seed = 12345;
    const random = (): number => {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      return seed / 2 ** 32;
    };
    const kinds: ClockAction[] = [
      { type: "play" }, { type: "pause" }, { type: "replay" }, { type: "stepNext" }, { type: "stepPrev" },
      { type: "setSpeed", speed: 2 }, { type: "setSpeed", speed: 0.5 }, { type: "setMotion", allowed: false }, { type: "setMotion", allowed: true },
    ];
    let state = started();
    for (let index = 0; index < 500; index++) {
      const roll = random();
      const action: ClockAction = roll < 0.4 ? { type: "tick", dt: random() * 3 } : roll < 0.5 ? { type: "seek", t: (random() - 0.5) * 20 } : (kinds[Math.floor(random() * kinds.length)] as ClockAction);
      state = applyClock(config, state, action);
      expect(state.t).toBeGreaterThanOrEqual(config.start);
      expect(state.t).toBeLessThanOrEqual(config.end);
    }
  });
});

describe("the time between two frames", () => {
  it("is the difference in seconds", () => {
    expect(clockDelta(1000, 1016)).toBeCloseTo(0.016, 12);
  });

  it("is cut when the window was away, so a scene does not jump", () => {
    expect(clockDelta(0, 60000)).toBeLessThanOrEqual(0.1);
  });

  it("is zero when time did not move forward", () => {
    expect(clockDelta(500, 400)).toBe(0);
  });
});
