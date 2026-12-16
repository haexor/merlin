/**
 * Polynomials over the exact numbers of `number.ts` in named variables (contracts/checker.md
 * section 3). A polynomial is kept in normal form: monomials sorted by their key, no zero
 * coefficient, equal monomials combined. Two polynomials are equal exactly when their normal forms
 * are equal, so equality needs no sampling.
 */
import { Unverifiable, add, div, fromInt, isZero, mul, neg, numEquals, toText as numberText, type Num } from "./number";

/** One monomial with its coefficient, such as `3·x^2·a`. The powers are sorted by variable name. */
interface PolyTerm {
  readonly key: string;
  readonly powers: readonly (readonly [variable: string, exponent: number])[];
  readonly coeff: Num;
}

/** A polynomial in normal form. */
export interface Poly {
  readonly terms: readonly PolyTerm[];
}

/** What a term of school mathematics never needs; beyond it a product is unverifiable instead of slow. */
const MAX_PRODUCTS = 10_000;
const MAX_TERMS = 1_000;

const keyOf = (powers: PolyTerm["powers"]) => powers.map(([name, exponent]) => `${name}^${exponent}`).join("*");

function normalised(terms: PolyTerm[]): Poly {
  const byKey = new Map<string, PolyTerm>();
  for (const term of terms) {
    const known = byKey.get(term.key);
    byKey.set(term.key, known ? { ...known, coeff: add(known.coeff, term.coeff) } : term);
  }
  const kept = [...byKey.values()].filter((term) => !isZero(term.coeff));
  if (kept.length > MAX_TERMS) throw new Unverifiable("the term is too large to check");
  kept.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return { terms: kept };
}

export const constant = (value: Num): Poly => normalised([{ key: "", powers: [], coeff: value }]);
export const variable = (name: string): Poly => normalised([{ key: `${name}^1`, powers: [[name, 1]], coeff: fromInt(1n) }]);

export const polyIsZero = (p: Poly) => p.terms.length === 0;
export const polyNeg = (p: Poly): Poly => ({ terms: p.terms.map((t) => ({ ...t, coeff: neg(t.coeff) })) });
export const polyAdd = (p: Poly, q: Poly): Poly => normalised([...p.terms, ...q.terms]);
export const polySub = (p: Poly, q: Poly): Poly => polyAdd(p, polyNeg(q));

function multiplyPowers(a: PolyTerm["powers"], b: PolyTerm["powers"]): PolyTerm["powers"] {
  const merged = new Map<string, number>(a);
  for (const [name, exponent] of b) merged.set(name, (merged.get(name) ?? 0) + exponent);
  return [...merged.entries()].sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
}

export function polyMul(p: Poly, q: Poly): Poly {
  if (p.terms.length * q.terms.length > MAX_PRODUCTS) throw new Unverifiable("the term is too large to check");
  const products: PolyTerm[] = [];
  for (const s of p.terms) {
    for (const t of q.terms) {
      const powers = multiplyPowers(s.powers, t.powers);
      products.push({ key: keyOf(powers), powers, coeff: mul(s.coeff, t.coeff) });
    }
  }
  return normalised(products);
}

/** A whole, non-negative power. */
export function polyPow(p: Poly, exponent: number): Poly {
  if (!Number.isInteger(exponent) || exponent < 0) throw new RangeError("the exponent must be a whole number from 0");
  let result = constant(fromInt(1n));
  let base = p;
  for (let e = exponent; e > 0; e >>= 1) {
    if (e & 1) result = polyMul(result, base);
    if (e > 1) base = polyMul(base, base);
  }
  return result;
}

/** Division by a number; zero, and a number the domain cannot invert, are unverifiable (see `div`). */
export function polyDivNum(p: Poly, divisor: Num): Poly {
  const one = fromInt(1n);
  const inverse = div(one, divisor);
  return normalised(p.terms.map((t) => ({ ...t, coeff: mul(t.coeff, inverse) })));
}

export function polyEquals(p: Poly, q: Poly): boolean {
  return p.terms.length === q.terms.length && p.terms.every((t, i) => t.key === q.terms[i]!.key && numEquals(t.coeff, q.terms[i]!.coeff));
}

/** Equal up to a factor that is a number other than zero; the zero polynomial only equals itself. */
export function polyProportional(p: Poly, q: Poly): boolean {
  if (polyIsZero(p) || polyIsZero(q)) return polyIsZero(p) && polyIsZero(q);
  const lead = p.terms[0]!;
  const counterpart = q.terms.find((t) => t.key === lead.key);
  if (!counterpart) return false;
  return polyEquals(p, polyMul(q, constant(div(lead.coeff, counterpart.coeff))));
}

/** The degree in one variable, or in all variables together; `-Infinity` for the zero polynomial. */
export function polyDegree(p: Poly, name?: string): number {
  const degrees = p.terms.map((t) =>
    name === undefined ? t.powers.reduce((sum, [, e]) => sum + e, 0) : (t.powers.find(([v]) => v === name)?.[1] ?? 0),
  );
  return degrees.length ? Math.max(...degrees) : -Infinity;
}

/**
 * The coefficients of a polynomial in one variable by degree: index 0 is the number without the
 * variable. The zero polynomial has none. `undefined` if another variable occurs, because then a
 * coefficient is no number.
 */
export function coefficientsIn(p: Poly, name: string): Num[] | undefined {
  const degree = polyDegree(p, name);
  if (degree === -Infinity) return [];
  const coefficients: Num[] = Array.from({ length: degree + 1 }, () => fromInt(0n));
  for (const term of p.terms) {
    if (term.powers.some(([other]) => other !== name)) return undefined;
    coefficients[term.powers[0]?.[1] ?? 0] = term.coeff;
  }
  return coefficients;
}

/** The variables that occur, sorted. */
export function variablesOf(p: Poly): string[] {
  return [...new Set(p.terms.flatMap((t) => t.powers.map(([name]) => name)))].sort();
}

/** The value of a polynomial without variables; `undefined` if a variable occurs. */
export function constantValue(p: Poly): Num | undefined {
  if (p.terms.length === 0) return fromInt(0n);
  const only = p.terms[0]!;
  return p.terms.length === 1 && only.key === "" ? only.coeff : undefined;
}

/** A readable normal form such as `x^2 - 6x + 9`, highest powers first, for messages and test output. */
export function polyToText(p: Poly): string {
  if (polyIsZero(p)) return "0";
  const ordered = [...p.terms].sort((a, b) => b.powers.reduce((s, [, e]) => s + e, 0) - a.powers.reduce((s, [, e]) => s + e, 0) || (a.key < b.key ? -1 : 1));
  return ordered
    .map((t, i) => {
      const variablePart = t.powers.map(([name, e]) => (e === 1 ? name : `${name}^${e}`)).join("");
      const text = numberText(t.coeff);
      const negative = text.startsWith("-") && !text.includes(" ");
      const body = negative ? text.slice(1) : text;
      const magnitude = variablePart === "" ? body : body === "1" ? variablePart : `${body.includes(" ") ? `(${body})` : body}${variablePart}`;
      return i === 0 ? (negative ? `-${magnitude}` : magnitude) : `${negative ? "-" : "+"} ${magnitude}`;
    })
    .join(" ");
}
