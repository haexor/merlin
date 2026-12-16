/** In-memory storage for the learning record in tests: the same interfaces the app gives to the vault. */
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
