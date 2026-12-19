import { describe, expect, it } from "vitest";
import { parsePlan, PLAN_FORMAT, type Plan } from "~/content/curriculum";
import { addModule, addStage, insertBefore, moveModule, newPlan, removeModule, removeStage, renameStage } from "./edit";

const plan = (): Plan => ({ format: PLAN_FORMAT, id: "p", version: 1, title: "P", license: "CC0-1.0", stages: [{ title: "A", modules: ["a", "b", "c"] }, { title: "B", modules: ["d"] }] });
const modules = (value: Plan, stage = 0) => value.stages[stage]!.modules;

describe("edit a plan", () => {
  it("starts a plan with one empty stage in the format of a plan", () => {
    const fresh = newPlan({ id: "mein-plan", title: "Mein Plan", stageTitle: "Etappe 1" });
    expect(fresh).toMatchObject({ format: PLAN_FORMAT, id: "mein-plan", version: 1, title: "Mein Plan", stages: [{ title: "Etappe 1", modules: [] }] });
    expect(parsePlan(fresh).stages).toHaveLength(1);
  });

  it("adds a module at the end of a stage, and not twice in a plan", () => {
    expect(modules(addModule(plan(), 1, "e"), 1)).toEqual(["d", "e"]);
    expect(addModule(plan(), 1, "a")).toEqual(plan());
  });

  it("removes a module", () => {
    expect(modules(removeModule(plan(), 0, "b"))).toEqual(["a", "c"]);
    expect(removeModule(plan(), 0, "zzz")).toEqual(plan());
  });

  it("moves a module one place up or down inside its stage, and stays put at the edge", () => {
    expect(modules(moveModule(plan(), 0, "b", -1))).toEqual(["b", "a", "c"]);
    expect(modules(moveModule(plan(), 0, "b", 1))).toEqual(["a", "c", "b"]);
    expect(modules(moveModule(plan(), 0, "a", -1))).toEqual(["a", "b", "c"]);
    expect(modules(moveModule(plan(), 0, "c", 1))).toEqual(["a", "b", "c"]);
  });

  it("adds, renames and removes a stage, but keeps at least one", () => {
    expect(addModule(addStage(plan(), "C"), 2, "x").stages.map((stage) => stage.title)).toEqual(["A", "B", "C"]);
    expect(renameStage(plan(), 0, "Neu").stages[0]!.title).toBe("Neu");
    expect(removeStage(plan(), 0).stages.map((stage) => stage.title)).toEqual(["B"]);
    expect(removeStage(removeStage(plan(), 0), 0).stages).toHaveLength(1);
    expect(addStage({ ...plan(), stages: Array.from({ length: 12 }, (_, index) => ({ title: String(index), modules: [] })) }, "x").stages).toHaveLength(12);
  });

  it("inserts a module before another one, in the stage of that module, and not if it is in the plan already", () => {
    expect(modules(insertBefore(plan(), "b", "x"))).toEqual(["a", "x", "b", "c"]);
    expect(modules(insertBefore(plan(), "d", "x"), 1)).toEqual(["x", "d"]);
    expect(insertBefore(plan(), "b", "c")).toEqual(plan());
    expect(insertBefore(plan(), "zzz", "x")).toEqual(plan());
  });

  it("never changes the plan it is given", () => {
    const before = plan();
    addModule(before, 0, "z");
    moveModule(before, 0, "a", 1);
    removeStage(before, 0);
    expect(before).toEqual(plan());
  });
});
