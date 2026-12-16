/**
 * The picture of a parabola: from points of the plane to a path of the picture, and the numbers to
 * write at the axes. Pure; `ParabolaExplorer` draws what it gets here and decides no geometry itself.
 */
import type { Point } from "./model";

/** The part of the plane shown and the size of the picture (its own units, not pixels of the screen). */
export interface View {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
  readonly width: number;
  readonly height: number;
}

const rounded = (value: number): number => Math.round(value * 100) / 100 + 0;

/** A point of the plane in the coordinates of the picture: x to the right, y downwards. */
export function toSvg(point: Point, view: View): Point {
  return {
    x: rounded(((point.x - view.xMin) / (view.xMax - view.xMin)) * view.width),
    y: rounded(((view.yMax - point.y) / (view.yMax - view.yMin)) * view.height),
  };
}

/** A path through the points, from left to right; empty for no points. */
export function linePath(points: readonly Point[], view: View): string {
  return points
    .map((point, index) => {
      const at = toSvg(point, view);
      return `${index === 0 ? "M" : "L"} ${at.x} ${at.y}`;
    })
    .join(" ");
}

/** The whole numbers to label on an axis from `min` to `max`, without 0, thinned to at most about `maxTicks`. */
export function axisTicks(min: number, max: number, maxTicks = 12): number[] {
  let step = 1;
  while ((max - min) / step > maxTicks) step += 1;
  const ticks: number[] = [];
  for (let value = Math.ceil(min / step) * step; value <= max; value += step) if (value !== 0) ticks.push(value);
  return ticks;
}
