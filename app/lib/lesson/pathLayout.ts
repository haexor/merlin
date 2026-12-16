/**
 * How the lines of a page are arranged (DESIGN.md section 4, `SolutionPath`): the main path runs down,
 * and where the path splits into the solutions `x₁` and `x₂` the lines of each branch stand side by side
 * as two branches. This is only the way the lines are shown; the order the checker reads them in is the
 * order they were written in, and every line is in exactly one place.
 */
import type { CheckContext } from "~/lib/checker/context";
import { prepareContext } from "~/lib/checker/line";
import { normalizeVariable } from "~/lib/checker/parse";
import type { DraftLine } from "./pathDraft";

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

/** `x1` as it is written in the notes: `x₁`. */
export const branchLabel = (branch: string): string => branch.replace(/\d/g, (digit) => SUBSCRIPTS[Number(digit)]!);

/** The branch of a line: the one it is set to, or the one it names itself (`x₁ = 4`); empty for the main path. */
export function branchOf(line: DraftLine): string {
  if (line.branch !== "") return line.branch;
  const named = /^\s*([A-Za-z](?:[_₀-₉]\d?|\d)[₀-₉\d]*)\s*=/.exec(line.text)?.[1];
  const name = named === undefined ? "" : normalizeVariable(named);
  return /^[A-Za-z]\d+$/.test(name) ? name : "";
}

/** The two branches a student can choose for a line: the unknown of the task with 1 and with 2. */
export function branchChoices(context: CheckContext): [string, string] {
  const unknown = [...prepareContext(context).unknowns][0] ?? "x";
  return [`${unknown}1`, `${unknown}2`];
}

/** A line of a page with its number in the whole path. */
export interface Placed {
  readonly index: number;
  readonly line: DraftLine;
}

export type Segment<T extends Placed = Placed> =
  | { readonly kind: "trunk"; readonly items: readonly T[] }
  | { readonly kind: "fork"; readonly branches: readonly { readonly branch: string; readonly items: readonly T[] }[] };

export function segments<T extends Placed>(items: readonly T[]): Segment<T>[] {
  const result: Segment<T>[] = [];
  let trunk: T[] = [];
  let fork: Map<string, T[]> | undefined;
  const closeTrunk = (): void => {
    if (trunk.length > 0) result.push({ kind: "trunk", items: trunk });
    trunk = [];
  };
  const closeFork = (): void => {
    if (fork) result.push({ kind: "fork", branches: [...fork].map(([branch, lines]) => ({ branch, items: lines })) });
    fork = undefined;
  };
  for (const item of items) {
    const branch = branchOf(item.line);
    if (branch === "") {
      closeFork();
      trunk.push(item);
    } else {
      closeTrunk();
      fork ??= new Map();
      fork.set(branch, [...(fork.get(branch) ?? []), item]);
    }
  }
  closeTrunk();
  closeFork();
  return result;
}
