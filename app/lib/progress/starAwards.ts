/**
 * Star awards (data-model.md section 2). A star is earned once and kept: this module and the storage
 * interface have no way to delete a row or to clear `earned_at` (FR-033, SC-014). The key is
 * `<skill>:<star>`, so two devices that earn the same star write the same row and the rows collapse;
 * the first one written stays.
 */
import { RecordError } from "./recordError";
import { validateStarAward, type StarAwardRow } from "./validators";
import type { Star } from "./vocabulary";

export { RecordError };

export interface StarAwardStorage {
  all(): Promise<readonly StarAwardRow[]>;
  /** Write the row unless a row with this id is there; then leave that one as it is. */
  putIfAbsent(row: StarAwardRow): Promise<void>;
}

/** Check a star against the ones written and write it; `exists` when the key was there already. */
export async function awardStar(storage: StarAwardStorage, row: StarAwardRow): Promise<"awarded" | "exists"> {
  const existing = new Set((await storage.all()).map((award) => award.id));
  const validation = validateStarAward(row, existing);
  if (!validation.ok) throw new RecordError("star award", validation.problems);
  if (existing.has(row.id)) return "exists";
  await storage.putIfAbsent(row);
  return "awarded";
}

export async function listStarAwards(storage: StarAwardStorage): Promise<readonly StarAwardRow[]> {
  return storage.all();
}

/** The stars of one skill, in order. */
export function starsOf(awards: readonly StarAwardRow[], areaId: string): Star[] {
  return awards
    .filter((award) => award.areaId === areaId)
    .map((award) => award.star)
    .sort((left, right) => left - right);
}
