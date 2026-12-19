/**
 * The learning record in the app: the attempts, the star awards and the runs of the units, and what
 * the display derives from them. The storages come from outside (`connect`), so the store is the same over the vault
 * and over memory in tests. There is no action that removes a star or an attempt (FR-033).
 */
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { listAttempts, recordAttempt, seedsSeen, type AttemptStorage } from "~/lib/progress/attempts";
import { starDisplay, type StarDisplay } from "~/lib/progress/stars";
import type { UnitRunStorage } from "~/lib/progress/unitRuns";
import { awardStar, listStarAwards, type StarAwardStorage } from "~/lib/progress/starAwards";
import type { AttemptRow, StarAwardRow, UnitRunRow } from "~/lib/progress/validators";

export interface ProgressStorages {
  readonly attempts: AttemptStorage;
  readonly starAwards: StarAwardStorage;
  /** Where the runs of the units are, so the route knows which skills were begun. */
  readonly unitRuns?: UnitRunStorage;
}

export const useProgressStore = defineStore("progress", () => {
  const attempts = ref<AttemptRow[]>([]);
  const awards = ref<StarAwardRow[]>([]);
  const runs = ref<UnitRunRow[]>([]);
  const isLoaded = ref(false);
  let storages: ProgressStorages | null = null;

  const connected = (): ProgressStorages => {
    if (!storages) throw new Error("the progress store is not connected to a storage");
    return storages;
  };

  async function reload(): Promise<void> {
    const current = connected();
    attempts.value = await listAttempts(current.attempts);
    awards.value = [...(await listStarAwards(current.starAwards))];
    runs.value = current.unitRuns ? [...(await current.unitRuns.all())] : [];
    isLoaded.value = true;
  }

  async function connect(next: ProgressStorages): Promise<void> {
    storages = next;
    await reload();
  }

  async function record(row: AttemptRow): Promise<void> {
    await recordAttempt(connected().attempts, row);
    attempts.value = await listAttempts(connected().attempts);
  }

  async function award(row: StarAwardRow): Promise<"awarded" | "exists"> {
    const result = await awardStar(connected().starAwards, row);
    awards.value = [...(await listStarAwards(connected().starAwards))];
    return result;
  }

  /** What the stars of a skill show. */
  const display = (skillId: string): StarDisplay => starDisplay(awards.value, skillId);
  const seedsSeenOf = (taskTypeId: string): Set<number> => seedsSeen(attempts.value, taskTypeId);
  const attemptCount = computed(() => attempts.value.length);

  return { attempts, awards, runs, isLoaded, attemptCount, connect, reload, record, award, display, seedsSeenOf };
});
