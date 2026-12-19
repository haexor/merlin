/**
 * Merlin in 3D (FR-045): a small, round, cheerful wizard built from soft shapes, moved by the same
 * `Pose` as the flat figure and by the little things he does by himself (`idle.ts`). It is made of
 * the groups of the flat drawing (`PUPPET_PARTS`) so the two stay one figure: a pose changes
 * both, the hands and feet are where `jointsOf` puts them, the staff is let go of when the back hand
 * rises (`holdsStaff`).
 *
 * Style: a big head on a round body, big glossy eyes, rosy cheeks, a fluffy beard, a hat with a bent
 * tip. Soft light in three steps and an ink outline, no hard realism. The look is inspired by
 * friendly learning mascots; it copies no existing figure.
 *
 * Units: centimetres, y up, feet at 0, looking towards +x, the viewer on the +z side.
 */
import {
  CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry, Vector3, Object3D, type MeshBasicMaterial,
} from "three";
import { holdsStaff, jointsOf, poseAt, type Face, type Pose } from "../scene/puppet";
import { STILL, type Idle } from "./idle";
import type { Palette } from "./palette";
import { egg, makeArm, makeKit, makeLeg, rod, solid, up, type Kit } from "./parts";

const rad = (degrees: number): number => (degrees * Math.PI) / 180;
/** 0 for an arm that hangs, 1 for an arm that is raised high: raised arms stand out to the sides, so they do not cover the face. */
const raised = (angle: number): number => Math.min(1, Math.max(0, (angle - 60) / 100));

/** The radius of the head in its own space, and how much bigger than a real head it is drawn: a big head is what makes a figure cute. */
export const HEAD = 25;
export const HEAD_SCALE = 1.3;
/** How far the arms sit out from the middle of the body, and the legs. */
const SHOULDER_Z = 27;
/** How far the hands and elbows stand out from the body at the sides, in cm: the back arm holds the staff a little way out, so it is not hidden behind the robe. */
const SPREAD = { backElbow: 9, backHand: 17, frontElbow: 3, frontHand: 8 } as const;
const HIP_Z = 11;
/** Where the face sits on the head, in cm. */
const EYE = { x: 21.6, y: 3, z: 9.5 } as const;

interface FaceLook {
  readonly eyes: "open" | "happy";
  readonly mouth: "smile" | "open" | "flat" | "o";
  /** Per brow (front, back): height in cm and tilt in radians (positive: the inner end is low). */
  readonly brows: readonly [readonly [number, number], readonly [number, number]];
  readonly cheeks: number;
  /** How high the eyes look, in cm. */
  readonly gaze: number;
  readonly eyeHeight: number;
}

const LOOKS: Record<Face, FaceLook> = {
  calm: { eyes: "open", mouth: "smile", brows: [[0, 0.08], [0, 0.08]], cheeks: 1, gaze: 0, eyeHeight: 1 },
  happy: { eyes: "happy", mouth: "open", brows: [[1.6, -0.2], [1.6, -0.2]], cheeks: 1.3, gaze: 0, eyeHeight: 1 },
  focus: { eyes: "open", mouth: "flat", brows: [[-0.4, 0.4], [-0.4, 0.4]], cheeks: 0.9, gaze: 0, eyeHeight: 0.85 },
  thinking: { eyes: "open", mouth: "o", brows: [[2.6, -0.25], [-0.6, 0.3]], cheeks: 1, gaze: 1.6, eyeHeight: 1 },
};

export interface Figure {
  readonly group: Group;
  /** The measured points, for a test: the hands and the ankles, in the space of the figure. */
  readonly marks: { readonly handFront: Object3D; readonly handBack: Object3D; readonly ankleFront: Object3D; readonly ankleBack: Object3D };
  apply(pose: Pose, idle?: Idle): void;
  /** Whether Merlin carries his staff at all (he still lets go of it where the pose needs both hands). */
  setStaff(on: boolean): void;
  dispose(): void;
}

