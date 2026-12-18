/**
 * The stage of a scene: from the world (x to the right, y upwards, in the units of the scene) to the
 * picture (y downwards), with one scale for both axes so a circle stays a circle. The contract keeps
 * the proportions (`contract.ts`). Pure; `SceneStage.vue` draws what it gets here.
 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Stage {
  /** The picture, in its own units. */
  readonly width: number;
  readonly height: number;
  readonly world: { readonly xMin: number; readonly xMax: number; readonly yMin: number; readonly yMax: number };
  readonly axes: boolean;
}

const rounded = (value: number): number => Math.round(value * 100) / 100 + 0;

/** Picture units to a unit of the world. */
export const scaleOf = ({ width, world }: Stage): number => width / (world.xMax - world.xMin);

/** A point of the world in the coordinates of the picture. */
export function project(stage: Stage, point: Point): Point {
  const scale = scaleOf(stage);
  return { x: rounded((point.x - stage.world.xMin) * scale), y: rounded((stage.world.yMax - point.y) * scale) };
}

/** A path through the points, in the picture; empty for no points. */
export function linePath(stage: Stage, points: readonly Point[]): string {
  return points
    .map((point, index) => {
      const at = project(stage, point);
      return `${index === 0 ? "M" : "L"} ${at.x} ${at.y}`;
    })
    .join(" ");
}

/** The steps an axis is labelled in: 1, 2, 5, 10, 20, 50, ... (DESIGN.md section 12). */
const NICE_STEPS = [1, 2, 5, 10, 20, 50, 100] as const;

/** The step of the labels on an axis from `min` to `max`: the smallest of 1, 2, 5, 10, ... that gives at most `maxTicks` labels. */
export function tickStep(min: number, max: number, maxTicks: number): number {
  return NICE_STEPS.find((step) => (max - min) / step <= maxTicks) ?? NICE_STEPS[NICE_STEPS.length - 1]!;
}

/** The numbers to label on an axis from `min` to `max`, without 0, in steps of 1, 2, 5 or 10, at most about `maxTicks`. */
export function axisTicks(min: number, max: number, maxTicks = 12): number[] {
  const step = tickStep(min, max, maxTicks);
  const ticks: number[] = [];
  for (let value = Math.ceil(min / step) * step; value <= max; value += step) if (value !== 0) ticks.push(value);
  return ticks;
}

/** What a picture has to show, in the world: the part with the content, before any margin. */
export interface Box {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
}

export interface Fit {
  /** Margin at the sides, as a part of the width of the box. */
  readonly margin: number;
  /** The lowest and the highest the picture may be, as a part of its width. */
  readonly minRatio: number;
  readonly maxRatio: number;
}

/**
 * The stage that fits a box of the world and fills the picture with it (DESIGN.md section 12): the
 * picture is as wide as asked and as high as the box needs, within the limits of `fit`; the ground
 * has room below the zero line. A box that is too flat gets room above, a box that is too tall gets
 * room at the sides, and the scale stays the same in both directions.
 */
export function fitStage(box: Box, width: number, fit: Fit, axes: boolean): Stage {
  const boxWidth = box.xMax - box.xMin;
  const boxHeight = box.yMax - box.yMin;
  let xMin = box.xMin - boxWidth * fit.margin;
  let xMax = box.xMax + boxWidth * fit.margin;
  const yMin = box.yMin - boxHeight * 0.12;
  let yMax = box.yMax + boxHeight * 0.06;
  const ratio = (yMax - yMin) / (xMax - xMin);
  if (ratio < fit.minRatio) yMax = yMin + fit.minRatio * (xMax - xMin);
  if (ratio > fit.maxRatio) {
    const wanted = (yMax - yMin) / fit.maxRatio;
    const extra = (wanted - (xMax - xMin)) / 2;
    xMin -= extra;
    xMax += extra;
  }
  const height = Math.round((width * (yMax - yMin)) / (xMax - xMin));
  return { width, height, world: { xMin, xMax, yMin, yMax }, axes };
}
