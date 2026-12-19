import { describe, expect, it } from "vitest";
import { PLAN_FORMAT, PlanError, parsePlan, serializePlan, toPlan, toRow, type Plan } from "./curriculum";

const good = (): Record<string, unknown> => ({
  format: "merlin-plan/1",
  id: "sn-gym-9-mathe",
  version: 1,
  title: "Sachsen · Gymnasium · Klasse 9 · Mathematik",
  license: "CC-BY-SA-4.0",
  context: { subject: "mathematik", region: "sachsen", schoolType: "gymnasium", grade: 9, curriculumRef: "https://example.org/lehrplan" },
  date: null,
  stages: [
    { title: "Funktionen und Potenzen", hours: 48, modules: ["normalparabel-verschieben", "quadratische-gleichungen-loesen"], optional: [] },
    { title: "Kreise, Kreiszylinder, Kugeln", hours: 8, modules: [] },
    { title: "Wahlbereich", choices: [{ title: "Goldener Schnitt", modules: [] }, { title: "Pythagoras", modules: ["pythagoras"] }] },
  ],
});

function reasons(value: unknown): readonly string[] {
  try {
    parsePlan(value);
  } catch (error) {
    if (error instanceof PlanError) return error.issues;
    throw error;
  }
  return [];
}

const many = (stages: number, perStage: number, idLength = 32, titleLength = 40): Plan => ({
  format: PLAN_FORMAT,
  id: "p".repeat(40),
  version: 1,
  title: "t".repeat(titleLength),
  license: "CC-BY-SA-4.0",
  stages: Array.from({ length: stages }, (_, s) => ({
    title: "e".repeat(titleLength),
    modules: Array.from({ length: perStage }, (_, m) => `${s}-${m}-`.padEnd(idLength, "x")),
  })),
});

describe("parsePlan: the form (plan-format.md section 2)", () => {
  it("takes the example of the contract and gives a normalized plan", () => {
    const plan = parsePlan(good());
    expect(plan.format).toBe("merlin-plan/1");
    expect(plan.date).toBeUndefined();
    expect(plan.stages[2]!.modules).toEqual([]);
    expect(plan.stages[2]!.choices).toHaveLength(2);
  });

  it("accepts exactly the format merlin-plan/1; another version of the format is said to come from a newer Merlin", () => {
    expect(reasons({ ...good(), format: "merlin-plan/2" }).join("\n")).toContain("neueren Merlin-Version");
    expect(reasons({ ...good(), format: "something" })).not.toEqual([]);
    expect(reasons({ ...good(), format: undefined })).not.toEqual([]);
    expect(() => parsePlan({ ...good(), format: "merlin-plan/2" })).toThrow(expect.objectContaining({ code: "newer_format" }));
  });

  it.each(["Ab", "a b", "a_b", "", "x".repeat(65)])("rejects the id %j", (id) => {
    expect(reasons({ ...good(), id })).not.toEqual([]);
  });

  it.each(["a", "plan-1", "0", "x".repeat(64)])("accepts the id %j", (id) => {
    expect(reasons({ ...good(), id })).toEqual([]);
  });

  it("limits the title to 1 to 120 characters and the stage title to 1 to 80", () => {
    expect(reasons({ ...good(), title: "" })).not.toEqual([]);
    expect(reasons({ ...good(), title: "x".repeat(121) })).not.toEqual([]);
    expect(reasons({ ...good(), title: "x".repeat(120) })).toEqual([]);
    const stage = (title: string) => ({ ...good(), stages: [{ title, modules: [] }] });
    expect(reasons(stage(""))).not.toEqual([]);
    expect(reasons(stage("x".repeat(81)))).not.toEqual([]);
    expect(reasons(stage("x".repeat(80)))).toEqual([]);
  });

  it("needs a whole version from 1 and a license", () => {
    for (const version of [0, 1.5, "1", undefined]) expect(reasons({ ...good(), version })).not.toEqual([]);
    expect(reasons({ ...good(), license: "" })).not.toEqual([]);
  });

  it("takes one to twelve stages", () => {
    expect(reasons({ ...good(), stages: [] })).not.toEqual([]);
    const stages = (count: number) => Array.from({ length: count }, (_, i) => ({ title: `E${i}`, modules: [] }));
    expect(reasons({ ...good(), stages: stages(12) })).toEqual([]);
    expect(reasons({ ...good(), stages: stages(13) })).not.toEqual([]);
  });

  it("allows at most two detours per stage", () => {
    const stage = (optional: string[]) => ({ ...good(), stages: [{ title: "E", modules: ["a"], optional }] });
    expect(reasons(stage(["b", "c"]))).toEqual([]);
    expect(reasons(stage(["b", "c", "d"]))).not.toEqual([]);
  });

  it("takes a date as YYYY-MM-DD or null, and a stage without modules only with choices", () => {
    expect(parsePlan({ ...good(), date: "2027-03-01" }).date).toBe("2027-03-01");
    for (const date of ["01.03.2027", "2027-13-01", "2027-02-30", 5]) expect(reasons({ ...good(), date })).not.toEqual([]);
    expect(reasons({ ...good(), stages: [{ title: "E" }] })).not.toEqual([]);
    expect(reasons({ ...good(), stages: [{ title: "E", choices: [{ title: "G", modules: ["a"] }] }] })).toEqual([]);
  });
});

