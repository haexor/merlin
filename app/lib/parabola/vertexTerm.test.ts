import { describe, expect, it } from "vitest";
import { parse } from "~/lib/checker/parse";
import { vertexOfTerm } from "./vertexTerm";

const vertexOf = (text: string) => {
  const parsed = parse(text, { variables: ["x", "y"] });
  if (parsed.kind !== "expression") throw new Error(`not a term: ${text}`);
  return vertexOfTerm(parsed.expr);
};

describe("vertexOfTerm: the vertex of a term of the normal parabola shifted", () => {
  it("reads the vertex from the written form (x + d)^2 + e as S(−d | e)", () => {
    expect(vertexOf("(x + 3)^2 - 2")).toEqual({ x: -3, y: -2 });
    expect(vertexOf("(x - 4)^2 + 1")).toEqual({ x: 4, y: 1 });
    expect(vertexOf("(x - 4)^2")).toEqual({ x: 4, y: 0 });
    expect(vertexOf("x^2 + 5")).toEqual({ x: 0, y: 5 });
    expect(vertexOf("x^2")).toEqual({ x: 0, y: 0 });
  });

  it("reads the same vertex from the expanded form", () => {
    expect(vertexOf("x^2 + 6x + 7")).toEqual({ x: -3, y: -2 });
    expect(vertexOf("x^2 - 8x + 17")).toEqual({ x: 4, y: 1 });
  });

  it("reads a vertex with half steps exactly", () => {
    expect(vertexOf("(x - 1/2)^2 + 3/2")).toEqual({ x: 0.5, y: 1.5 });
  });

  it("gives nothing for a term that is not a normal parabola in x", () => {
    for (const text of ["2(x - 1)^2", "-(x - 1)^2", "x + 1", "(x - 1)^3", "x^2 + y", "√2·x^2", "7"]) expect(vertexOf(text)).toBeUndefined();
  });
});
