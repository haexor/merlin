/**
 * What the three task types of the unit share: drawing a vertex from a seed, and writing a vertex,
 * a shift and a term in the words and the notation of the unit. A term is `y = (x − h)² + k` with the
 * vertex S(h | k); written the way the notes do it, a vertex S(−3 | −2) gives `(x + 3)^2 - 2`.
 */
import type { Random } from "~/lib/tasks/random";
import { t } from "./texts";

export interface Vertex {
  readonly h: number;
  readonly k: number;
}

const LIMIT = 6;

/**
 * A vertex with whole coordinates up to 6 in size whose two coordinates differ in size, so that
 * swapping them is never the same answer. `zeros` says whether a coordinate may be 0 (then the term
 * has no bracket number or no number at the end).
 */
export function drawVertex(random: Random, zeros: boolean): Vertex {
  const low = zeros ? 0 : 1;
  for (let tries = 0; tries < 200; tries++) {
    const h = random.int(low, LIMIT) * (random.int(0, 1) === 0 ? -1 : 1);
    const k = random.int(low, LIMIT) * (random.int(0, 1) === 0 ? -1 : 1);
    if (Math.abs(h) !== Math.abs(k)) return { h: h + 0, k: k + 0 };
  }
  throw new RangeError("no vertex found");
}

const sign = (n: number): string => (n < 0 ? "-" : "+");

/** The term of the parabola with vertex S(h | k), as the notes write it: `(x + 3)^2 - 2`; no bracket number for h = 0, nothing at the end for k = 0. */
export function termText({ h, k }: Vertex): string {
  const square = h === 0 ? "x^2" : `(x ${h > 0 ? "-" : "+"} ${Math.abs(h)})^2`;
  return k === 0 ? square : `${square} ${sign(k)} ${Math.abs(k)}`;
}

export const vertexText = ({ h, k }: Vertex): string => `S(${h} | ${k})`;

/** The direction of a shift as an id (it is part of the ids of answer options, whatever the language); the word for it is `directionWord`. */
export const horizontal = (h: number): "links" | "rechts" => (h < 0 ? "links" : "rechts");
export const vertical = (k: number): "oben" | "unten" => (k < 0 ? "unten" : "oben");

/** The word of a direction in the language of the content. */
export const directionWord = (direction: "links" | "rechts" | "oben" | "unten"): string => t(`direction.${direction}`);

/** The same term for any numbers, with brackets around each, for the wrong lines a typical error makes. */
export const looseTerm = (h: number, k: number): string => `(x - (${h}))^2 + (${k})`;
