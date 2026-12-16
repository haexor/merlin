import { describe, expect, it } from "vitest";
import { createRandom } from "~/lib/tasks/random";
import { lineOf } from "~~/tests/helpers/lines";
import { compareEquations } from "./equation";
import { parse } from "./parse";
import type { TypicalError } from "./errors";
import { checkPath, type PathTask } from "./path";
import type { PathLineInput } from "./line";

const given = (text: string, extra: Partial<PathLineInput> = {}): PathLineInput => ({ text, ...extra });
const verdicts = (task: PathTask, input: readonly (string | PathLineInput)[], sentence?: string) =>
  checkPath(task, input.map((entry) => (typeof entry === "string" ? given(entry) : entry)), sentence);

/** A task for a quadratic: its statement, the solutions as a set, no typical errors unless a test gives them. */
function task(start: string, set: string, over: Partial<PathTask> = {}): PathTask {
  return { start, goal: { kind: "solutionSet", set }, parts: [], context: { variables: ["x"] }, typicalErrors: [], ...over };
}
const square = task("x^2 - 16 = 0", "L = {4; -4}");
const quadratic = task("x^2 - 6x + 5 = 0", "L = {1; 5}");

/** Wrong lines for `x + b = c` made by moving b across with its sign unchanged: x = c + b. */
const signWhenMoving: TypicalError = {
  id: "vorzeichen-umstellen",
  label: "Vorzeichen beim Umstellen",
  hint: "Prüfe das Vorzeichen, wenn du die Zahl auf die andere Seite bringst.",
  produce: (correct) => {
    if (correct.kind !== "equation" || correct.left.kind !== "add" || correct.left.right.kind !== "num" || correct.right.kind !== "num") return [];
    const [b, c] = [Number(correct.left.right.value.n), Number(correct.right.value.n)];
    return [lineOf(`x = ${c + b}`)];
  },
};
const lostSolution: TypicalError = {
  id: "fehlendes-plusminus",
  label: "Nur eine der beiden Lösungen",
  hint: "Prüfe, ob beim Wurzelziehen beide Vorzeichen vorkommen.",
  produce: (correct) => (correct.kind === "equation" ? [lineOf("x = 4"), lineOf("x = -4")] : []),
};

describe("rule 1: the first line against the task", () => {
  it("is valid when it equals the task, however it is written", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0"]).lines).toEqual(["valid"]);
    expect(verdicts(quadratic, ["x^2 - 6x = -5"]).lines).toEqual(["valid"]);
    expect(verdicts(quadratic, ["(x - 1)(x - 5) = 0"]).lines).toEqual(["valid"]);
  });

  it("is invalid when it is another equation, and names the line", () => {
    const verdict = verdicts(quadratic, ["x^2 - 6x - 5 = 0", "x = 1"]);
    expect(verdict.lines[0]).toBe("invalid");
    expect(verdict.firstInvalid).toBe(0);
  });

  it("is invalid when it keeps only some of the solutions without saying it is a branch", () => {
    expect(verdicts(square, ["x = 4"]).lines).toEqual(["invalid"]);
  });
});

