import { describe, expect, it } from "vitest";
import { legitimate } from "~~/tests/helpers/pathOracle";
import { mistakenPaths, pathCases, type MistakenPath } from "~~/tests/fixtures/paths";
import { checkPath } from "./path";

/**
 * Measurement for SC-010: of the paths with one mistake built in, at least 90 % get the first faulty
 * line marked right. The paths come from `tests/fixtures/paths`: families of tasks (special cases,
 * completing the square, the p-q formula with its relations, a linear equation), each with a correct
 * path and, per line, the typical mistakes of a student. A mistake that is built in is only counted
 * when an independent judge with floating point numbers (`tests/helpers/pathOracle.ts`) finds it
 * wrong too; one that turns out to say the same as the correct line is dropped. The paths and the
 * mistakes are the work of the author of the checker, not of students, so the rate shows how well
 * the checker does what the author expects and not how it fares with notes it has never seen.
 */
const THRESHOLD = 0.9;
const MINIMUM = 300;

/** The index of the first line the oracle finds wrong, or undefined when the mistake turned out harmless. */
function expectedFirstFaulty(path: MistakenPath): number | undefined {
  for (let offset = 0; offset < path.replacement.length; offset += 1) {
    const before = path.correct.slice(0, path.index);
    if (!legitimate(path.task, path.given, before, path.replacement[offset]!)) return path.index + offset;
  }
  return undefined;
}

describe("SC-010: the first faulty line of a path with one mistake", () => {
  const all = mistakenPaths(pathCases());
  const counted = all.flatMap((path) => {
    const expected = expectedFirstFaulty(path);
    return expected === undefined ? [] : [{ path, expected }];
  });
  const misses = counted.filter(({ path, expected }) => checkPath(path.task, path.lines).firstInvalid !== expected);

  it("has enough mistaken paths", () => {
    expect(counted.length).toBeGreaterThanOrEqual(MINIMUM);
  });

  it("marks the first faulty line right in at least 90 % of the paths", () => {
    const rate = (counted.length - misses.length) / counted.length;
    console.info(`SC-010: ${counted.length - misses.length} of ${counted.length} paths (${(rate * 100).toFixed(1)} %); ${all.length - counted.length} built-in mistakes dropped as harmless`);
    expect(rate, misses.slice(0, 5).map(({ path, expected }) => `${path.caseName} / ${path.mistake}: expected ${expected}`).join("\n")).toBeGreaterThanOrEqual(THRESHOLD);
  });

  it("never calls a line wrong that comes before the mistake", () => {
    const earlyWrong = counted.filter(({ path }) => checkPath(path.task, path.lines).lines.slice(0, path.index).some((verdict) => verdict !== "valid"));
    expect(earlyWrong.map(({ path }) => `${path.caseName} / ${path.mistake}`)).toEqual([]);
  });
});