function star(points: number, outer: number, inner: number): Shape {
  const shape = new Shape();
  for (let i = 0; i < points * 2; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / points;
    const radius = i % 2 === 0 ? outer : inner;
    const [x, y] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const named = <T extends Object3D>(object: T, name: string): T => ((object.name = name), object);
const at = <T extends Object3D>(object: T, x: number, y: number, z: number): T => (object.position.set(x, y, z), object);

interface Head {
  readonly group: Group;
  readonly hatTip: Group;
  readonly eyesOpen: Group;
  readonly eyesHappy: Group;
  readonly mouths: Record<FaceLook["mouth"], Object3D>;
  readonly brows: readonly [Object3D, Object3D];
  readonly cheeks: readonly [Object3D, Object3D];
}

function makeFace(kit: Kit): { group: Group; eyesOpen: Group; eyesHappy: Group; mouths: Head["mouths"]; brows: Head["brows"]; cheeks: Head["cheeks"] } {
  const { palette } = kit;
  const ink = kit.flat(palette.ink);
  const shine = kit.flat(palette.beard);
  const group = named(new Group(), "face");

  const eyesOpen = at(new Group(), EYE.x, EYE.y, 0);
  const eyesHappy = at(new Group(), EYE.x, EYE.y, 0);
  for (const side of [1, -1]) {
    const eye = new Mesh(new SphereGeometry(1, 20, 14).scale(3.4, 6.4, 5.2), ink);
    at(eye, 0, 0, side * EYE.z);
    const [big, small] = [new Mesh(new SphereGeometry(1.9, 12, 8), shine), new Mesh(new SphereGeometry(1, 10, 6), shine)];
    at(big, 2.6, 2.6, side * (EYE.z - 1.6));
    at(small, 2.8, -2.6, side * (EYE.z + 1.2));
    eyesOpen.add(eye, big, small);
    kit.owned.push(eye.geometry, big.geometry, small.geometry);
    // The happy eye: an arch, like a closed, laughing eye.
    const arch = new Mesh(new TorusGeometry(4.6, 1.15, 8, 20, Math.PI), ink);
    arch.rotation.y = Math.PI / 2;
    at(arch, 0.4, -1.5, side * EYE.z);
    eyesHappy.add(arch);
    kit.owned.push(arch.geometry);
  }
  group.add(eyesOpen, eyesHappy);

  const nose = at(egg(kit, palette["skin-dark"], 4.6, 4.2, 4.6, "fine"), 24.2, -2, 0);
  const brows = [1, -1].map((side) => {
    const brow = rod(kit, palette.beard, 1.9, "fine");
    brow.scale.set(1, 8.5, 1);
    brow.rotation.x = Math.PI / 2;
    const holder = at(new Group(), 20.8, 12, side * EYE.z);
    holder.add(brow);
    return holder;
  }) as [Group, Group];
  const cheek = (side: number): Mesh => {
    const mesh = new Mesh(new SphereGeometry(1, 16, 10).scale(1.2, 3.4, 4.6), kit.toon(palette.cheek));
    kit.owned.push(mesh.geometry);
    return at(mesh, 17.4, -5, side * 16.5);
  };
  const cheeks: Head["cheeks"] = [cheek(1), cheek(-1)];

  const mouths: Head["mouths"] = {
    smile: new Mesh(new TorusGeometry(3.1, 0.75, 8, 16, Math.PI), ink),
    open: new Group(),
    flat: new Mesh(new SphereGeometry(1, 10, 6).scale(0.8, 0.7, 3.2), ink),
    o: new Mesh(new TorusGeometry(1.9, 0.75, 8, 16), ink),
  };
  (mouths.smile as Mesh).rotation.set(0, Math.PI / 2, Math.PI);
  (mouths.o as Mesh).rotation.y = Math.PI / 2;
  const mouth = new Mesh(new SphereGeometry(1, 14, 10).scale(1.6, 3.2, 4.2), ink);
  const tongue = new Mesh(new SphereGeometry(1, 10, 8).scale(1, 1.6, 2.6), kit.flat(palette.cheek));
  at(tongue, 0.4, -1.7, 0);
  mouths.open.add(mouth, tongue);
  for (const object of Object.values(mouths)) group.add(at(object, 22.2, -10.4, 0));
  for (const mesh of [mouths.smile, mouths.flat, mouths.o, mouth, tongue]) kit.owned.push((mesh as Mesh).geometry);
  group.add(nose, ...brows, ...cheeks);
  return { group, eyesOpen, eyesHappy, mouths, brows, cheeks };
}

function makeBeard(kit: Kit): Group {
  const { beard } = kit.palette;
  const group = named(new Group(), "beard");
  const tuft = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => group.add(at(egg(kit, beard, rx, ry, rz), x, y, z));
  tuft(14, -20, 0, 11, 11, 13); // the chin
  tuft(11, -10, 15, 8, 9, 8); // the cheeks
  tuft(11, -10, -15, 8, 9, 8);
  tuft(15, -33, 0, 11, 11, 12); // the long, soft tail, one tuft below the other
  tuft(15, -46, 0, 9.5, 10, 10);
  tuft(14, -58, 0, 6.5, 8, 6.5);
  for (const side of [1, -1]) group.add(at(egg(kit, beard, 6.4, 3.4, 6, "fine"), 22.2, -6.6, side * 5.4)); // the moustache
  return group;
}

function makeHat(kit: Kit): { group: Group; tip: Group } {
  const { robe, gold } = kit.palette;
  const group = named(at(new Group(), -3, 17, 0), "hat");
  group.rotation.z = 0.2;
  group.add(at(solid(kit, new CylinderGeometry(33, 33, 3.4, 40), robe), 0, 0, 0));
  group.add(at(solid(kit, new CylinderGeometry(3.5, 21, 38, 32), robe), 0, 20.7, 0));
  group.add(at(solid(kit, new CylinderGeometry(20, 21.6, 5, 32), gold, "fine"), 0, 5.5, 0));
  const tip = at(new Group(), 0, 39.4, 0);
  tip.rotation.z = 0.95;
  tip.add(at(solid(kit, new CylinderGeometry(0.6, 3.8, 17, 20), robe), 0, 7.5, 0));
  group.add(tip);
  const emblem = solid(kit, new ExtrudeGeometry(star(5, 7, 3), { depth: 1.4, bevelEnabled: false }), gold, "fine");
  emblem.rotation.set(0, Math.PI / 2, 0.42, "ZYX");
  group.add(at(emblem, 15.2, 18, 0));
  return { group, tip };
}

function makeHead(kit: Kit): Head {
  const group = new Group();
  group.add(solid(kit, new SphereGeometry(HEAD, 40, 28), kit.palette.skin));
  const face = makeFace(kit);
  const hat = makeHat(kit);
  group.add(face.group, makeBeard(kit), hat.group);
  return { group, hatTip: hat.tip, eyesOpen: face.eyesOpen, eyesHappy: face.eyesHappy, mouths: face.mouths, brows: face.brows, cheeks: face.cheeks };
}

function makeStaff(kit: Kit): { group: Group; orb: Object3D; glow: Mesh } {
  const { wood, gold } = kit.palette;
  const group = named(new Group(), "staff");
  const pole = rod(kit, wood, 2.8);
  pole.scale.set(1, 172, 1);
  group.add(at(pole, 0, 86, 0));
  const orb = at(egg(kit, gold, 8.5, 8.5, 8.5), 0, 178, 0);
  const glow = new Mesh(new SphereGeometry(13, 20, 14), kit.flat(gold));
  Object.assign(glow.material, { transparent: true, opacity: 0.25, depthWrite: false });
  kit.owned.push(glow.geometry);
  glow.position.copy(orb.position);
  group.add(orb, glow, at(new Mesh(new TorusGeometry(5.5, 1.5, 8, 20).rotateX(Math.PI / 2), kit.toon(wood)), 0, 168, 0));
  return { group, orb, glow };
}

export function createFigure(palette: Palette): Figure {
  const kit = makeKit(palette);
  const root = named(new Group(), "merlin");

  const armBack = makeArm(kit, { sleeve: palette["robe-dark"], hand: palette.skin, cuff: palette.gold });
  const armFront = makeArm(kit, { sleeve: palette.robe, hand: palette.skin, cuff: palette.gold });
  const legBack = makeLeg(kit, { leg: palette["robe-dark"], boot: palette.wood, rim: palette.gold });
  const legFront = makeLeg(kit, { leg: palette["robe-dark"], boot: palette.wood, rim: palette.gold });
  const staff = makeStaff(kit);
  const head = makeHead(kit);
  head.group.scale.setScalar(HEAD_SCALE);

  const body = egg(kit, palette.robe, 21, 32, 25);
  const belt = solid(kit, new TorusGeometry(1, 0.11, 8, 40).rotateX(Math.PI / 2).scale(21.6, 1, 25.6), palette.gold, "fine");
  at(belt, 0, -10, 0);
  const buckle = at(solid(kit, new CylinderGeometry(3.6, 3.6, 3, 4), palette.gold, "fine"), 22, -10, 0);
  buckle.rotation.z = Math.PI / 2;
  body.add(belt, buckle);
  const skirt = solid(kit, new CylinderGeometry(23, 36, 62, 40, 1, true), palette.robe, "strong", true);
  const hem = solid(kit, new TorusGeometry(1, 0.06, 8, 48).rotateX(Math.PI / 2).scale(36, 1, 36), palette.gold, "fine");
  at(hem, 0, -31, 0);
  skirt.add(hem);

  named(armBack.group, "arm-back");
  named(armFront.group, "arm-front");
  named(legBack.group, "leg-back");
  named(legFront.group, "leg-front");
  const robe = named(new Group(), "robe");
  robe.add(body, skirt);
  // The groups carry the names of the flat drawing (`PUPPET_PARTS`); the head holds beard, face and hat, so they turn with it.
  root.add(staff.group, armBack.group, legBack.group, robe, legFront.group, head.group, armFront.group);

  const marks = { handFront: armFront.hand, handBack: armBack.hand, ankleFront: named(new Object3D(), "ankle-front"), ankleBack: named(new Object3D(), "ankle-back") };
  root.add(marks.ankleFront, marks.ankleBack);
  let carries = true;

  const apply = (pose: Pose, idle: Idle = STILL): void => {
    const j = jointsOf(pose);
    const shoulder = up(j.shoulder);
    const hip = up(j.hip);
    const lean = rad(pose.lean);

    const [liftBack, liftFront] = [raised(pose.armBack.shoulder + pose.lean), raised(pose.armFront.shoulder + pose.lean)];
    const backHandZ = -SHOULDER_Z - SPREAD.backHand - 16 * liftBack;
    armBack.place([up(j.shoulder, -SHOULDER_Z), up(j.elbowBack, -SHOULDER_Z - SPREAD.backElbow - 8 * liftBack), up(j.handBack, backHandZ)]);
    armFront.place([up(j.shoulder, SHOULDER_Z), up(j.elbowFront, SHOULDER_Z + SPREAD.frontElbow + 8 * liftFront), up(j.handFront, SHOULDER_Z + SPREAD.frontHand + 16 * liftFront)]);
    legBack.place([up(j.hip, -HIP_Z), up(j.kneeBack, -HIP_Z), up(j.ankleBack, -HIP_Z), up(j.toeBack, -HIP_Z)]);
    legFront.place([up(j.hip, HIP_Z), up(j.kneeFront, HIP_Z), up(j.ankleFront, HIP_Z), up(j.toeFront, HIP_Z)]);
    marks.ankleFront.position.copy(up(j.ankleFront, HIP_Z));
    marks.ankleBack.position.copy(up(j.ankleBack, -HIP_Z));

    body.position.copy(hip).lerp(shoulder, 0.5);
    body.rotation.z = -lean;
    const breath = 1 + 0.02 * idle.breathe;
    body.scale.set(breath, breath, breath);
    skirt.position.set(hip.x, hip.y - 20, 0);
    skirt.rotation.z = -lean * 0.5;

    const neck = HEAD * HEAD_SCALE + 3;
    head.group.position.copy(shoulder).add(new Vector3(Math.sin(lean) * neck, Math.cos(lean) * neck, 0));
    head.group.rotation.set(0, idle.sway * 2, -(lean + rad(pose.head)) + idle.sway);
    head.hatTip.rotation.z = 0.95 + idle.hat;

    const look = LOOKS[pose.face];
    head.eyesOpen.visible = look.eyes === "open";
    head.eyesHappy.visible = look.eyes === "happy";
    head.eyesOpen.position.y = EYE.y + look.gaze;
    head.eyesOpen.scale.y = Math.max(0.08, 1 - 0.92 * idle.blink) * look.eyeHeight;
    for (const [name, object] of Object.entries(head.mouths)) object.visible = name === look.mouth;
    [0, 1].forEach((i) => {
      const [height, tilt] = look.brows[i] as readonly [number, number];
      const brow = head.brows[i] as Object3D;
      brow.position.y = 12 + height;
      brow.rotation.x = i === 0 ? -tilt : tilt;
      (head.cheeks[i] as Object3D).scale.setScalar(look.cheeks);
    });

    const handBack = up(j.handBack, backHandZ);
    staff.group.visible = carries && holdsStaff(pose);
    staff.group.position.set(handBack.x + 2, handBack.y - 70, handBack.z);
    staff.orb.scale.setScalar(1 + 0.08 * idle.glow);
    (staff.glow.material as MeshBasicMaterial).opacity = 0.12 + 0.3 * idle.glow;
    root.position.y = 0.4 * idle.breathe;
  };
  apply(poseAt("stands", 0));

  return {
    group: root,
    marks,
    apply,
    setStaff: (on) => { carries = on; },
    dispose: () => {
      for (const item of kit.owned) item.dispose();
    },
  };
}
