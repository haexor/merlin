/**
 * What the display of stars shows, derived from the awards (data-model.md section 3): nothing is
 * stored. The stars 4 and 5 are the group "Vertiefung" and appear only when the area has star 3;
 * a missing star is never shown as a lack (DESIGN.md section 4, FR-034).
 */
import type { StarAwardRow } from "./validators";
import type { Star } from "./vocabulary";

export interface StarDisplay {
  /** The stars reached, in order. */
  readonly earned: readonly Star[];
  /** Whether the group "Vertiefung" (stars 4 and 5) is shown at all. */
  readonly deepeningVisible: boolean;
}

export function starDisplay(awards: readonly StarAwardRow[], areaId: string): StarDisplay {
  const earned = awards
    .filter((award) => award.areaId === areaId)
    .map((award) => award.star)
    .sort((left, right) => left - right);
  return { earned: [...new Set(earned)], deepeningVisible: earned.includes(3) };
}
