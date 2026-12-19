/**
 * The building blocks of the 3D figure (FR-045): soft toon materials, the ink outline that gives the
 * figure its drawn, friendly look, and the limbs. Everything here is plain three.js without a
 * renderer, so the figure can be built and measured in a test without a browser.
 *
 * Units: centimetres, y up, the figure looks towards +x. The 2D pose of `app/lib/scene/puppet.ts`
 * (y down) is turned over where it is read: `up(point)` is the only place that does it.
 */
import {
  BackSide, Color, CylinderGeometry, DataTexture, DoubleSide, FrontSide, Group, Mesh, MeshBasicMaterial, MeshToonMaterial, NearestFilter,
  Quaternion, RedFormat, ShaderMaterial, SphereGeometry, Vector3, type BufferGeometry, type Material, type Object3D,
} from "three";
import type { Point } from "../scene/puppet";
import type { Palette } from "./palette";

/** A point of the 2D pose, in the space of the figure: the same x, y turned upwards, at depth `z`. */
export const up = (point: Point, z = 0): Vector3 => new Vector3(point.x, -point.y, z);

/** Thickness of the outline in cm: strong for the big shapes, fine for small details. */
export const LINE = { strong: 1.25, fine: 0.55 } as const;

export interface Kit {
  readonly palette: Palette;
  /** Anything that has to be let go of when the figure is thrown away. */
  readonly owned: { dispose(): void }[];
  readonly toon: (color: string, double?: boolean) => MeshToonMaterial;
  readonly flat: (color: string) => MeshBasicMaterial;
  readonly line: (weight: keyof typeof LINE) => ShaderMaterial;
}

const OUTLINE_VERTEX = "uniform float thickness; void main() { vec3 p = position + normal * thickness; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }";
const OUTLINE_FRAGMENT = "uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.0); }";

/** The materials of one figure, from the colours of the roles. */
export function makeKit(palette: Palette): Kit {
  const owned: { dispose(): void }[] = [];
  // Three steps of light, no blend between them: the toon look.
  const steps = new DataTexture(new Uint8Array([105, 175, 255]), 3, 1, RedFormat);
  steps.minFilter = NearestFilter;
  steps.magFilter = NearestFilter;
  steps.needsUpdate = true;
  owned.push(steps);
  const keep = <T extends { dispose(): void }>(item: T): T => (owned.push(item), item);
  const lines = new Map<keyof typeof LINE, ShaderMaterial>();
  return {
    palette,
    owned,
    toon: (color, double = false) => keep(new MeshToonMaterial({ color: new Color(color), gradientMap: steps, side: double ? DoubleSide : FrontSide })),
    flat: (color) => keep(new MeshBasicMaterial({ color: new Color(color) })),
    line: (weight) => {
      const known = lines.get(weight);
      if (known) return known;
      const made = keep(new ShaderMaterial({ uniforms: { thickness: { value: LINE[weight] }, ink: { value: new Color(palette.ink) } }, vertexShader: OUTLINE_VERTEX, fragmentShader: OUTLINE_FRAGMENT, side: BackSide }));
      lines.set(weight, made);
      return made;
    },
  };
}

/** A solid shape with its outline: the outline is the same shape again, turned inside out and pushed outwards along its normals. */
export function solid(kit: Kit, geometry: BufferGeometry, color: string, weight: keyof typeof LINE | null = "strong", double = false): Mesh {
  kit.owned.push(geometry);
  const mesh = new Mesh(geometry, kit.toon(color, double));
  if (weight) mesh.add(new Mesh(geometry, kit.line(weight)));
  return mesh;
}

/** A ball, pulled into an egg: the size is part of the shape, so the outline keeps an even width. */
export const egg = (kit: Kit, color: string, rx: number, ry: number, rz: number, weight: keyof typeof LINE | null = "strong"): Mesh =>
  solid(kit, new SphereGeometry(1, 28, 18).scale(rx, ry, rz), color, weight);

const Y = new Vector3(0, 1, 0);
const along = new Vector3();

