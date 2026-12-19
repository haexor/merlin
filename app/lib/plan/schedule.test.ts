import { describe, expect, it } from "vitest";
import { PLAN_FORMAT, type Plan, type Stage } from "~/content/curriculum";
import type { Library } from "./graph";
import { NO_PROGRESS, type SkillProgress } from "./progress";
import { route } from "./route";
import { distribute } from "./schedule";

const skills = ["s1", "s2", "s3", "s4", "s5"];
const library: Library = { skills: skills.map((id) => ({ id, requires: [] })), units: skills.map((id, index) => ({ id: `m${index + 1}`, skillId: id })) };
const planOf = (...stages: Stage[]): Plan => ({ format: PLAN_FORMAT, id: "p", version: 1, title: "P", license: "CC0-1.0", stages });
const progress = (entries: Record<string, number>): Map<string, SkillProgress> => new Map(Object.entries(entries).map(([id, stars]) => [id, { ...NO_PROGRESS, stars, started: stars > 0 }]));

const five = planOf({ title: "A", modules: ["m1", "m2", "m3"] }, { title: "B", modules: ["m4", "m5"] });
const base = { today: "2027-01-10", date: "2027-01-20" };
const run = (goal: Parameters<typeof distribute>[0]["goal"], options: Partial<Parameters<typeof distribute>[0]> = {}, known: Record<string, number> = {}) => {
  const state = progress(known);
  return distribute({ route: route(five, library, state, [], {}), goal, due: [], progress: state, ...base, ...options });
};
const modulesOf = (day: { stations: readonly { moduleId?: string }[] }) => day.stations.filter((station) => station.moduleId).map((station) => station.moduleId);

describe("distribute: the days until the date", () => {
  it("spreads the open modules in the order of the plan over the days from today to the day before the date", () => {
    const plan = run("one_unit");
    expect(plan.days.map((day) => day.day)).toEqual(Array.from({ length: 10 }, (_, index) => `2027-01-${String(10 + index).padStart(2, "0")}`));
    expect(plan.days.flatMap(modulesOf)).toEqual(["m1", "m2", "m3", "m4", "m5"]);
    expect(plan.tight).toBe(false);
  });

  it("puts no more new modules on a day than the goal of the day allows: one, or two", () => {
    expect(run("one_unit").days.every((day) => modulesOf(day).length <= 1)).toBe(true);
    const two = run("two_units");
    expect(two.days.every((day) => modulesOf(day).length <= 2)).toBe(true);
    expect(modulesOf(two.days[0]!)).toEqual(["m1", "m2"]);
  });

  it("puts the due repetitions on today, next to the modules", () => {
    const plan = run("one_unit", { due: ["s1"] }, { s1: 3 });
    expect(plan.days[0]!.repetitions).toEqual(["s1"]);
    expect(plan.days.slice(1).every((day) => day.repetitions.length === 0)).toBe(true);
  });

  it("puts the stage checks on the last day before the date, and keeps modules off that day when there is room", () => {
    const plan = run("two_units");
    const last = plan.days.at(-1)!;
    expect(last.day).toBe("2027-01-19");
    expect(last.stations.filter((station) => station.kind === "check")).toHaveLength(2);
    expect(modulesOf(last)).toEqual([]);
    expect(plan.days.slice(0, -1).flatMap((day) => day.stations).filter((station) => station.kind === "check")).toEqual([]);
  });

  it("leaves out what is done and starts the days at today, so missed days are not made up", () => {
    const plan = run("one_unit", {}, { s1: 2, s2: 3 });
    expect(plan.days.flatMap(modulesOf)).toEqual(["m3", "m4", "m5"]);
    expect(plan.days[0]!.day).toBe("2027-01-10");
    const later = run("one_unit", { today: "2027-01-15" }, { s1: 2, s2: 3 });
    expect(later.days.map((day) => day.day)[0]).toBe("2027-01-15");
    expect(later.days.flatMap(modulesOf)).toEqual(["m3", "m4", "m5"]);
  });

  it("moves with a new date and shows the same work on the new days", () => {
    const sooner = run("one_unit", { date: "2027-01-17" });
    expect(sooner.days).toHaveLength(7);
    expect(sooner.days.flatMap(modulesOf)).toEqual(["m1", "m2", "m3", "m4", "m5"]);
  });
});

describe("distribute: not enough days (FR-021)", () => {
  it("is tight when the modules do not fit, and says what is left over", () => {
    const plan = run("one_unit", { date: "2027-01-14" });
    expect(plan.tight).toBe(true);
    expect(plan.days).toHaveLength(4);
    expect(plan.unplaced.length).toBeGreaterThan(0);
  });

  it("suggests starting with the placement test and taking the skills with fewer stars first", () => {
    const plan = run("one_unit", { date: "2027-01-14" }, { s1: 1, s2: 0, s3: 1, s4: 0, s5: 1 });
    expect(plan.startWithPlacement).toBe(true);
    expect(plan.days.flatMap(modulesOf).slice(0, 2)).toEqual(["m2", "m4"]);
    expect(plan.order.map((station) => station.moduleId)).toEqual(["m2", "m4", "m1", "m3", "m5"]);
  });

  it("is not tight when everything fits, and then keeps the order of the plan", () => {
    const plan = run("one_unit");
    expect(plan.startWithPlacement).toBe(false);
    expect(plan.order.map((station) => station.moduleId)).toEqual(["m1", "m2", "m3", "m4", "m5"]);
  });

  it("is tight with a date that is today or past, and has no days", () => {
    const plan = run("one_unit", { date: "2027-01-10" });
    expect(plan.days).toEqual([]);
    expect(plan.tight).toBe(true);
  });

  it("has nothing to place when the goal is only repetition, which is tight for any open module", () => {
    const plan = run("repetition_only");
    expect(plan.days.flatMap(modulesOf)).toEqual([]);
    expect(plan.tight).toBe(true);
  });

  it("is not tight when nothing is left to do", () => {
    const plan = run("one_unit", { date: "2027-01-12" }, { s1: 3, s2: 3, s3: 3, s4: 3, s5: 3 });
    expect(plan.tight).toBe(false);
  });
});
