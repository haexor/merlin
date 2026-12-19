/**
 * The row `me` of the settings table (data-model.md section 2): the current plan, the groups chosen
 * in the plans, the intervals of the repetition and the default daily goal. The storage is a
 * parameter, so the vault is not needed to test it. A column that holds something damaged reads as its
 * default: the row can come from another device.
 */
import { sql } from "drizzle-orm";
import * as schema from "~/database/schemas";
import type { VaultDatabase } from "./vaultStorage";
import { DAILY_GOALS, SETTINGS_ID, type DailyGoal } from "./vocabulary";

export type SettingsRow = typeof schema.settings.$inferSelect;

export const DEFAULT_SETTINGS_ROW: SettingsRow = {
  id: SETTINGS_ID,
  animationsEnabled: true,
  defaultDailyGoal: "one_unit",
  repetitionIntervalsJson: null,
  currentPlanId: null,
  planChoicesJson: null,
};

export interface SettingsStorage {
  get(): Promise<SettingsRow | undefined>;
  /** Write these columns of the row `me` and leave the others as they are. */
  save(patch: Partial<SettingsRow>): Promise<void>;
}

/** For each plan, the group chosen in each stage with a choice. */
export type PlanChoices = Readonly<Record<string, Readonly<Record<number, number>>>>;

export interface Settings {
  readonly currentPlanId: string | null;
  readonly planChoices: PlanChoices;
  /** Days between repetitions; `null` takes the start values. */
  readonly repetitionIntervals: readonly number[] | null;
  readonly defaultDailyGoal: DailyGoal;
  readonly animationsEnabled: boolean;
}

const isIntervals = (value: unknown): value is number[] =>
  Array.isArray(value) && value.length > 0 && value.every((entry) => typeof entry === "number" && Number.isSafeInteger(entry) && entry >= 1);

function parseJson(text: string | null): unknown {
  if (text === null) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function choicesOf(text: string | null): PlanChoices {
  const value = parseJson(text);
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  for (const stages of Object.values(value)) {
    if (typeof stages !== "object" || stages === null || Array.isArray(stages)) return {};
    for (const [stage, group] of Object.entries(stages)) {
      if (!/^\d+$/.test(stage) || typeof group !== "number" || !Number.isSafeInteger(group) || group < 0) return {};
    }
  }
  return value as PlanChoices;
}

export async function readSettings(storage: SettingsStorage): Promise<Settings> {
  const row = { ...DEFAULT_SETTINGS_ROW, ...(await storage.get()) };
  const intervals = parseJson(row.repetitionIntervalsJson);
  return {
    currentPlanId: row.currentPlanId,
    planChoices: choicesOf(row.planChoicesJson),
    repetitionIntervals: isIntervals(intervals) ? intervals : null,
    defaultDailyGoal: (DAILY_GOALS as readonly string[]).includes(row.defaultDailyGoal) ? row.defaultDailyGoal : DEFAULT_SETTINGS_ROW.defaultDailyGoal,
    animationsEnabled: row.animationsEnabled,
  };
}

/** Change some settings and leave the rest. */
export async function writeSettings(storage: SettingsStorage, change: Partial<Settings>): Promise<void> {
  const patch: Partial<SettingsRow> = {};
  if (change.currentPlanId !== undefined) patch.currentPlanId = change.currentPlanId;
  if (change.planChoices !== undefined) patch.planChoicesJson = JSON.stringify(change.planChoices);
  if (change.repetitionIntervals !== undefined) {
    if (change.repetitionIntervals !== null && !isIntervals(change.repetitionIntervals)) throw new RangeError("the intervals of the repetition are a list of whole days from 1");
    patch.repetitionIntervalsJson = change.repetitionIntervals === null ? null : JSON.stringify(change.repetitionIntervals);
  }
  if (change.defaultDailyGoal !== undefined) patch.defaultDailyGoal = change.defaultDailyGoal;
  if (change.animationsEnabled !== undefined) patch.animationsEnabled = change.animationsEnabled;
  await storage.save(patch);
}

/** The settings over the database of the vault. */
export function vaultSettings(orm: VaultDatabase): SettingsStorage {
  return {
    get: async () => (await orm.select().from(schema.settings).limit(1))[0],
    save: async (patch) => {
      if (Object.keys(patch).length === 0) return;
      await orm
        .insert(schema.settings)
        .values({ id: SETTINGS_ID, ...patch })
        .onConflictDoUpdate({
          // The vault's SQL check accepts only a plain column name as conflict target (see vaultUnitRuns).
          target: sql`${sql.identifier(schema.settings.id.name)}`,
          set: patch,
        });
    },
  };
}
