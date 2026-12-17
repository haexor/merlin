/**
 * Merlin as an actor (task T123, DESIGN.md section 4, `MerlinPuppet`): the pose of the figure as a
 * pure function of the kind of pose and the time, and the joints that follow from it. The component
 * `app/components/merlin/MerlinPuppet.vue` draws what it gets here and moves nothing by itself.
 *
 * Coordinates: centimetres, the middle of the soles at the origin, x forward (the figure looks to
 * the right), y downwards as in SVG, so the figure spans about y = −200 to 0.
 *
 * Angles: degrees, measured from "hanging down", forward positive. 0 is straight down, 90 forward,
 * 180 straight up. The arms hang from the torso, so their angles are relative to it; the legs hang
 * from the hip and are relative to the world. The knee bends the shank backwards, the elbow bends
 * the forearm forwards.
 *
 * The first version of the drawing is made of simple shapes. The final art replaces the shapes and
 * keeps the names of the groups (`PUPPET_PARTS`) and the joints that this file describes.
 */
/** When the ball leaves the hand or the foot, in seconds into a throw or a kick. The scene of the throw takes its release from here. */
export const RELEASE_AT = 0.8;

export const POSE_KINDS = ["stands", "throws", "kicks", "points", "cheers", "thinks"] as const;
export type PoseKind = (typeof POSE_KINDS)[number];

/** The groups of the drawing, from the back to the front. Art may change their shapes, not their names. */
export const PUPPET_PARTS = ["staff", "arm-back", "leg-back", "robe", "leg-front", "beard", "face", "hat", "arm-front"] as const;

/** The lengths of the limbs, in cm. A straight leg reaches the ground; a straight arm up reaches 2.2 m. */
export const LEG = { thigh: 46, shank: 46 } as const;
export const ARM = { upper: 32, lower: 34, hand: 8 } as const;
/** From the hip to the shoulder, along the torso. */
export const TORSO = 52;
/** The foot, from the ankle to the toe: forward, and a little down. */
export const ANKLE_TO_TOE = { x: 15, y: 4 } as const;
/** How much of the swing of the shank the foot takes along: a foot stays flat on the ground, but follows a leg that swings. */
export const FOOT_FOLLOWS = 0.5;
/** Half the distance between the two hip joints. */
const HIP_SPREAD = 4;

/** The part of the picture that holds the figure, for a picture of its own. */
export const PUPPET_VIEWBOX = { x: -75, y: -245, width: 175, height: 255 } as const;
/** Head and chest, for a small picture beside the text (the companion). */
export const PUPPET_BUST_VIEWBOX = { x: -45, y: -238, width: 125, height: 122 } as const;

export type Face = "calm" | "happy" | "focus" | "thinking";

export interface ArmAngles {
  readonly shoulder: number;
  readonly elbow: number;
}

export interface LegAngles {
  readonly hip: number;
  readonly knee: number;
}

