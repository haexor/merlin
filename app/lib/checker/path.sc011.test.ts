import { describe, expect, it } from "vitest";
import { legitimate } from "~~/tests/helpers/pathOracle";
import { pathCases } from "~~/tests/fixtures/paths";
import { checkPath } from "./path";

/**
 * Measurement for SC-011: of the valid paths that do not follow the model solution (other order,
 * sides swapped, steps put together or skipped, another method, other spelling), at least 95 % are
 * not judged wrong (FR-029). "Not judged wrong" means no line is `invalid` or a `followUp`; a line
 * the checker cannot decide (`unverifiable`) counts as not wrong and is reported. Each path is first
 * confirmed by the independent floating point judge (`tests/helpers/pathOracle.ts`), so a fixture
 * that is not really valid cannot count for the checker. The paths are the author's own, as in SC-010.
 */
const THRESHOLD = 0.95;
const MINIMUM = 100;

const cases = pathCases();
const alternatives = cases.flatMap((pathCase) => pathCase.alternatives.map((alternative) => ({ pathCase, alternative })));

describe("SC-011: valid paths that differ from the model solution", () => {
  it("has enough alternative paths", () => {
    expect(alternatives.length).toBeGreaterThanOrEqual(MINIMUM);
  });

  it("are valid for the independent judge too (the fixtures are right)", () => {
    const wrong = alternatives.filter(({ pathCase, alternative }) =>
      alternative.lines.some((entry, index) => !legitimate(pathCase.task, pathCase.given, alternative.lines.slice(0, index), entry)),
    );
    expect(wrong.map(({ pathCase, alternative }) => `${pathCase.name} / ${alternative.name}`)).toEqual([]);
  });

  it("are not judged wrong in at least 95 % of the paths", () => {
    const verdicts = alternatives.map(({ pathCase, alternative }) => ({ pathCase, alternative, verdict: checkPath(pathCase.task, alternative.lines) }));
    const wrong = verdicts.filter(({ verdict }) => verdict.lines.some((line) => line === "invalid" || line === "followUp" || line === "unreadable"));
    const undecided = verdicts.filter(({ verdict }) => verdict.lines.includes("unverifiable"));
    const rate = (verdicts.length - wrong.length) / verdicts.length;
    console.info(`SC-011: ${verdicts.length - wrong.length} of ${verdicts.length} paths not judged wrong (${(rate * 100).toFixed(1)} %); ${undecided.length} with a line the checker cannot decide`);
    expect(rate, wrong.slice(0, 5).map(({ pathCase, alternative }) => `${pathCase.name} / ${alternative.name}`).join("\n")).toBeGreaterThanOrEqual(THRESHOLD);
  });

  it("the correct paths of the cases are valid and complete", () => {
    const failing = cases.filter((pathCase) => {
      const verdict = checkPath(pathCase.task, pathCase.correct.map((step) => step.line));
      return verdict.lines.some((line) => line !== "valid") || !verdict.complete;
    });
    expect(failing.map((pathCase) => pathCase.name)).toEqual([]);
  });
});