describe("parsePlan: modules", () => {
  it("rejects a module twice, also across stages, detours and choices", () => {
    const twice = (stages: unknown[]) => reasons({ ...good(), stages });
    expect(twice([{ title: "E", modules: ["a", "a"] }]).join("\n")).toContain("twice");
    expect(twice([{ title: "A", modules: ["a"] }, { title: "B", modules: ["a"] }]).join("\n")).toContain("twice");
    expect(twice([{ title: "A", modules: ["a"], optional: ["a"] }]).join("\n")).toContain("twice");
    expect(twice([{ title: "A", modules: ["a"], choices: [{ title: "G", modules: ["a"] }] }]).join("\n")).toContain("twice");
    expect(twice([{ title: "A", choices: [{ title: "G", modules: ["a"] }, { title: "H", modules: ["a"] }] }]).join("\n")).toContain("twice");
  });

  it("does not take an unknown module id as a mistake, it counts it", () => {
    const plan = parsePlan(good());
    expect(plan.stages[0]!.modules).toContain("normalparabel-verschieben");
    expect(parsePlan(good()).stages.flatMap((stage) => stage.modules)).toHaveLength(2);
  });

  it("throws with all the reasons at once, nothing is taken over", () => {
    const found = reasons({ ...good(), id: "A", title: "", stages: [{ title: "", modules: ["a", "a"] }] });
    expect(found.length).toBeGreaterThanOrEqual(4);
    expect(() => parsePlan("no")).toThrow(PlanError);
    expect(() => parsePlan(null)).toThrow(PlanError);
  });
});

describe("serializePlan (plan-format.md section 4)", () => {
  it("keeps a plan with six stages and 60 modules (ids of 32 characters, titles of 40) within 4096 bytes", () => {
    const text = serializePlan(many(6, 10));
    expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(4096);
    expect(parsePlan(JSON.parse(text))).toEqual(many(6, 10));
  });

  it("refuses a bigger plan with the reason", () => {
    expect(() => serializePlan(many(12, 12))).toThrow("Der Plan ist zu groß zum Weitergeben (höchstens etwa 60 Module)");
    expect(() => serializePlan(many(12, 12))).toThrow(expect.objectContaining({ code: "too_large" }));
  });

  it("counts bytes, not characters", () => {
    const plan = many(1, 1);
    expect(() => serializePlan({ ...plan, title: "ä".repeat(120), stages: [{ title: "ä".repeat(80), modules: Array.from({ length: 80 }, (_, i) => `ä${i}`.padEnd(60, "ä")) }] })).toThrow("zu groß");
  });
});

describe("toRow and toPlan (plan-format.md section 5)", () => {
  it("goes there and back without loss, with and without date and context", () => {
    for (const plan of [parsePlan(good()), parsePlan({ ...good(), date: "2027-03-01", context: undefined })]) {
      const row = toRow(plan, { origin: "self", now: 5000, forClass: true });
      expect(toPlan(row)).toEqual(plan);
    }
  });

  it("puts head and body into the columns, and context and stages into entries_json only", () => {
    const plan = parsePlan({ ...good(), date: "2027-03-01" });
    const row = toRow(plan, { origin: "contact", now: 7, senderName: "Frau Beispiel", senderContactId: "c1" });
    expect(row).toMatchObject({ id: plan.id, version: 1, title: plan.title, license: "CC-BY-SA-4.0", date: "2027-03-01", origin: "contact", senderName: "Frau Beispiel", senderContactId: "c1", forClass: false, archivedAt: null, createdAt: 7, updatedAt: 7 });
    expect(Object.keys(JSON.parse(row.entriesJson)).sort()).toEqual(["context", "stages"]);
  });

  it("keeps the sender only for a plan from a contact", () => {
    const plan = parsePlan(good());
    expect(toRow(plan, { origin: "file", now: 1, senderName: "Wer" }).senderName).toBeNull();
    expect(toRow(plan, { origin: "self", now: 1, senderName: "Wer" }).senderName).toBeNull();
  });
});
