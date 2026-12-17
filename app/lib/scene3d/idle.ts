/**
 * The small things Merlin does by himself while he stands (FR-045): he breathes, blinks now and
 * then, sways his head a little, his hat tip trails behind and the ball on his staff glows. All of
 * it is a pure function of the time, so it is the same on every device and a test can ask for any
 * moment. The figure (`figure.ts`) takes these numbers on top of the pose and moves nothing else.
 *
 * Nothing here runs when motion is not allowed (FR-036): `idleAt(t, false)` is the still figure.
 */
export interface Idle {
  /** −1 (breathed out) to 1 (breathed in). */
  readonly breathe: number;
  /** 0 eyes open, 1 eyes shut. */
  readonly blink: number;
  /** Radians: the head turns to one side and back. */
  readonly sway: number;
  /** Radians: how far the tip of the hat trails behind its resting bend. */
  readonly hat: number;
  /** 0 to 1: how bright the ball on the staff is. */
  readonly glow: number;
}

/** Everything still: the figure when motion is off. */
export const STILL: Idle = { breathe: 0, blink: 0, sway: 0, hat: 0, glow: 0.5 };

/** How long an eye stays shut for one blink, in seconds. */
export const BLINK_SECONDS = 0.16;
/** Seconds between two blinks; the second period makes the rhythm uneven, as it is in a face. */
const BLINK_EVERY = 3.7;
const DOUBLE_BLINK_EVERY = 11.3;

/** The eyelid at `time` seconds into a period of `every` seconds: a quick close and open. */
function lid(time: number, every: number): number {
  const into = ((time % every) + every) % every;
  if (into >= BLINK_SECONDS) return 0;
  return Math.sin((into / BLINK_SECONDS) * Math.PI);
}

export function idleAt(t: number, lively: boolean): Idle {
  if (!lively || !Number.isFinite(t)) return STILL;
  const blink = Math.max(lid(t, BLINK_EVERY), lid(t - 0.28, DOUBLE_BLINK_EVERY), lid(t, DOUBLE_BLINK_EVERY));
  return {
    breathe: Math.sin(t * 2.1),
    blink,
    sway: 0.05 * Math.sin(t * 0.9),
    hat: 0.12 * Math.sin(t * 1.7 + 1),
    glow: 0.5 + 0.5 * Math.sin(t * 2.4),
  };
}
