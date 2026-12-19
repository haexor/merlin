import { describe, expect, it } from "vitest";
import { mathOf, splitMath } from "./segments";

describe("splitMath: text with formulas between dollar signs", () => {
  it("splits into text and maths segments in order", () => {
    expect(splitMath("Die Parabel $y = x^2$ hat den Scheitelpunkt $S(0 | 0)$.")).toEqual([
      { kind: "text", value: "Die Parabel " },
      { kind: "math", value: "y = x^2" },
      { kind: "text", value: " hat den Scheitelpunkt " },
      { kind: "math", value: "S(0 | 0)" },
      { kind: "text", value: "." },
    ]);
  });

  it("gives one text segment for text without a formula, and nothing for empty text", () => {
    expect(splitMath("Nur Text.")).toEqual([{ kind: "text", value: "Nur Text." }]);
    expect(splitMath("")).toEqual([]);
  });

  it("keeps a lone dollar sign as text instead of swallowing the rest", () => {
    expect(splitMath("Das kostet 5 $ und mehr")).toEqual([{ kind: "text", value: "Das kostet 5 $ und mehr" }]);
  });

  it("starts or ends with a formula without empty text around it", () => {
    expect(splitMath("$x$ und $y$")).toEqual([
      { kind: "math", value: "x" },
      { kind: "text", value: " und " },
      { kind: "math", value: "y" },
    ]);
  });

  it("does not make a formula out of two neighbouring dollar signs", () => {
    expect(splitMath("a $$ b")).toEqual([{ kind: "text", value: "a $$ b" }]);
  });

  it("lists the formulas of a text", () => {
    expect(mathOf("$a$ und $b$")).toEqual(["a", "b"]);
    expect(mathOf("kein Term")).toEqual([]);
  });
});
