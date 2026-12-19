import { describe, expect, it } from "vitest";
import { PLAN_FORMAT, type Plan, type Stage } from "~/content/curriculum";
import { route, type Route, type Station } from "./route";
import type { Library } from "./graph";
import { NO_PROGRESS, type SkillProgress } from "./progress";

const library: Library = {
  skills: [
    { id: "s1", requires: [] },
    { id: "s2", requires: ["s1"] },
    { id: "s3", requires: [] },
    { id: "s4", requires: [] },
    { id: "s5", requires: [] },
  ],
  units: [
    { id: "m1", skillId: "s1" },
    { id: "m2", skillId: "s2" },
    { id: "m3", skillId: "s3" },
    { id: "m4", skillId: "s4" },
    { id: "m5", skillId: "s5" },
    { id: "m1b", skillId: "s1", replaces: "m1-old" },
  ],
};

const planOf = (...stages: Stage[]): Plan => ({ format: PLAN_FORMAT, id: "p", version: 1, title: "P", license: "CC0-1.0", stages });
const stage = (title: string, modules: string[], extra: Partial<Stage> = {}): Stage => ({ title, modules, ...extra });
const known = (stars: number, rest: Partial<SkillProgress> = {}): SkillProgress => ({ ...NO_PROGRESS, stars, started: stars > 0, ...rest });
const progress = (entries: Record<string, SkillProgress>) => new Map(Object.entries(entries));

const stationsOf = (result: Route, stageIndex = 0): readonly Station[] => result.stages[stageIndex]!.stations;
const states = (stations: readonly Station[]) => stations.map((station) => `${station.kind}:${station.moduleId ?? "-"}:${station.state}`);

