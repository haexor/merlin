import { describe, expect, it } from "vitest";
import { BLINK_SECONDS, STILL, idleAt } from "./idle";

describe("what Merlin does by himself", () => {
  it("is the same at the same moment, every time", () => {
    expect(idleAt(12.34, true)).toEqual(idleAt(12.34, true));
  });

  it("stands perfectly still when motion is off, at any time", () => {
    for (const t of [0, 0.05, 1, 7.7, 1000]) expect(idleAt(t, false)).toEqual(STILL);
  });

  it("keeps the eyes open now and then and shuts them only for a moment", () => {
    const step = 0.01;
    let shut = 0;
    let longest = 0;
    let run = 0;
    for (let t = 0; t < 120; t += step) {
      if (idleAt(t, true).blink > 0) {
        shut += step;
        run += step;
        longest = Math.max(longest, run);
      } else run = 0;
    }
    expect(shut / 120).toBeLessThan(0.08);
    expect(shut).toBeGreaterThan(0);
    expect(longest).toBeLessThanOrEqual(BLINK_SECONDS + 2 * step);
  });

  it("shuts the eye completely at the middle of a blink", () => {
    expect(idleAt(BLINK_SECONDS / 2, true).blink).toBeCloseTo(1, 5);
  });

  it("stays within its bounds, also for odd times", () => {
    for (const t of [-5, 0, 0.3, 99.9, Number.NaN, Number.POSITIVE_INFINITY]) {
      const idle = idleAt(t, true);
      expect(Math.abs(idle.breathe)).toBeLessThanOrEqual(1);
      expect(idle.blink).toBeGreaterThanOrEqual(0);
      expect(idle.blink).toBeLessThanOrEqual(1);
      expect(Math.abs(idle.sway)).toBeLessThan(0.1);
      expect(idle.glow).toBeGreaterThanOrEqual(0);
      expect(idle.glow).toBeLessThanOrEqual(1);
    }
  });
});
