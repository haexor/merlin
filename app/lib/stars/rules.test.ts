import { describe, expect, it } from "vitest";
import { attempt, manyAttempts } from "~~/tests/helpers/attempts";
import { pathAttemptRow, submitPath } from "~/lib/lesson/submission";
import { starsEarned, type StarInput } from "./rules";

const criteria = { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } };
const recall = { unitId: "unit-1", taskTypeIds: ["type-a", "type-b", "type-c"], requiredCorrect: 2 };

const input = (attempts: StarInput["attempts"], overrides: Partial<StarInput> = {}): StarInput => ({
  areaId: "area-1",
  criteria,
  recalls: [recall],
  attempts,
  ...overrides,
});
const stars = (attempts: StarInput["attempts"], overrides: Partial<StarInput> = {}) => starsEarned(input(attempts, overrides)).map((evidence) => evidence.star);

/** The solved, unaided first submissions of the final recall that pass it: two of the three types. */
const passedRecall = () => [attempt({ phase: "final", taskTypeId: "type-a" }), attempt({ phase: "final", taskTypeId: "type-b" })];
const freeSolved = (count: number) => Array.from({ length: count }, (_, i) => attempt({ phase: "free", taskTypeId: i % 2 === 0 ? "type-a" : "type-c" }));

describe("star 1: the final recall passed without help", () => {
  it("is earned when enough task types of the final recall are solved without help on the first submission", () => {
    expect(stars(passedRecall())).toEqual([1]);
  });

  it("is not earned with fewer than the required number of task types", () => {
    expect(stars([attempt({ phase: "final", taskTypeId: "type-a" })])).toEqual([]);
  });

  it("counts a task type once, however often it was solved", () => {
    expect(stars([attempt({ phase: "final", taskTypeId: "type-a" }), attempt({ phase: "final", taskTypeId: "type-a" })])).toEqual([]);
  });

  it("is not earned by help, a wrong answer, giving up, a skipped task or a resubmission", () => {
    for (const spoiled of [{ helpLevel: 1 }, { outcome: "wrong" }, { outcome: "gave_up" }, { outcome: "skipped" }, { submissionNo: 2 }] as const) {
      expect(stars([attempt({ phase: "final", taskTypeId: "type-a", ...spoiled }), attempt({ phase: "final", taskTypeId: "type-b" })])).toEqual([]);
    }
  });

  it("is not earned by attempts of other phases, other areas or task types that are not in the final recall", () => {
    expect(stars([attempt({ phase: "free", taskTypeId: "type-a" }), attempt({ phase: "free", taskTypeId: "type-b" })])).toEqual([]);
    expect(stars([attempt({ phase: "final", taskTypeId: "type-a", areaId: "other" }), attempt({ phase: "final", taskTypeId: "type-b", areaId: "other" })])).toEqual([]);
    expect(stars([attempt({ phase: "final", taskTypeId: "other-1" }), attempt({ phase: "final", taskTypeId: "other-2" })])).toEqual([]);
  });

  it("needs as many units as the criteria say", () => {
    const second = { unitId: "unit-2", taskTypeIds: ["type-d", "type-e"], requiredCorrect: 1 };
    const both = { criteria: { ...criteria, recallUnits: 2 }, recalls: [recall, second] };
    expect(stars(passedRecall(), both)).toEqual([]);
    expect(stars([...passedRecall(), attempt({ phase: "final", taskTypeId: "type-d", unitId: "unit-2" })], both)).toEqual([1]);
  });

  it("takes the attempt that completed the recall as its evidence", () => {
    const attempts = passedRecall();
    const [first] = starsEarned(input(attempts));
    expect(first!.attempt.id).toBe(attempts[1]!.id);
  });
});

describe("star 2: free and mixed tasks without help", () => {
  it("is earned with star 1 and enough tasks solved without help on the first submission", () => {
    expect(stars([...passedRecall(), ...freeSolved(2)])).toEqual([1, 2]);
  });

  it("counts the tasks of the topic check as mixed tasks", () => {
    expect(stars([...passedRecall(), ...freeSolved(1), attempt({ phase: "check", taskTypeId: "type-b" })])).toEqual([1, 2]);
  });

  it("builds on star 1: the free tasks alone do not give it", () => {
    expect(stars(freeSolved(5))).toEqual([]);
  });

  it("is given when the recall comes after the free tasks, with the later attempt as its evidence", () => {
    const attempts = [...freeSolved(2), ...passedRecall()];
    const earned = starsEarned(input(attempts));
    expect(earned.map((evidence) => evidence.star)).toEqual([1, 2]);
    expect(earned[1]!.attempt.id).toBe(attempts[3]!.id);
  });

  it("does not count help, wrong answers, resubmissions or a task that is not solved without a clean path", () => {
    const spoiled = [{ helpLevel: 2 }, { outcome: "wrong" }, { submissionNo: 2 }, { firstErrorLine: 3 }] as const;
    for (const change of spoiled) {
      expect(stars([...passedRecall(), attempt({ phase: "free", taskTypeId: "type-a" }), attempt({ phase: "free", taskTypeId: "type-c", ...change })])).toEqual([1]);
    }
  });

  it("counts the same variant once", () => {
    expect(stars([...passedRecall(), attempt({ phase: "free", taskTypeId: "type-a", taskSeed: 7 }), attempt({ phase: "free", taskTypeId: "type-a", taskSeed: 7 })])).toEqual([1]);
  });
});