describe("rule 2: a line follows from the line before", () => {
  it("accepts equivalent forms, swapped sides, and steps that were put together or skipped (FR-029)", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x + 9 = 4", "(x - 3)^2 = 4"]).lines).toEqual(["valid", "valid", "valid"]);
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "4 = (x - 3)^2"]).lines).toEqual(["valid", "valid"]);
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "(x - 3)^2 = 4", "L = {1; 5}"]).lines).toEqual(["valid", "valid", "valid"]);
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "L = {5; 1}"]).lines).toEqual(["valid", "valid"]);
  });

  it("accepts a branch: x² = 16 gives x₁ = 4 and x₂ = -4, written with a branch or with the index", () => {
    const named = verdicts(square, [given("x^2 = 16"), given("x = 4", { branch: "x₁" }), given("x = -4", { branch: "x₂" })]);
    expect(named.lines).toEqual(["valid", "valid", "valid"]);
    expect(verdicts(square, ["x^2 = 16", "x₁ = 4", "x₂ = -4"]).lines).toEqual(["valid", "valid", "valid"]);
  });

  it("goes on in a branch from the last line of the same branch, and the line after the branches from the line before them", () => {
    const task_ = task("(x - 3)^2 = 4", "L = {5; 1}");
    const verdict = verdicts(task_, [
      given("(x - 3)^2 = 4"),
      given("x - 3 = 2", { branch: "x1" }),
      given("x - 3 = -2", { branch: "x2" }),
      given("x = 5", { branch: "x1" }),
      given("x = 1", { branch: "x2" }),
      given("L = {5; 1}"),
    ]);
    expect(verdict.lines).toEqual(["valid", "valid", "valid", "valid", "valid", "valid"]);
    expect(verdict.complete).toBe(true);
  });

  it("calls a branch invalid when it is not one of the solutions", () => {
    expect(verdicts(square, [given("x^2 = 16"), given("x = 3", { branch: "x1" })]).lines).toEqual(["valid", "invalid"]);
  });

  it("calls a line invalid that has other solutions than the line before (a lost or added solution)", () => {
    expect(verdicts(square, ["x^2 = 16", "x = 4"]).lines).toEqual(["valid", "invalid"]);
    expect(verdicts(square, ["x^2 = 16", "x^3 = 64"]).lines[1]).toBe("unverifiable");
    expect(verdicts(square, ["x^2 - 16 = 0", "x^4 = 81"]).lines).toEqual(["valid", "invalid"]);
    // Over the real numbers x⁴ = 256 has the solutions of x² = 16, so it is the same equation.
    expect(verdicts(square, ["x^2 - 16 = 0", "x^4 = 256"]).lines).toEqual(["valid", "valid"]);
  });
});

describe("rule 3: the first invalid line", () => {
  it("is the smallest index, and the lines before it stay valid", () => {
    const verdict = verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x = 5", "(x - 3)^2 = 14", "x - 3 = 14"]);
    expect(verdict.lines[0]).toBe("valid");
    expect(verdict.lines[1]).toBe("invalid");
    expect(verdict.firstInvalid).toBe(1);
  });

  it("is not there when every line is valid", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "(x - 3)^2 = 4"]).firstInvalid).toBeUndefined();
  });
});

describe("rule 4: lines after the error", () => {
  const wrongPath = ["x^2 - 6x + 5 = 0", "x^2 - 6x = 5", "x^2 - 6x + 9 = 14", "(x - 3)^2 = 14"];

  it("calls a line that follows from the wrong line a follow-up, not an error of its own", () => {
    const verdict = verdicts(quadratic, wrongPath);
    expect(verdict.lines).toEqual(["valid", "invalid", "followUp", "followUp"]);
    expect(verdict.firstInvalid).toBe(1);
  });

  it("calls a line that follows from neither the wrong line nor the right ones an error of its own", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x = 5", "(x - 3)^2 = 14", "x - 3 = 2"]).lines).toEqual(["valid", "invalid", "followUp", "invalid"]);
  });

  it("calls a line that goes back to the right path valid", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x = 5", "(x - 3)^2 = 4"]).lines).toEqual(["valid", "invalid", "valid"]);
  });

  it("is not complete when a line is invalid, even if the last line is the solution", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x = 5", "L = {1; 5}"]).complete).toBe(false);
  });
});

