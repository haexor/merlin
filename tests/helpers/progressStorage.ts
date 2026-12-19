/** In-memory storage for the learning record in tests: the same interfaces the app gives to the vault. */
import type { PlanRow, PlanStorage } from "~/lib/plan/storage";
import { DEFAULT_SETTINGS_ROW, type SettingsRow, type SettingsStorage } from "~/lib/progress/settings";
import type { AttemptStorage } from "~/lib/progress/attempts";
import type { StarAwardStorage } from "~/lib/progress/starAwards";
import type { AttemptRow, StarAwardRow } from "~/lib/progress/validators";

export function memoryAttempts(initial: readonly AttemptRow[] = []): AttemptStorage & { readonly rows: AttemptRow[] } {
  const rows = [...initial];
  return {
    rows,
    all: async () => [...rows],
    append: async (row) => {
      rows.push({ ...row });
    },
  };
}

export function memoryStarAwards(initial: readonly StarAwardRow[] = []): StarAwardStorage & { readonly rows: Map<string, StarAwardRow> } {
  const rows = new Map(initial.map((row) => [row.id, row]));
  return {
    rows,
    all: async () => [...rows.values()],
    // Like the vault's INSERT ... ON CONFLICT DO NOTHING: the first row of an id stays.
    putIfAbsent: async (row) => {
      if (!rows.has(row.id)) rows.set(row.id, { ...row });
    },
  };
}

/** In-memory storage for the plans in tests: the same interface the app gives to the vault. */
export function memoryPlans(initial: readonly PlanRow[] = []): PlanStorage & { readonly rows: Map<string, PlanRow> } {
  const rows = new Map(initial.map((row) => [row.id, row]));
  return {
    rows,
    all: async () => [...rows.values()],
    put: async (row) => {
      rows.set(row.id, { ...row });
    },
    archive: async (id, at) => {
      const row = rows.get(id);
      if (row) rows.set(id, { ...row, archivedAt: at });
    },
  };
}

/** In-memory storage for the row `me` of the settings in tests. */
export function memorySettings(initial?: SettingsRow): SettingsStorage & { row: SettingsRow | undefined } {
  const storage = {
    row: initial,
    get: async () => storage.row,
    // Like the vault's upsert: only the columns that are given are written, the rest of the row stays.
    save: async (patch: Partial<SettingsRow>) => {
      storage.row = { ...DEFAULT_SETTINGS_ROW, ...storage.row, ...patch, id: "me" };
    },
  };
  return storage;
}
