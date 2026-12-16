/** Writing numbers and terms in the notation the students use, for the fixtures of the path tests. */
import type { PathLineInput } from "~/lib/checker/path";
import type { Mistake, Step } from "./types";

/** A number in front of other terms, with its sign as `-` or ` + `/` - ` between terms. */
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

/** `x - d` or `x + d` for a shift d (d = 0 gives `x`). */
export const shifted = (d: number): string => (d === 0 ? "x" : d < 0 ? `x + ${-d}` : `x - ${d}`);

/** A number as text; a negative one in brackets when it stands behind another sign or an operator. */
export const bracketed = (value: number | string): string => (String(value).startsWith("-") ? `(${value})` : String(value));

/** A line without a note or a branch. */
export const line = (text: string): PathLineInput => ({ text });
/** A line of the branch `x1` or `x2`, written either with its label or with the index. */
export function branchLine(named: boolean, which: 1 | 2, left: string, right: string): PathLineInput {
  return named && left === "x" ? { text: `x${which === 1 ? "₁" : "₂"} = ${right}` } : { text: `${left} = ${right}`, branch: `x${which === 1 ? "₁" : "₂"}` };
}

/** A fraction in lowest terms as text: `5/2`, `3`, `-1/4`. */
export function fraction(n: number, d: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const g = gcd(n, d);
  let [top, bottom] = [n / g, d / g];
  if (bottom < 0) [top, bottom] = [-top, -bottom];
  return bottom === 1 ? String(top) : `${top}/${bottom}`;
}

/** A step with its mistakes: shorthand for the families. */
export const step = (text: string | PathLineInput, ...mistakes: Mistake[]): Step => ({
  line: typeof text === "string" ? line(text) : text,
  mistakes,
});

/** A mistake that replaces `replaces` lines of the correct path with these lines. */
export const mistake = (id: string, replaces: number, ...lines: (string | PathLineInput)[]): Mistake => ({
  id,
  replaces,
  lines: lines.map((entry) => (typeof entry === "string" ? line(entry) : entry)),
});
