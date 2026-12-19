/**
 * The model of a throw or a kick, the scene "a throw becomes a parabola" (task T121). The truth is
 * physical: the height of release `h0`, the speed `v` and the angle `θ`, without air resistance and
 * with g = 9.81 m/s². From them come the path and the vertex form `y = a·(x − xs)² + ys` that the
 * units of the mathematics use, and the other way round: from the height of release, the highest
 * point and a target the throw that passes through it (`launchThrough`).
 *
 *   y(x) = h0 + x·tanθ − g·x² / (2·v²·cos²θ)      x(t) = v·cosθ·t      y(t) = h0 + v·sinθ·t − g·t²/2
 *   a = −g / (2·v²·cos²θ)      xs = v²·sinθ·cosθ / g      ys = h0 + v²·sin²θ / (2g)
 *
 * The ball is a disc: it has a radius, and the room it needs at a wall, at the crossbar and in the
 * ring is counted from it. Spin, wind and the bounce are not modelled; the scene says so.
 *
 * Pure functions, no Vue, no content. The only link to the mathematics is that a test holds the
 * path against `app/lib/parabola/model.ts`.
 */

import { RELEASE_AT } from "./puppet";

export { RELEASE_AT };

/** The acceleration of gravity in m/s². */
export const G = 9.81;
/** The release phase of the figure lasts this long to each side of `RELEASE_AT`. */
const RELEASE_WINDOW = 0.2;
/** The time between two points of the trail, in seconds. */
const TRAIL_STEP = 0.05;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The start: the height of release in m, the speed in m/s and the angle above the horizontal in degrees. */
export interface Launch {
  readonly h0: number;
  readonly v: number;
  readonly angleDeg: number;
}

export interface VertexForm {
  readonly a: number;
  /** The x of the vertex, the distance at which the ball is highest. */
  readonly xs: number;
  /** The y of the vertex, the height of the highest point. */
  readonly ys: number;
}

/**
 * What the ball has to get through. `side`: a vertical opening, as the goal seen from the side, from
 * `yLow` to `yHigh` at the distance `x`. `top`: a horizontal opening, as a ring, `width` across at
 * the height `yHigh`, entered from above. In the side view `width` of a `side` gate is the width
 * across the line of flight (the goal's 7.32 m), which the picture cannot show; it is not judged.
 */
export interface Gate {
  readonly x: number;
  readonly yLow: number;
  readonly yHigh: number;
  readonly width: number;
  readonly entry: "side" | "top";
}

/** A wall or a net: a barrier at the distance `x` that reaches up to `height`. */
export interface Obstacle {
  readonly x: number;
  readonly height: number;
}

export interface ThrowSetup {
  readonly launch: Launch;
  readonly gate: Gate;
  readonly obstacles: readonly Obstacle[];
  /** Half the width of the ball, in m. */
  readonly ballRadius: number;
}

export type Outcome = "hit" | "short" | "long" | "over" | "blocked";

/** How the flight ends: where, and after how many seconds of flight. */
export interface Verdict {
  readonly outcome: Outcome;
  readonly x: number;
  readonly y: number;
  readonly t: number;
}

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

// ---------------------------------------------------------------- the path

/** The height of the ball at the distance `x`. */
export function heightAt({ h0, v, angleDeg }: Launch, x: number): number {
  const theta = radians(angleDeg);
  return h0 + x * Math.tan(theta) - (G * x * x) / (2 * v * v * Math.cos(theta) ** 2);
}

/** The place of the ball `t` seconds after the release. */
export function positionAt({ h0, v, angleDeg }: Launch, t: number): Point {
  const theta = radians(angleDeg);
  return { x: v * Math.cos(theta) * t, y: h0 + v * Math.sin(theta) * t - (G * t * t) / 2 };
}

/** The path as `y = a·(x − xs)² + ys`, the form of the mathematics units. */
export function vertexForm({ h0, v, angleDeg }: Launch): VertexForm {
  const theta = radians(angleDeg);
  return {
    a: -G / (2 * v * v * Math.cos(theta) ** 2),
    xs: (v * v * Math.sin(theta) * Math.cos(theta)) / G,
    ys: h0 + (v * v * Math.sin(theta) ** 2) / (2 * G),
  };
}

/** The distance at which the ball is back on the ground: the zero of the parabola to the right of the vertex. */
export function landingDistance(launch: Launch): number {
  const { a, xs, ys } = vertexForm(launch);
  return xs + Math.sqrt(ys / -a);
}

/** The distance at which the ball is at `height` on its way down; `null` when it never gets that high. */
export function crossingDistance(launch: Launch, height: number): number | null {
  const { a, xs, ys } = vertexForm(launch);
  return height > ys ? null : xs + Math.sqrt((height - ys) / a);
}

// ---------------------------------------------------------------- the other way round

export interface ThroughInput {
  /** The height of release. */
  readonly h0: number;
  /** The height of the highest point. */
  readonly peak: number;
  /** The distance of the target. */
  readonly distance: number;
  /** The height of the target. */
  readonly targetHeight: number;
}

