import { describe, expect, it } from "vitest";
import { checkNumbers, readNumbers, type NumbersLine, type NumbersTask } from "./numbers";
import type { TypicalError } from "./errors";

/** The vertex of a parabola as two fields: S(xs | ys). */
const vertex = (xs: string, ys: string, extra: Partial<NumbersTask> = {}): NumbersTask => ({
  correct: { xs, ys },
  context: { variables: [] },
  typicalErrors: [],
  ...extra,
});

const asNumbers = (line: unknown): NumbersLine => {
  const typed = line as NumbersLine;
  if (typed.kind !== "numbers") throw new Error("not a line of numbers");
  return typed;
};

/** A typical error for a vertex: the sign of the x-coordinate is wrong, or the two coordinates are swapped. */
const signOfX: TypicalError = {
  id: "sign-of-x",
  label: "Vorzeichen der x-Koordinate",
  hint: "Die Klammer ist null, wenn x die Gegenzahl der Zahl in der Klammer ist.",
  produce: (correct) => {
    const line = asNumbers(correct);
    return [{ kind: "numbers", fields: { ...line.fields, xs: { kind: "neg", arg: line.fields.xs! } } }];
  },
};
const swapped: TypicalError = {
  id: "swapped",
  label: "Koordinaten vertauscht",
  hint: "Zuerst kommt x, dann y.",
  produce: (correct) => {
    const line = asNumbers(correct);
    return [{ kind: "numbers", fields: { xs: line.fields.ys!, ys: line.fields.xs! } }];
  },
};

describe("checkNumbers", () => {
  it("accepts the right numbers, in any equal form", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "-3", ys: "2" })).toEqual({ status: "correct" });
    expect(checkNumbers(vertex("-3", "2"), { xs: "−6/2", ys: "2,0" })).toEqual({ status: "correct" });
    expect(checkNumbers(vertex("1/2", "√8"), { xs: "0,5", ys: "2√2" })).toEqual({ status: "correct" });
  });

  it("calls a wrong field wrong and says which fields are right", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "3", ys: "2" })).toEqual({ status: "wrong", fields: { xs: "wrong", ys: "correct" } });
    expect(checkNumbers(vertex("-3", "2"), { xs: "3", ys: "5" })).toEqual({ status: "wrong", fields: { xs: "wrong", ys: "wrong" } });
  });

  it("is order-sensitive: the fields are named, so 2 and -3 in the wrong boxes are wrong", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "2", ys: "-3" }).status).toBe("wrong");
  });

  it("names a typical error only when the whole answer equals what the error produces", () => {
    const task = vertex("-3", "2", { typicalErrors: [signOfX, swapped] });
    expect(checkNumbers(task, { xs: "3", ys: "2" })).toEqual({ status: "wrong", fields: { xs: "wrong", ys: "correct" }, errorKind: "sign-of-x", hint: signOfX.hint });
    expect(checkNumbers(task, { xs: "2", ys: "-3" })).toMatchObject({ status: "wrong", errorKind: "swapped" });
    expect(checkNumbers(task, { xs: "3", ys: "5" })).toEqual({ status: "wrong", fields: { xs: "wrong", ys: "wrong" } });
  });

  it("never calls an unreadable field wrong, and reads the other fields on", () => {
    const verdict = checkNumbers(vertex("-3", "2"), { xs: "-3", ys: "2 +" });
    expect(verdict.status).toBe("unreadable");
    if (verdict.status !== "unreadable") return;
    expect(Object.keys(verdict.fields)).toEqual(["ys"]);
    expect(verdict.fields.ys!.reason).toBe("missing-operand");
  });

  it("calls an empty field unreadable, not wrong", () => {
    const verdict = checkNumbers(vertex("-3", "2"), { xs: "-3", ys: "" });
    expect(verdict).toMatchObject({ status: "unreadable", fields: { ys: { reason: "empty" } } });
  });

  it("calls a field that is missing from the answer unreadable", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "-3" })).toMatchObject({ status: "unreadable", fields: { ys: { reason: "empty" } } });
  });

  it("does not take a letter for a number", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "x", ys: "2" })).toMatchObject({ status: "unreadable", fields: { xs: { reason: "unknown-variable" } } });
  });

  it("calls an input the exact domain cannot decide unverifiable, never wrong", () => {
    const verdict = checkNumbers(vertex("-3", "2"), { xs: "-3", ys: "1/(√2+√3)" });
    expect(verdict.status).toBe("unverifiable");
  });

  it("lets a decided wrong field win over an unverifiable one", () => {
    expect(checkNumbers(vertex("-3", "2"), { xs: "3", ys: "1/(√2+√3)" }).status).toBe("wrong");
  });

  it("throws when the task's own correct fields cannot be read: that is a mistake of the content", () => {
    expect(() => checkNumbers(vertex("-3", "zwei"), { xs: "-3", ys: "2" })).toThrow(/correct answer/);
  });
});

describe("readNumbers", () => {
  it("reads every field as a number, in the order of the fields", () => {
    const read = readNumbers({ xs: "-3", ys: "1,5" }, { variables: [] });
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(Object.keys(read.line.fields)).toEqual(["xs", "ys"]);
  });

  it("says which fields cannot be read", () => {
    const read = readNumbers({ xs: "-3", ys: "" }, { variables: [] });
    expect(read).toMatchObject({ ok: false, unreadable: { ys: { reason: "empty" } } });
  });
});
