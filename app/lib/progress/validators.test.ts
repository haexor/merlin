import { describe, expect, it } from "vitest";
import { validateAttempt, validateSession, validateStarAward, type AttemptRow, type SessionRow, type StarAwardRow } from "./validators";
import { ATTEMPT_OUTCOMES, ATTEMPT_PHASES, DAILY_GOALS } from "./vocabulary";

const attempt = (overrides: Partial<AttemptRow> = {}): AttemptRow => ({
  id: "a1",
  taskTypeId: "scheitelpunkt",
  taskSeed: 7,
  unitId: "u1",
  areaId: "area",
  phase: "free",
  helpLevel: 0,
  outcome: "solved",
  answerJson: '{"d":2,"e":1}',
  firstErrorLine: null,
  errorKind: null,
  submissionNo: 1,
  attemptedAt: 1_700_000_000_000,
  ...overrides,
});

const award = (overrides: Partial<StarAwardRow> = {}): StarAwardRow => ({
  id: "area:1",
  areaId: "area",
  star: 1,
  earnedAt: 1_700_000_000_000,
  evidenceAttemptId: "a1",
  ...overrides,
});

const session = (overrides: Partial<SessionRow> = {}): SessionRow => ({
  id: "s1",
  day: "2026-03-14",
  goal: "one_unit",
  startedAt: 1_700_000_000_000,
  goalReachedAt: null,
  ...overrides,
});

const bad = (row: unknown) => row as never;

describe("validateAttempt", () => {
  it("accepts an attempt that keeps the rules", () => {
    expect(validateAttempt(attempt(), [])).toEqual({ ok: true });
  });

  it.each([0, 1, 2, 3])("accepts the help level %i", (helpLevel) => {
    expect(validateAttempt(attempt({ helpLevel: helpLevel as 0 }), []).ok).toBe(true);
  });

  it.each([-1, 4, 1.5, Number.NaN, "2"])("rejects the help level %j", (helpLevel) => {
    const result = validateAttempt(attempt(bad({ helpLevel })), []);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems.join()).toContain("help_level");
  });

  it.each(ATTEMPT_PHASES)("accepts the phase %s", (phase) => {
    expect(validateAttempt(attempt({ phase }), []).ok).toBe(true);
  });

  it.each(["", "Free", "practice", 3])("rejects the phase %j", (phase) => {
    expect(validateAttempt(attempt(bad({ phase })), []).ok).toBe(false);
  });

  it.each(ATTEMPT_OUTCOMES)("accepts the outcome %s", (outcome) => {
    expect(validateAttempt(attempt({ outcome }), []).ok).toBe(true);
  });

  it.each(["", "correct", "SOLVED"])("rejects the outcome %j", (outcome) => {
    expect(validateAttempt(attempt(bad({ outcome })), []).ok).toBe(false);
  });

  it("rejects empty ids and a seed or time that is not a whole number", () => {
    for (const change of [{ id: "" }, { taskTypeId: " " }, { unitId: "" }, { areaId: "" }, { taskSeed: 1.5 }, { taskSeed: Number.NaN }, { attemptedAt: -1 }, { attemptedAt: 1.5 }]) {
      expect(validateAttempt(attempt(bad(change)), []).ok, JSON.stringify(change)).toBe(false);
    }
  });

  it("needs an answer that is JSON", () => {
    expect(validateAttempt(attempt({ answerJson: "" }), []).ok).toBe(false);
    expect(validateAttempt(attempt({ answerJson: "{not json" }), []).ok).toBe(false);
    expect(validateAttempt(attempt({ answerJson: "[]" }), []).ok).toBe(true);
  });

  it("takes a first error line and an error kind only as a whole number from 1, and a name", () => {
    expect(validateAttempt(attempt({ firstErrorLine: 2, errorKind: "sign" }), []).ok).toBe(true);
    expect(validateAttempt(attempt({ firstErrorLine: 0 }), []).ok).toBe(false);
    expect(validateAttempt(attempt(bad({ firstErrorLine: 1.5 })), []).ok).toBe(false);
    expect(validateAttempt(attempt({ errorKind: "" }), []).ok).toBe(false);
  });

  it("numbers the submissions from 1", () => {
    expect(validateAttempt(attempt({ submissionNo: 0 }), []).ok).toBe(false);
    expect(validateAttempt(attempt(bad({ submissionNo: 1.5 })), []).ok).toBe(false);
  });

  it("reports every problem, not only the first", () => {
    const result = validateAttempt(attempt(bad({ helpLevel: 9, phase: "x", outcome: "y" })), []);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems).toHaveLength(3);
  });

  describe("a repetition (FR-015)", () => {
    const earlier = [attempt({ id: "old", phase: "free", taskSeed: 5 })];

    it("needs a seed the type has not had before", () => {
      expect(validateAttempt(attempt({ phase: "repetition", taskSeed: 6 }), earlier)).toEqual({ ok: true });
      const result = validateAttempt(attempt({ phase: "repetition", taskSeed: 5 }), earlier);
      expect(result.ok).toBe(false);
    });

    it("looks at the seeds of the same task type only", () => {
      expect(validateAttempt(attempt({ phase: "repetition", taskSeed: 5, taskTypeId: "other" }), earlier).ok).toBe(true);
    });

    it("lets a corrected resubmission keep the seed of its first submission", () => {
      const first = [attempt({ id: "r1", phase: "repetition", taskSeed: 9, submissionNo: 1 })];
      expect(validateAttempt(attempt({ id: "r2", phase: "repetition", taskSeed: 9, submissionNo: 2 }), first).ok).toBe(true);
    });

    it("does not need a new seed outside repetitions", () => {
      expect(validateAttempt(attempt({ phase: "free", taskSeed: 5 }), earlier).ok).toBe(true);
    });
  });
});

