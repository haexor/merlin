/**
 * The parabola of the unit "Normalparabel verschieben", computed from its parameters (research.md R5,
 * FR-003). The form is y = a·(x − h)² + k with the vertex S(h | k). The students' notation writes the
 * shift as y = (x + d)² + e with S(−d | e); `parabola({ d, e })` takes that form. The numbers are
 * those of whole and half steps, which a double holds exactly, so vertex, shift and points are exact.
 * Only the zeros of a non-square radicand are approximate.
 */

export interface Parabola {
  readonly a: number;
  /** The x of the vertex. */
  readonly h: number;
  /** The y of the vertex. */
  readonly k: number;
  readonly opens: "up" | "down";
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** From the vertex form `a(x − h)² + k`, or from the students' form `(x + d)² + e` (then a = 1, h = −d, k = e). */
export function parabola(parameters: { a: number; h: number; k: number } | { d: number; e: number }): Parabola {
  const { a, h, k } = "d" in parameters ? { a: 1, h: 0 - parameters.d, k: parameters.e } : parameters;
  if (a === 0) throw new RangeError("the factor a must not be 0: that is a line, not a parabola");
  return { a, h, k, opens: a > 0 ? "up" : "down" };
}

export const vertexOf = (p: Parabola): Point => ({ x: p.h, y: p.k });

export const valueAt = (p: Parabola, x: number): number => p.a * (x - p.h) ** 2 + p.k;

export const pointOf = (p: Parabola, x: number): Point => ({ x, y: valueAt(p, x) });

export type Zeros =
  | { readonly kind: "none"; readonly xs: readonly [] }
  | { readonly kind: "one"; readonly xs: readonly [number] }
  /** `radicand` is −k/a: the zeros are h ± √radicand. */
  | { readonly kind: "two"; readonly xs: readonly [number, number]; readonly radicand: number };

/** Where the parabola meets the x-axis: a(x − h)² + k = 0 means (x − h)² = −k/a. */
export function zerosOf(p: Parabola): Zeros {
  const radicand = -p.k / p.a;
  if (radicand < 0) return { kind: "none", xs: [] };
  if (radicand === 0) return { kind: "one", xs: [p.h] };
  const root = Math.sqrt(radicand);
  return { kind: "two", xs: [p.h - root, p.h + root], radicand };
}

export interface PlotWindow {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
}

/** The points of the curve in a window, from left to right, with the vertex among them when it is inside. */
export function plotPoints(p: Parabola, window: PlotWindow, step: number): Point[] {
  if (!(step > 0)) throw new RangeError("the step must be positive");
  const xs: number[] = [];
  for (let index = 0; window.xMin + index * step <= window.xMax; index++) xs.push(window.xMin + index * step);
  if (p.h >= window.xMin && p.h <= window.xMax && !xs.includes(p.h)) xs.push(p.h);
  return xs
    .sort((left, right) => left - right)
    .map((x) => pointOf(p, x))
    .filter((point) => point.y >= window.yMin && point.y <= window.yMax);
}

export interface Deviation {
  /** How far the result lies from the prediction, per axis (result minus prediction). */
  readonly dx: number;
  readonly dy: number;
  readonly matches: boolean;
  /** The prediction has the right number with the wrong sign: the usual confusion (a zero has no sign). */
  readonly mirroredX: boolean;
  readonly mirroredY: boolean;
}

/** The difference between where a student put the vertex and where it is. */
export function deviation(prediction: Point, actual: Point): Deviation {
  const [dx, dy] = [actual.x - prediction.x, actual.y - prediction.y];
  return {
    dx,
    dy,
    matches: dx === 0 && dy === 0,
    mirroredX: actual.x !== 0 && prediction.x === -actual.x,
    mirroredY: actual.y !== 0 && prediction.y === -actual.y,
  };
}

export type Direction = "left" | "right" | "up" | "down";
export interface Shift {
  readonly direction: Direction;
  readonly by: number;
}

/** The shift of the normal parabola that leads to this vertex, in words; `null` for an axis with no shift. */
export function describeShift(vertex: Point): { horizontal: Shift | null; vertical: Shift | null } {
  return {
    horizontal: vertex.x === 0 ? null : { direction: vertex.x < 0 ? "left" : "right", by: Math.abs(vertex.x) },
    vertical: vertex.y === 0 ? null : { direction: vertex.y < 0 ? "down" : "up", by: Math.abs(vertex.y) },
  };
}