describe("rule 5: the name of the error", () => {
  const withErrors = task("x + 3 = 5", "L = {2}", { typicalErrors: [signWhenMoving] });

  it("is given when the line equals one the typical error makes from the line before", () => {
    const verdict = verdicts(withErrors, ["x + 3 = 5", "x = 8"]);
    expect(verdict.firstInvalid).toBe(1);
    expect(verdict.errorKind).toBe("vorzeichen-umstellen");
    expect(verdict.hint).toBe(signWhenMoving.hint);
  });

  it("is given when the wrong line is written in another equal form", () => {
    expect(verdicts(withErrors, ["x + 3 = 5", "x - 8 = 0"]).errorKind).toBe("vorzeichen-umstellen");
    expect(verdicts(withErrors, ["x + 3 = 5", "8 = x"]).errorKind).toBe("vorzeichen-umstellen");
  });

  it("is left empty when no error makes the line: the checker does not guess", () => {
    const verdict = verdicts(withErrors, ["x + 3 = 5", "x = 9"]);
    expect(verdict.lines[1]).toBe("invalid");
    expect(verdict.errorKind).toBeUndefined();
    expect(verdict.hint).toBeUndefined();
  });

  it("is left empty when there is no error in the path", () => {
    expect(verdicts(withErrors, ["x + 3 = 5", "x = 2"]).errorKind).toBeUndefined();
  });

  it("names the error of the first invalid line only, from the line before it", () => {
    const verdict = verdicts(task("x^2 = 16", "L = {4; -4}", { typicalErrors: [lostSolution] }), ["x^2 = 16", "x = 4", "L = {4}"]);
    expect(verdict.lines).toEqual(["valid", "invalid", "followUp"]);
    expect(verdict.errorKind).toBe("fehlendes-plusminus");
  });

  it("is not given for a line that cannot be decided", () => {
    const verdict = verdicts(withErrors, ["x + 3 = 5", "x^3 = 1/2"]);
    expect(verdict.lines[1]).not.toBe("valid");
    expect(verdict.errorKind).toBeUndefined();
  });
});

describe("rule 6: the note beside a line", () => {
  const linear = task("x + 3 = 5", "L = {2}");
  const note = (text: string, note: string): PathLineInput => given(text, { note });

  it("is matched against the step it names: it says what is done to the line to get the next one", () => {
    const verdict = verdicts(linear, [note("x + 3 = 5", "| − 3"), given("x = 2")]);
    expect(verdict.lines).toEqual(["valid", "valid"]);
    expect(verdict.notes).toEqual(["matches", "none"]);
  });

  it("only hints at a wrong note and leaves the line valid", () => {
    const verdict = verdicts(linear, [note("x + 3 = 5", "| − 4"), given("x = 2")]);
    expect(verdict.lines).toEqual(["valid", "valid"]);
    expect(verdict.notes).toEqual(["mismatch", "none"]);
    expect(verdict.firstInvalid).toBeUndefined();
  });

  it("does not turn a note into a verdict on an invalid line, but still says whether the note matched it", () => {
    const verdict = verdicts(linear, [note("x + 3 = 5", "| − 3"), given("x = 8")]);
    expect(verdict.lines).toEqual(["valid", "invalid"]);
    expect(verdict.notes[0]).toBe("mismatch");
  });

  it("calls a note that cannot be read unreadable, and a note on the last line unchecked", () => {
    expect(verdicts(linear, [note("x + 3 = 5", "| umstellen"), given("x = 2")]).notes[0]).toBe("unreadable");
    expect(verdicts(linear, [given("x + 3 = 5"), note("x = 2", "| − 3")]).notes).toEqual(["none", "unchecked"]);
  });

  it("matches the root note against each branch", () => {
    const branches = [note("x^2 = 16", "| √"), given("x = 4", { branch: "x1" }), given("x = -4", { branch: "x2" })];
    expect(verdicts(square, branches).notes[0]).toBe("matches");
    expect(verdicts(square, [note("x^2 = 16", "| √"), given("x = 4", { branch: "x1" }), given("x = 3", { branch: "x2" })]).notes[0]).toBe("mismatch");
  });

  it("takes the note of the line before an unreadable one as the note of the step that follows", () => {
    expect(verdicts(linear, [note("x + 3 = 5", "| − 3"), given("x ="), given("x = 2")]).notes).toEqual(["matches", "none", "none"]);
  });
});

