import { describe, expect, it } from "vitest";
import { attempt } from "~~/tests/helpers/attempts";
import { FINISHED_PHASE } from "~/lib/progress/unitRuns";
import { goalReached, todayCounts } from "./goal";

const at = (day: number, hour = 10): number => new Date(2027, 0, day, hour).getTime();
const run = (unitId: string, phaseIndex: number, updatedAt: number) => ({ unitId, phaseIndex, stepIndex: 0, draftJson: "{}", updatedAt });

describe("todayCounts", () => {
  it("counts the modules finished on the day and the tasks of repetitions of the day", () => {
    const counts = todayCounts(
      [run("a", FINISHED_PHASE, at(5)), run("b", FINISHED_PHASE, at(4)), run("c", 2, at(5))],
      [attempt({ phase: "repetition", attemptedAt: at(5) }), attempt({ phase: "repetition", attemptedAt: at(4) }), attempt({ phase: "free", attemptedAt: at(5) })],
      "2027-01-05",
    );
    expect(counts).toEqual({ modules: 1, repetitions: 1 });
  });

  it("counts a day by the clock of the student, so a late evening is still that day", () => {
    expect(todayCounts([run("a", FINISHED_PHASE, at(5, 23))], [], "2027-01-05").modules).toBe(1);
  });
});

describe("goalReached", () => {
  it("is reached with one module for 'one unit' and two for 'two units'", () => {
    expect(goalReached("one_unit", { modules: 0, repetitions: 0 }, true)).toBe(false);
    expect(goalReached("one_unit", { modules: 1, repetitions: 0 }, true)).toBe(true);
    expect(goalReached("two_units", { modules: 1, repetitions: 0 }, true)).toBe(false);
    expect(goalReached("two_units", { modules: 2, repetitions: 0 }, true)).toBe(true);
  });

  it("is reached for 'only repetition' with a short repetition, or when nothing is due", () => {
    expect(goalReached("repetition_only", { modules: 0, repetitions: 2 }, true)).toBe(false);
    expect(goalReached("repetition_only", { modules: 0, repetitions: 3 }, true)).toBe(true);
    expect(goalReached("repetition_only", { modules: 0, repetitions: 0 }, false)).toBe(true);
  });
});
