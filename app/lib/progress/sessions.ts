/**
 * Sessions (data-model.md section 2): one row per day's session. The row is written when the
 * session starts; `goal_reached_at` is written once when the goal is reached and never again.
 * The storage is a parameter, so the vault is not needed to test it.
 */
import { RecordError } from "./recordError";
import { validateSession, type SessionRow } from "./validators";

export { RecordError };

export interface SessionStorage {
  /** The session that was started last on a day, if there is one. */
  latestOfDay(day: string): Promise<SessionRow | undefined>;
  insert(row: SessionRow): Promise<void>;
  /** Set `goal_reached_at` of a session whose value is still empty. Never changes one that is set. */
  setGoalReachedIfEmpty(id: string, at: number): Promise<void>;
}

/** Start a session, or take over the one of the same day that was started before. */
export async function beginSession(storage: SessionStorage, row: SessionRow): Promise<SessionRow> {
  const validation = validateSession(row);
  if (!validation.ok) throw new RecordError("session", validation.problems);
  const existing = await storage.latestOfDay(row.day);
  if (existing) return existing;
  await storage.insert(row);
  return row;
}

/** Note that the goal of a session is reached, once. A second call leaves the first time. */
export async function reachGoal(storage: SessionStorage, session: SessionRow, at: number): Promise<SessionRow> {
  if (session.goalReachedAt !== null) return session;
  const next = { ...session, goalReachedAt: at };
  const validation = validateSession(next);
  if (!validation.ok) throw new RecordError("session", validation.problems);
  await storage.setGoalReachedIfEmpty(session.id, at);
  return next;
}
