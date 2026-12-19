/**
 * The number domain of the checker (contracts/checker.md section 3): exact numbers of the form
 * p + q1·√r1 + q2·√r2 + … with rational p and q and square-free integers r. Fractions are two
 * `bigint`, so nothing is rounded or lost while a line is checked.
 *
 * Square roots of different square-free integers are linearly independent over the rationals, so a
 * number has exactly one canonical form: its terms sorted by radicand, no zero coefficient, equal
 * radicands combined. Equality of numbers is equality of that form.
 *
 * What the domain cannot hold (a root of an irrational number, a denominator with two different
 * roots, a division by zero) throws `Unverifiable`. The checker turns that into the verdict "not
 * verifiable", never into "wrong".
 */

/** A value outside the exact domain, or an operation the domain cannot do. Never a wrong answer. */
export class Unverifiable extends Error {
  constructor(readonly reason: string) {
    super(reason);
    this.name = "Unverifiable";
  }
}

/** A reduced fraction: `d` is positive, `n` carries the sign. */
export interface Fraction {
  readonly n: bigint;
  readonly d: bigint;
}

/** One summand `coeff·√radicand`; the radicand 1 is the rational part. */
interface Term {
  readonly radicand: bigint;
  readonly coeff: Fraction;
}

/** An exact number in canonical form (see the module comment). */
export interface Num {
  readonly terms: readonly Term[];
}

// ---------------------------------------------------------------- fractions

const abs = (a: bigint) => (a < 0n ? -a : a);

