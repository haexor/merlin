/**
 * The scale of the plan of the skatepark that the context "skatepark" draws (FR-004): one unit
 * across is 2 m and one unit up is 1 m. The normal parabola y = x² is then a hollow that is 4 m wide
 * and 1 m deep with a slope of 45 degrees at its rim, a size that suits a small bowl or a hollow
 * between two rollers. The sizes are assumptions, not measures from a rulebook, and the text says
 * so. With the same scale in both directions (one unit = 1 m) the hollow would be 2 m wide and 1 m
 * deep, a ditch too steep to ride.
 */
export const PLAN = { metresPerUnitX: 2, metresPerUnitY: 1 } as const;