describe("validateStarAward", () => {
  it("accepts star 1 to 3 without anything before", () => {
    for (const star of [1, 2, 3] as const) {
      expect(validateStarAward(award({ id: `area:${star}`, star }), new Set()), String(star)).toEqual({ ok: true });
    }
  });

  it.each([0, 6, -1, 2.5, Number.NaN])("rejects the star %s", (star) => {
    expect(validateStarAward(award(bad({ id: `area:${star}`, star })), new Set()).ok).toBe(false);
  });

  it("needs the id to be area:star", () => {
    expect(validateStarAward(award({ id: "other:1" }), new Set()).ok).toBe(false);
    expect(validateStarAward(award({ id: "area-1" }), new Set()).ok).toBe(false);
  });

  it("gives star 4 and 5 only when star 3 of the area is there", () => {
    for (const star of [4, 5] as const) {
      const row = award({ id: `area:${star}`, star });
      expect(validateStarAward(row, new Set()).ok, `${star} without 3`).toBe(false);
      expect(validateStarAward(row, new Set(["other:3"])).ok, `${star} with 3 of another area`).toBe(false);
      expect(validateStarAward(row, new Set(["area:3"])), `${star} with 3`).toEqual({ ok: true });
    }
  });

  it("needs an evidence attempt and a time", () => {
    expect(validateStarAward(award({ evidenceAttemptId: "" }), new Set()).ok).toBe(false);
    expect(validateStarAward(award({ earnedAt: -5 }), new Set()).ok).toBe(false);
  });
});

describe("validateSession", () => {
  it("accepts a session", () => {
    expect(validateSession(session())).toEqual({ ok: true });
    expect(validateSession(session({ goalReachedAt: 1_700_000_100_000 }))).toEqual({ ok: true });
  });

  it.each(DAILY_GOALS)("accepts the goal %s", (goal) => {
    expect(validateSession(session({ goal })).ok).toBe(true);
  });

  it.each(["", "three_units", "ONE_UNIT"])("rejects the goal %j", (goal) => {
    expect(validateSession(session(bad({ goal }))).ok).toBe(false);
  });

  it.each(["2026-3-14", "14.03.2026", "2026-02-30", "2026-13-01", "", "2026-03-14T10:00"])("rejects the day %j", (day) => {
    expect(validateSession(session({ day })).ok).toBe(false);
  });

  it("accepts a leap day and rejects the day after it in a year without one", () => {
    expect(validateSession(session({ day: "2028-02-29" })).ok).toBe(true);
    expect(validateSession(session({ day: "2027-02-29" })).ok).toBe(false);
  });

  it("does not let the goal be reached before the session started", () => {
    expect(validateSession(session({ startedAt: 2000, goalReachedAt: 1000 })).ok).toBe(false);
  });
});
