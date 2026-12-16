import { describe, expect, it } from "vitest";
import { Unverifiable, fromFraction, fromInt, sqrtOf, type Num } from "./number";
import {
  constant,
  coefficientsIn,
  constantValue,
  polyAdd,
  polyDegree,
  polyDivNum,
  polyEquals,
  polyIsZero,
  polyMul,
  polyNeg,
  polyProportional,
  polyPow,
  polySub,
  polyToText,
  variable,
  variablesOf,
  type Poly,
} from "./polynomial";

const int = (n: number) => constant(fromInt(BigInt(n)));
const num = (n: number): Num => fromInt(BigInt(n));
const x = variable("x");
const a = variable("a");
const b = variable("b");
const sum = (...parts: Poly[]) => parts.reduce(polyAdd);
const times = (...parts: Poly[]) => parts.reduce(polyMul);

describe("polynomials: expanding", () => {
  it("expands the binomial formulas", () => {
    // (a + b)^2 = a^2 + 2ab + b^2
    expect(polyEquals(polyPow(polyAdd(a, b), 2), sum(polyPow(a, 2), times(int(2), a, b), polyPow(b, 2)))).toBe(true);
    // (a - b)^2 = a^2 - 2ab + b^2
    expect(polyEquals(polyPow(polySub(a, b), 2), sum(polyPow(a, 2), polyNeg(times(int(2), a, b)), polyPow(b, 2)))).toBe(true);
    // (a + b)(a - b) = a^2 - b^2
    expect(polyEquals(polyMul(polyAdd(a, b), polySub(a, b)), polySub(polyPow(a, 2), polyPow(b, 2)))).toBe(true);
  });

  it("expands (x - 3)^2 to x^2 - 6x + 9 and not to x^2 + 9", () => {
    const expanded = sum(polyPow(x, 2), polyNeg(times(int(6), x)), int(9));
    expect(polyEquals(polyPow(polySub(x, int(3)), 2), expanded)).toBe(true);
    expect(polyEquals(polyPow(polySub(x, int(3)), 2), polyAdd(polyPow(x, 2), int(9)))).toBe(false);
  });

  it("expands a cube", () => {
    // (x + 1)^3 = x^3 + 3x^2 + 3x + 1
    const cube = sum(polyPow(x, 3), times(int(3), polyPow(x, 2)), times(int(3), x), int(1));
    expect(polyEquals(polyPow(polyAdd(x, int(1)), 3), cube)).toBe(true);
  });

  it("multiplies powers of one variable: x * x^2 = x^3 and 2x * 3x = 6x^2", () => {
    expect(polyEquals(polyMul(x, polyPow(x, 2)), polyPow(x, 3))).toBe(true);
    expect(polyEquals(polyMul(times(int(2), x), times(int(3), x)), times(int(6), polyPow(x, 2)))).toBe(true);
  });

  it("has a power of zero equal to one and a power of one equal to the base", () => {
    expect(polyEquals(polyPow(x, 0), int(1))).toBe(true);
    expect(polyEquals(polyPow(x, 1), x)).toBe(true);
  });

  it("works with roots in the coefficients: (x + sqrt 2)^2 = x^2 + 2 sqrt 2 x + 2", () => {
    const root2 = constant(sqrtOf(num(2)));
    const expected = sum(polyPow(x, 2), times(int(2), root2, x), int(2));
    expect(polyEquals(polyPow(polyAdd(x, root2), 2), expected)).toBe(true);
  });
});

describe("polynomials: collecting terms and equality", () => {
  it("collects like terms and drops those that cancel", () => {
    expect(polyEquals(sum(times(int(3), x), times(int(2), x), polyNeg(times(int(5), x))), int(0))).toBe(true);
    expect(polyIsZero(polySub(polyMul(x, x), polyPow(x, 2)))).toBe(true);
  });

  it("does not depend on the order of terms or factors", () => {
    expect(polyEquals(sum(x, int(1), a), sum(a, x, int(1)))).toBe(true);
    expect(polyEquals(times(a, b, x), times(x, b, a))).toBe(true);
  });

  it("tells x*a and x^2 apart, and x and a apart", () => {
    expect(polyEquals(times(x, a), polyPow(x, 2))).toBe(false);
    expect(polyEquals(x, a)).toBe(false);
    expect(polyEquals(x, polyAdd(x, int(1)))).toBe(false);
  });

  it("writes a readable normal form", () => {
    expect(polyToText(polyPow(polySub(x, int(3)), 2))).toBe("x^2 - 6x + 9");
    expect(polyToText(int(0))).toBe("0");
    expect(polyToText(times(a, b))).toBe("ab");
  });
});

describe("polynomials: equal up to a factor", () => {
  it("accepts a non-zero number as factor, also negative and fractional", () => {
    const p = polySub(polyPow(x, 2), int(4));
    expect(polyProportional(p, polyMul(int(-3), p))).toBe(true);
    expect(polyProportional(polyDivNum(p, num(2)), p)).toBe(true);
    expect(polyProportional(sum(times(int(2), x), int(2)), polyAdd(x, int(1)))).toBe(true);
  });

  it("rejects different shapes, and zero against non-zero", () => {
    expect(polyProportional(polyAdd(x, int(1)), polyAdd(x, int(2)))).toBe(false);
    expect(polyProportional(polyPow(x, 2), x)).toBe(false);
    expect(polyProportional(int(0), x)).toBe(false);
    expect(polyProportional(x, int(0))).toBe(false);
    expect(polyProportional(int(0), int(0))).toBe(true);
  });
});

describe("polynomials: division", () => {
  it("divides by a number", () => {
    expect(polyEquals(polyDivNum(sum(times(int(4), x), int(2)), num(2)), sum(times(int(2), x), int(1)))).toBe(true);
    expect(polyEquals(polyDivNum(x, num(3)), times(constant(fromFraction({ n: 1n, d: 3n })), x))).toBe(true);
  });

  it("calls a division by zero unverifiable", () => {
    expect(() => polyDivNum(x, num(0))).toThrow(Unverifiable);
  });
});

describe("polynomials: inspecting", () => {
  it("gives the degree, the variables and the value of a constant", () => {
    const p = sum(times(int(2), polyPow(x, 3)), times(a, x), int(5));
    expect(polyDegree(p)).toBe(3);
    expect(polyDegree(p, "a")).toBe(1);
    expect(variablesOf(p)).toEqual(["a", "x"]);
    expect(constantValue(int(7))).toEqual(num(7));
    expect(constantValue(x)).toBeUndefined();
    expect(constantValue(int(0))).toEqual(num(0));
    expect(polyDegree(int(0))).toBe(-Infinity);
  });
});

describe("polynomials: the coefficients in one variable", () => {
  it("lists the coefficients by degree, with zeros for the missing powers", () => {
    // 2x^3 - 5
    const p = polySub(times(int(2), polyPow(x, 3)), int(5));
    expect(coefficientsIn(p, "x")).toEqual([num(-5), num(0), num(0), num(2)]);
  });

  it("gives one coefficient for a constant and none for the zero polynomial", () => {
    expect(coefficientsIn(int(7), "x")).toEqual([num(7)]);
    expect(coefficientsIn(int(0), "x")).toEqual([]);
  });

  it("is undefined when another variable occurs, because the coefficients are then no numbers", () => {
    expect(coefficientsIn(times(a, x), "x")).toBeUndefined();
    expect(coefficientsIn(polyAdd(x, a), "x")).toBeUndefined();
  });
});
