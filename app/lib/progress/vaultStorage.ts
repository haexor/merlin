/**
 * The storages of the learning record over the database of the vault. They only add rows (and set
 * `goal_reached_at` once): there is no function here that deletes a row or empties a column, and a
 * star that is written twice stays as the first write made it.
 */
import { desc, eq, and, isNull } from "drizzle-orm";
import type { SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import * as schema from "~/database/schemas";
import type { AttemptStorage } from "./attempts";
import type { SessionStorage } from "./sessions";
import type { StarAwardStorage } from "./starAwards";

export type VaultDatabase = SqliteRemoteDatabase<typeof schema>;

export function vaultAttempts(orm: VaultDatabase): AttemptStorage {
  return {
    all: () => orm.select().from(schema.attempts),
    append: async (row) => {
      await orm.insert(schema.attempts).values(row);
    },
  };
}

export function vaultStarAwards(orm: VaultDatabase): StarAwardStorage {
  return {
    all: () => orm.select().from(schema.starAwards),
    putIfAbsent: async (row) => {
      await orm.insert(schema.starAwards).values(row).onConflictDoNothing();
    },
  };
}

export function vaultSessions(orm: VaultDatabase): SessionStorage {
  return {
    latestOfDay: async (day) => {
      const rows = await orm.select().from(schema.sessions).where(eq(schema.sessions.day, day)).orderBy(desc(schema.sessions.startedAt)).limit(1);
      return rows[0];
    },
    insert: async (row) => {
      await orm.insert(schema.sessions).values(row);
    },
    setGoalReachedIfEmpty: async (id, at) => {
      await orm
        .update(schema.sessions)
        .set({ goalReachedAt: at })
        .where(and(eq(schema.sessions.id, id), isNull(schema.sessions.goalReachedAt)));
    },
  };
}
