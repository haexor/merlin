/**
 * How the lines of a page are arranged (DESIGN.md section 4, `SolutionPath`): the main path runs down,
 * and where the path splits into the solutions `x₁` and `x₂` the lines of each branch stand side by side
 * as two branches. This is only the way the lines are shown; the order the checker reads them in is the
 * order they were written in, and every line is in exactly one place. A line is in a branch by the branch
 * it is set to, never by what it says: a line that moved while it is typed would lose the focus.
 */
import type { CheckContext } from "~/lib/checker/context";
import { prepareContext } from "~/lib/checker/line";
import type { DraftLine, PathDraft } from "./pathDraft";
import type { LineView } from "./pathView";

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

/** `x1` as it is written in the notes: `x₁`. */
export const branchLabel = (branch: string): string => branch.replace(/\d/g, (digit) => SUBSCRIPTS[Number(digit)]!);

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
    const branch = item.line.branch;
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

/** A line of a page, ready to be shown: with its number in the whole path, what may be shown of it, and whether it is given. */
export interface PageItem extends Placed {
  readonly view: LineView;
  readonly locked: boolean;
}

/** The lines of one page. `views` and `locked` are about the whole path, by the number of the line in it. */
export function pageItems(draft: PathDraft, page: number, views: readonly LineView[], locked: ReadonlySet<number>): PageItem[] {
  const lines = draft.pages[page];
  if (!lines) return [];
  const first = draft.pages.slice(0, page).reduce((count, earlier) => count + earlier.length, 0);
  return lines.map((line, at) => ({ index: first + at, line, view: views[first + at] ?? { state: "neutral" }, locked: locked.has(first + at) }));
}
