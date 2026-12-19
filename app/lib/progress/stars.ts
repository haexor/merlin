/**
 * What the display of stars shows, derived from the awards (data-model.md section 3): nothing is
 * stored. The stars 4 and 5 are the group "Vertiefung" and appear only when the skill has star 3;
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

/** The stars of a skill. `area_id` of the rows holds the id of the skill (research.md R1). */
export function starDisplay(awards: readonly StarAwardRow[], skillId: string): StarDisplay {
  const earned = awards
    .filter((award) => award.areaId === skillId)
    .map((award) => award.star)
    .sort((left, right) => left - right);
  return { earned: [...new Set(earned)], deepeningVisible: earned.includes(3) };
}

export interface StarSlot {
  readonly star: Star;
  readonly reached: boolean;
  /** The stars 4 and 5 are a group of their own, "Vertiefung". */
  readonly group: "basis" | "vertiefung";
}

/** The stars a display shows, in order: three always, the group "Vertiefung" only from the third star. A missing star is an open one, never a lack. */
export function starSlots(display: StarDisplay): StarSlot[] {
  const stars: readonly Star[] = display.deepeningVisible ? [1, 2, 3, 4, 5] : [1, 2, 3];
  return stars.map((star) => ({ star, reached: display.earned.includes(star), group: star > 3 ? "vertiefung" : "basis" }));
}
