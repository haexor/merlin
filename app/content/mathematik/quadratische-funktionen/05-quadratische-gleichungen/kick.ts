/**
 * The kick that carries unit 5 and the kicks the task type "ausklammern" draws from. The ball
 * leaves the ground as a point (a model, see the scenario of the context), so the path is
 * `y = -x²/m + (s/m)·x` with x the way and y the height, both in metres: the ball is on the ground
 * at x = 0 and x = s, and its highest point is at x = s/2, with the height s²/(4m). The scene
 * "throw" (view "freekick") works the same path out from its highest point, the distance of the
 * goal and the height at the goal; `unit.scene.test.ts` holds the two against each other.
 */
import type { SceneRef } from "~/content/schema";
import { contentLanguage, SOURCE_LANGUAGE } from "~/content/text";
import { poly } from "./equations";

export interface Kick {
  /** The path is y = -x²/m + (s/m)·x. */
  readonly m: number;
  /** Where the ball lands, in metres. */
  readonly s: number;
}

/** The kick the unit follows from the first question on: it lands after 24 m and is 3.6 m high at 12 m. */
export const KICK: Kick = { m: 40, s: 24 };
/** The goal is about 20 m away (an assumption, the rules give no distance for a free kick). */
export const GOAL_DISTANCE = 20;
/** The height of the ball when it reaches the goal, in metres: the equation of the unit for it has the solutions 4 and 20. */
export const GOAL_BALL_HEIGHT = 2;

/** The height of the highest point in metres. */
export const peakOf = ({ m, s }: Kick): number => (s * s) / (4 * m);

/** The angle at which the ball leaves the ground, in degrees: tan = s/m is the slope of the path at x = 0. */
export const angleOf = ({ m, s }: Kick): number => (Math.atan(s / m) * 180) / Math.PI;

/** A kick a ball can really make: it lands 14 to 30 m away, flies 2 to 5 m high and leaves the ground at 25 to 45 degrees. */
export const isRealistic = (kick: Kick): boolean => kick.s >= 14 && kick.s <= 30 && peakOf(kick) >= 2 && peakOf(kick) <= 5 && angleOf(kick) >= 25 && angleOf(kick) <= 45;

/** The kicks the task type draws from: whole m and even s, so that the path has few decimals and the highest point lies at a whole number. */
export const KICKS: readonly Kick[] = [
  { m: 20, s: 14 }, { m: 20, s: 16 }, { m: 20, s: 18 },
  { m: 25, s: 16 }, { m: 25, s: 18 }, { m: 25, s: 20 }, { m: 25, s: 22 },
  { m: 40, s: 20 }, { m: 40, s: 22 }, { m: 40, s: 24 }, { m: 40, s: 26 }, { m: 40, s: 28 },
  { m: 50, s: 24 }, { m: 50, s: 26 }, { m: 50, s: 28 }, { m: 50, s: 30 },
];

/** A number the way the students write it: with a decimal comma in German, with a point in the other languages. */
export const decimal = (value: number): string => {
  const text = String(Number(value.toFixed(4)));
  return contentLanguage() === SOURCE_LANGUAGE ? text.replace(".", ",") : text;
};

/** The path as a term in the notation of the content: `-0,025x^2 + 0,6x`. */
export const pathTerm = ({ m, s }: Kick): string => `-${decimal(1 / m)}x^2 + ${decimal(s / m)}x`;

/** `y = 0` for the path, both sides multiplied by m: `-x^2 + 24x = 0`. It has the solutions 0 and s. */
export const landingEquation = ({ s }: Kick): string => `${poly(-1, s, 0)} = 0`;

/** The equation for the height `height` (a number with m times it whole), as `x^2 - 24x + 80 = 0`: the path multiplied by -m, brought to one side. */
export const heightEquation = ({ m, s }: Kick, height: number): string => `${poly(1, -s, Math.round(m * height))} = 0`;

/** The scene of the free kick of the unit: the ball on the ground, the highest point, the goal and the height of the ball at the goal. */
export const KICK_SCENE: SceneRef = {
  id: "throw",
  view: "freekick",
  params: { h0: 0, peak: peakOf(KICK), distance: GOAL_DISTANCE, targetHeight: GOAL_BALL_HEIGHT },
};
