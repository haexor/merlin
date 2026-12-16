/**
 * The steps of the exploration (FR-003): first the student says where the vertex will be, then the
 * sliders for d and e open, then the deviation between the prediction and the result is shown. The
 * state and its steps are pure; `ParabolaExplorer` shows them. A prediction with the right number and
 * the wrong sign is named as such: it is the usual confusion, not a failure.
 */
import { deviation, parabola, vertexOf, type Point } from "./model";

/** The range of the sliders for d and e. */
export const SHIFT_RANGE = { min: -6, max: 6 } as const;

export interface Shift {
  readonly d: number;
  readonly e: number;
}

export interface ExploreState extends Shift {
  readonly stage: "predict" | "explore";
  readonly prediction: Point | null;
  /** The student asked to see the result before finding it on the sliders. */
  readonly revealed: boolean;
}

export const begin = (): ExploreState => ({ stage: "predict", prediction: null, d: 0, e: 0, revealed: false });

/** Hold the prediction; the sliders open. */
export const commitPrediction = (state: ExploreState, prediction: Point): ExploreState => ({ ...state, stage: "explore", prediction });

const clamp = (value: number): number => Math.min(SHIFT_RANGE.max, Math.max(SHIFT_RANGE.min, value));

/** Move the sliders. Before the prediction is made they do not move. */
export const setShift = (state: ExploreState, shift: Shift): ExploreState =>
  state.stage === "predict" ? state : { ...state, d: clamp(shift.d), e: clamp(shift.e) };

export const reveal = (state: ExploreState): ExploreState => ({ ...state, revealed: true });

/** The vertex of the parabola `y = (x + d)² + e`. */
export const vertexOfShift = (shift: Shift): Point => vertexOf(parabola(shift));

export const matchesTarget = (state: ExploreState, target: Shift): boolean => state.d === target.d && state.e === target.e;

export type Outcome =
  | { readonly kind: "hit"; readonly vertex: Point; readonly prediction: Point }
  | { readonly kind: "mirrored"; readonly vertex: Point; readonly prediction: Point; readonly mirroredX: boolean; readonly mirroredY: boolean }
  | { readonly kind: "off"; readonly vertex: Point; readonly prediction: Point; readonly dx: number; readonly dy: number };

/** What the exploration tells once the result is there; `null` before (no prediction yet, or the result not found or asked for). */
export function outcomeOf(state: ExploreState, target: Shift): Outcome | null {
  if (!state.prediction || !(state.revealed || matchesTarget(state, target))) return null;
  const vertex = vertexOfShift(target);
  const { prediction } = state;
  const gap = deviation(prediction, vertex);
  if (gap.matches) return { kind: "hit", vertex, prediction };
  const restOk = (gap.mirroredX || gap.dx === 0) && (gap.mirroredY || gap.dy === 0);
  if ((gap.mirroredX || gap.mirroredY) && restOk) return { kind: "mirrored", vertex, prediction, mirroredX: gap.mirroredX, mirroredY: gap.mirroredY };
  return { kind: "off", vertex, prediction, dx: gap.dx, dy: gap.dy };
}

/** The term of `y = (x + d)² + e` as the notes write it: `(x + 3)^2 + 1`, with no bracket number for d = 0 and nothing at the end for e = 0. */
export function termOfShift({ d, e }: Shift): string {
  const square = d === 0 ? "x^2" : `(x ${d < 0 ? "-" : "+"} ${Math.abs(d)})^2`;
  return e === 0 ? square : `${square} ${e < 0 ? "-" : "+"} ${Math.abs(e)}`;
}
