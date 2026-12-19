import { describe, expect, it } from "vitest";
import { motionAllowed } from "./useMotion";

describe("motionAllowed (FR-036, SC-016)", () => {
  it("allows motion when the switch is on and the system does not ask to reduce it", () => {
    expect(motionAllowed({ animationsEnabled: true, systemReducesMotion: false })).toBe(true);
  });

  it("is off when the switch in the settings is off", () => {
    expect(motionAllowed({ animationsEnabled: false, systemReducesMotion: false })).toBe(false);
  });

  it("is off when the system setting reduce motion applies, whatever the switch says", () => {
    expect(motionAllowed({ animationsEnabled: true, systemReducesMotion: true })).toBe(false);
    expect(motionAllowed({ animationsEnabled: false, systemReducesMotion: true })).toBe(false);
  });

  it("holds for every combination: motion needs the switch on and the system setting off", () => {
    for (const animationsEnabled of [true, false]) {
      for (const systemReducesMotion of [true, false]) {
        expect(motionAllowed({ animationsEnabled, systemReducesMotion })).toBe(animationsEnabled && !systemReducesMotion);
      }
    }
  });
});