describe("what earns no star here", () => {
  it("leaves the stars 3 to 5 to their own rules", () => {
    const lots = [...passedRecall(), ...freeSolved(10), ...Array.from({ length: 10 }, () => attempt({ phase: "repetition" })), ...Array.from({ length: 10 }, () => attempt({ phase: "deepening" }))];
    expect(Math.max(...stars(lots))).toBe(2);
  });

  it("gives no star for a lot of wrong, skipped or helped attempts (SC-014)", () => {
    const hopeless = Array.from({ length: 200 }, (_, i) =>
      attempt({
        phase: (["guided", "free", "final", "check"] as const)[i % 4]!,
        taskTypeId: (["type-a", "type-b", "type-c"] as const)[i % 3]!,
        outcome: (["wrong", "skipped", "gave_up", "solved"] as const)[i % 4]!,
        helpLevel: (i % 4 === 3 ? 2 : 0) as 0 | 2,
      }),
    );
    expect(stars(hopeless)).toEqual([]);
  });

  it("never takes a star away: more attempts, whatever they are, keep every star earned before (SC-014)", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const all = [...passedRecall(), ...freeSolved(2), ...manyAttempts(seed, 40)];
      for (let end = 0; end <= all.length; end += 5) {
        const before = new Set(stars(all.slice(0, end)));
        const after = new Set(stars(all.slice(0, end + 5)));
        for (const star of before) expect(after.has(star)).toBe(true);
      }
    }
  });

  it("does not depend on the order the attempts come in", () => {
    const attempts = [...passedRecall(), ...freeSolved(2)];
    expect(starsEarned(input([...attempts].reverse()))).toEqual(starsEarned(input(attempts)));
  });
});

describe("star 2 with procedure tasks (solution paths, FR-033, FR-037)", () => {
  const taskOf = (seed: number) => ({ typeId: "type-a", seed, values: {}, statement: "Löse x² = 16." });
  const path = { start: "x^2 - 16 = 0", goal: { kind: "solutionSet", set: "L = {4; -4}" }, parts: [], context: { variables: ["x"] }, typicalErrors: [] } as const;
  const right = [{ text: "x^2 - 16 = 0" }, { text: "x₁ = 4" }, { text: "x₂ = -4" }, { text: "L = {4; -4}" }];
  const faulty = [{ text: "x^2 - 16 = 0" }, { text: "x = 4" }, { text: "L = {4}" }];
  /** The attempt a handed-in path becomes, as the page writes it. */
  const handedIn = (seed: number, lines: readonly { text: string }[], submissionNo: number) => {
    const judgement = submitPath(path, lines, "");
    if (judgement.status !== "correct" && judgement.status !== "wrong") throw new Error(judgement.status);
    return pathAttemptRow(taskOf(seed), { lines, sentence: "" }, judgement, {
      id: `path-${seed}-${submissionNo}`,
      unitId: "unit-1",
      areaId: "area-1",
      phase: "free",
      helpLevel: 0,
      submissionNo,
      attemptedAt: 50_000 + seed * 10 + submissionNo,
    });
  };

  it("counts a path without a faulty line in the first submission", () => {
    expect(stars([...passedRecall(), handedIn(1, right, 1), handedIn(2, right, 1)])).toEqual([1, 2]);
  });

  it("does not count a path with a faulty line, even when the improved path is right", () => {
    const first = handedIn(1, faulty, 1);
    expect(first).toMatchObject({ outcome: "wrong", firstErrorLine: 2 });
    const improved = handedIn(1, right, 2);
    expect(improved).toMatchObject({ outcome: "solved", firstErrorLine: null, submissionNo: 2 });
    expect(stars([...passedRecall(), first, improved, handedIn(2, right, 1)])).toEqual([1]);
    expect(stars([...passedRecall(), first, improved, handedIn(2, right, 1), handedIn(3, right, 1)])).toEqual([1, 2]);
  });

  it("never counts a path that was handed in with a faulty line as evidence, whatever the outcome says", () => {
    const spoiled = { ...handedIn(1, right, 1), firstErrorLine: 2 };
    expect(stars([...passedRecall(), spoiled, handedIn(2, right, 1)])).toEqual([1]);
  });
});
