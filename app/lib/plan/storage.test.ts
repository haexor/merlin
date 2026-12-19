import { describe, expect, it } from "vitest";
import { memoryPlans } from "~~/tests/helpers/progressStorage";
import { archivePlan, listPlans, savePlan, type PlanRow } from "./storage";

const row = (overrides: Partial<PlanRow> = {}): PlanRow => ({
  id: "mein-plan",
  version: 1,
  title: "Klassenarbeit",
  origin: "self",
  senderName: null,
  senderContactId: null,
  license: "CC-BY-SA-4.0",
  date: null,
  entriesJson: '{"stages":[{"title":"E","modules":["a"]}]}',
  createdAt: 1000,
  updatedAt: 1000,
  forClass: false,
  archivedAt: null,
  ...overrides,
});

describe("the storage of the plans", () => {
  it("saves a plan and reads it back as it was", async () => {
    const storage = memoryPlans();
    expect(await savePlan(storage, row())).toBe("saved");
    expect(await listPlans(storage)).toEqual([row()]);
  });

  it("writes over a plan of the same id with a higher or the same version, and keeps when it was made", async () => {
    const storage = memoryPlans([row()]);
    expect(await savePlan(storage, row({ version: 2, title: "Neu", createdAt: 5000, updatedAt: 5000 }))).toBe("saved");
    expect(await savePlan(storage, row({ version: 2, title: "Nochmal", updatedAt: 6000 }))).toBe("saved");
    expect(await listPlans(storage)).toEqual([row({ version: 2, title: "Nochmal", createdAt: 1000, updatedAt: 6000 })]);
  });

  it("asks before an older version takes the place of a newer one, and does nothing until it is confirmed", async () => {
    const storage = memoryPlans([row({ version: 3 })]);
    expect(await savePlan(storage, row({ version: 2 }))).toBe("needsConfirmation");
    expect((await listPlans(storage))[0]!.version).toBe(3);
    expect(await savePlan(storage, row({ version: 2 }), { confirmed: true })).toBe("saved");
    expect((await listPlans(storage))[0]!.version).toBe(2);
  });

  it("archives a plan by setting archived_at, and shows it again with a newer version", async () => {
    const storage = memoryPlans([row()]);
    await archivePlan(storage, "mein-plan", 9000);
    expect((await listPlans(storage))[0]!.archivedAt).toBe(9000);
    await savePlan(storage, row({ updatedAt: 9500 }));
    expect((await listPlans(storage))[0]!.archivedAt).toBe(9000);
    await savePlan(storage, row({ version: 2 }));
    expect((await listPlans(storage))[0]!.archivedAt).toBeNull();
  });

  it("has no way to delete a plan", async () => {
    const storage = memoryPlans([row()]);
    expect(Object.keys(storage).filter((name) => /delete|remove|clear|reset/i.test(name))).toEqual([]);
    const module = await import("./storage");
    expect(Object.keys(module).filter((name) => /delete|remove|clear|reset/i.test(name))).toEqual([]);
  });

  it("refuses a plan row that is not valid, and says every reason", async () => {
    const storage = memoryPlans();
    await expect(savePlan(storage, row({ id: " ", version: 0, origin: "merlin" as never }))).rejects.toThrow(/id.*version.*origin/s);
    expect(await listPlans(storage)).toEqual([]);
  });

  it("takes a sender name only for a plan from a contact", async () => {
    await expect(savePlan(memoryPlans(), row({ origin: "self", senderName: "Frau X" }))).rejects.toThrow(/sender_name/);
    await expect(savePlan(memoryPlans(), row({ origin: "contact", senderName: "Frau X" }))).resolves.toBe("saved");
    await expect(savePlan(memoryPlans(), row({ origin: "contact", forClass: true }))).rejects.toThrow(/for_class/);
  });
});