/** Lay a rod of length 1 along the way from `from` to `to`: its middle in between, stretched to the length. */
export function lay(rod: Object3D, from: Vector3, to: Vector3): void {
  along.subVectors(to, from);
  const length = along.length();
  rod.position.copy(from).add(to).multiplyScalar(0.5);
  rod.scale.set(1, Math.max(length, 1e-6), 1);
  if (length > 1e-6) rod.quaternion.copy(new Quaternion().setFromUnitVectors(Y, along.normalize()));
}

/** A rod of the given radius and length 1 (open: the balls at the joints close it). */
export const rod = (kit: Kit, color: string, radius: number, weight: keyof typeof LINE | null = "strong"): Mesh =>
  solid(kit, new CylinderGeometry(radius, radius, 1, 20, 1, true), color, weight, true);

export interface Limb {
  readonly group: Group;
  /** The joints, from the root to the tip. */
  place(joints: readonly Vector3[]): void;
}

export interface ArmLook { readonly sleeve: string; readonly hand: string; readonly cuff: string }

/** An arm: sleeve in two rods and a round elbow, a golden cuff and a round hand. */
export function makeArm(kit: Kit, look: ArmLook): Limb & { readonly hand: Mesh } {
  const group = new Group();
  const [upper, lower] = [rod(kit, look.sleeve, 7.6), rod(kit, look.sleeve, 7)];
  const [shoulder, elbow] = [egg(kit, look.sleeve, 8.4, 8.4, 8.4), egg(kit, look.sleeve, 7.3, 7.3, 7.3)];
  const cuff = rod(kit, look.cuff, 7.9, "fine");
  const hand = egg(kit, look.hand, 8.4, 8.4, 8.4);
  group.add(upper, lower, shoulder, elbow, cuff, hand);
  const toward = new Vector3();
  return {
    group,
    hand,
    place([root, middle, tip]) {
      if (!root || !middle || !tip) return;
      lay(upper, root, middle);
      lay(lower, middle, tip);
      shoulder.position.copy(root);
      elbow.position.copy(middle);
      toward.subVectors(tip, middle).normalize();
      lay(cuff, tip.clone().addScaledVector(toward, -10), tip.clone().addScaledVector(toward, -5));
      hand.position.copy(tip).addScaledVector(toward, -3);
    },
  };
}

export interface LegLook { readonly leg: string; readonly boot: string; readonly rim: string }

/** A leg: thigh and shank in two rods, a round knee, a boot with a golden rim and a round, pointed foot. */
export function makeLeg(kit: Kit, look: LegLook): Limb {
  const group = new Group();
  const [thigh, shank] = [rod(kit, look.leg, 9.4), rod(kit, look.leg, 8.4)];
  const knee = egg(kit, look.leg, 8.8, 8.8, 8.8);
  const shaft = rod(kit, look.boot, 10);
  const rim = rod(kit, look.rim, 10.6, "fine");
  const foot = egg(kit, look.boot, 15, 8, 10.5);
  group.add(thigh, shank, knee, shaft, rim, foot);
  const toward = new Vector3();
  return {
    group,
    place([hip, kneeAt, ankle, toe]) {
      if (!hip || !kneeAt || !ankle || !toe) return;
      lay(thigh, hip, kneeAt);
      lay(shank, kneeAt, ankle);
      knee.position.copy(kneeAt);
      toward.subVectors(kneeAt, ankle).normalize();
      lay(shaft, ankle.clone().addScaledVector(toward, 1), ankle.clone().addScaledVector(toward, 15));
      lay(rim, ankle.clone().addScaledVector(toward, 14), ankle.clone().addScaledVector(toward, 16));
      // The foot reaches from the heel to past the toe and lies on the sole: it is lifted by its own half height.
      const [heel, tip] = [ankle.clone().addScaledVector(new Vector3(-1, 0, 0), 2), toe];
      foot.position.copy(heel).add(tip).multiplyScalar(0.5).add(new Vector3(0, 7, 0));
      foot.rotation.z = Math.atan2(tip.y - heel.y, tip.x - heel.x);
    },
  };
}

export type { Material };
