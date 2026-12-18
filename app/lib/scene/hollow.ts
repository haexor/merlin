/**
 * The picture of a hollow (a half pipe, a valley) in the coordinate system: one or more hollows, each
 * the normal parabola shifted to y = (x - d)² + e, drawn from rim to rim. It is the picture a story of
 * a unit tells (FR-049): the student sees the thing the text talks about, with the axes of the topic.
 * Pure geometry; `HollowFigure.vue` draws what it gets here.
 */
import { axisTicks, fitStage, type Box, type Point, type Stage } from "./stage";

export type Setting = "halfpipe" | "valley";

/** Where the lowest point of one hollow lies: it is the normal parabola shifted by `d` to the right and `e` up. */
export interface Shift {
  readonly d: number;
  readonly e: number;
}

export interface HollowFigure {
  readonly kind: "hollow";
  readonly setting: Setting;
  readonly shifts: readonly Shift[];
}

/** How far a hollow reaches to each side of its lowest point, in units: the rim is `HALF_WIDTH² = 2.56` above it. */
export const HALF_WIDTH = 1.6;
/** The picture is cut to its content, like the scenes (DESIGN.md section 12). */
export const HOLLOW_FIT = { margin: 0.12, minRatio: 0.4, maxRatio: 0.75 } as const;
export const HOLLOW_WIDTH = 640;

const rim = (shift: Shift): number => shift.e + HALF_WIDTH ** 2;

/** The part of the world that holds every hollow, and the origin, so the axes are always in the picture. */
export function contentOf(shifts: readonly Shift[]): Box {
  const xs = shifts.flatMap((shift) => [shift.d - HALF_WIDTH, shift.d + HALF_WIDTH, 0]);
  const ys = shifts.flatMap((shift) => [shift.e, rim(shift), 0]);
  return { xMin: Math.min(...xs), xMax: Math.max(...xs), yMin: Math.min(...ys), yMax: Math.max(...ys) };
}

export const stageOf = (figure: HollowFigure): Stage => fitStage(contentOf(figure.shifts), HOLLOW_WIDTH, HOLLOW_FIT, true);

/** The points of the hollow from the left rim to the right rim. */
export function curveOf(shift: Shift, points = 41): Point[] {
  return Array.from({ length: points }, (_unused, index) => {
    const x = shift.d - HALF_WIDTH + (2 * HALF_WIDTH * index) / (points - 1);
    return { x, y: (x - shift.d) ** 2 + shift.e };
  });
}

/** The point of the hollow where a ball lies on the left slope, half way up to the rim. */
export const ballOf = (shift: Shift): Point => {
  const x = shift.d - HALF_WIDTH * 0.7;
  return { x, y: (x - shift.d) ** 2 + shift.e };
};

/** Where a skateboarder stands on the left slope of the hollow, and how the board tilts to lie on it (degrees, clockwise in the picture). */
export function riderOf(shift: Shift): { point: Point; angleDeg: number } {
  const x = shift.d - HALF_WIDTH * 0.6;
  const slope = 2 * (x - shift.d);
  return { point: { x, y: (x - shift.d) ** 2 + shift.e }, angleDeg: (-Math.atan(slope) * 180) / Math.PI };
}

/** The lowest point of every hollow, as the text of an alternative to the picture: `S(0 | 0)`. */
export const verticesText = (figure: HollowFigure): string => figure.shifts.map((shift) => `S(${shift.d} | ${shift.e})`).join(", ");

/** The labels of the axes in the picture; used to check that the picture is not overloaded. */
export const labelsOf = (stage: Stage): { x: number[]; y: number[] } => ({
  x: axisTicks(stage.world.xMin, stage.world.xMax, 12),
  y: axisTicks(stage.world.yMin, stage.world.yMax, 8),
});