describe("rule 7: the parts", () => {
  const all = task("x^2 - 16 = 0", "L = {4; -4}", { parts: ["approach", "transformations", "result", "solutionSet", "check", "answerSentence"] });
  const full = [
    "x^2 - 16 = 0",
    "x^2 = 16",
    given("x = 4", { branch: "x1" }),
    given("x = -4", { branch: "x2" }),
    "L = {4; -4}",
    "4^2 - 16 = 0",
    "(-4)^2 - 16 = 0",
  ];

  it("shows every part as ok when it is there and has no faulty line; the sentence is there but not judged", () => {
    const verdict = verdicts(all, full, "Die Lösungen sind 4 und -4.");
    expect(verdict.parts).toEqual({ approach: "ok", transformations: "ok", result: "ok", solutionSet: "ok", check: "ok", answerSentence: "unchecked" });
    expect(verdict.complete).toBe(true);
  });

  it("shows a part as missing when the path has none of it, and asks only for the parts the task names", () => {
    const verdict = verdicts(all, ["x^2 - 16 = 0", "x^2 = 16"]);
    expect(verdict.parts).toEqual({ approach: "ok", transformations: "ok", result: "missing", solutionSet: "missing", check: "missing", answerSentence: "missing" });
    expect(verdicts(task("x^2 - 16 = 0", "L = {4; -4}", { parts: ["solutionSet"] }), ["x^2 - 16 = 0"]).parts).toEqual({ solutionSet: "missing" });
    expect(verdicts(square, ["x^2 - 16 = 0"]).parts).toEqual({});
  });

  it("shows the part with the faulty line as faulty", () => {
    const verdict = verdicts(all, ["x^2 - 16 = 0", "x^2 = 17", "L = {4; -4}"], "");
    expect(verdict.parts.transformations).toBe("faulty");
    expect(verdict.parts.solutionSet).toBe("ok");
    expect(verdict.parts.answerSentence).toBe("missing");
  });

  it("counts a false probe as faulty", () => {
    const verdict = verdicts(all, [...full.slice(0, 6), "(-4)^2 - 16 = 1"]);
    expect(verdict.parts.check).toBe("faulty");
  });

  it("calls an answer sentence of blanks missing", () => {
    expect(verdicts(all, full, "   ").parts.answerSentence).toBe("missing");
  });
});

describe("rule 8: complete", () => {
  it("is true when the lines give all solutions and none is invalid", () => {
    expect(verdicts(square, ["x^2 = 16", "L = {4; -4}"]).complete).toBe(true);
    expect(verdicts(square, [given("x^2 = 16"), given("x = 4", { branch: "x₁" }), given("x = -4", { branch: "x₂" })]).complete).toBe(true);
    expect(verdicts(square, ["x^2 = 16", "x₁ = 4", "x₂ = -4"]).complete).toBe(true);
  });

  it("is false when a solution is missing, even though no line is wrong", () => {
    const verdict = verdicts(square, [given("x^2 = 16"), given("x = 4", { branch: "x₁" })]);
    expect(verdict.lines).toEqual(["valid", "valid"]);
    expect(verdict.complete).toBe(false);
  });

  it("is false while no line gives a solution", () => {
    expect(verdicts(square, ["x^2 - 16 = 0", "x^2 = 16"]).complete).toBe(false);
  });

  it("is true for a solution given as a value, in any form that is equal", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "L = {10/2; 2/2}"]).complete).toBe(true);
    expect(verdicts(task("x^2 = 8", "L = {2√2; -2√2}"), ["x^2 = 8", "L = {√8; -√8}"]).complete).toBe(true);
  });

  it("needs the empty set as a line when there is no solution", () => {
    const none = task("x^2 + 2x + 5 = 0", "L = {}");
    expect(verdicts(none, ["x^2 + 2x + 5 = 0", "L = {}"]).complete).toBe(true);
    expect(verdicts(none, ["x^2 + 2x + 5 = 0", "x^2 + 2x = -5"]).complete).toBe(false);
    expect(verdicts(none, ["x^2 + 2x + 5 = 0", "L = {1}"]).complete).toBe(false);
  });

  it("is true for D = 0 with one solution", () => {
    expect(verdicts(task("x^2 - 6x + 9 = 0", "L = {3}"), ["x^2 - 6x + 9 = 0", "(x - 3)^2 = 0", "x = 3", "L = {3}"]).complete).toBe(true);
  });
});

