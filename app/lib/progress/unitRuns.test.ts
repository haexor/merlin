import { describe, expect, it } from "vitest";
import * as module from "./unitRuns";
import { FINISHED_PHASE, RecordError, finishRun, resumeRun, saveRun, type UnitRunStorage } from "./unitRuns";
import type { UnitRunRow } from "./validators";

/** One row per unit, written over: the same as the vault's insert with a conflict on the unit. */
function memory(): UnitRunStorage & { rows: Map<string, UnitRunRow> } {
  const rows = new Map<string, UnitRunRow>();
  return {
    rows,
    get: async (unitId) => rows.get(unitId),
    all: async () => [...rows.values()],
    put: async (row) => {
      rows.set(row.unitId, { ...row });
    },
  };
}

const run = (overrides: Partial<UnitRunRow> = {}): UnitRunRow => ({
  unitId: "unit-1",
  phaseIndex: 3,
  stepIndex: 1,
  draftJson: JSON.stringify({ baseSeed: 4711, tasks: { "3:0": { answer: { xs: "-3", ys: "" }, helpLevel: 1 } } }),
  updatedAt: 5000,
  ...overrides,
});

describe("saveRun and resumeRun (FR-014)", () => {
  it("resumes in the middle of the guided practice with the draft as it was", async () => {
    const storage = memory();
    await saveRun(storage, run());
    const resumed = await resumeRun(storage, "unit-1");
    expect(resumed).toEqual(run());
    expect(JSON.parse(resumed!.draftJson)).toEqual({ baseSeed: 4711, tasks: { "3:0": { answer: { xs: "-3", ys: "" }, helpLevel: 1 } } });
  });

  it("keeps at most one run for a unit: a later save takes the place of the earlier one", async () => {
    const storage = memory();
    await saveRun(storage, run());
    await saveRun(storage, run({ stepIndex: 2, draftJson: "{}", updatedAt: 6000 }));
    expect(storage.rows.size).toBe(1);
    expect(await resumeRun(storage, "unit-1")).toMatchObject({ stepIndex: 2, draftJson: "{}", updatedAt: 6000 });
  });

  it("has nothing to resume for a unit that was never begun", async () => {
    expect(await resumeRun(memory(), "unit-1")).toBeUndefined();
  });

  it("keeps the runs of different units apart", async () => {
    const storage = memory();
    await saveRun(storage, run());
    await saveRun(storage, run({ unitId: "unit-2", phaseIndex: 1, stepIndex: 0 }));
    expect((await resumeRun(storage, "unit-1"))!.phaseIndex).toBe(3);
    expect((await resumeRun(storage, "unit-2"))!.phaseIndex).toBe(1);
  });

  it("refuses a row that is not valid and writes nothing", async () => {
    const storage = memory();
    for (const bad of [
      run({ unitId: "" }),
      run({ phaseIndex: -1 }),
      run({ phaseIndex: FINISHED_PHASE + 1 }),
      run({ stepIndex: 1.5 }),
      run({ draftJson: "not json" }),
      run({ updatedAt: -1 }),
    ]) {
      await expect(saveRun(storage, bad)).rejects.toBeInstanceOf(RecordError);
    }
    expect(storage.rows.size).toBe(0);
  });
});

describe("finishRun", () => {
  it("marks the run as finished, so that there is nothing to resume, and keeps the row (nothing is deleted)", async () => {
    const storage = memory();
    await saveRun(storage, run());
    await finishRun(storage, "unit-1", 9000);
    expect(await resumeRun(storage, "unit-1")).toBeUndefined();
    expect(storage.rows.get("unit-1")).toMatchObject({ phaseIndex: FINISHED_PHASE, updatedAt: 9000 });
  });

  it("lets a finished unit be begun again", async () => {
    const storage = memory();
    await finishRun(storage, "unit-1", 9000);
    await saveRun(storage, run({ phaseIndex: 0, stepIndex: 0, draftJson: "{}", updatedAt: 9500 }));
    expect((await resumeRun(storage, "unit-1"))!.phaseIndex).toBe(0);
  });
});

describe("the interface", () => {
  it("has no way to delete a run", () => {
    expect(Object.keys(module).filter((name) => /delete|remove|clear/i.test(name))).toEqual([]);
  });
});
