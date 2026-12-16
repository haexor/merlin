import { describe, expect, it } from "vitest";
import { checkAnswer, type AnswerTask } from "./answer";
import type { Line, TypicalError } from "./errors";
import { parse } from "./parse";

/** A line for a typical error to produce; unreadable text is a mistake in the test. */
function line(text: string, variables: string[] = ["x", "y"]): Line {
  const parsed = parse(text, { variables });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}

const error = (id: string, hint: string, ...wrong: string[]): TypicalError => ({
  id,
  label: id,
  hint,
  produce: () => wrong.map((text) => line(text)),
});

const number = (correct: string, extra: Partial<AnswerTask> = {}): AnswerTask => ({
  answerForm: "number",
  correct,
  context: { variables: [] },
  typicalErrors: [],
  ...extra,
});
const term = (correct: string, extra: Partial<AnswerTask> = {}): AnswerTask => ({
  answerForm: "term",
  correct,
  context: { variables: ["x", "y"] },
  typicalErrors: [],
  ...extra,
});
const solutionSet = (correct: string, extra: Partial<AnswerTask> = {}): AnswerTask => ({
  answerForm: "solutionSet",
  correct,
  context: { variables: ["x"] },
  typicalErrors: [],
  ...extra,
});

describe("checkAnswer: a number", () => {
  it.each(["1,5", "1.5", "3/2", "6/4", "1,50", "0,5+1", "-(-3/2)", "3:2"])("accepts %s for 3/2", (input) => {
    expect(checkAnswer(number("3/2"), input)).toEqual({ status: "correct" });
  });

  it.each(["√8", "2·√2", "2*sqrt(2)", "sqrt(8)", "√(2)·2", "4/√2", "√2+√2"])("accepts %s for 2√2", (input) => {
    expect(checkAnswer(number("2√2"), input).status).toBe("correct");
  });

  it.each(["1,6", "3/4", "2", "-1,5", "1,4999"])("calls %s wrong for 3/2", (input) => {
    expect(checkAnswer(number("3/2"), input)).toEqual({ status: "wrong" });
  });

  it("does not take a rounded decimal for an irrational number unless the task asks for rounding", () => {
    expect(checkAnswer(number("2√2"), "2,83")).toEqual({ status: "wrong" });
    expect(checkAnswer(number("2√2"), "2,8284271247")).toEqual({ status: "wrong" });
  });

  describe("with a rounding rule: the exact value is rounded, then compared", () => {
    const rounded = (correct: string, decimals: number) => number(correct, { context: { variables: [], rounding: { decimals } } });

    it.each([
      ["2√2", 2, "2,83", "correct"],
      ["2√2", 2, "2.83", "correct"],
      ["2√2", 2, "2,830", "correct"],
      ["2√2", 2, "2,82", "wrong"],
      ["2√2", 2, "2,828", "wrong"],
      ["2√2", 3, "2,828", "correct"],
      ["2√2", 2, "√8", "wrong"],
      ["1/8", 2, "0,13", "correct"],
      ["1/8", 2, "0,12", "wrong"],
      ["2/3", 2, "0,67", "correct"],
      ["2/3", 2, "0,66", "wrong"],
      ["3/2", 2, "1,5", "correct"],
      ["5", 1, "5", "correct"],
    ])("%s to %i places: %s is %s", (correct, decimals, input, status) => {
      expect(checkAnswer(rounded(correct, decimals), input).status).toBe(status);
    });
  });

  it("calls an unreadable input unreadable, with the place, and never wrong", () => {
    expect(checkAnswer(number("3/2"), "1,,5")).toEqual({ status: "unreadable", reason: "unexpected-character", where: { start: 1, end: 2 } });
    expect(checkAnswer(number("3/2"), "")).toMatchObject({ status: "unreadable", reason: "empty" });
    expect(checkAnswer(number("3/2"), "x")).toMatchObject({ status: "unreadable", reason: "unknown-variable" });
    expect(checkAnswer(number("3/2"), "3/")).toMatchObject({ status: "unreadable", reason: "missing-operand" });
    expect(checkAnswer(number("3/2"), "3 = 3")).toMatchObject({ status: "unreadable", reason: "wrong-form" });
  });

  it("calls an input outside the exact domain unverifiable, never wrong", () => {
    expect(checkAnswer(number("3/2"), "1/(√2+√3)").status).toBe("unverifiable");
    expect(checkAnswer(number("3/2"), "1/0").status).toBe("unverifiable");
    expect(checkAnswer(number("3/2"), "√(1+√2)").status).toBe("unverifiable");
  });

  it("names the error whose wrong answer the input is, and gives its hint", () => {
    const task = number("2", { typicalErrors: [error("sign", "Prüfe das Vorzeichen.", "-2"), error("double", "Du hast verdoppelt.", "4")] });
    expect(checkAnswer(task, "-2")).toEqual({ status: "wrong", errorKind: "sign", hint: "Prüfe das Vorzeichen." });
    expect(checkAnswer(task, "8/2")).toEqual({ status: "wrong", errorKind: "double", hint: "Du hast verdoppelt." });
    expect(checkAnswer(task, "7")).toEqual({ status: "wrong" });
    expect(checkAnswer(task, "2").status).toBe("correct");
  });
});

