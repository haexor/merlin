/**
 * The cases of the measuring tests for the path checker (SC-010, SC-011). The numbers come from
 * fixed seeds, so the same cases come out every time. The paths and the mistakes are made up for
 * these tests by the author of the checker; they are not students' notes.
 */
import { createRandom, type Random } from "~/lib/tasks/random";
import { derivedAlternatives } from "./derived";
import { linearWithBracket } from "./linear";
import { pqNone, pqOne, pqTwo } from "./pq";
import { completeSquare } from "./quadratic";
import { binomial, factorOut, pureSquare } from "./simple";
import type { PathCase } from "./types";

/** A whole number from `min` to `max`, with a random sign when `signed`; never 0. */
const whole = (random: Random, min: number, max: number, signed = false): number => random.int(min, max) * (signed && random.float() < 0.5 ? -1 : 1);

/** Two different whole numbers, neither 0, whose sum is not 0. */
function roots(random: Random, max: number): [number, number] {
  for (;;) {
    const [first, second] = [whole(random, 1, max, true), whole(random, 1, max, true)];
    if (first !== second && first + second !== 0) return [first, second];
  }
}

const SQUARES = [4, 9, 16, 25, 36, 49, 64, 81];
const NON_SQUARES = [2, 3, 5, 6, 7, 10, 11, 13];

function families(random: Random): PathCase[] {
  const cases: PathCase[] = [];
  for (let index = 0; index < 8; index += 1) {
    const radicand = SQUARES[random.int(0, SQUARES.length - 1)]!;
    cases.push(pureSquare(random.pick([1, 1, 2, 3, 5]), radicand, String(Math.sqrt(radicand)), index % 2 === 0));
  }
  for (let index = 0; index < 8; index += 1) {
    const radicand = NON_SQUARES[index]!;
    cases.push(pureSquare(random.pick([1, 2, 3]), radicand, `√${radicand}`, index % 2 === 1));
  }
  for (let index = 0; index < 6; index += 1) cases.push(factorOut(random.pick([1, 1, 2, 3, 4]), whole(random, 2, 9, true), index % 2 === 0));
  for (let index = 0; index < 6; index += 1) cases.push(binomial(whole(random, 1, 6, true), random.int(2, 7), index % 2 === 1));
  for (let index = 0; index < 7; index += 1) cases.push(completeSquare(...roots(random, 8)));
  for (let index = 0; index < 10; index += 1) cases.push(pqTwo(...roots(random, 9), index % 2 === 0));
  for (let index = 0; index < 4; index += 1) cases.push(pqTwo(whole(random, 1, 4, true), 0, index % 2 === 0, random.pick([2, 3, 5, 6, 7])));
  for (let index = 0; index < 3; index += 1) cases.push(pqOne(whole(random, 1, 6, true)));
  for (let index = 0; index < 4; index += 1) cases.push(pqNone(whole(random, 1, 5, true), random.int(1, 6)));
  for (let index = 0; index < 6; index += 1) {
    const a = random.int(3, 6);
    cases.push(linearWithBracket(whole(random, 1, 8, true), a, random.int(1, 4), random.int(1, a - 2)));
  }
  return cases;
}

/** All cases, with the alternatives written into each family and those derived from its correct path. */
export function pathCases(seed = 20_260_501): PathCase[] {
  const random = createRandom(seed);
  return families(random).map((pathCase) => ({ ...pathCase, alternatives: [...pathCase.alternatives, ...derivedAlternatives(pathCase, random)] }));
}

export { mistakenPaths } from "./types";
export type { Alternative, MistakenPath, PathCase } from "./types";
