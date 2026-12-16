/**
 * The release gate as the app and the tests see it (contracts/content-format.md section 4,
 * SC-002): a task type is offered only when the hash in `verified.json` is the hash of the type as it
 * is now, and a released unit may only use such types. `pnpm content:verify` writes the hashes.
 */
import { contentHash } from "./hash";
import type { TaskType, Unit } from "./schema";

/** The content of `verified.json`: the hash that passed the gate, per task type id. */
export type Verified = Readonly<Record<string, string>>;

/** The task types a unit uses in its three practice phases, each once, in the order they appear. */
export function taskTypeIdsOf(unit: Unit): string[] {
  const [, , , guided, free, recall] = unit.phases;
  return [...new Set([...guided.taskTypeIds, ...free.taskTypeIds, ...recall.taskTypeIds])];
}

/** Has this task type passed the gate in its current form? */
export function isVerified(type: TaskType, verified: Verified): boolean {
  return verified[type.id] === contentHash(type);
}

/** What is wrong with the released units: one sentence per unit and task type that is missing or not verified. */
export function problemsOfReleasedUnits(units: readonly Unit[], types: readonly TaskType[], verified: Verified): string[] {
  const byId = new Map(types.map((type) => [type.id, type]));
  const problems: string[] = [];
  for (const unit of units.filter((candidate) => candidate.released)) {
    for (const typeId of taskTypeIdsOf(unit)) {
      const type = byId.get(typeId);
      if (!type) problems.push(`unit ${unit.id} is released but uses the task type ${typeId}, which does not exist`);
      else if (!isVerified(type, verified)) problems.push(`unit ${unit.id} is released but the task type ${typeId} has no valid entry in verified.json`);
    }
  }
  return problems;
}