describe("a line that cannot be read", () => {
  it("is unreadable and says where, and the lines around it are still judged", () => {
    const verdict = verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x^2 - 6x = (", "(x - 3)^2 = 4"]);
    expect(verdict.lines).toEqual(["valid", "unreadable", "valid"]);
    expect(verdict.problems[1]).toMatchObject({ reason: "unbalanced-parenthesis" });
    expect(verdict.problems[0]).toBeUndefined();
    expect(verdict.firstInvalid).toBeUndefined();
  });

  it("is checked against the last line that could be read, so the step over it counts as put together", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "", "(x - 3)^2 = 4"]).lines).toEqual(["valid", "unreadable", "valid"]);
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "", "(x - 3)^2 = 5"]).lines).toEqual(["valid", "unreadable", "invalid"]);
  });

  it("is never counted as a wrong line, in any position", () => {
    for (const text of ["", "x ==", "x^2 = ((", "x + z = 1", "1 2"]) {
      const verdict = verdicts(quadratic, [text, "x^2 - 6x + 5 = 0"]);
      expect(verdict.lines[0], text).toBe("unreadable");
      expect(verdict.firstInvalid).toBeUndefined();
    }
  });
});

describe("a line the checker cannot decide", () => {
  it("is unverifiable, not invalid, and nothing is named for it", () => {
    const verdict = verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = (x^2 - 4)/(x - 2) + 3"]);
    expect(verdict.lines[1]).toBe("unverifiable");
    expect(verdict.firstInvalid).toBeUndefined();
  });

  it("lets the line after it be valid when it equals the last line that was valid, and leaves it undecided when it does not", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = (x^2 - 4)/(x - 2) + 3", "(x - 3)^2 = 4"]).lines).toEqual(["valid", "unverifiable", "valid"]);
    // The line between is unknown, so the checker cannot say which of the two lines is the wrong one.
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = (x^2 - 4)/(x - 2) + 3", "(x - 3)^2 = 5"]).lines).toEqual(["valid", "unverifiable", "unverifiable"]);
  });

  it("calls a root of a negative number unverifiable, which is what a line with D < 0 under the root is", () => {
    const none = task("x^2 + 2x + 5 = 0", "L = {}");
    expect(verdicts(none, ["x^2 + 2x + 5 = 0", "x = -1 + √(-4)"]).lines).toEqual(["valid", "unverifiable"]);
  });

  it("does not let an unverifiable line make the path complete", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = 3 + √(x^2)"]).complete).toBe(false);
  });
});

describe("the relations of the task: givens and auxiliary lines", () => {
  const pq = task("x^2 - 6x + 5 = 0", "L = {1; 5}", {
    context: { variables: ["x", "p", "q", "D"], relations: ["p = -6", "q = 5", "D = (p/2)^2 - q"] },
    parts: ["approach", "transformations", "result", "solutionSet"],
  });
  const path = [
    "x^2 - 6x + 5 = 0",
    "p = -6",
    "q = 5",
    "D = (p/2)^2 - q",
    "D = 4",
    given("x = -p/2 + √D", { branch: "x₁" }),
    given("x = -p/2 - √D", { branch: "x₂" }),
    "L = {1; 5}",
  ];

  it("checks the p-q formula with its Diskriminante line by line", () => {
    const verdict = verdicts(pq, path);
    expect(verdict.lines).toEqual(["valid", "valid", "valid", "valid", "valid", "valid", "valid", "valid"]);
    expect(verdict.complete).toBe(true);
    expect(verdict.parts).toEqual({ approach: "ok", transformations: "ok", result: "ok", solutionSet: "ok" });
  });

  it("calls an auxiliary line that is not true invalid, at that line", () => {
    expect(verdicts(pq, [...path.slice(0, 4), "D = 5"]).lines).toEqual(["valid", "valid", "valid", "valid", "invalid"]);
    expect(verdicts(pq, ["x^2 - 6x + 5 = 0", "p = 6"]).firstInvalid).toBe(1);
  });

  it("does not let the lines after an auxiliary line follow from it: the main line is the last line about x", () => {
    expect(verdicts(pq, [...path.slice(0, 5), "x = 7"]).lines[5]).toBe("invalid");
  });

  it("writes an error in the line with the numbers in D just as well", () => {
    expect(verdicts(pq, ["x^2 - 6x + 5 = 0", "D = (-6/2)^2 - 5"]).lines).toEqual(["valid", "valid"]);
    expect(verdicts(pq, ["x^2 - 6x + 5 = 0", "D = (-6)^2 - 5"]).lines).toEqual(["valid", "invalid"]);
  });

  it("reads the general form x² + px + q = 0 as the task's equation", () => {
    expect(verdicts(pq, ["x^2 + p*x + q = 0"]).lines).toEqual(["valid"]);
  });

  it("with several unknowns checks a line up to a factor, with the relations put in", () => {
    const area = task("A = a*b", "L = {}", { context: { variables: ["A", "a", "b"], relations: ["b = 10 - a"] } });
    expect(verdicts(area, ["A = a*b", "A = a*(10 - a)", "A = 10a - a^2", "2A = 20a - 2a^2"]).lines).toEqual(["valid", "valid", "valid", "valid"]);
    expect(verdicts(area, ["A = a*b", "A = a*(10 + a)"]).lines).toEqual(["valid", "invalid"]);
  });
});