export interface ThroughSolution extends VertexForm {
  readonly launch: Launch;
}

/**
 * The throw that starts at `h0`, has its highest point at `peak` and passes through the target. From
 * `(d − xs)² / xs² = (ht − ys) / (h0 − ys)` comes `xs = d / (1 + √((ht − ys)/(h0 − ys)))` and
 * `a = (h0 − ys) / xs²`; the slope at the start `2·a·(0 − xs)` gives the angle and `a` the speed.
 * The other root of the equation would reach the target while the ball still climbs; it is not used.
 * `null` when there is none: the highest point must lie above the start and the target.
 */
export function launchThrough({ h0, peak, distance, targetHeight }: ThroughInput): ThroughSolution | null {
  if (![h0, peak, distance, targetHeight].every(Number.isFinite)) return null;
  if (!(distance > 0) || !(peak > h0) || !(peak > targetHeight)) return null;
  const xs = distance / (1 + Math.sqrt((targetHeight - peak) / (h0 - peak)));
  const a = (h0 - peak) / (xs * xs);
  const theta = Math.atan(2 * a * (0 - xs));
  const v = Math.sqrt(-G / (2 * a * Math.cos(theta) ** 2));
  return { a, xs, ys: peak, launch: { h0, v, angleDeg: (theta * 180) / Math.PI } };
}

// ---------------------------------------------------------------- hit and miss

/** How a flight ends: the first wall that is in the way, then the target, then the ground. */
export function judge({ launch, gate, obstacles, ballRadius }: ThrowSetup): Verdict {
  const speedX = launch.v * Math.cos(radians(launch.angleDeg));
  const ending = (outcome: Outcome, x: number, y: number): Verdict => ({ outcome, x, y, t: x / speedX });
  const land = landingDistance(launch);
  const gateX = gate.entry === "side" ? gate.x : crossingDistance(launch, gate.yHigh);
  const reach = Math.min(land, gateX ?? land);

  for (const wall of [...obstacles].sort((left, right) => left.x - right.x)) {
    if (wall.x <= 0 || wall.x >= reach) continue;
    const y = heightAt(launch, wall.x);
    if (y < wall.height + ballRadius) return ending("blocked", wall.x, y);
  }

  if (gateX === null || land < gateX) return ending("short", land, 0);
  if (gate.entry === "side") {
    const y = heightAt(launch, gate.x);
    if (y > gate.yHigh - ballRadius) return ending("over", gate.x, y);
    return ending(y < gate.yLow ? "short" : "hit", gate.x, y);
  }
  const room = Math.max(0, gate.width / 2 - ballRadius);
  if (gateX < gate.x - room) return ending("short", gateX, gate.yHigh);
  if (gateX > gate.x + room) return ending("long", gateX, gate.yHigh);
  return ending("hit", gateX, gate.yHigh);
}

// ---------------------------------------------------------------- the state of the scene

/** What the figure does: winds up, lets go of the ball, swings out. */
export type FigurePhase = "runup" | "release" | "follow";

export interface ThrowState {
  readonly phase: FigurePhase;
  readonly ball: Point;
  /** Whether the ball is on its way. */
  readonly flying: boolean;
  /** The path so far, from the start to the ball. */
  readonly trail: readonly Point[];
  /** The flight has ended (hit, miss, wall or ground). */
  readonly finished: boolean;
  /** Known only when the flight has ended. */
  readonly verdict?: Verdict;
  /** The target has been hit. */
  readonly hit: boolean;
}

const phaseAt = (t: number): FigurePhase => (t < RELEASE_AT - RELEASE_WINDOW ? "runup" : t < RELEASE_AT + RELEASE_WINDOW ? "release" : "follow");

/** The points of the path from the release up to `seconds` of flight, evenly spaced in time. */
function trailUntil(launch: Launch, seconds: number): Point[] {
  const parts = Math.max(1, Math.ceil(seconds / TRAIL_STEP));
  return Array.from({ length: parts + 1 }, (_, index) => positionAt(launch, (index / parts) * seconds));
}

/** The whole scene at the time `t` (seconds), a function of the setup and `t` only. */
export function stateAt(setup: ThrowSetup, t: number): ThrowState {
  const time = Number.isFinite(t) ? t : 0;
  const start: Point = { x: 0, y: setup.launch.h0 };
  const phase = phaseAt(time);
  const flight = time - RELEASE_AT;
  if (flight < 0) return { phase, ball: start, flying: false, trail: [], finished: false, hit: false };

  const verdict = judge(setup);
  if (flight < verdict.t) {
    const trail = flight === 0 ? [start] : trailUntil(setup.launch, flight);
    return { phase, ball: trail.at(-1) ?? start, flying: true, trail, finished: false, hit: false };
  }
  const end: Point = { x: verdict.x, y: verdict.y };
  const trail = [...trailUntil(setup.launch, verdict.t).slice(0, -1), end];
  return { phase, ball: end, flying: false, trail, finished: true, verdict, hit: verdict.outcome === "hit" };
}
