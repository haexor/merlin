/**
 * The plans in the app: the curricula of Merlin, which come with the app, and the plans of the student
 * from the vault (built by themselves, received from a contact, read from a file), in one list with
 * their origin. Also the current plan, the groups chosen in the plans and the default goal of the day, which are kept in the
 * settings. The storages come from outside (`connect`), so the store is the same over the vault and over
 * memory in tests. There is no action that deletes a plan: a plan is archived (FR-023).
 */
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { toPlan, toRow, type Plan, type RowInfo } from "~/content/curriculum";
import { archivePlan, listPlans, savePlan, type PlanRow, type PlanStorage } from "~/lib/plan/storage";
import { accept, type Preview, type Received } from "~/lib/plan/share";
import type { DailyGoal } from "~/lib/progress/vocabulary";
import { readSettings, writeSettings, type PlanChoices, type Settings, type SettingsStorage } from "~/lib/progress/settings";

export interface PlanStorages {
  readonly plans: PlanStorage;
  readonly settings: SettingsStorage;
}

export type PlanEntryOrigin = "merlin" | PlanRow["origin"];

export interface PlanEntry {
  readonly plan: Plan;
  readonly origin: PlanEntryOrigin;
  readonly senderName: string | null;
  readonly forClass: boolean;
  readonly archivedAt: number | null;
  readonly updatedAt: number | null;
}

const NO_SETTINGS: Settings = { currentPlanId: null, planChoices: {}, repetitionIntervals: null, defaultDailyGoal: "one_unit", animationsEnabled: true };

/** A stored row as an entry; a row that is not a plan Merlin takes (another device's mistake) is left out. */
function entryOf(row: PlanRow): PlanEntry | null {
  try {
    return { plan: toPlan(row), origin: row.origin, senderName: row.senderName, forClass: row.forClass, archivedAt: row.archivedAt, updatedAt: row.updatedAt };
  } catch {
    return null;
  }
}

export const usePlansStore = defineStore("plans", () => {
  const merlin = ref<Plan[]>([]);
  const stored = ref<PlanEntry[]>([]);
  const settings = ref<Settings>(NO_SETTINGS);
  const isLoaded = ref(false);
  let storages: PlanStorages | null = null;

  const connected = (): PlanStorages => {
    if (!storages) throw new Error("the plans store is not connected to a storage");
    return storages;
  };

  async function reload(): Promise<void> {
    const current = connected();
    stored.value = (await listPlans(current.plans))
      .flatMap((row) => entryOf(row) ?? [])
      .sort((left, right) => (right.updatedAt ?? 0) - (left.updatedAt ?? 0) || (left.plan.id < right.plan.id ? -1 : 1));
    settings.value = await readSettings(current.settings);
    isLoaded.value = true;
  }

  async function connect(next: PlanStorages, plansOfMerlin: readonly Plan[]): Promise<void> {
    storages = next;
    merlin.value = [...plansOfMerlin];
    await reload();
  }

  /** The plans of Merlin first, then the student's, the newest change first. */
  const entries = computed<PlanEntry[]>(() => [
    ...merlin.value.map((plan): PlanEntry => ({ plan, origin: "merlin", senderName: null, forClass: false, archivedAt: null, updatedAt: null })),
    ...stored.value,
  ]);
  const active = computed(() => entries.value.filter((entry) => entry.archivedAt === null));
  const archived = computed(() => entries.value.filter((entry) => entry.archivedAt !== null));
  const current = computed(() => entries.value.find((entry) => entry.plan.id === settings.value.currentPlanId && entry.archivedAt === null) ?? null);

  async function select(planId: string): Promise<void> {
    await writeSettings(connected().settings, { currentPlanId: planId });
    await reload();
  }

  /** Save a plan; `needsConfirmation` when an older version would replace a newer one. A plan of Merlin cannot be overwritten. */
  async function save(plan: Plan, info: RowInfo, options: { confirmed?: boolean } = {}): Promise<"saved" | "needsConfirmation"> {
    if (merlin.value.some((candidate) => candidate.id === plan.id)) throw new Error(`the id ${plan.id} belongs to a plan of Merlin`);
    const result = await savePlan(connected().plans, toRow(plan, info), options);
    if (result === "saved") await reload();
    return result;
  }

  async function archive(planId: string, now: number): Promise<void> {
    if (!stored.value.some((entry) => entry.plan.id === planId)) throw new Error(`there is no plan of the student with the id ${planId}; a plan of Merlin cannot be archived`);
    await archivePlan(connected().plans, planId, now);
    if (settings.value.currentPlanId === planId) await writeSettings(connected().settings, { currentPlanId: null });
    await reload();
  }

  /** A plan that came in and waits for the student to take it or not; a message that is not a plan never gets here. */
  const incoming = ref<Exclude<Received, { kind: "ignored" }> | null>(null);
  function offer(received: Received): void {
    if (received.kind !== "ignored") incoming.value = received;
  }
  const dismissIncoming = (): void => {
    incoming.value = null;
  };
  /** Take the incoming plan over; `needsConfirmation` when it is older than the one stored. */
  async function acceptIncoming(now: number, options: { confirmed?: boolean } = {}): Promise<"saved" | "needsConfirmation"> {
    const waiting = incoming.value;
    if (waiting?.kind !== "preview") throw new Error("there is no incoming plan to take over");
    const preview: Preview = waiting.preview;
    if (merlin.value.some((candidate) => candidate.id === preview.plan.id)) throw new Error(`the id ${preview.plan.id} belongs to a plan of Merlin`);
    const result = await accept(connected().plans, preview, now, options);
    if (result === "saved") {
      await reload();
      incoming.value = null;
    }
    return result;
  }

  const choicesOf = (planId: string): Readonly<Record<number, number>> => settings.value.planChoices[planId] ?? {};

  /** Choose a group of a stage; the choice is the same in every view of the plan. */
  async function choose(planId: string, stage: number, choice: number): Promise<void> {
    const choices: PlanChoices = { ...settings.value.planChoices, [planId]: { ...choicesOf(planId), [stage]: choice } };
    await writeSettings(connected().settings, { planChoices: choices });
    await reload();
  }

  /** The goal of the day that new sessions start with; the student can change it at any time. */
  async function setDailyGoal(goal: DailyGoal): Promise<void> {
    await writeSettings(connected().settings, { defaultDailyGoal: goal });
    await reload();
  }

  return { incoming, offer, dismissIncoming, acceptIncoming, setDailyGoal, merlin, entries, active, archived, current, settings, isLoaded, connect, reload, select, save, archive, choose, choicesOf };
});
