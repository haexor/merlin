import { describe, expect, it } from "vitest";
import { attempt } from "~~/tests/helpers/attempts";
import { addDays, localDay } from "./days";
import { DEFAULT_INTERVALS, dueSkills, refreshSkills } from "./repetition";

/** A local time on a day of January 2027, so the tests hold in every time zone. */
const at = (day: number, hour = 10): number => new Date(2027, 0, day, hour).getTime();
const day = (n: number): string => `2027-01-${String(n).padStart(2, "0")}`;
const solved = (phase: "final" | "free" | "repetition", when: number, overrides: Parameters<typeof attempt>[0] = {}) => attempt({ areaId: "a", phase, attemptedAt: when, ...overrides });
const failedRepetition = (when: number) => solved("repetition", when, { outcome: "wrong" });
const stars = (count: number, id = "a") => new Map([[id, count]]);

describe("days", () => {
  it("names the local calendar day of a time, and adds whole days", () => {
    expect(localDay(at(5, 23))).toBe("2027-01-05");
    expect(localDay(at(5, 0))).toBe("2027-01-05");
    expect(addDays("2027-01-30", 3)).toBe("2027-02-02");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
  });
});

describe("dueSkills: when a skill is due for a repetition (R6)", () => {
  it("has the start intervals next day, 3, 10 and 28 days", () => {
    expect(DEFAULT_INTERVALS).toEqual([1, 3, 10, 28]);
  });

  it("is due the next day after the last success without help, not on the same day", () => {
    const attempts = [solved("final", at(5))];
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(5))).toEqual([]);
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(6))).toEqual(["a"]);
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(20))).toEqual(["a"]);
  });

  it("is due only from two stars on", () => {
    const attempts = [solved("final", at(5))];
    expect(dueSkills(stars(1), attempts, DEFAULT_INTERVALS, day(20))).toEqual([]);
    expect(dueSkills(stars(0), attempts, DEFAULT_INTERVALS, day(20))).toEqual([]);
    expect(dueSkills(stars(3), attempts, DEFAULT_INTERVALS, day(20))).toEqual(["a"]);
    expect(dueSkills(new Map(), attempts, DEFAULT_INTERVALS, day(20))).toEqual([]);
  });

  it("goes on with 3, 10 and 28 days after each successful repetition", () => {
    const base = [solved("final", at(5))];
    const once = [...base, solved("repetition", at(6))];
    expect(dueSkills(stars(2), once, DEFAULT_INTERVALS, day(8))).toEqual([]);
    expect(dueSkills(stars(2), once, DEFAULT_INTERVALS, day(9))).toEqual(["a"]);
    const twice = [...once, solved("repetition", at(9))];
    expect(dueSkills(stars(2), twice, DEFAULT_INTERVALS, day(18))).toEqual([]);
    expect(dueSkills(stars(2), twice, DEFAULT_INTERVALS, day(19))).toEqual(["a"]);
    const thrice = [...twice, solved("repetition", at(19))];
    expect(dueSkills(stars(2), thrice, DEFAULT_INTERVALS, "2027-02-16")).toEqual(["a"]);
    expect(dueSkills(stars(2), thrice, DEFAULT_INTERVALS, "2027-02-15")).toEqual([]);
  });

  it("stays at the last interval after the list ends", () => {
    const attempts = [solved("final", at(1)), ...[2, 5, 15].map((n) => solved("repetition", at(n))), solved("repetition", new Date(2027, 1, 12, 10).getTime())];
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, "2027-03-11")).toEqual([]);
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, "2027-03-12")).toEqual(["a"]);
  });

  it("starts the sequence again after a failed repetition", () => {
    const attempts = [solved("final", at(5)), solved("repetition", at(6)), solved("repetition", at(9)), failedRepetition(at(19))];
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(19))).toEqual([]);
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(20))).toEqual(["a"]);
    const recovered = [...attempts, solved("repetition", at(20))];
    expect(dueSkills(stars(2), recovered, DEFAULT_INTERVALS, day(22))).toEqual([]);
    expect(dueSkills(stars(2), recovered, DEFAULT_INTERVALS, day(23))).toEqual(["a"]);
  });

  it("does not count help, a wrong answer outside the repetitions, or a resubmission as a success", () => {
    const attempts = [solved("final", at(5)), solved("free", at(12), { helpLevel: 2 }), solved("free", at(13), { submissionNo: 2 })];
    expect(dueSkills(stars(2), attempts, DEFAULT_INTERVALS, day(6))).toEqual(["a"]);
    const wrongFree = [...attempts, solved("free", at(14), { outcome: "wrong" })];
    expect(dueSkills(stars(2), wrongFree, DEFAULT_INTERVALS, day(6))).toEqual(["a"]);
  });

  it("lets the intervals of the settings replace the start values", () => {
    const attempts = [solved("final", at(5))];
    expect(dueSkills(stars(2), attempts, [2, 5], day(6))).toEqual([]);
    expect(dueSkills(stars(2), attempts, [2, 5], day(7))).toEqual(["a"]);
    const once = [...attempts, solved("repetition", at(7))];
    expect(dueSkills(stars(2), once, [2, 5], day(11))).toEqual([]);
    expect(dueSkills(stars(2), once, [2, 5], day(12))).toEqual(["a"]);
  });

  it("gives the skills the longest overdue first, then by id, and keeps the skills apart", () => {
    const attempts = [solved("final", at(5), { areaId: "b" }), solved("final", at(2), { areaId: "c" }), solved("final", at(2), { areaId: "a" })];
    const both = new Map([["a", 2], ["b", 2], ["c", 2]]);
    expect(dueSkills(both, attempts, DEFAULT_INTERVALS, day(10))).toEqual(["a", "c", "b"]);
  });
});

describe("refreshSkills: Auffrischen is calculated, not stored", () => {
  it("is true while the last repetition failed, and false after a repetition that succeeded", () => {
    expect([...refreshSkills([solved("final", at(5)), failedRepetition(at(6))])]).toEqual(["a"]);
    expect([...refreshSkills([failedRepetition(at(6)), solved("repetition", at(7))])]).toEqual([]);
    expect([...refreshSkills([solved("repetition", at(6)), failedRepetition(at(7)), failedRepetition(at(8))])]).toEqual(["a"]);
  });

  it("is false without any repetition, and a repetition with help counts as failed", () => {
    expect([...refreshSkills([solved("final", at(5)), solved("free", at(6), { outcome: "wrong" })])]).toEqual([]);
    expect([...refreshSkills([solved("repetition", at(6), { helpLevel: 1 })])]).toEqual(["a"]);
  });

  it("looks at the skills one by one", () => {
    expect([...refreshSkills([failedRepetition(at(6)), solved("repetition", at(7), { areaId: "b" })])]).toEqual(["a"]);
  });
});
