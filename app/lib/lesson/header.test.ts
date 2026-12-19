import { describe, expect, it } from "vitest";
import { MODULE_STEPS } from "./flow";
import { actionOfEvent, lessonHeader, optionIdOfStep, stepOfOption, type HeaderTexts } from "./header";

const texts: HeaderTexts = {
  overview: "Zur Route",
  title: "Normalparabel verschieben",
  stepsLabel: "Schritte des Moduls",
  steps: ["Frage und Ziel", "Anknüpfen", "Erkunden", "Ordnen", "Üben", "Weiterdenken"],
};

describe("the header of a unit in the vault window", () => {
  it("has the way back and the title at the start and the six steps in the middle", () => {
    const header = lessonHeader(texts, 1);
    expect(header.start?.map((control) => control.type)).toEqual(["button", "title"]);
    expect(header.start?.[0]).toMatchObject({ id: "overview", label: "Zur Route" });
    const choice = header.center?.[0];
    expect(choice?.type).toBe("choice");
    if (choice?.type !== "choice") throw new Error("the middle is a choice");
    expect(choice.options.map((option) => option.label)).toEqual(texts.steps);
    expect(choice.selected).toBe(optionIdOfStep(1));
  });

  it("keeps the button back and the steps when the window is narrow, and lets the title give way", () => {
    const header = lessonHeader(texts, 0);
    expect(header.start?.[0]?.collapse?.form).toBe("keep");
    expect(header.center?.[0]?.collapse?.form).toBe("keep");
    expect(header.start?.[1]?.collapse?.form).toBe("shrink");
  });

  it("offers no step to choose once the unit is finished", () => {
    const header = lessonHeader(texts, null);
    expect(header.center).toEqual([]);
    expect(header.start?.[0]?.id).toBe("overview");
  });

  it("stays inside the limits of the host: at most 32 controls and texts up to 120 characters", () => {
    const header = lessonHeader(texts, 2);
    const controls = [...(header.start ?? []), ...(header.center ?? []), ...(header.end ?? [])];
    expect(controls.length).toBeLessThanOrEqual(32);
    for (const control of controls) {
      for (const text of [control.label, control.tooltip, "text" in control ? control.text : undefined]) expect((text ?? "").length).toBeLessThanOrEqual(120);
    }
  });

  it("gives every step an option and reads it back", () => {
    MODULE_STEPS.forEach((_kind, index) => expect(stepOfOption(optionIdOfStep(index))).toBe(index));
    expect(stepOfOption("step-6")).toBeNull();
    expect(stepOfOption("step-x")).toBeNull();
    expect(stepOfOption("overview")).toBeNull();
    expect(stepOfOption(undefined)).toBeNull();
  });
});

describe("what the student does in the header", () => {
  it("reads a click on the button as the way back to the overview", () => {
    expect(actionOfEvent({ id: "overview", kind: "click" })).toEqual({ kind: "overview" });
  });

  it("reads the choice of a step", () => {
    expect(actionOfEvent({ id: "steps", kind: "select", value: "step-3" })).toEqual({ kind: "step", index: 3 });
  });

  it("ignores what it did not offer", () => {
    expect(actionOfEvent({ id: "steps", kind: "select", value: "step-9" })).toBeNull();
    expect(actionOfEvent({ id: "overview", kind: "toggle", value: true })).toBeNull();
    expect(actionOfEvent({ id: "other", kind: "click" })).toBeNull();
  });
});
