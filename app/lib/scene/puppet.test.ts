import { describe, expect, it } from "vitest";
import { ANKLE_TO_TOE, ARM, LEG, PUPPET_PARTS, anchorOf, blendPose, holdsStaff, jointsOf, poseAt, POSE_KINDS, type PoseKind } from "./puppet";
import { RELEASE_AT } from "./throw";

/**
 * The pose of Merlin as a function of the time (task T123). The figure is drawn in centimetres
 * with the middle of the soles at the origin, x forward and y downwards as in SVG, so the figure
 * spans about y = −200 to 0. A joint angle is measured from "hanging down", forward positive.
 */

/** The anchor of a pose that has one: the test fails, with a name, when it has none. */
const anchored = (kind: PoseKind): { forward: number; height: number } => {
  const anchor = anchorOf(kind);
  if (anchor === null) throw new Error(`${kind} has no anchor`);
  return anchor;
};
const close = (actual: number, expected: number, digits = 6): void => expect(actual).toBeCloseTo(expected, digits);

describe("the pose is a function of the kind and the time", () => {
  it("knows the six poses", () => {
    expect([...POSE_KINDS].sort()).toEqual(["cheers", "kicks", "points", "stands", "thinks", "throws"]);
  });

  it("gives the same pose for the same time, whatever came before", () => {
    for (const kind of POSE_KINDS) {
      const first = [0, 0.3, 0.8, 1.5].map((t) => poseAt(kind, t));
      const again = [1.5, 0.8, 0.3, 0].map((t) => poseAt(kind, t)).reverse();
      expect(again, kind).toEqual(first);
    }
  });

  it("holds a time before the start, after the end and a time that is not a number at a pose that is finite", () => {
    for (const kind of POSE_KINDS) {
      for (const t of [-3, 0, 99, Number.NaN]) {
        const pose = poseAt(kind, t);
        for (const value of [pose.lean, pose.head, pose.rise, pose.armFront.shoulder, pose.armFront.elbow, pose.legFront.hip, pose.legFront.knee]) expect(Number.isFinite(value), `${kind} at ${t}`).toBe(true);
      }
    }
  });

  it("stands still when it stands: the time changes nothing", () => {
    expect(poseAt("stands", 0)).toEqual(poseAt("stands", 5));
  });

  it("throws and kicks in about the time the scene has before the release", () => {
    for (const kind of ["throws", "kicks"] as const) {
      expect(poseAt(kind, 0)).not.toEqual(poseAt(kind, RELEASE_AT));
      expect(poseAt(kind, RELEASE_AT)).not.toEqual(poseAt(kind, RELEASE_AT + 0.4));
    }
  });

  it("raises both arms when it cheers, and a hand to the chin when it thinks", () => {
    const cheer = poseAt("cheers", 0);
    expect(cheer.armFront.shoulder).toBeGreaterThan(120);
    expect(cheer.armBack.shoulder).toBeGreaterThan(120);
    expect(cheer.face).toBe("happy");
    expect(poseAt("thinks", 0).face).toBe("thinking");
  });

  it("points forward with an arm when it points", () => {
    const pose = poseAt("points", 0);
    expect(pose.armFront.shoulder).toBeGreaterThan(60);
    expect(pose.armFront.shoulder).toBeLessThan(120);
    expect(pose.armFront.elbow).toBeLessThan(20);
  });
});

describe("the joints follow from the pose", () => {
  it("has the hand of a hanging arm 74 cm below the shoulder, and the hip 92 cm above the ground", () => {
    const joints = jointsOf({ ...poseAt("stands", 0), lean: 0, rise: 0, armFront: { shoulder: 0, elbow: 0 } });
    close(joints.hip.y, -(LEG.thigh + LEG.shank));
    close(joints.handFront.y - joints.shoulder.y, ARM.upper + ARM.lower + ARM.hand);
    close(joints.handFront.x, 0);
  });

  it("puts the hand straight over the shoulder when the arm is up", () => {
    const joints = jointsOf({ ...poseAt("stands", 0), lean: 0, rise: 0, armFront: { shoulder: 180, elbow: 0 } });
    close(joints.handFront.x, 0, 9);
    close(joints.shoulder.y - joints.handFront.y, ARM.upper + ARM.lower + ARM.hand, 9);
  });

  it("swings a limb forward for a positive angle: toward +x", () => {
    const joints = jointsOf({ ...poseAt("stands", 0), lean: 0, rise: 0, armFront: { shoulder: 90, elbow: 0 } });
    close(joints.handFront.x, ARM.upper + ARM.lower + ARM.hand, 9);
    close(joints.handFront.y, joints.shoulder.y, 9);
  });

  it("leans the shoulder forward with the torso", () => {
    const upright = jointsOf({ ...poseAt("stands", 0), lean: 0, rise: 0 });
    const leaning = jointsOf({ ...poseAt("stands", 0), lean: 20, rise: 0 });
    expect(leaning.shoulder.x).toBeGreaterThan(upright.shoulder.x + 10);
    expect(leaning.shoulder.y).toBeGreaterThan(upright.shoulder.y);
  });

  it("bends the knee backwards: the foot is behind the knee line", () => {
    const joints = jointsOf({ ...poseAt("stands", 0), lean: 0, rise: 0, legFront: { hip: 0, knee: 60 } });
    expect(joints.ankleFront.x).toBeLessThan(joints.kneeFront.x);
    expect(joints.ankleFront.y).toBeLessThan(joints.hip.y + LEG.thigh + LEG.shank);
  });
});

