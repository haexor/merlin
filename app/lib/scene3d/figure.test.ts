import { Vector3, type Mesh, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { POSE_KINDS, PUPPET_PARTS, jointsOf, poseAt, type Pose } from "../scene/puppet";
import { createFigure } from "./figure";
import { idleAt } from "./idle";
import { PALETTE_ROLES, type Palette } from "./palette";

// The colours of a test: any valid ones; the real ones come from the stylesheet.
const palette = Object.fromEntries(PALETTE_ROLES.map((role, i) => [role, `#${((i + 1) * 0x1a2b3c).toString(16).padStart(6, "0").slice(-6)}`])) as Palette;

const world = (object: Object3D): Vector3 => object.getWorldPosition(new Vector3());
const poses = (): { name: string; pose: Pose }[] =>
  POSE_KINDS.flatMap((kind) => [0, 0.4, 0.8, 1.2].map((t) => ({ name: `${kind} at ${t}`, pose: poseAt(kind, t) })));

describe("the 3D figure", () => {
  it("has the groups of the flat drawing", () => {
    const { group } = createFigure(palette);
    for (const part of PUPPET_PARTS) expect(group.getObjectByName(part), part).toBeDefined();
  });

  it("puts the hands and the ankles where the pose says, in every pose", () => {
    const figure = createFigure(palette);
    for (const { name, pose } of poses()) {
      figure.apply(pose);
      figure.group.updateMatrixWorld(true);
      const joints = jointsOf(pose);
      const [handFront, handBack] = [world(figure.marks.handFront), world(figure.marks.handBack)];
      // The hand ball sits a little back along the forearm, so it is close to the joint, not on it.
      expect(Math.hypot(handFront.x - joints.handFront.x, handFront.y + joints.handFront.y), `${name}: front hand`).toBeLessThan(4);
      expect(Math.hypot(handBack.x - joints.handBack.x, handBack.y + joints.handBack.y), `${name}: back hand`).toBeLessThan(4);
      const [ankleFront, ankleBack] = [world(figure.marks.ankleFront), world(figure.marks.ankleBack)];
      expect(ankleFront.x).toBeCloseTo(joints.ankleFront.x, 5);
      expect(ankleFront.y).toBeCloseTo(-joints.ankleFront.y, 5);
      expect(ankleBack.x).toBeCloseTo(joints.ankleBack.x, 5);
      expect(ankleBack.y).toBeCloseTo(-joints.ankleBack.y, 5);
    }
  });

  it("stands on the ground and keeps its head above the hat brim", () => {
    const figure = createFigure(palette);
    figure.apply(poseAt("stands", 0));
    figure.group.updateMatrixWorld(true);
    expect(world(figure.marks.ankleFront).y).toBeCloseTo(0, 5);
    expect(world(figure.group.getObjectByName("hat") as Object3D).y).toBeGreaterThan(150);
  });

  it("holds the staff only where the flat figure does, and not at all when told not to", () => {
    const figure = createFigure(palette);
    const staff = figure.group.getObjectByName("staff") as Object3D;
    for (const { name, pose } of poses()) {
      figure.apply(pose);
      expect(staff.visible, name).toBe(pose.armBack.shoulder + pose.lean < 45);
    }
    figure.setStaff(false);
    figure.apply(poseAt("stands", 0));
    expect(staff.visible).toBe(false);
    figure.setStaff(true);
    figure.apply(poseAt("stands", 0));
    expect(staff.visible).toBe(true);
  });

  it("shows the face of the pose: the laughing arches of the happy face replace the round eyes and the smile", () => {
    const figure = createFigure(palette);
    const countVisible = (): number => {
      let seen = 0;
      (figure.group.getObjectByName("face") as Object3D).traverseVisible((object) => { if (object.type === "Mesh" && (object as Mesh).geometry.type === "TorusGeometry") seen++; });
      return seen;
    };
    figure.apply({ ...poseAt("stands", 0), face: "calm" });
    const calm = countVisible();
    figure.apply({ ...poseAt("stands", 0), face: "happy" });
    // calm: one torus (the smile); happy: two (the arches), the mouth is open instead.
    expect(calm).toBe(1);
    expect(countVisible()).toBe(2);
  });

  it("closes the eyes for a blink and moves nothing when it is still", () => {
    const figure = createFigure(palette);
    const eyes = figure.group.getObjectByName("face")?.children[0] as Object3D;
    figure.apply(poseAt("stands", 0), idleAt(0.08, true));
    expect(eyes.scale.y).toBeLessThan(0.2);
    figure.apply(poseAt("stands", 0), idleAt(1.5, false));
    expect(eyes.scale.y).toBe(1);
  });

  it("can be thrown away", () => {
    const figure = createFigure(palette);
    expect(() => figure.dispose()).not.toThrow();
  });
});
