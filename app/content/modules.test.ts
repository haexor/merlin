import { describe, expect, it } from "vitest";
import { content } from "./index";

/** The skills of feature 001: each was an area, and its id is the old id (research.md R1). */
const SKILLS_OF_001 = ["normalparabel-verschieben", "quadratische-gleichungen"];

describe("the modules of the library (FR-001, FR-030, FR-031, SC-011)", () => {
  it("gives every unit a kind, a version, a publisher and a license", () => {
    expect(content.allUnits.length).toBeGreaterThan(0);
    for (const unit of content.allUnits) {
      expect(["concept", "procedure"], unit.id).toContain(unit.kind);
      expect(unit.version, unit.id).toBeGreaterThanOrEqual(1);
      expect(unit.publisher, unit.id).toBe("merlin");
      expect(unit.license, unit.id).not.toBe("");
    }
  });

  it("gives every unit exactly one step with the role rule, the Merksatz (SC-011)", () => {
    for (const unit of content.allUnits) {
      const steps = unit.phases[1].steps.filter((step) => step.role === "rule");
      expect(steps, unit.id).toHaveLength(1);
      expect(steps[0]!.text.trim().length, unit.id).toBeGreaterThan(0);
    }
  });

  it("does not limit the time of a module: it is a guideline (FR-001)", () => {
    for (const unit of content.allUnits) expect(Number.isInteger(unit.estimatedMinutes), unit.id).toBe(true);
    const source = Object.values(import.meta.glob("./gate.ts", { query: "?raw", import: "default", eager: true })).join("");
    expect(source).not.toMatch(/estimatedMinutes/);
  });

  it("gives every skill of 001 exactly one module, and the skill id is the old area id (R1)", () => {
    const skills = content.topics.flatMap((topic) => topic.skills.map((skill) => skill.id));
    for (const id of SKILLS_OF_001) {
      expect(skills).toContain(id);
      expect(content.allUnits.filter((unit) => unit.skillId === id), id).toHaveLength(1);
    }
  });

  it("gives a procedure module a worked example and a guided practice before the free practice (FR-031)", () => {
    for (const unit of content.allUnits.filter((candidate) => candidate.kind === "procedure")) {
      const [, , example, guided, free] = unit.phases;
      expect(example.kind).toBe("workedExample");
      expect(guided.kind).toBe("guidedPractice");
      expect(free.kind).toBe("freePractice");
      expect(example.lines.length, unit.id).toBeGreaterThan(0);
      expect(guided.taskTypeIds.length, unit.id).toBeGreaterThan(0);
    }
  });

  it("has the unit with the equations as a procedure and the one with the shift as a concept", () => {
    expect(content.allUnits.find((unit) => unit.id === "normalparabel-verschieben")?.kind).toBe("concept");
    expect(content.allUnits.find((unit) => unit.id === "quadratische-gleichungen-loesen")?.kind).toBe("procedure");
  });
});
