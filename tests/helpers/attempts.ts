/** Attempts for tests of the stars: a row with sensible defaults and the fields a test cares about. */
import { createRandom } from "~/lib/tasks/random";
import type { AttemptRow } from "~/lib/progress/validators";

let counter = 0;

export function attempt(overrides: Partial<AttemptRow> = {}): AttemptRow {
  counter += 1;
  return {
    id: `attempt-${counter}`,
    taskTypeId: "type-a",
    taskSeed: counter,
    unitId: "unit-1",
    areaId: "area-1",
    phase: "free",
    helpLevel: 0,
    outcome: "solved",
    answerJson: '"x"',
    firstErrorLine: null,
    errorKind: null,
    submissionNo: 1,
    attemptedAt: 1_000 + counter,
    ...overrides,
  };
}

/** A reproducible mess of attempts of every phase, outcome and help level, in time order. */
export function manyAttempts(seed: number, count: number): AttemptRow[] {
  const random = createRandom(seed);
  const phases = ["guided", "free", "final", "check", "repetition", "deepening"] as const;
  const outcomes = ["solved", "wrong", "skipped", "gave_up"] as const;
  return Array.from({ length: count }, (_, index) =>
    attempt({
      id: `many-${seed}-${index}`,
      taskTypeId: random.pick(["type-a", "type-b", "type-c"]),
      taskSeed: index,
      phase: random.pick(phases),
      outcome: random.pick(outcomes),
      helpLevel: random.pick([0, 0, 1, 2, 3] as const),
      submissionNo: random.pick([1, 1, 2]),
      attemptedAt: 10_000 + index * 1_000,
    }),
  );
}
