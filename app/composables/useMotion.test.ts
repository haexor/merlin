import { beforeEach, describe, expect, it } from "vitest";
import { applyMotionClass, MOTION_OFF_CLASS, resetMotionSwitch, useMotion } from "./useMotion";

describe("useMotion: the switch and the system setting", () => {
  beforeEach(() => resetMotionSwitch());

  it("allows motion by default", () => {
    expect(useMotion().allowed.value).toBe(true);
  });

  it("forbids it when the switch is turned off, for every user of the composable", () => {
    const first = useMotion();
    const second = useMotion();
    first.animationsEnabled.value = false;
    expect(second.allowed.value).toBe(false);
    first.animationsEnabled.value = true;
    expect(second.allowed.value).toBe(true);
  });
});

describe("applyMotionClass: the class the stylesheet reads", () => {
  const root = () => {
    const classes = new Set<string>();
    return { classes, classList: { toggle: (name: string, force: boolean) => (force ? classes.add(name) : classes.delete(name)) } };
  };

  it("puts the class on the root element when the switch is off and takes it off when it is on", () => {
    const element = root();
    applyMotionClass(element, false);
    expect(element.classes.has(MOTION_OFF_CLASS)).toBe(true);
    applyMotionClass(element, true);
    expect(element.classes.has(MOTION_OFF_CLASS)).toBe(false);
  });
});