function gcd(a: bigint, b: bigint): bigint {
  let x = abs(a);
  let y = abs(b);
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function reduce(n: bigint, d: bigint): Fraction {
  if (d === 0n) throw new Unverifiable("division by zero");
  const g = gcd(n, d) || 1n;
  const sign = d < 0n ? -1n : 1n;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

const fracAdd = (a: Fraction, b: Fraction) => reduce(a.n * b.d + b.n * a.d, a.d * b.d);
const fracMul = (a: Fraction, b: Fraction) => reduce(a.n * b.n, a.d * b.d);
const fracNeg = (a: Fraction): Fraction => ({ n: -a.n, d: a.d });
const fracIsZero = (a: Fraction) => a.n === 0n;
const fracEquals = (a: Fraction, b: Fraction) => a.n === b.n && a.d === b.d;

/** The fraction of a decimal written with a comma or a point, such as `1,5`, `-2.75` or `007`. */
export function fractionFromDecimal(text: string): Fraction {
  const match = /^([+\-−]?)(\d*)(?:[.,](\d+))?$/.exec(text.trim());
  if (!match || (match[2] === "" && match[3] === undefined)) throw new RangeError(`not a decimal number: "${text}"`);
  const [, sign, whole, decimals = ""] = match;
  const n = BigInt(`${whole || "0"}${decimals}`);
  return reduce(sign === "-" || sign === "−" ? -n : n, 10n ** BigInt(decimals.length));
}

// ---------------------------------------------------------------- numbers

const ONE: Fraction = { n: 1n, d: 1n };

function canonical(terms: Term[]): Num {
  const byRadicand = new Map<bigint, Fraction>();
  for (const { radicand, coeff } of terms) {
    byRadicand.set(radicand, fracAdd(byRadicand.get(radicand) ?? { n: 0n, d: 1n }, coeff));
  }
  const kept = [...byRadicand.entries()].filter(([, coeff]) => !fracIsZero(coeff));
  kept.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { terms: kept.map(([radicand, coeff]) => ({ radicand, coeff })) };
}

export const fromFraction = (f: Fraction): Num => canonical([{ radicand: 1n, coeff: reduce(f.n, f.d) }]);
export const fromInt = (n: bigint): Num => fromFraction({ n, d: 1n });

export const isZero = (a: Num) => a.terms.length === 0;
export const isRational = (a: Num) => a.terms.every((t) => t.radicand === 1n);

/** The value as a fraction; a number with a root in it has none. */
export function toFraction(a: Num): Fraction {
  if (!isRational(a)) throw new Unverifiable("the number is not rational");
  return a.terms[0]?.coeff ?? { n: 0n, d: 1n };
}

export function numEquals(a: Num, b: Num): boolean {
  return (
    a.terms.length === b.terms.length &&
    a.terms.every((t, i) => t.radicand === b.terms[i]!.radicand && fracEquals(t.coeff, b.terms[i]!.coeff))
  );
}

export const neg = (a: Num): Num => ({ terms: a.terms.map((t) => ({ radicand: t.radicand, coeff: fracNeg(t.coeff) })) });
export const add = (a: Num, b: Num): Num => canonical([...a.terms, ...b.terms]);
export const sub = (a: Num, b: Num): Num => add(a, neg(b));

/** √r1·√r2 = g·√((r1/g)(r2/g)) for square-free r1, r2 and g = gcd(r1, r2); the new radicand is square-free again. */
export function mul(a: Num, b: Num): Num {
  const products: Term[] = [];
  for (const x of a.terms) {
    for (const y of b.terms) {
      const g = gcd(x.radicand, y.radicand);
      products.push({
        radicand: (x.radicand / g) * (y.radicand / g),
        coeff: fracMul(fracMul(x.coeff, y.coeff), { n: g, d: 1n }),
      });
    }
  }
  return canonical(products);
}

/** A whole, non-negative power. */
export function pow(a: Num, exponent: number): Num {
  if (!Number.isInteger(exponent) || exponent < 0) throw new RangeError("the exponent must be a whole number from 0");
  let result = fromInt(1n);
  let base = a;
  for (let e = exponent; e > 0; e >>= 1) {
    if (e & 1) result = mul(result, base);
    if (e > 1) base = mul(base, base);
  }
  return result;
}

/**
 * Division by zero, or by a number with two or more different roots, is unverifiable. With one
 * root the denominator is rationalised: a / (p + q√r) = a·(p − q√r) / (p² − q²r).
 */
export function div(a: Num, b: Num): Num {
  if (isZero(b)) throw new Unverifiable("division by zero");
  const roots = b.terms.filter((t) => t.radicand !== 1n);
  if (roots.length > 1) throw new Unverifiable("the denominator has more than one root");
  const root = roots[0];
  if (!root) {
    const inverse = reduce(toFraction(b).d, toFraction(b).n);
    return mul(a, fromFraction(inverse));
  }
  const p = b.terms.find((t) => t.radicand === 1n)?.coeff ?? { n: 0n, d: 1n };
  const q = root.coeff;
  const denominator = fracAdd(fracMul(p, p), fracNeg(fracMul(fracMul(q, q), { n: root.radicand, d: 1n })));
  const conjugate = canonical([
    { radicand: 1n, coeff: p },
    { radicand: root.radicand, coeff: fracNeg(q) },
  ]);
  return mul(mul(a, conjugate), fromFraction(reduce(denominator.d, denominator.n)));
}

// ---------------------------------------------------------------- sign

/** The digits the roots of `signOf` start with; the number doubles until the sign is decided. */
const SIGN_DIGITS = 16n;
const SIGN_DIGITS_LIMIT = 512n;

/**
 * The sign of an exact number, decided and not guessed: each root is enclosed between two fractions
 * that differ by 10^-digits, and the digits grow until the enclosure of the whole sum excludes 0. A
 * number in canonical form is zero only if it has no terms (the roots of square-free integers are
 * linearly independent), so the loop ends for every number of school size. If it does not end within
 * the limit the sign is unverifiable, not a guess.
 */
export function signOf(a: Num): -1 | 0 | 1 {
  if (isZero(a)) return 0;
  for (let digits = SIGN_DIGITS; digits <= SIGN_DIGITS_LIMIT; digits *= 2n) {
    const scale = 10n ** digits;
    let low: Fraction = { n: 0n, d: 1n };
    let high: Fraction = { n: 0n, d: 1n };
    for (const { radicand, coeff } of a.terms) {
      const floor = isqrt(radicand * scale * scale);
      const exact = floor * floor === radicand * scale * scale;
      const below = reduce(floor, scale);
      const above = exact ? below : reduce(floor + 1n, scale);
      const [first, second] = coeff.n >= 0n ? [below, above] : [above, below];
      low = fracAdd(low, fracMul(coeff, first));
      high = fracAdd(high, fracMul(coeff, second));
    }
    if (low.n > 0n) return 1;
    if (high.n < 0n) return -1;
  }
  throw new Unverifiable("the sign is too close to zero to decide");
}

// ---------------------------------------------------------------- square roots

/** Beyond this, a remainder with more than two prime factors cannot be ruled out by trial division. */
const TRIAL_LIMIT = 1_000_000n;

/** The integer square root: the largest s with s² ≤ n. */
function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

/** m = s²·r with r square-free. */
function squareFreeSplit(m: bigint): { s: bigint; r: bigint } {
  let rest = m;
  let s = 1n;
  let r = 1n;
  for (let p = 2n; p <= TRIAL_LIMIT && p * p <= rest; p++) {
    let exponent = 0;
    while (rest % p === 0n) {
      rest /= p;
      exponent++;
    }
    if (exponent > 0) {
      s *= p ** BigInt(Math.floor(exponent / 2));
      if (exponent % 2) r *= p;
    }
  }
  if (rest === 1n) return { s, r };
  const root = isqrt(rest);
  if (root * root === rest) return { s: s * root, r };
  // Every prime factor of `rest` exceeds the trial limit. Below its cube there are at most two,
  // so it is square-free unless it is a perfect square (checked above).
  if (rest >= TRIAL_LIMIT ** 3n) throw new Unverifiable("the number under the root is too large to simplify");
  return { s, r: r * rest };
}

/** The square root of a rational number that is not negative; any other root is unverifiable. */
export function sqrtOf(a: Num): Num {
  const { n, d } = toFraction(a);
  if (n < 0n) throw new Unverifiable("the root of a negative number");
  const { s, r } = squareFreeSplit(n * d);
  return canonical([{ radicand: r, coeff: reduce(s, d) }]);
}

// ---------------------------------------------------------------- rounding

/** Digits beyond the requested ones that the root terms are computed with. */
const GUARD_DIGITS = 40n;

/**
 * The exact value rounded half away from zero to a number of decimals, as a fraction. A rational
 * value is rounded exactly. A value with roots is irrational, so it is never a tie; its roots are
 * computed to `GUARD_DIGITS` more digits than needed.
 */
export function roundToDecimals(a: Num, decimals: number): Fraction {
  const scale = 10n ** BigInt(decimals);
  const guard = 10n ** GUARD_DIGITS;
  let value: Fraction = { n: 0n, d: 1n };
  for (const { radicand, coeff } of a.terms) {
    const root = radicand === 1n ? ONE : reduce(isqrt(radicand * guard * guard), guard);
    value = fracAdd(value, fracMul(coeff, root));
  }
  const scaled = fracMul(value, { n: scale, d: 1n });
  const magnitude = (2n * abs(scaled.n) + scaled.d) / (2n * scaled.d);
  return reduce(scaled.n < 0n ? -magnitude : magnitude, scale);
}

// ---------------------------------------------------------------- text

const fractionText = (f: Fraction) => (f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`);

function termText({ radicand, coeff }: Term, signed: boolean): string {
  const magnitude: Fraction = signed ? coeff : { n: abs(coeff.n), d: coeff.d };
  if (radicand === 1n) return fractionText(magnitude);
  if (magnitude.n === 1n && magnitude.d === 1n) return `√${radicand}`;
  if (magnitude.n === -1n && magnitude.d === 1n) return `-√${radicand}`;
  return `${fractionText(magnitude)}√${radicand}`;
}

/** A readable form such as `1 - 1/2√5`, for messages and test output. */
export function toText(a: Num): string {
  if (isZero(a)) return "0";
  return a.terms
    .map((term, i) => (i === 0 ? termText(term, true) : `${term.coeff.n < 0n ? "-" : "+"} ${termText(term, false)}`))
    .join(" ");
}
