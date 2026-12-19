/**
 * Runs of a unit that can be resumed (data-model.md section 2, FR-014): one row per unit, written over
 * as the student goes on. This is the state of work, not the learning record, so a later write may
 * take the place of an earlier one; nothing here removes a row. A finished run keeps its row, marked
 * by a phase index past the last phase, and is not resumed. The storage is a parameter, so the vault is
 * not needed to test it.
 */
import { RecordError } from "./recordError";
import { validateUnitRun, type UnitRunRow } from "./validators";

export { RecordError };

/** The phase index of a finished run: one past the last of the six phases. */
export const FINISHED_PHASE = 6;

export interface UnitRunStorage {
  get(unitId: string): Promise<UnitRunRow | undefined>;
  /** Every run, for the route: a skill whose module was begun counts as begun (data-model.md section 3). */
  all(): Promise<readonly UnitRunRow[]>;
  /** Write the row of the unit, over the one that is there. */
  put(row: UnitRunRow): Promise<void>;
}

/** Check a run and write it over the earlier one of the unit. */
export async function saveRun(storage: UnitRunStorage, row: UnitRunRow): Promise<UnitRunRow> {
  const validation = validateUnitRun(row);
  if (!validation.ok) throw new RecordError("unit run", validation.problems);
  await storage.put(row);
  return row;
}

/** The run to take up again, or `undefined` when the unit was never begun or the last run is finished. */
export async function resumeRun(storage: UnitRunStorage, unitId: string): Promise<UnitRunRow | undefined> {
  const row = await storage.get(unitId);
  return row && row.phaseIndex < FINISHED_PHASE ? row : undefined;
}

/** Mark the run of a unit as finished. */
export async function finishRun(storage: UnitRunStorage, unitId: string, now: number): Promise<void> {
  await saveRun(storage, { unitId, phaseIndex: FINISHED_PHASE, stepIndex: 0, draftJson: "{}", updatedAt: now });
}
