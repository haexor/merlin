/**
 * The current session: the day's goal and whether it is reached. The id, the day and the time are
 * parameters, so the store has no clock of its own. The storage comes from outside.
 */
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { beginSession, changeGoal as writeGoal, reachGoal as writeGoalReached, type SessionStorage } from "~/lib/progress/sessions";
import type { SessionRow } from "~/lib/progress/validators";
import type { DailyGoal } from "~/lib/progress/vocabulary";

export interface SessionStart {
  readonly id: string;
  /** The calendar day in local time, `YYYY-MM-DD`. */
  readonly day: string;
  readonly goal: DailyGoal;
  readonly now: number;
}

export const useSessionStore = defineStore("session", () => {
  const current = ref<SessionRow | null>(null);

  const goalReached = computed(() => current.value?.goalReachedAt != null);

  async function begin(storage: SessionStorage, start: SessionStart): Promise<void> {
    current.value = await beginSession(storage, { id: start.id, day: start.day, goal: start.goal, startedAt: start.now, goalReachedAt: null });
  }

  async function changeGoal(storage: SessionStorage, goal: DailyGoal): Promise<void> {
    if (!current.value) throw new Error("there is no session whose goal could be changed");
    current.value = await writeGoal(storage, current.value, goal);
  }

  async function reachGoal(storage: SessionStorage, now: number): Promise<void> {
    if (!current.value) throw new Error("there is no session whose goal could be reached");
    current.value = await writeGoalReached(storage, current.value, now);
  }

  return { current, goalReached, begin, changeGoal, reachGoal };
});
