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

/** The whole numbers to label on an axis from `min` to `max`, without 0, thinned to at most about `maxTicks`. */
export function axisTicks(min: number, max: number, maxTicks = 12): number[] {
  let step = 1;
  while ((max - min) / step > maxTicks) step += 1;
  const ticks: number[] = [];
  for (let value = Math.ceil(min / step) * step; value <= max; value += step) if (value !== 0) ticks.push(value);
  return ticks;
}