describe("checkAnswer: a choice", () => {
  const choice = (extra: Partial<AnswerTask> = {}): AnswerTask => ({
    answerForm: "choice",
    correct: "right",
    context: { variables: [] },
    typicalErrors: [],
    ...extra,
  });

  it("accepts the right option and rejects any other", () => {
    expect(checkAnswer(choice(), "right")).toEqual({ status: "correct" });
    expect(checkAnswer(choice(), "left")).toEqual({ status: "wrong" });
    expect(checkAnswer(choice(), "Right")).toEqual({ status: "wrong" });
  });

  it("names the error that belongs to a wrong option", () => {
    const task = choice({ choiceErrors: { left: { id: "sign", label: "Vorzeichen", hint: "Rechts ist plus." } } });
    expect(checkAnswer(task, "left")).toEqual({ status: "wrong", errorKind: "sign", hint: "Rechts ist plus." });
    expect(checkAnswer(task, "up")).toEqual({ status: "wrong" });
    expect(checkAnswer(task, "right")).toEqual({ status: "correct" });
  });

  it("treats no selection as unreadable, not as wrong", () => {
    expect(checkAnswer(choice(), "")).toMatchObject({ status: "unreadable", reason: "empty" });
  });
});

describe("checkAnswer: a term", () => {
  const task = term("(x-2)^2 + 1");

  it.each(["(x-2)^2 + 1", "(x−2)²+1", "x² - 4x + 5", "5 - 4x + x^2", "1 + (2-x)^2", "y = (x-2)^2 + 1", "y=x²-4x+5"])("accepts the equivalent %s", (input) => {
    expect(checkAnswer(task, input)).toEqual({ status: "correct" });
  });

  it.each(["x^2 - 4x + 3", "(x+2)^2 + 1", "(x-2)^2 - 1", "x^2 + 1", "0"])("calls %s wrong", (input) => {
    expect(checkAnswer(task, input).status).toBe("wrong");
  });

  it("names a typical error however the wrong term is written", () => {
    const withError = term("(x-2)^2 + 1", { typicalErrors: [error("sign", "Das Vorzeichen in der Klammer.", "(x+2)^2 + 1")] });
    expect(checkAnswer(withError, "x^2 + 4x + 5")).toEqual({ status: "wrong", errorKind: "sign", hint: "Das Vorzeichen in der Klammer." });
  });

  it("calls unreadable input unreadable, with the place", () => {
    expect(checkAnswer(task, "x^")).toMatchObject({ status: "unreadable", reason: "bad-exponent" });
    expect(checkAnswer(task, "(x-2")).toMatchObject({ status: "unreadable", reason: "unbalanced-parenthesis" });
    expect(checkAnswer(task, "z + 1")).toMatchObject({ status: "unreadable", reason: "unknown-variable", where: { start: 0, end: 1 } });
    expect(checkAnswer(task, "x = 2")).toMatchObject({ status: "unreadable", reason: "wrong-form" });
  });

  it("calls a term outside the exact domain unverifiable", () => {
    expect(checkAnswer(task, "(x^2 - 4)/(x - 2)").status).toBe("unverifiable");
    expect(checkAnswer(task, "√x").status).toBe("unverifiable");
  });
});

describe("checkAnswer: a solution set", () => {
  const task = solutionSet("L = {2; -2}");

  it.each(["L = {2; -2}", "L = {-2; 2}", "{-2;2}", "L={ -2 ;  2 }", "2; -2", "-2, 2", "L = {√4; -√4}", "L = {2; 2; -2}"])("accepts %s", (input) => {
    expect(checkAnswer(task, input)).toEqual({ status: "correct" });
  });

  it.each(["L = {2}", "L = {-2}", "L = {}", "L = {2; -3}", "L = {2; -2; 0}"])("calls %s wrong", (input) => {
    expect(checkAnswer(task, input).status).toBe("wrong");
  });

  it("accepts the empty set when the equation has no solution", () => {
    const none = solutionSet("L = {}");
    expect(checkAnswer(none, "L = {}").status).toBe("correct");
    expect(checkAnswer(none, "{ }").status).toBe("correct");
    expect(checkAnswer(none, "{0}").status).toBe("wrong");
  });

  it("accepts solutions with roots in any form", () => {
    const roots = solutionSet("L = {-1+√3; -1-√3}");
    expect(checkAnswer(roots, "{-1-√3; -1+√3}").status).toBe("correct");
    expect(checkAnswer(roots, "L = {-1 + sqrt(3) ; -1 - sqrt(3)}").status).toBe("correct");
    expect(checkAnswer(roots, "L = {0,73; -2,73}").status).toBe("wrong");
  });

  it("names a missing plus-minus", () => {
    const withError = solutionSet("L = {2; -2}", { typicalErrors: [error("missing-plus-minus", "Beim Wurzelziehen gibt es zwei Lösungen.", "L = {2}", "L = {-2}")] });
    expect(checkAnswer(withError, "L = {2}")).toEqual({ status: "wrong", errorKind: "missing-plus-minus", hint: "Beim Wurzelziehen gibt es zwei Lösungen." });
    expect(checkAnswer(withError, "-2")).toMatchObject({ status: "wrong", errorKind: "missing-plus-minus" });
  });

  it("calls unreadable input unreadable", () => {
    expect(checkAnswer(task, "L = {2; }")).toMatchObject({ status: "unreadable", reason: "bad-set" });
    expect(checkAnswer(task, "x = 2")).toMatchObject({ status: "unreadable" });
  });
});

describe("checkAnswer: a task whose own answer cannot be read is a mistake of the content", () => {
  it("throws, so the release gate finds it", () => {
    expect(() => checkAnswer(number("1,,5"), "1")).toThrow(/correct answer/);
    expect(() => checkAnswer(number("x"), "1")).toThrow(/correct answer/);
    expect(() => checkAnswer(solutionSet("L = 2"), "1")).toThrow(/correct answer/);
  });
});
