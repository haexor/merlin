/**
 * The clock of a scene (docs/research/03-visualisierung.md section 10, FR-036, SC-016). A scene is a
 * function of the time `t`; playing, replaying, the slider, the steps and the speed are all ways to
 * choose `t`, and this reducer is the one place that does it. It runs no timer: whoever drives it
 * (the player, a test) hands in the time that has passed, so a run is the same every time.
 *
 * Without motion the clock stands at the end state of the scene and does not play. The slider and
 * the steps keep working, because they move `t` by the student's own hand (FR-036).
 *
 * Pure TypeScript, no Vue, nothing from any subject.
 */

export interface ClockConfig {
  /** The time domain: from `start` to `end`, in the unit of the scene (seconds, years, steps). */
  readonly start: number;
  readonly end: number;
  /** How long the normal playback of the whole domain takes, in seconds of the clock. */
  readonly defaultDuration: number;
  /** The speeds on offer, as factors of the normal playback; one of them is 1. */
  readonly speeds: readonly number[];
  /** The time shown as a still picture when motion is off; it carries the point of the scene. */
  readonly endState: number;
  /** Optional steps, as the times they start at, in order. Without steps the domain is cut into even parts. */
  readonly steps?: readonly number[];
}

export interface ClockState {
  readonly t: number;
  readonly playing: boolean;
  readonly speed: number;
  /** Whether motion is allowed (the switch in the settings and the system setting, see `motionAllowed`). */
  readonly motion: boolean;
}

export type ClockAction =
  | { readonly type: "play" }
  | { readonly type: "pause" }
  | { readonly type: "replay" }
  | { readonly type: "seek"; readonly t: number }
  | { readonly type: "stepNext" }
  | { readonly type: "stepPrev" }
  | { readonly type: "setSpeed"; readonly speed: number }
  | { readonly type: "setMotion"; readonly allowed: boolean }
  /** `dt`: the time that has passed, in seconds of the clock. */
  | { readonly type: "tick"; readonly dt: number };

/** The even parts the domain is cut into for the steps of a scene that has none. */
const EVEN_PARTS = 20;
/** The longest time one frame may count for: a window that was away does not make the scene jump. */
const LONGEST_FRAME = 0.1;
/** Two times closer than this are the same step. */
const SAME = 1e-9;

const clamp = (config: ClockConfig, t: number): number => Math.min(config.end, Math.max(config.start, t));

/** How fast `t` moves, in units of the domain per second of the clock. */
export const rateOf = (config: ClockConfig, speed: number): number => ((config.end - config.start) / config.defaultDuration) * speed;

/** A clock for a scene: at the start and paused, or, without motion, at the end state. */
export function initialClock(config: ClockConfig, motionAllowed: boolean): ClockState {
  return { t: motionAllowed ? config.start : clamp(config, config.endState), playing: false, speed: 1, motion: motionAllowed };
}

/** The times of the steps, in order: those of the scene, or the even parts of the domain. */
function stepTimes(config: ClockConfig): readonly number[] {
  if (config.steps && config.steps.length > 0) return config.steps;
  const size = (config.end - config.start) / EVEN_PARTS;
  return Array.from({ length: EVEN_PARTS + 1 }, (_, index) => config.start + index * size);
}

/** The index of the step that is current at `t`: the last one that has begun, or -1 before the first. */
export function activeStep(steps: readonly number[], t: number): number {
  let found = -1;
  steps.forEach((at, index) => {
    if (at <= t + SAME) found = index;
  });
  return found;
}

const stopAtEndState = (config: ClockConfig, state: ClockState): ClockState => ({ ...state, t: clamp(config, config.endState), playing: false });

/** The next state of the clock after an action. */
export function applyClock(config: ClockConfig, state: ClockState, action: ClockAction): ClockState {
  switch (action.type) {
    case "play":
      if (!state.motion) return stopAtEndState(config, state);
      return { ...state, t: state.t >= config.end ? config.start : state.t, playing: true };
    case "replay":
      if (!state.motion) return stopAtEndState(config, state);
      return { ...state, t: config.start, playing: true };
    case "pause":
      return { ...state, playing: false };
    case "seek":
      return Number.isFinite(action.t) ? { ...state, t: clamp(config, action.t), playing: false } : state;
    case "stepNext": {
      const next = stepTimes(config).find((at) => at > state.t + SAME);
      return { ...state, t: clamp(config, next ?? config.end), playing: false };
    }
    case "stepPrev": {
      const before = stepTimes(config).filter((at) => at < state.t - SAME);
      return { ...state, t: clamp(config, before.at(-1) ?? config.start), playing: false };
    }
    case "setSpeed":
      return config.speeds.includes(action.speed) ? { ...state, speed: action.speed } : state;
    case "setMotion":
      if (action.allowed === state.motion) return state;
      return action.allowed ? { ...state, motion: true } : stopAtEndState(config, { ...state, motion: false });
    case "tick": {
      if (!state.playing || !state.motion || !(action.dt > 0)) return state;
      const t = clamp(config, state.t + action.dt * rateOf(config, state.speed));
      return { ...state, t, playing: t < config.end };
    }
  }
}

/** The time between two frames, in seconds, from two readings of a clock in milliseconds. */
export function clockDelta(previousMs: number, nowMs: number): number {
  return Math.min(LONGEST_FRAME, Math.max(0, (nowMs - previousMs) / 1000));
}
