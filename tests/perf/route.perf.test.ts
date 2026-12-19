import { describe, expect, it } from "vitest";
import { PLAN_FORMAT, type Plan } from "~/content/curriculum";
import type { Library } from "~/lib/plan/graph";
import { skillProgressOf } from "~/lib/plan/progress";
import { route } from "~/lib/plan/route";
import { DEFAULT_INTERVALS, dueSkills } from "~/lib/schedule/repetition";
import type { StarAwardRow } from "~/lib/progress/validators";
import { createRandom } from "~/lib/tasks/random";
import { attempt } from "../helpers/attempts";

/**
 * "The route builds without a noticeable wait" (plan.md, performance goals) as a number that is measured.
 *
 * The limit is 50 ms for everything the route page does when the record changes: the progress of every
 * skill from the attempts, the repetitions that are due, and `route()` itself, for a plan with 12 stages
 * and 200 modules and a record of 5000 attempts. It is a ceiling for a slow machine, not a target; on the
 * machine this was written on (a desktop PC, December 2026) the slowest of the runs took about 2 ms, so
 * the limit leaves a factor of about 20. If it fails the route became slower by that factor: look for
 * the cause, do not raise the limit.
 */
const LIMIT_MS = 50;
const STAGES = 12;
const MODULES = 200;
const ATTEMPTS = 5000;
const WARM_UP = 5;
const RUNS = 20;

const skillOf = (index: number): string => `s${index}`;
const library: Library = {
  skills: Array.from({ length: MODULES }, (_, index) => ({ id: skillOf(index), requires: index > 0 ? [skillOf(index - 1)] : [] })),
  units: Array.from({ length: MODULES }, (_, index) => ({ id: `m${index}`, skillId: skillOf(index) })),
};
const plan: Plan = {
  format: PLAN_FORMAT,
  id: "big",
  version: 1,
  title: "Big",
  license: "CC0-1.0",
  stages: Array.from({ length: STAGES }, (_, stage) => ({
    title: `Stage ${stage}`,
    modules: Array.from({ length: Math.ceil(MODULES / STAGES) }, (_unused, index) => `m${stage * Math.ceil(MODULES / STAGES) + index}`).filter((id) => Number(id.slice(1)) < MODULES),
  })),
};

const random = createRandom(7);
const attempts = Array.from({ length: ATTEMPTS }, (_, index) =>
  attempt({
    id: `perf-${index}`,
    areaId: skillOf(random.int(0, MODULES - 1)),
    phase: random.pick(["guided", "free", "final", "check", "repetition"] as const),
    outcome: random.pick(["solved", "solved", "wrong"] as const),
    attemptedAt: 1_700_000_000_000 + index * 60_000,
  }),
);
const awards: StarAwardRow[] = Array.from({ length: MODULES / 2 }, (_, index) => ({ id: `${skillOf(index)}:1`, areaId: skillOf(index), star: 1 as const, evidenceAttemptId: `perf-${index}`, earnedAt: 1_700_000_000_000 }));

function once(): number {
  const start = performance.now();
  const skills = skillProgressOf({ awards, attempts, runs: [], skillOfUnit: (id) => `s${id.slice(1)}` });
  const stars = new Map([...skills].map(([skill, own]) => [skill, own.stars]));
  const due = dueSkills(stars, attempts, DEFAULT_INTERVALS, "2026-12-19");
  const result = route(plan, library, skills, due, {});
  const elapsed = performance.now() - start;
  expect(result.stages).toHaveLength(STAGES);
  return elapsed;
}

describe("the route of a big plan", () => {
  it(`builds from 5000 attempts in under ${LIMIT_MS} ms, the slowest of ${RUNS} runs`, () => {
    for (let run = 0; run < WARM_UP; run += 1) once();
    const slowest = Math.max(...Array.from({ length: RUNS }, once));
    expect(slowest).toBeLessThan(LIMIT_MS);
  });
});