describe("probes", () => {
  it("is valid when the statement is true and invalid when it is not", () => {
    expect(verdicts(square, ["x^2 - 16 = 0", "4^2 - 16 = 0"]).lines).toEqual(["valid", "valid"]);
    expect(verdicts(square, ["x^2 - 16 = 0", "4^2 - 16 = 2"]).lines).toEqual(["valid", "invalid"]);
  });

  it("leaves the main line where it was: the line after a probe follows from the line before it", () => {
    expect(verdicts(square, ["x^2 - 16 = 0", "4^2 - 16 = 0", "x^2 = 16"]).lines).toEqual(["valid", "valid", "valid"]);
  });
});

describe("the content of the task is checked too", () => {
  it("throws for a task whose own statement cannot be read: a mistake of the content, not of the student", () => {
    expect(() => verdicts(task("x^2 - ", "L = {}"), ["x"])).toThrow(Error);
    expect(() => verdicts(task("x^2 = 4", "L = {x}"), ["x"])).toThrow(Error);
    expect(() => verdicts(task("x^2 = 4", "x"), ["x"])).toThrow(Error);
  });
});

describe("never wrong for what the checker cannot decide", () => {
  // Atoms of lines: some inside the exact domain, some outside it (a variable in a denominator or
  // under a root, a root of an irrational number, a denominator with three roots, a degree the solver
  // does not solve, a square root of a negative number).
  const sides = ["x", "x^2", "x^3", "x^4", "2", "-3", "1/3", "√2", "√3", "√(√2)", "√x", "x/(x-2)", "(x^2-4)/(x-2)", "1/(√2+√3+√5)", "√(-4)", "(x-3)^2", "x^2-6x+5", "√(x^2)", "0"];
  const textOf = (random: ReturnType<typeof createRandom>) => `${random.pick(sides)} = ${random.pick(sides)}`;

  it("holds over 3000 seeded lines: unreadable and unverifiable never become invalid, and a line that is invalid was decided", () => {
    const random = createRandom(7);
    let unverifiable = 0;
    let invalid = 0;
    for (let index = 0; index < 3000; index++) {
      const [first, second] = [textOf(random), textOf(random)];
      const verdict = verdicts(quadratic, [first, second]);
      for (const [place, line] of verdict.lines.entries()) {
        if (line === "unverifiable") unverifiable++;
        if (line === "invalid") invalid++;
        if (line === "unreadable" || line === "unverifiable") expect(verdict.firstInvalid === place, `${first} / ${second}`).toBe(false);
      }
      // The first line is compared with the task by the public comparison; it must say the same.
      if (/x/.test(first) && verdict.lines[0] !== "unreadable") {
        const start = parse("x^2 - 6x + 5 = 0", { variables: ["x"] });
        const written = parse(first, { variables: ["x"] });
        if (start.kind === "equation" && written.kind === "equation") {
          const relation = compareEquations(start, written);
          expect(verdict.lines[0] === "unverifiable", first).toBe(relation === "unverifiable");
          expect(verdict.lines[0] === "invalid", first).toBe(relation === "subset" || relation === "superset" || relation === "different");
        }
      }
    }
    expect(unverifiable).toBeGreaterThan(200);
    expect(invalid).toBeGreaterThan(200);
  });

  it("gives the same verdict for the same input", () => {
    expect(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = 3 + √(x^2)", "L = {1; 5}"])).toEqual(verdicts(quadratic, ["x^2 - 6x + 5 = 0", "x = 3 + √(x^2)", "L = {1; 5}"]));
  });

});