export interface Pose {
  /** How far the torso leans forward. */
  readonly lean: number;
  /** How far the head tilts forward. */
  readonly head: number;
  /** How far the body is lifted from standing, in cm; below 0 it is lowered. */
  readonly rise: number;
  readonly face: Face;
  readonly armFront: ArmAngles;
  readonly armBack: ArmAngles;
  readonly legFront: LegAngles;
  readonly legBack: LegAngles;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Joints {
  readonly hip: Point;
  readonly shoulder: Point;
  readonly elbowFront: Point;
  readonly handFront: Point;
  readonly elbowBack: Point;
  readonly handBack: Point;
  readonly kneeFront: Point;
  readonly ankleFront: Point;
  readonly toeFront: Point;
  readonly kneeBack: Point;
  readonly ankleBack: Point;
  readonly toeBack: Point;
  /** The absolute angle of the shank of each leg, for the foot. */
  readonly shankFront: number;
  readonly shankBack: number;
}

const radians = (degrees: number): number => (degrees * Math.PI) / 180;
/** A step of `length` in the direction `angle` (0 = down, 90 = forward). */
const polar = (angle: number, length: number): Point => ({ x: length * Math.sin(radians(angle)), y: length * Math.cos(radians(angle)) });
const add = (from: Point, step: Point): Point => ({ x: from.x + step.x, y: from.y + step.y });

/** Where the joints are for a pose. */
export function jointsOf(pose: Pose): Joints {
  const hip: Point = { x: 0, y: -(LEG.thigh + LEG.shank) - pose.rise };
  const shoulder = add(hip, { x: TORSO * Math.sin(radians(pose.lean)), y: -TORSO * Math.cos(radians(pose.lean)) });
  const arm = (angles: ArmAngles) => {
    const upper = angles.shoulder + pose.lean;
    const elbow = add(shoulder, polar(upper, ARM.upper));
    return { elbow, hand: add(elbow, polar(upper + angles.elbow, ARM.lower + ARM.hand)) };
  };
  const leg = (angles: LegAngles, spread: number) => {
    const root = add(hip, { x: spread, y: 0 });
    const knee = add(root, polar(angles.hip, LEG.thigh));
    const shank = angles.hip - angles.knee;
    const ankle = add(knee, polar(shank, LEG.shank));
    const foot = radians(shank * FOOT_FOLLOWS);
    const toe = add(ankle, { x: ANKLE_TO_TOE.x * Math.cos(foot) + ANKLE_TO_TOE.y * Math.sin(foot), y: -ANKLE_TO_TOE.x * Math.sin(foot) + ANKLE_TO_TOE.y * Math.cos(foot) });
    return { knee, ankle, toe, shank };
  };
  const [front, back] = [arm(pose.armFront), arm(pose.armBack)];
  const [legFront, legBack] = [leg(pose.legFront, HIP_SPREAD), leg(pose.legBack, -HIP_SPREAD)];
  return {
    hip, shoulder,
    elbowFront: front.elbow, handFront: front.hand, elbowBack: back.elbow, handBack: back.hand,
    kneeFront: legFront.knee, ankleFront: legFront.ankle, toeFront: legFront.toe, shankFront: legFront.shank,
    kneeBack: legBack.knee, ankleBack: legBack.ankle, toeBack: legBack.toe, shankBack: legBack.shank,
  };
}

/** Up to this angle of the back arm (degrees from hanging down) the hand is low enough to hold the staff planted on the ground. */
export const STAFF_ARM_LIMIT = 45;

/**
 * Whether Merlin still holds his staff in this pose. A staff planted in a hand that is raised (the
 * cheer) looks like a walking stick held up in the air, so it is let go of: the staff is drawn
 * only while the back hand hangs low. Both the flat and the 3D figure follow this one rule.
 */
export const holdsStaff = (pose: Pose): boolean => pose.armBack.shoulder + pose.lean < STAFF_ARM_LIMIT;

// ---------------------------------------------------------------- the poses

const stand = (change: Partial<Pose> = {}): Pose => ({
  lean: 0, head: 0, rise: 0, face: "calm",
  armFront: { shoulder: 8, elbow: 10 }, armBack: { shoulder: -4, elbow: 6 },
  legFront: { hip: 0, knee: 0 }, legBack: { hip: 0, knee: 0 },
  ...change,
});

interface Keyframe {
  readonly at: number;
  readonly pose: Pose;
}

/** The throw is a set shot: the ball is carried at the chest, pulled down with bent knees, and sent up over the head at the release. */
const THROW: readonly Keyframe[] = [
  { at: 0, pose: stand({ face: "focus", armFront: { shoulder: 62, elbow: 100 }, armBack: { shoulder: 50, elbow: 105 }, legFront: { hip: 6, knee: 12 }, legBack: { hip: 6, knee: 12 }, rise: -1 }) },
  { at: 0.4, pose: stand({ face: "focus", lean: 8, rise: -5, armFront: { shoulder: 78, elbow: 125 }, armBack: { shoulder: 64, elbow: 125 }, legFront: { hip: 20, knee: 40 }, legBack: { hip: 20, knee: 40 } }) },
  { at: RELEASE_AT, pose: stand({ face: "focus", lean: 4, armFront: { shoulder: 172, elbow: 5 }, armBack: { shoulder: 14, elbow: 10 } }) },
  { at: RELEASE_AT + 0.4, pose: stand({ face: "focus", lean: 8, armFront: { shoulder: 150, elbow: 30 }, armBack: { shoulder: 10, elbow: 10 } }) },
];

/** The kick: a step back with the kicking foot, a swing through the ball, the leg follows up. */
const KICK: readonly Keyframe[] = [
  { at: 0, pose: stand({ face: "focus" }) },
  { at: 0.45, pose: stand({ face: "focus", lean: 6, legFront: { hip: -35, knee: 80 }, legBack: { hip: 5, knee: 10 }, armFront: { shoulder: -20, elbow: 30 }, armBack: { shoulder: 40, elbow: 20 } }) },
  { at: RELEASE_AT, pose: stand({ face: "focus", lean: 14, rise: -8.6, legFront: { hip: 40, knee: 2 }, legBack: { hip: 25, knee: 50 }, armFront: { shoulder: -35, elbow: 20 }, armBack: { shoulder: 60, elbow: 10 } }) },
  { at: RELEASE_AT + 0.5, pose: stand({ face: "focus", lean: 18, rise: -5, legFront: { hip: 70, knee: 5 }, legBack: { hip: 20, knee: 40 }, armFront: { shoulder: -30, elbow: 20 }, armBack: { shoulder: 70, elbow: 10 } }) },
];

const smooth = (k: number): number => k * k * (3 - 2 * k);
const mix = (from: number, to: number, k: number): number => from + (to - from) * k;
const mixArm = (from: ArmAngles, to: ArmAngles, k: number): ArmAngles => ({ shoulder: mix(from.shoulder, to.shoulder, k), elbow: mix(from.elbow, to.elbow, k) });
const mixLeg = (from: LegAngles, to: LegAngles, k: number): LegAngles => ({ hip: mix(from.hip, to.hip, k), knee: mix(from.knee, to.knee, k) });

/** A pose between two: `amount` 0 is the first, 1 the second; the face changes half way. */
export function blendPose(from: Pose, to: Pose, amount: number): Pose {
  const k = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0;
  if (k === 0) return from;
  if (k === 1) return to;
  return {
    lean: mix(from.lean, to.lean, k), head: mix(from.head, to.head, k), rise: mix(from.rise, to.rise, k),
    face: k < 0.5 ? from.face : to.face,
    armFront: mixArm(from.armFront, to.armFront, k), armBack: mixArm(from.armBack, to.armBack, k),
    legFront: mixLeg(from.legFront, to.legFront, k), legBack: mixLeg(from.legBack, to.legBack, k),
  };
}

/** The pose at `time` between the keyframes, eased; before the first and after the last it holds. */
function sample(frames: readonly Keyframe[], time: number): Pose {
  const first = frames[0] as Keyframe;
  const last = frames.at(-1) as Keyframe;
  if (time <= first.at) return first.pose;
  if (time >= last.at) return last.pose;
  const index = frames.findIndex((frame) => frame.at > time);
  const [from, to] = [frames[index - 1] as Keyframe, frames[index] as Keyframe];
  return blendPose(from.pose, to.pose, smooth((time - from.at) / (to.at - from.at)));
}

/** How long one bounce of the cheer takes, in seconds. */
const CHEER_PERIOD = 0.8;

/**
 * Merlin's pose `t` seconds into a kind of pose. `throws` and `kicks` follow the release of the
 * scene (`RELEASE_AT`); the others are held, `cheers` bounces and `thinks` sways with the time.
 */
export function poseAt(kind: PoseKind, t: number): Pose {
  const time = Number.isFinite(t) ? Math.max(0, t) : 0;
  switch (kind) {
    case "throws":
      return sample(THROW, time);
    case "kicks":
      return sample(KICK, time);
    case "points":
      return stand({ armFront: { shoulder: 90, elbow: 4 }, armBack: { shoulder: -4, elbow: 6 } });
    case "cheers":
      return stand({
        face: "happy", rise: 3 * (1 - Math.cos((2 * Math.PI * time) / CHEER_PERIOD)),
        armFront: { shoulder: 160, elbow: 12 }, armBack: { shoulder: 150, elbow: 14 },
        legFront: { hip: 5, knee: 0 }, legBack: { hip: -5, knee: 0 },
      });
    case "thinks":
      return stand({ face: "thinking", head: -6 + 2 * Math.sin(time * 1.5), lean: 2, armFront: { shoulder: 40, elbow: 120 }, armBack: { shoulder: 10, elbow: 10 } });
    case "stands":
      return stand();
  }
}

// ---------------------------------------------------------------- where the ball is

export interface Anchor {
  /** In m, from the middle of the soles: in front of the figure. */
  readonly forward: number;
  /** In m above the ground. */
  readonly height: number;
}

/** Where the ball is let go (the hand of the throw) or struck (the toe of the kick), at the release; `null` for a pose without a ball. */
export function anchorOf(kind: PoseKind): Anchor | null {
  if (kind !== "throws" && kind !== "kicks") return null;
  const joints = jointsOf(poseAt(kind, RELEASE_AT));
  const point = kind === "throws" ? joints.handFront : joints.toeFront;
  return { forward: point.x / 100, height: -point.y / 100 };
}
