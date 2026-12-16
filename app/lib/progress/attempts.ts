/**
 * Attempts (data-model.md section 2): appended once, read, never changed or removed. The storage is
 * a parameter, so the vault is not needed to test it; the app gives it one over the database. The
 * storage interface has no way to change or delete a row, and neither has this module.
 */
import { RecordError } from "./recordError";
import { validateAttempt, type AttemptRow } from "./validators";

export { RecordError };

export interface AttemptStorage {
  all(): Promise<readonly AttemptRow[]>;
  /** Add a row. Never changes a row that is there. */
  append(row: AttemptRow): Promise<void>;
}

export interface AttemptFilter {
  readonly taskTypeId?: string;
  readonly areaId?: string;
  readonly unitId?: string;
}

/** Check an attempt against the ones already written and append it. */
export async function recordAttempt(storage: AttemptStorage, row: AttemptRow): Promise<AttemptRow> {
  const earlier = await storage.all();
  if (earlier.some((other) => other.id === row.id)) throw new RecordError("attempt", [`an attempt with the id ${row.id} exists; attempts are never overwritten`]);
  const validation = validateAttempt(row, earlier);
  if (!validation.ok) throw new RecordError("attempt", validation.problems);
  await storage.append(row);
  return row;
}

/** The attempts in the order they were made, optionally of one task type, area or unit. */
export async function listAttempts(storage: AttemptStorage, filter: AttemptFilter = {}): Promise<AttemptRow[]> {
  const rows = (await storage.all()).filter(
    (row) =>
      (filter.taskTypeId === undefined || row.taskTypeId === filter.taskTypeId) &&
      (filter.areaId === undefined || row.areaId === filter.areaId) &&
      (filter.unitId === undefined || row.unitId === filter.unitId),
  );
  return rows.sort((left, right) => left.attemptedAt - right.attemptedAt || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
}

/** The seeds a task type has had, so that a repetition can pick one it has not (FR-015). */
export function seedsSeen(attempts: readonly AttemptRow[], taskTypeId: string): Set<number> {
  return new Set(attempts.filter((row) => row.taskTypeId === taskTypeId).map((row) => row.taskSeed));
}
