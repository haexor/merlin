import { describe, expect, it } from "vitest";
import {
  Unverifiable,
  add,
  div,
  fractionFromDecimal,
  fromFraction,
  fromInt,
  isRational,
  isZero,
  mul,
  neg,
  numEquals,
  pow,
  roundToDecimals,
  signOf,
  sqrtOf,
  sub,
  toFraction,
  toText,
  type Num,
} from "./number";

const int = (n: number) => fromInt(BigInt(n));
const frac = (n: number, d: number) => fromFraction({ n: BigInt(n), d: BigInt(d) });
const root = (n: number) => sqrtOf(int(n));
/** 2 * sqrt(2) */
const twoRoot2 = mul(int(2), root(2));

describe("exact numbers: roots and sums of roots", () => {
  it.each([
    ["sqrt 8 equals 2 sqrt 2", root(8), twoRoot2],
    ["sqrt 12 equals 2 sqrt 3", root(12), mul(int(2), root(3))],
    ["sqrt 49 is the integer 7", root(49), int(7)],
    ["sqrt 1/4 is 1/2", sqrtOf(frac(1, 4)), frac(1, 2)],
    ["sqrt 1/2 equals sqrt 2 / 2", sqrtOf(frac(1, 2)), div(root(2), int(2))],
    ["sqrt 2 times sqrt 8 is 4", mul(root(2), root(8)), int(4)],
    ["(1 + sqrt 2)(1 - sqrt 2) is -1", mul(add(int(1), root(2)), sub(int(1), root(2))), int(-1)],
    ["(1 + sqrt 2) squared is 3 + 2 sqrt 2", pow(add(int(1), root(2)), 2), add(int(3), twoRoot2)],
    ["x - x is zero", sub(root(5), root(5)), int(0)],
    ["sqrt 0 is zero", sqrtOf(int(0)), int(0)],
  ])("%s", (_name, left: Num, right: Num) => {
    expect(numEquals(left, right)).toBe(true);
  });

  it("tells different numbers apart exactly", () => {
    expect(numEquals(root(2), root(3))).toBe(false);
    expect(numEquals(add(int(1), root(2)), root(2))).toBe(false);
    expect(numEquals(frac(1, 3), frac(333333, 1000000))).toBe(false);
    // 1.4142135... is not sqrt 2, however many digits are given
    expect(numEquals(fromFraction(fractionFromDecimal("1,41421356237309")), root(2))).toBe(false);
  });

  it("keeps a canonical form: the order of operations does not matter", () => {
    const a = add(add(root(2), int(3)), root(3));
    const b = add(root(3), add(int(3), root(2)));
    expect(numEquals(a, b)).toBe(true);
    expect(toText(a)).toBe(toText(b));
  });

  it("rationalises a denominator with one root", () => {
    // 1 / (1 + sqrt 2) = sqrt 2 - 1
    expect(numEquals(div(int(1), add(int(1), root(2))), sub(root(2), int(1)))).toBe(true);
    // 6 / sqrt 3 = 2 sqrt 3
    expect(numEquals(div(int(6), root(3)), mul(int(2), root(3)))).toBe(true);
    // (3 + sqrt 5) / (3 - sqrt 5) = (14 + 6 sqrt 5) / 4 = 7/2 + 3/2 sqrt 5
    expect(
      numEquals(div(add(int(3), root(5)), sub(int(3), root(5))), add(frac(7, 2), mul(frac(3, 2), root(5)))),
    ).toBe(true);
  });

  it("calls a denominator with two different roots unverifiable, never wrong", () => {
    const twoRoots = add(root(2), root(3));
    expect(() => div(int(1), twoRoots)).toThrow(Unverifiable);
    expect(() => div(int(1), add(add(int(1), root(2)), root(3)))).toThrow(Unverifiable);
  });

  it("calls division by zero and the root of an irrational or negative number unverifiable", () => {
    expect(() => div(int(1), int(0))).toThrow(Unverifiable);
    expect(() => div(int(1), sub(root(2), root(2)))).toThrow(Unverifiable);
    expect(() => sqrtOf(int(-4))).toThrow(Unverifiable);
    expect(() => sqrtOf(add(int(1), root(2)))).toThrow(Unverifiable);
  });
});

