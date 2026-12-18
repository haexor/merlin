/**
 * The pictures of the examples a unit starts from (FR-049): a thrown ball, a jet of water, a half
 * pipe. Each is a small picture of its own, and in each the curve the unit is about is drawn
 * through the thing, so the student sees what they have in common and where they differ: the ball
 * and the jet fly in an arch (open downwards), the half pipe is a hollow (open upwards). Pure
 * geometry in the units of a small picture; `ArcExamples.vue` draws what it gets here.
 */
export const ARC_ITEMS = ["ball", "jet", "halfpipe"] as const;
export type ArcItem = (typeof ARC_ITEMS)[number];

/** The size of one small picture, in its own units. */
export const PANEL = { width: 200, height: 140 } as const;
/** The ground line, and the highest and lowest point of an arch or a hollow, in the units of the picture. */
export const GROUND = 120;
export const TOP = 24;
export const LEFT = 22;
export const RIGHT = 178;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Whether the curve opens downwards (an arch of flight) or upwards (a hollow). */
export const opensDownwards = (item: ArcItem): boolean => item !== "halfpipe";

/** The point of the curve at `t` from 0 (left) to 1 (right). The arch rises from the ground to the top and falls again; the hollow is its mirror image. */
export function curveAt(item: ArcItem, t: number): Point {
  const x = LEFT + (RIGHT - LEFT) * t;
  const u = 2 * t - 1;
  const height = GROUND - TOP;
  // A parabola in both cases, with y counted downwards in the picture: the arch is y = ground - height * (1 - u^2), the hollow y = ground - height * u^2.
  return { x, y: opensDownwards(item) ? GROUND - height * (1 - u * u) : GROUND - height * u * u };
}

/** The curve as points from the left to the right end. */
export const curveOf = (item: ArcItem, points = 41): Point[] => Array.from({ length: points }, (_unused, index) => curveAt(item, index / (points - 1)));

/** The path of the curve as an SVG path. */
export const pathOf = (points: readonly Point[]): string => points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");

/** The slope of the curve at `t` as an angle in degrees, for a thing that rides on it (a skateboard). */
export function angleAt(item: ArcItem, t: number): number {
  const before = curveAt(item, Math.max(0, t - 0.01));
  const after = curveAt(item, Math.min(1, t + 0.01));
  return (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
}

/** Where the dots of the trail of the ball and the drops of the jet lie: along the first part of the arch. */
export const dotsOf = (item: ArcItem, count: number, upTo: number): Point[] => Array.from({ length: count }, (_unused, index) => curveAt(item, (upTo * (index + 1)) / count));
