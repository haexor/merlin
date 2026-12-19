import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { memoryPlans, memorySettings } from "~~/tests/helpers/progressStorage";
import { PLAN_FORMAT, type Plan } from "~/content/curriculum";
import { usePlansStore } from "./plans";

const plan = (id: string, version = 1, title = id): Plan => ({ format: PLAN_FORMAT, id, version, title, license: "CC0-1.0", stages: [{ title: "E", modules: ["a"] }] });

beforeEach(() => setActivePinia(createPinia()));

async function connected(stored: Plan[] = []) {
  const store = usePlansStore();
  const plans = memoryPlans();
  const settings = memorySettings();
  await store.connect({ plans, settings }, [plan("merlin-plan")]);
  for (const own of stored) await store.save(own, { origin: "self", now: 1000 });
  return { store, plans, settings };
}

describe("plans store", () => {
  it("lists the plans of Merlin first, then the stored ones, each with its origin", async () => {
    const { store } = await connected([plan("mein-plan")]);
    expect(store.entries.map((entry) => [entry.plan.id, entry.origin])).toEqual([["merlin-plan", "merlin"], ["mein-plan", "self"]]);
  });

  it("has no current plan until one is chosen, and keeps the choice in the settings", async () => {
    const { store, settings } = await connected([plan("mein-plan")]);
    expect(store.current).toBeNull();
    await store.select("mein-plan");
    expect(store.current?.plan.id).toBe("mein-plan");
    expect(settings.row?.currentPlanId).toBe("mein-plan");
  });

  it("takes a plan of Merlin as current by its id, and forgets a current plan that is gone", async () => {
    const { store, settings } = await connected();
    await store.select("merlin-plan");
    expect(store.current?.origin).toBe("merlin");
    await settings.save({ currentPlanId: "weg" });
    await store.reload();
    expect(store.current).toBeNull();
  });

  it("saves a plan and asks before an older version replaces a newer one", async () => {
    const { store } = await connected([plan("mein-plan", 3)]);
    expect(await store.save(plan("mein-plan", 2), { origin: "self", now: 2000 })).toBe("needsConfirmation");
    expect(store.entries.find((entry) => entry.plan.id === "mein-plan")!.plan.version).toBe(3);
    expect(await store.save(plan("mein-plan", 2), { origin: "self", now: 2000 }, { confirmed: true })).toBe("saved");
    expect(store.entries.find((entry) => entry.plan.id === "mein-plan")!.plan.version).toBe(2);
  });

  it("archives a plan, shows it apart, and has no way to delete one", async () => {
    const { store } = await connected([plan("mein-plan")]);
    await store.archive("mein-plan", 5000);
    expect(store.active.map((entry) => entry.plan.id)).toEqual(["merlin-plan"]);
    expect(store.archived.map((entry) => entry.plan.id)).toEqual(["mein-plan"]);
    expect(Object.keys(store).filter((name) => /delete|remove/i.test(name))).toEqual([]);
  });

  it("cannot archive or save over a plan of Merlin", async () => {
    const { store } = await connected();
    await expect(store.archive("merlin-plan", 1)).rejects.toThrow();
    await expect(store.save(plan("merlin-plan", 2), { origin: "self", now: 1 })).rejects.toThrow(/Merlin/);
  });

  it("remembers the group chosen in a stage for each plan", async () => {
    const { store, settings } = await connected();
    expect(store.choicesOf("merlin-plan")).toEqual({});
    await store.choose("merlin-plan", 5, 2);
    expect(store.choicesOf("merlin-plan")).toEqual({ 5: 2 });
    expect(JSON.parse(settings.row!.planChoicesJson!)).toEqual({ "merlin-plan": { 5: 2 } });
  });

  it("keeps the sender of a plan from a contact, and the plan for a class only for the author", async () => {
    const { store } = await connected();
    await store.save(plan("klasse"), { origin: "self", now: 1, forClass: true });
    await store.save(plan("von-frau-x"), { origin: "contact", now: 1, senderName: "Frau X" });
    const byId = Object.fromEntries(store.entries.map((entry) => [entry.plan.id, entry]));
    expect(byId.klasse).toMatchObject({ origin: "self", forClass: true, senderName: null });
    expect(byId["von-frau-x"]).toMatchObject({ origin: "contact", forClass: false, senderName: "Frau X" });
  });

  it("keeps the default goal of the day in the settings", async () => {
    const { store, settings } = await connected();
    expect(store.settings.defaultDailyGoal).toBe("one_unit");
    await store.setDailyGoal("two_units");
    expect(store.settings.defaultDailyGoal).toBe("two_units");
    expect(settings.row?.defaultDailyGoal).toBe("two_units");
  });
});
