import { describe, expect, it } from "vitest";
import { memorySettings } from "~~/tests/helpers/progressStorage";
import { readSettings, writeSettings } from "./settings";

describe("the settings row me", () => {
  it("reads the defaults when there is no row yet", async () => {
    expect(await readSettings(memorySettings())).toEqual({ currentPlanId: null, planChoices: {}, repetitionIntervals: null, defaultDailyGoal: "one_unit", animationsEnabled: true });
  });

  it("writes the current plan and reads it back; null clears it", async () => {
    const storage = memorySettings();
    await writeSettings(storage, { currentPlanId: "sn-gym-9-mathe" });
    expect((await readSettings(storage)).currentPlanId).toBe("sn-gym-9-mathe");
    await writeSettings(storage, { currentPlanId: null });
    expect((await readSettings(storage)).currentPlanId).toBeNull();
  });

  it("keeps the choices of the plans as plan id, stage, group", async () => {
    const storage = memorySettings();
    await writeSettings(storage, { planChoices: { plan: { 2: 1 } } });
    expect((await readSettings(storage)).planChoices).toEqual({ plan: { 2: 1 } });
    expect(storage.row?.planChoicesJson).toBe('{"plan":{"2":1}}');
  });

  it("changes only what is given, and takes the intervals and the daily goal", async () => {
    const storage = memorySettings();
    await writeSettings(storage, { repetitionIntervals: [2, 4], defaultDailyGoal: "two_units" });
    await writeSettings(storage, { currentPlanId: "p" });
    expect(await readSettings(storage)).toMatchObject({ repetitionIntervals: [2, 4], defaultDailyGoal: "two_units", currentPlanId: "p" });
  });

  it("does not trust a damaged column: bad JSON, a wrong shape or bad intervals give the default", async () => {
    const storage = memorySettings();
    await storage.save({ planChoicesJson: "not json", repetitionIntervalsJson: '["x"]' });
    expect(await readSettings(storage)).toMatchObject({ planChoices: {}, repetitionIntervals: null });
    await storage.save({ planChoicesJson: '{"p":{"a":"b"}}', repetitionIntervalsJson: "[0, 3]" });
    expect(await readSettings(storage)).toMatchObject({ planChoices: {}, repetitionIntervals: null });
  });

  it("refuses an interval list that is empty or has a number that is not a whole day count", async () => {
    await expect(writeSettings(memorySettings(), { repetitionIntervals: [] })).rejects.toThrow();
    await expect(writeSettings(memorySettings(), { repetitionIntervals: [1, 2.5] })).rejects.toThrow();
  });
});