describe("route", () => {
  it("puts you here on the first station of the main line that is not done", () => {
    const result = route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(3) }), [], {});
    expect(result.here?.moduleId).toBe("m3");
    expect(result.here?.state).toBe("current");
    expect(result.next).toBe(result.here);
    expect(states(stationsOf(result))).toEqual(["module:m1:done", "module:m3:current", "check:-:open"]);
  });

  it("counts a station as done from two stars on, however they were reached", () => {
    const result = route(planOf(stage("A", ["m1"])), library, progress({ s1: known(2) }), [], {});
    expect(stationsOf(result)[0]!.state).toBe("done");
    expect(result.here?.kind).toBe("check");
  });

  it("locks a station when a prerequisite has neither a star nor a begun module, and says which and where", () => {
    const result = route(planOf(stage("A", ["m2"]), stage("B", ["m1"])), library, progress({}), [], {});
    const locked = stationsOf(result)[0]!;
    expect(locked.state).toBe("locked");
    expect(locked.reason).toEqual({ missingSkillId: "s1", teachingModuleId: "m1" });
    expect(result.here).toBe(locked);
  });

  it("does not lock a station whose prerequisite was begun or has a star", () => {
    expect(route(planOf(stage("A", ["m1", "m2"])), library, progress({ s1: known(0, { started: true }) }), [], {}).stages[0]!.stations[2]!.state).toBe("open");
    expect(route(planOf(stage("A", ["m2"])), library, progress({ s1: known(1) }), [], {}).stages[0]!.stations[0]!.state).toBe("current");
  });

  it("keeps detours apart from the main line, so they never count for the stage", () => {
    const result = route(planOf(stage("A", ["m1"], { optional: ["m3", "m4"] })), library, progress({ s1: known(2) }), [], {});
    expect(result.stages[0]!.detours.map((station) => [station.kind, station.moduleId, station.state])).toEqual([
      ["detour", "m3", "open"],
      ["detour", "m4", "open"],
    ]);
    expect(result.stages[0]).toMatchObject({ skills: 1, worked: 0 });
    expect(result.here?.kind).toBe("check");
  });

  it("puts a due repetition before the next new module and makes it the next step, while you stay at the module", () => {
    const result = route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(3) }), ["s1"], {});
    expect(states(stationsOf(result))).toEqual(["module:m1:done", "repetition:-:open", "module:m3:current", "check:-:open"]);
    expect(result.next?.kind).toBe("repetition");
    expect(result.next?.skillIds).toEqual(["s1"]);
    expect(result.here?.moduleId).toBe("m3");
  });

  it("ignores a due skill that the plan does not teach", () => {
    const result = route(planOf(stage("A", ["m3"])), library, progress({ s1: known(3) }), ["s1"], {});
    expect(states(stationsOf(result)).some((entry) => entry.startsWith("repetition"))).toBe(false);
  });

  it("ends every stage that has stations with a stage check on the skills of the stage, done when each was checked", () => {
    const open = route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(3, { checked: true }), s3: known(3) }), [], {});
    const check = stationsOf(open).at(-1)!;
    expect(check).toMatchObject({ kind: "check", state: "current", skillIds: ["s1", "s3"] });
    const done = route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(3, { checked: true }), s3: known(3, { checked: true }) }), [], {});
    expect(stationsOf(done).at(-1)!.state).toBe("done");
    expect(done.finished).toBe(true);
  });

  it("shows a stage without modules as coming soon and does not stop at it", () => {
    const result = route(planOf(stage("Leer", []), stage("B", ["m1"])), library, progress({}), [], {});
    expect(result.stages[0]).toMatchObject({ comingSoon: true, stations: [], skills: 0 });
    expect(result.here?.moduleId).toBe("m1");
  });

  it("shows the successor of a replaced module in its place and a module the library does not know as missing", () => {
    const result = route(planOf(stage("A", ["m1-old", "gone", "m3"])), library, progress({}), [], {});
    expect(states(stationsOf(result))).toEqual(["placement:-:open", "module:m1b:current", "module:gone:missing", "module:m3:open", "check:-:open"]);
    expect(stationsOf(result)[2]!.skillId).toBeUndefined();
    expect(route(planOf(stage("A", ["gone", "m3"])), library, progress({}), [], {}).here?.moduleId).toBe("m3");
  });

  it("asks for the choice first in a stage with a choice, and shows the other groups below it afterwards", () => {
    const plan = planOf(stage("W", [], { choices: [{ title: "Eins", modules: ["m1"] }, { title: "Zwei", modules: ["m3", "m4"] }] }));
    const before = route(plan, library, progress({}), [], {});
    expect(states(stationsOf(before))).toEqual(["choice:-:current"]);
    expect(before.here?.kind).toBe("choice");
    expect(before.stages[0]!.groups.map((group) => [group.title, group.chosen])).toEqual([["Eins", false], ["Zwei", false]]);

    const after = route(plan, library, progress({}), [], { 0: 1 });
    expect(states(stationsOf(after))).toEqual(["placement:-:open", "module:m3:current", "module:m4:open", "check:-:open"]);
    expect(after.stages[0]!.groups.map((group) => [group.title, group.chosen, group.stations.length])).toEqual([["Eins", false, 1], ["Zwei", true, 2]]);
    expect(after.stages[0]!.detours).toEqual([]);
  });

  it("shows a choice whose groups have no module yet as coming soon, with nothing to choose", () => {
    const result = route(planOf(stage("W", [], { choices: [{ title: "Eins", modules: [] }] })), library, progress({}), [], {});
    expect(result.stages[0]).toMatchObject({ comingSoon: true, stations: [] });
    expect(result.finished).toBe(false);
  });

  it("is finished when everything is done, and then has no here and no next", () => {
    const result = route(planOf(stage("A", ["m1"])), library, progress({ s1: known(3, { checked: true }) }), [], {});
    expect(result).toMatchObject({ finished: true, here: null, next: null });
  });

  it("is not finished for a plan with nothing in it yet", () => {
    const result = route(planOf(stage("A", [])), library, progress({}), [], {});
    expect(result).toMatchObject({ finished: false, here: null, next: null });
    expect(result.stages[0]!.comingSoon).toBe(true);
  });

  it("counts the skills of a stage that are worked out at three stars", () => {
    const result = route(planOf(stage("A", ["m1", "m3", "m4"])), library, progress({ s1: known(3), s3: known(2) }), [], {});
    expect(result.stages[0]).toMatchObject({ skills: 3, worked: 1, done: false });
  });

  it("offers the placement test at the start of a stage with two or more open modules, for those skills in the order of the plan", () => {
    const result = route(planOf(stage("A", ["m1", "m3", "m4"])), library, progress({ s3: known(2) }), [], {});
    expect(stationsOf(result)[0]).toMatchObject({ kind: "placement", state: "open", skillIds: ["s1", "s4"] });
    expect(stationsOf(result)[0]!.id).toBe("0:placement");
  });

  it("offers no placement test for a stage with fewer than two open modules", () => {
    expect(route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(2) }), [], {}).stages[0]!.stations.some((entry) => entry.kind === "placement")).toBe(false);
    expect(route(planOf(stage("A", ["m1"], { optional: ["m3", "m4"] })), library, progress({}), [], {}).stages[0]!.stations.some((entry) => entry.kind === "placement")).toBe(false);
  });

  it("never makes the placement test the place you are at or the next step, and never holds back finished", () => {
    const result = route(planOf(stage("A", ["m1", "m3"])), library, progress({}), [], {});
    expect(result.here?.moduleId).toBe("m1");
    expect(result.next?.moduleId).toBe("m1");
    const done = route(planOf(stage("A", ["m1", "m3"])), library, progress({ s1: known(3, { checked: true }), s3: known(3, { checked: true }) }), [], {});
    expect(done.finished).toBe(true);
  });

  it("shows the station done in every plan that has the module, because the stars hang on the skill (SC-009)", () => {
    const stars = progress({ s1: known(2) });
    const planA = planOf(stage("A", ["m1", "m3"]));
    const planB: Plan = { ...planOf(stage("Anderes", ["m4", "m1"])), id: "b" };
    const inA = route(planA, library, stars, [], {}).stages[0]!.stations.find((entry) => entry.moduleId === "m1");
    const inB = route(planB, library, stars, [], {}).stages[0]!.stations.find((entry) => entry.moduleId === "m1");
    expect([inA?.state, inB?.state]).toEqual(["done", "done"]);
  });
});
