import { describe, expect, it } from "vitest";
import { memoryAttempts } from "~~/tests/helpers/progressStorage";
import * as module from "./attempts";
import { RecordError, listAttempts, recordAttempt, seedsSeen } from "./attempts";
import type { AttemptRow } from "./validators";

const attempt = (overrides: Partial<AttemptRow> = {}): AttemptRow => ({
  id: "a1",
  taskTypeId: "t",
  taskSeed: 1,
  unitId: "u",
  areaId: "area",
  phase: "free",
  helpLevel: 0,
  outcome: "solved",
  answerJson: "{}",
  firstErrorLine: null,
  errorKind: null,
  submissionNo: 1,
  attemptedAt: 1000,
  ...overrides,
});

describe("recordAttempt", () => {
  it("appends a valid attempt and gives it back", async () => {
    const storage = memoryAttempts();
    const row = attempt();
    expect(await recordAttempt(storage, row)).toEqual(row);
    expect(await listAttempts(storage)).toEqual([row]);
  });

  it("appends, it never changes what is there", async () => {
    const storage = memoryAttempts();
    const first = attempt({ id: "a1" });
    await recordAttempt(storage, first);
    await recordAttempt(storage, attempt({ id: "a2", taskSeed: 2, outcome: "wrong" }));
    expect(storage.rows).toHaveLength(2);
    expect(storage.rows[0]).toEqual(first);
  });

  it("refuses an invalid attempt, names the problems and writes nothing", async () => {
    const storage = memoryAttempts();
    const error = await recordAttempt(storage, attempt({ helpLevel: 7 as 0 })).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(RecordError);
    expect((error as InstanceType<typeof RecordError>).problems.join()).toContain("help_level");
    expect(storage.rows).toEqual([]);
  });

  it("refuses a second row with an id that exists, because an attempt is never overwritten", async () => {
    const storage = memoryAttempts();
    await recordAttempt(storage, attempt());
    await expect(recordAttempt(storage, attempt({ outcome: "wrong" }))).rejects.toBeInstanceOf(RecordError);
    expect(storage.rows).toHaveLength(1);
    expect(storage.rows[0]!.outcome).toBe("solved");
  });

  it("applies the rule for repetitions with the attempts it finds in the storage", async () => {
    const storage = memoryAttempts([attempt({ id: "old", taskSeed: 5 })]);
    await expect(recordAttempt(storage, attempt({ id: "r", phase: "repetition", taskSeed: 5 }))).rejects.toBeInstanceOf(RecordError);
    await expect(recordAttempt(storage, attempt({ id: "r", phase: "repetition", taskSeed: 6 }))).resolves.toBeTruthy();
  });

  it("has no way to change or remove an attempt", () => {
    expect(Object.keys(module).filter((name) => /delete|remove|clear|update|edit|reset|overwrite/i.test(name))).toEqual([]);
  });
});

describe("listAttempts", () => {
  it("sorts by time and then by id, whatever order the storage gives", async () => {
    const storage = memoryAttempts([
      attempt({ id: "c", attemptedAt: 3000 }),
      attempt({ id: "b", attemptedAt: 1000 }),
      attempt({ id: "a", attemptedAt: 1000 }),
    ]);
    expect((await listAttempts(storage)).map((row) => row.id)).toEqual(["a", "b", "c"]);
  });

  it("can look at one task type, one area or one unit", async () => {
    const storage = memoryAttempts([
      attempt({ id: "1", taskTypeId: "t1", areaId: "x", unitId: "u1" }),
      attempt({ id: "2", taskTypeId: "t2", areaId: "x", unitId: "u2" }),
      attempt({ id: "3", taskTypeId: "t1", areaId: "y", unitId: "u1" }),
    ]);
    expect((await listAttempts(storage, { taskTypeId: "t1" })).map((row) => row.id)).toEqual(["1", "3"]);
    expect((await listAttempts(storage, { areaId: "x" })).map((row) => row.id)).toEqual(["1", "2"]);
    expect((await listAttempts(storage, { unitId: "u1", areaId: "y" })).map((row) => row.id)).toEqual(["3"]);
  });
});

describe("seedsSeen", () => {
  it("gives the seeds a task type has had, so the repetition can pick another (FR-015)", () => {
    const rows = [attempt({ id: "1", taskSeed: 3 }), attempt({ id: "2", taskSeed: 4, taskTypeId: "other" }), attempt({ id: "3", taskSeed: 3, submissionNo: 2 })];
    expect([...seedsSeen(rows, "t")]).toEqual([3]);
    expect([...seedsSeen(rows, "none")]).toEqual([]);
  });
});
