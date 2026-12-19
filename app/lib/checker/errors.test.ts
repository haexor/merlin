import { describe, expect, it } from "vitest";
import { matchTypicalError, type Line, type TypicalError } from "./errors";
import { parse } from "./parse";
import { sameLine } from "./relate";

const context = { variables: ["x", "y", "a", "b", "d", "e"] };

/** A line from text; unreadable text in a test is a mistake in the test. */
function line(text: string): Line {
  const parsed = parse(text, context);
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}

const lines = (...texts: string[]) => texts.map(line);

/** Typical errors of the quadratic topic; each makes its wrong lines from the correct previous line. */
const signOfVertex: TypicalError = {
  id: "vertex-sign",
  label: "Vorzeichen des Scheitelpunkts",
  hint: "In (x − d)² steht d mit dem Vorzeichen, das die Klammer verlangt.",
  produce: (correct) => (correct.kind === "point" ? lines("S(-2|3)") : []),
};
const missingPlusMinus: TypicalError = {
  id: "missing-plus-minus",
  label: "fehlendes ±",
  hint: "Beim Wurzelziehen gibt es zwei Lösungen.",
  produce: () => lines("x = 2", "x = -2"),
};
const forgottenMiddleTerm: TypicalError = {
  id: "forgotten-middle-term",
  label: "fehlendes Mittelglied",
  hint: "Bei (x − 3)² gehört das Mittelglied −6x dazu.",
  produce: () => lines("x^2 + 9"),
};
const sameLineAsMissing: TypicalError = {
  id: "later-in-the-list",
  label: "zweiter Fehler mit derselben Fehlzeile",
  hint: "wird nie genannt, weil der erste Fehler gleicher Fehlzeile gewinnt",
  produce: () => lines("x = 2"),
};

describe("matchTypicalError", () => {
  it("names the error whose wrong line the input equals", () => {
    expect(matchTypicalError(line("x² + 9"), line("(x-3)^2"), [forgottenMiddleTerm])).toEqual({
      id: "forgotten-middle-term",
      label: "fehlendes Mittelglied",
      hint: "Bei (x − 3)² gehört das Mittelglied −6x dazu.",
    });
  });

  it("recognises the wrong line however it is written", () => {
    expect(matchTypicalError(line("9 + x^2"), line("(x-3)^2"), [forgottenMiddleTerm])?.id).toBe("forgotten-middle-term");
    expect(matchTypicalError(line("2 = x"), line("x^2 = 4"), [missingPlusMinus])?.id).toBe("missing-plus-minus");
    expect(matchTypicalError(line("S(-4/2 | 3)"), line("S(2|3)"), [signOfVertex])?.id).toBe("vertex-sign");
  });

  it("finds the error in a list of several", () => {
    const errors = [signOfVertex, missingPlusMinus, forgottenMiddleTerm];
    expect(matchTypicalError(line("x = -2"), line("x^2 = 4"), errors)?.id).toBe("missing-plus-minus");
    expect(matchTypicalError(line("S(-2|3)"), line("S(2|3)"), errors)?.id).toBe("vertex-sign");
  });

  it("does not guess: no match gives no error kind", () => {
    expect(matchTypicalError(line("x^2 - 7"), line("(x-3)^2"), [forgottenMiddleTerm])).toBeUndefined();
    expect(matchTypicalError(line("S(5|5)"), line("S(2|3)"), [signOfVertex])).toBeUndefined();
    expect(matchTypicalError(line("x"), line("x"), [])).toBeUndefined();
  });

  it("does not take a different kind of line for a match", () => {
    expect(matchTypicalError(line("x + 9"), line("(x-3)^2"), [missingPlusMinus])).toBeUndefined();
  });

  it("gives the first error of the list when two make the same wrong line", () => {
    expect(matchTypicalError(line("x = 2"), line("x^2 = 4"), [missingPlusMinus, sameLineAsMissing])?.id).toBe("missing-plus-minus");
    expect(matchTypicalError(line("x = 2"), line("x^2 = 4"), [sameLineAsMissing, missingPlusMinus])?.id).toBe("later-in-the-list");
  });

  it("gives no error kind for an input outside the exact domain", () => {
    expect(matchTypicalError(line("x/x"), line("(x-3)^2"), [forgottenMiddleTerm])).toBeUndefined();
  });

  it("passes the correct line on to produce", () => {
    let seen: Line | undefined;
    const spy: TypicalError = { id: "spy", label: "", hint: "", produce: (correct) => ((seen = correct), []) };
    matchTypicalError(line("1"), line("(x-3)^2"), [spy]);
    expect(seen).toEqual(line("(x-3)^2"));
  });
});

describe("matchTypicalError with another way to compare lines", () => {
  it("uses the comparison it is given, so an error can be matched by the solutions of an equation", () => {
    const bySolutions: TypicalError = { id: "lost-solution", label: "eine Lösung verloren", hint: "Prüfe beide Vorzeichen.", produce: () => lines("x = 2") };
    const input = line("L = {2}");
    // As lines of different kinds they are not equal; by their solutions they are.
    expect(matchTypicalError(input, line("x^2 = 4"), [bySolutions])).toBeUndefined();
    expect(matchTypicalError(input, line("x^2 = 4"), [bySolutions], sameLine)?.id).toBe("lost-solution");
    expect(matchTypicalError(input, line("x^2 = 4"), [bySolutions], () => "different")).toBeUndefined();
  });
});