describe("the figure meets the ball where the scene says", () => {
  it("lets go of the ball at the hand, high over the head, in the throw: about 2.2 m", () => {
    const anchor = anchored("throws");
    expect(anchor.height).toBeGreaterThan(2.1);
    expect(anchor.height).toBeLessThan(2.3);
  });

  it("strikes the ball with the foot, just above the ground, in the kick", () => {
    const anchor = anchored("kicks");
    expect(anchor.height).toBeGreaterThan(0.03);
    expect(anchor.height).toBeLessThan(0.2);
  });

  it("puts the ball in front of the figure at the release", () => {
    expect(anchored("throws").forward).toBeGreaterThan(0);
    expect(anchored("kicks").forward).toBeGreaterThan(0);
  });

  it("measures the anchor at the release of the scene", () => {
    const pose = poseAt("kicks", RELEASE_AT);
    const toe = jointsOf(pose).toeFront;
    close(anchored("kicks").forward, toe.x / 100, 9);
    close(anchored("kicks").height, -toe.y / 100, 9);
    expect(ANKLE_TO_TOE.x).toBeGreaterThan(0);
  });

  it("has no anchor for a pose that has no ball", () => {
    expect(anchorOf("cheers")).toBeNull();
  });
});

describe("blending two poses", () => {
  it("is the first at 0, the second at 1, and in between half way", () => {
    const [from, to] = [poseAt("stands", 0), poseAt("cheers", 0)];
    expect(blendPose(from, to, 0)).toEqual(from);
    expect(blendPose(from, to, 1)).toEqual(to);
    close(blendPose(from, to, 0.5).armFront.shoulder, (from.armFront.shoulder + to.armFront.shoulder) / 2);
  });

  it("keeps the amount between 0 and 1", () => {
    const [from, to] = [poseAt("stands", 0), poseAt("cheers", 0)];
    expect(blendPose(from, to, -4)).toEqual(from);
    expect(blendPose(from, to, 9)).toEqual(to);
  });
});

describe("the contract of the drawing", () => {
  it("names the groups the art has to keep", () => {
    expect([...PUPPET_PARTS]).toEqual(["staff", "arm-back", "leg-back", "robe", "leg-front", "beard", "face", "hat", "arm-front"]);
  });

  it("has a kind for every pose that a scene may ask for", () => {
    const kinds: PoseKind[] = ["stands", "throws", "kicks", "points", "cheers", "thinks"];
    for (const kind of kinds) expect(POSE_KINDS).toContain(kind);
  });
});

describe("the staff", () => {
  it("is held while the back hand hangs low and let go of when it is raised", () => {
    for (const kind of ["stands", "points", "thinks"] as const) expect(holdsStaff(poseAt(kind, 0)), kind).toBe(true);
    // The cheer raises both arms: a staff in a raised hand looks like a stick held up in the air.
    for (const t of [0, 0.2, 0.4, 0.6]) expect(holdsStaff(poseAt("cheers", t)), `cheers at ${t}`).toBe(false);
  });

  it("is let go of by every pose in which the back hand rises above the shoulder", () => {
    for (const kind of POSE_KINDS) {
      for (const t of [0, 0.3, 0.6, 0.9, 1.2, 1.6]) {
        const pose = poseAt(kind, t);
        if (pose.armBack.shoulder + pose.lean >= 90) expect(holdsStaff(pose), `${kind} at ${t}`).toBe(false);
      }
    }
  });
});
