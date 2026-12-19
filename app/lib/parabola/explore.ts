/**
 * The exploration of the shifted normal parabola (FR-003): two sliders, d and e, and the picture
 * follows at once. The student plays; the task of the step may name a parabola to find, and the
 * exploration says when the sliders show it. The state and its steps are pure; `ParabolaExplorer`
 * shows them.
 */
import { parabola, vertexOf, type Point } from "./model";

/** The range of the sliders for d and e. */
export const SHIFT_RANGE = { min: -6, max: 6 } as const;

export interface Shift {
  readonly d: number;
  readonly e: number;
}

/** The state is the position of the two sliders. */
export type ExploreState = Shift;

/** The start: the normal parabola, both sliders in the middle. */
export const begin = (): ExploreState => ({ d: 0, e: 0 });

const clamp = (value: number): number => Math.min(SHIFT_RANGE.max, Math.max(SHIFT_RANGE.min, value));

/** Move the sliders; a value outside the range stops at its end. */
export const setShift = (_state: ExploreState, shift: Shift): ExploreState => ({ d: clamp(shift.d), e: clamp(shift.e) });

/** The vertex of the parabola `y = (x + d)² + e`. */
export const vertexOfShift = (shift: Shift): Point => vertexOf(parabola(shift));

/** Do the sliders show the parabola the task asks for? */
export const matchesTarget = (state: ExploreState, target: Shift): boolean => state.d === target.d && state.e === target.e;

/** The term of `y = (x + d)² + e` as the notes write it: `(x + 3)^2 + 1`, with no bracket number for d = 0 and nothing at the end for e = 0. */
export function termOfShift({ d, e }: Shift): string {
  const square = d === 0 ? "x^2" : `(x ${d < 0 ? "-" : "+"} ${Math.abs(d)})^2`;
  return e === 0 ? square : `${square} ${e < 0 ? "-" : "+"} ${Math.abs(e)}`;
}
