/**
 * The reconciling step (data-model.md section 3, research.md R2): after attempts were written, or
 * after the vault merged the attempts of two devices, the stars the attempts prove are awarded. It is
 * idempotent: a star that is there is left as it is. It only awards. It has no path that removes a
 * star, and the storage it works with has none (FR-033, SC-014).
 */
import { awardStar, type StarAwardStorage } from "~/lib/progress/starAwards";
import type { Star } from "~/lib/progress/vocabulary";
import { starsEarned, type StarInput } from "./rules";

/** Award the stars the attempts prove and say which ones were new. The time earned is the time of the evidence, so that every device writes the same row. */
export async function reconcileStars(storage: StarAwardStorage, input: StarInput): Promise<{ awarded: Star[] }> {
  const awarded: Star[] = [];
  for (const { star, attempt } of starsEarned(input)) {
    const result = await awardStar(storage, {
      id: `${input.areaId}:${star}`,
      areaId: input.areaId,
      star,
      earnedAt: attempt.attemptedAt,
      evidenceAttemptId: attempt.id,
    });
    if (result === "awarded") awarded.push(star);
  }
  return { awarded };
}
