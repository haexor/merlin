/**
 * What the task types of Quadratische Gleichungen share: how equations are written, the numbers of
 * the variants and the typical errors. An equation is written in the students' notation, which is
 * also what the formulas of the statements use, so a statement and its path start with the same text.
 */
import type { Task } from "~/content/schema";
import type { Line, TypicalError } from "~/lib/checker/errors";
import { differenceOf } from "~/lib/checker/equation";
import { fromInt, toFraction, type Num } from "~/lib/checker/number";
import { parse, type Expr } from "~/lib/checker/parse";
import { coefficientsIn, constantValue } from "~/lib/checker/polynomial";
import { compareParsed, normalForm } from "~/lib/checker/equal";
import { sameLine } from "~/lib/checker/relate";
import { createRandom, type Random } from "~/lib/tasks/random";

export const GOAL = "quadratische-gleichungen-loesen";
/** The names a path of the p-q formula may use; `p`, `q` and `D` are given by relations. */
export const PQ_VARIABLES = ["x", "p", "q", "D"];

// ---------------------------------------------------------------- writing

/** `a x² + b x + c` in the students' notation, without terms that are 0 and without a factor 1 in front of x. */
export function poly(a: number, b: number, c: number): string {
  const terms: string[] = [];
  const add = (coefficient: number, body: string): void => {
    if (coefficient === 0) return;
    const magnitude = Math.abs(coefficient);
    const text = (body !== "" && magnitude === 1 ? "" : String(magnitude)) + body;
    terms.push(terms.length === 0 ? (coefficient < 0 ? `-${text}` : text) : coefficient < 0 ? ` - ${text}` : ` + ${text}`);
  };
  add(a, "x^2");
  add(b, "x");
  add(c, "");
  return terms.length === 0 ? "0" : terms.join("");
}

/** `a x + b`, for the bracket of a factored term and the linear equation. */
export const lin = (a: number, b: number): string => poly(0, a, b);

/** `x - d` or `x + d` for the shift d. */
export const shifted = (d: number): string => (d === 0 ? "x" : d < 0 ? `x + ${-d}` : `x - ${d}`);

/** A number in a place where a negative one needs brackets. */
export const bracketed = (value: number): string => (value < 0 ? `(${value})` : String(value));

/** `L = {…}` with the elements as text, the smaller first as the students write them in the notes. */
export const setText = (...elements: readonly number[]): string => `L = {${[...elements].sort((a, b) => a - b).join("; ")}}`;

// ---------------------------------------------------------------- the numbers of a variant

/** A whole number from `min` to `max`, with a random sign when `signed`. Never 0 when `min` is at least 1. */
export const whole = (random: Random, min: number, max: number, signed = false): number => random.int(min, max) * (signed && random.float() < 0.5 ? -1 : 1);

/** The three cases of the discriminant: no solution, one, two. */
export type Mode = "none" | "one" | "two";

export interface Pq {
  readonly mode: Mode;
  readonly p: number;
  readonly q: number;
  /** D = (p/2)² − q */
  readonly d: number;
}

/** An equation x² + px + q = 0 with whole numbers, p even and neither p nor q zero, for the given case. Two solutions: both whole numbers, of the same parity. */
export function drawPq(random: Random, mode: Mode): Pq {
  if (mode === "one") {
    const r = whole(random, 1, 6, true);
    return { mode, p: -2 * r, q: r * r, d: 0 };
  }
  if (mode === "none") {
    const m = whole(random, 1, 5, true);
    const excess = random.int(1, 6);
    return { mode, p: 2 * m, q: m * m + excess, d: -excess };
  }
  for (;;) {
    const [first, second] = [whole(random, 1, 9, true), whole(random, 1, 9, true)];
    if (first === second || (first + second) % 2 !== 0 || first + second === 0) continue;
    const [low, high] = first < second ? [first, second] : [second, first];
    return { mode, p: -(low + high), q: low * high, d: ((high - low) / 2) ** 2 };
  }
}

/** The mode the seed picks; the three cases come up about equally often. */
export const modeOf = (seed: number): Mode => createRandom(seed + 31).pick(["two", "one", "none", "two"] as const);

export const valuesOf = (pq: Pq): Record<string, number> => ({ p: pq.p, q: pq.q, d: pq.d });
export const pqOf = (task: Task): Pq => {
  const { p = 0, q = 0, d = 0 } = task.values;
  return { mode: d < 0 ? "none" : d === 0 ? "one" : "two", p, q, d };
};

/** The solutions of x² + px + q = 0 for the variant: the numbers, smallest first. */
export function rootsOf(pq: Pq): number[] {
  const h = -pq.p / 2;
  const s = Math.sqrt(Math.max(pq.d, 0));
  if (pq.mode === "none") return [];
  return pq.mode === "one" ? [h] : [h - s, h + s];
}

// ---------------------------------------------------------------- reading a line for a typical error

/** A line the parser reads from text made here; text that cannot be read is a mistake in the content. */
export function lineOf(text: string): Line {
  const parsed = parse(text, { variables: ["x"] });
  if (parsed.kind === "unreadable") throw new Error(`the content writes a line that cannot be read: ${text}`);
  return parsed;
}

const numToInt = (num: Num): number | undefined => {
  try {
    const fraction = toFraction(num);
    return fraction.d === 1n ? Number(fraction.n) : undefined;
  } catch {
    return undefined;
  }
};

/** The whole number a term stands for, if it stands for one. */
export const intOf = (expr: Expr): number | undefined => {
  const value = constantValue(normalForm(expr));
  return value ? numToInt(value) : undefined;
};

/** The coefficients of an equation in x brought to the form `a x² + b x + c = 0`, if they are whole numbers and the degree is at most two. */
export function quadraticOf(line: Line): { a: number; b: number; c: number } | undefined {
  if (line.kind !== "equation") return undefined;
  const coefficients = coefficientsIn(differenceOf({ left: line.left, right: line.right }), "x");
  if (!coefficients || coefficients.length > 3) return undefined;
  const [c, b, a] = [0, 1, 2].map((index) => numToInt(coefficients[index] ?? fromInt(0n)));
  return c === undefined || b === undefined || a === undefined ? undefined : { a, b, c };
}

/**
 * The errors with each one's lines left out when another error before it makes the same line, so that
 * the checker names a line by one error only (contracts/checker.md section 5, rule 5).
 */
export function withoutOverlap(errors: readonly TypicalError[], same: (first: Line, second: Line) => "equal" | "different" | "unverifiable" = sameLine): TypicalError[] {
  return errors.map((error, index) => ({
    ...error,
    produce: (correct: Line) =>
      error.produce(correct).filter((wrong) => errors.slice(0, index).every((earlier) => earlier.produce(correct).every((other) => same(wrong, other) !== "equal"))),
  }));
}

/** The lines the parser reads from the texts; for a numbers answer the same comparison applies. */
export const sameBoxes = compareParsed;