describe("exact numbers: decimals and fractions", () => {
  it.each([
    ["1,5", 3n, 2n],
    ["1.5", 3n, 2n],
    ["0,25", 1n, 4n],
    ["-2,75", -11n, 4n],
    ["10", 10n, 1n],
    ["0,10", 1n, 10n],
    ["007", 7n, 1n],
  ])("reads %s as an exact fraction", (text, n, d) => {
    expect(fractionFromDecimal(text)).toEqual({ n, d });
  });

  it("reduces fractions and keeps the sign on the numerator", () => {
    expect(fromFraction({ n: 6n, d: -8n })).toEqual(frac(-3, 4));
    expect(toFraction(frac(6, -8))).toEqual({ n: -3n, d: 4n });
  });

  it("reads 1,5 and 3/2 as the same number", () => {
    expect(numEquals(fromFraction(fractionFromDecimal("1,5")), div(int(3), int(2)))).toBe(true);
  });

  it("recognises rational numbers", () => {
    expect(isRational(frac(1, 3))).toBe(true);
    expect(isRational(root(2))).toBe(false);
    expect(isRational(root(4))).toBe(true);
    expect(isZero(neg(int(0)))).toBe(true);
    expect(() => toFraction(root(2))).toThrow(Unverifiable);
  });

  it("does not lose precision with very large numbers", () => {
    const big = pow(int(10), 40);
    expect(numEquals(sub(add(big, int(1)), big), int(1))).toBe(true);
  });
});

describe("rounding the exact value", () => {
  it.each([
    ["sqrt 2 to 2 places is 1.41", root(2), 2, "1,41"],
    ["sqrt 2 to 3 places is 1.414", root(2), 3, "1,414"],
    ["sqrt 3 to 2 places is 1.73", root(3), 2, "1,73"],
    ["2/3 to 2 places is 0.67", frac(2, 3), 2, "0,67"],
    ["1/8 to 2 places is 0.13 (half rounds away from zero)", frac(1, 8), 2, "0,13"],
    ["-1/8 to 2 places is -0.13", frac(-1, 8), 2, "-0,13"],
    ["5 - sqrt 2 to 1 place is 3.6", sub(int(5), root(2)), 1, "3,6"],
    ["3 to 0 places is 3", int(3), 0, "3"],
  ])("%s", (_name, value: Num, decimals: number, expected: string) => {
    expect(roundToDecimals(value, decimals)).toEqual(fractionFromDecimal(expected));
  });
});

describe("text form", () => {
  it.each([
    [int(0), "0"],
    [int(-3), "-3"],
    [frac(3, 2), "3/2"],
    [root(2), "√2"],
    [twoRoot2, "2√2"],
    [add(int(1), mul(frac(-1, 2), root(5))), "1 - 1/2√5"],
  ])("writes %#", (value: Num, text: string) => {
    expect(toText(value)).toBe(text);
  });
});

describe("the sign of an exact number", () => {
  it.each([
    ["zero", int(0), 0],
    ["a positive integer", int(3), 1],
    ["a negative fraction", frac(-1, 7), -1],
    ["sqrt 2", root(2), 1],
    ["-sqrt 2", neg(root(2)), -1],
    ["3 - 2 sqrt 2 (0.17)", sub(int(3), mul(int(2), root(2))), 1],
    ["2 - sqrt 3 (0.27)", sub(int(2), root(3)), 1],
    ["sqrt 2 - sqrt 3", sub(root(2), root(3)), -1],
    ["sqrt 2 + sqrt 3 - sqrt 5 - 0.9102 (-0.000003)", sub(sub(add(root(2), root(3)), root(5)), frac(9102, 10000)), -1],
    ["a gap of 10^-12: 1000000 - sqrt(10^12 - 1) is about 5e-7", sub(int(1000000), root(999999999999)), 1],
  ])("is decided exactly for %s", (_name, value: Num, sign) => {
    expect(signOf(value)).toBe(sign);
  });

  it("tells -1 from 1 for the difference of two nearly equal roots, where a rounded value would not be safe", () => {
    // sqrt(n^2 + 1) - n is about 1/(2n); with n = 10^9 the gap is 5e-10.
    const n = 1_000_000_000n;
    expect(signOf(sub(sqrtOf(fromInt(n * n + 1n)), fromInt(n)))).toBe(1);
    expect(signOf(sub(fromInt(n), sqrtOf(fromInt(n * n + 1n))))).toBe(-1);
  });
});
