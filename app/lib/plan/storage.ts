/**
 * The storage of the plans (data-model.md section 2): own plans and plans taken over from a contact or
 * a file. Unlike attempts, a plan is written over when it changes: a newer version of a received plan,
 * a reordered plan of the student. A plan is archived and never deleted, so this module and the storage
 * interface have no way to delete one. The storage is a parameter, so the vault is not needed to test it.
 */
import { eq, sql } from "drizzle-orm";
import * as schema from "~/database/schemas";
import { RecordError } from "~/lib/progress/recordError";
import { PLAN_ORIGINS } from "~/lib/progress/vocabulary";
import type { VaultDatabase } from "~/lib/progress/vaultStorage";
import type { PlanRow } from "~/content/curriculum";

export type { PlanRow };

export interface PlanStorage {
  all(): Promise<readonly PlanRow[]>;
  /** Write the row of the plan, over the one that is there. */
  put(row: PlanRow): Promise<void>;
  /** Set `archived_at` of the plan. */
  archive(id: string, at: number): Promise<void>;
}

function problemsOf(row: PlanRow): string[] {
  const problems: string[] = [];
  if (row.id.trim() === "") problems.push("id must not be empty");
  if (!Number.isSafeInteger(row.version) || row.version < 1) problems.push("version must be a whole number from 1");
  if (!(PLAN_ORIGINS as readonly string[]).includes(row.origin)) problems.push(`origin must be one of ${PLAN_ORIGINS.join(", ")}`);
  if (row.senderName !== null && row.origin !== "contact") problems.push("sender_name is only for a plan from a contact");
  if (row.forClass && row.origin !== "self") problems.push("for_class is only for a plan of the user's own");
  return problems;
}

export const listPlans = async (storage: PlanStorage): Promise<PlanRow[]> => [...(await storage.all())];

/**
 * Write a plan. A version lower than the one stored is a step back, so it waits for a "yes" (FR-047):
 * the result is then `needsConfirmation` and nothing is written until the same call comes with `confirmed`.
 * A write keeps the time the plan was first made; a higher version shows an archived plan again.
 */
export async function savePlan(storage: PlanStorage, row: PlanRow, options: { confirmed?: boolean } = {}): Promise<"saved" | "needsConfirmation"> {
  const problems = problemsOf(row);
  if (problems.length > 0) throw new RecordError("plan", problems);
  const existing = (await storage.all()).find((other) => other.id === row.id);
  if (existing && existing.version > row.version && !options.confirmed) return "needsConfirmation";
  const archivedAt = existing ? (row.version > existing.version ? null : existing.archivedAt) : row.archivedAt;
  await storage.put({ ...row, createdAt: existing?.createdAt ?? row.createdAt, archivedAt });
  return "saved";
}

export async function archivePlan(storage: PlanStorage, id: string, now: number): Promise<void> {
  await storage.archive(id, now);
}

/** The plans over the database of the vault. */
export function vaultPlans(orm: VaultDatabase): PlanStorage {
  return {
    all: () => orm.select().from(schema.plans),
    put: async (row) => {
      const { id: _id, ...changes } = row;
      await orm.insert(schema.plans).values(row).onConflictDoUpdate({
        // The vault's SQL check accepts only a plain column name as conflict target (see vaultUnitRuns).
        target: sql`${sql.identifier(schema.plans.id.name)}`,
        set: changes,
      });
    },
    archive: async (id, at) => {
      await orm.update(schema.plans).set({ archivedAt: at }).where(eq(schema.plans.id, id));
    },
  };
}
