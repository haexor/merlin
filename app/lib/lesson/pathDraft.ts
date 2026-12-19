/**
 * What a student has written of a solution path, as pure functions (FR-026, FR-038). The path is
 * written on pages, like in a notebook: each page holds lines, each line a term or equation, the note
 * beside it (`| − 3`) and the branch it belongs to (`x₁`, `x₂`). The pages are only the way the path is
 * shown; the checker reads all lines in the order of the pages, so nothing is lost when the student
 * turns a page. The functions never change the draft they get.
 *
 * In the guided practice the path starts as the model path with the lines that are gaps left empty
 * (`PathSpec.gaps`); all other lines are given and cannot be changed.
 */
import * as v from "valibot";
import type { PathSpec } from "~/content/schema";
import type { PathLineInput } from "~/lib/checker/path";
import { normalizeVariable } from "~/lib/checker/parse";
import type { PathAnswer } from "./submit";

/** A line as it is edited: all three fields are text, empty when there is nothing. */
export interface DraftLine {
  readonly text: string;
  readonly note: string;
  /** The normalised name of the branch (`x1`), or empty for the main path. */
  readonly branch: string;
}

export interface PathDraft {
  /** At least one page, and at least one line on each page. */
  readonly pages: readonly (readonly DraftLine[])[];
  /** The answer sentence, if the task asks for one. */
  readonly sentence: string;
}

/** A page of a notebook holds about this many lines; a line added to a full page opens the next one. */
export const PAGE_CAPACITY = 8;
/** How many empty lines a free path starts with. */
export const FREE_START_LINES = 3;

export const blankLine: DraftLine = { text: "", note: "", branch: "" };

const branchName = (branch: string | undefined): string => normalizeVariable((branch ?? "").trim());

/** The branch a line names itself with, as the checker reads it: `x₁ = 4` is on the branch `x1`. Empty for any other line. */
export function namedBranch(text: string): string {
  const named = /^\s*([A-Za-z](?:[_₀-₉]\d?|\d)[₀-₉\d]*)\s*=/.exec(text)?.[1];
  const name = named === undefined ? "" : normalizeVariable(named);
  return /^[A-Za-z]\d+$/.test(name) ? name : "";
}

type Model = Pick<PathSpec, "model" | "gaps">;

/** The lines of a guided path that are given and cannot be changed: all but the gaps. Empty for a free path. */
export function lockedLines(spec: Model, guided: boolean): ReadonlySet<number> {
  const gaps = spec.gaps;
  if (!guided || !gaps || gaps.length === 0) return new Set();
  return new Set(spec.model.map((_line, index) => index).filter((index) => !gaps.includes(index)));
}

export function initialPathDraft(spec: Model, guided: boolean): PathDraft {
  if (!guided) return { pages: [Array.from({ length: FREE_START_LINES }, () => blankLine)], sentence: "" };
  const locked = lockedLines(spec, true);
  const lines = spec.model.map((line, index): DraftLine => ({
    text: locked.has(index) ? line.text : "",
    note: locked.has(index) ? (line.note ?? "") : "",
    branch: branchName(line.branch) || namedBranch(line.text),
  }));
  return { pages: [lines.length > 0 ? lines : [blankLine]], sentence: "" };
}

export const flatLines = (draft: PathDraft): DraftLine[] => draft.pages.flat();

export const lineCount = (draft: PathDraft): number => flatLines(draft).length;

/** The page and the place on it of the line with this number in the whole path (from 0). */
export function locate(draft: PathDraft, index: number): { page: number; line: number } | undefined {
  let rest = index;
  for (let page = 0; page < draft.pages.length; page++) {
    const size = draft.pages[page]!.length;
    if (rest >= 0 && rest < size) return { page, line: rest };
    rest -= size;
  }
  return undefined;
}

const withPages = (draft: PathDraft, pages: readonly (readonly DraftLine[])[]): PathDraft => ({ ...draft, pages });

/** The line with this number changed in the fields of `patch`. */
export function setLine(draft: PathDraft, index: number, patch: Partial<DraftLine>): PathDraft {
  const place = locate(draft, index);
  if (!place) return draft;
  const change: Partial<DraftLine> = patch.branch === undefined ? patch : { ...patch, branch: branchName(patch.branch) };
  return withPages(draft, draft.pages.map((page, number) => (number === place.page ? page.map((line, at) => (at === place.line ? { ...line, ...change } : line)) : page)));
}

/** An empty line at the end of a page; on a full page the next page gets it (a new one if there is none). `page` is where it went. */
export function addLine(draft: PathDraft, page: number): { draft: PathDraft; page: number } {
  const target = Math.min(Math.max(page, 0), draft.pages.length - 1);
  if (draft.pages[target]!.length < PAGE_CAPACITY) {
    return { draft: withPages(draft, draft.pages.map((lines, number) => (number === target ? [...lines, blankLine] : lines))), page: target };
  }
  return target + 1 < draft.pages.length ? addLine(draft, target + 1) : { draft: withPages(draft, [...draft.pages, [blankLine]]), page: target + 1 };
}

/** A new empty page at the end. */
export const addPage = (draft: PathDraft): PathDraft => withPages(draft, [...draft.pages, [blankLine]]);

/** The line with this number removed; a page that becomes empty goes, and the last line left is emptied instead of removed. */
export function removeLine(draft: PathDraft, index: number): PathDraft {
  const place = locate(draft, index);
  if (!place) return draft;
  if (lineCount(draft) === 1) return withPages(draft, [[blankLine]]);
  const pages = draft.pages.map((page, number) => (number === place.page ? page.filter((_line, at) => at !== place.line) : page)).filter((page) => page.length > 0);
  return withPages(draft, pages);
}

export const setSentence = (draft: PathDraft, sentence: string): PathDraft => ({ ...draft, sentence });

/** The line the way the checker reads it: a note and a branch only where there is one. */
export function inputOf(line: DraftLine): PathLineInput {
  return { text: line.text, ...(line.note.trim() === "" ? {} : { note: line.note }), ...(line.branch === "" ? {} : { branch: line.branch }) };
}

/**
 * What is handed in: the lines that are not empty, in the order of the pages, and for each its number in
 * the whole path, so that the verdict of the checker can be put back at the line it is about.
 */
export function submission(draft: PathDraft): { answer: PathAnswer; origin: readonly number[] } {
  const origin: number[] = [];
  const lines: PathLineInput[] = [];
  flatLines(draft).forEach((line, index) => {
    if (line.text.trim() === "") return;
    origin.push(index);
    lines.push(inputOf(line));
  });
  return { answer: { lines, sentence: draft.sentence }, origin };
}

/** How a draft is saved with the run; checked when it is read back, because it comes from the database. */
export const pathDraftSchema = v.object({
  pages: v.pipe(v.array(v.pipe(v.array(v.object({ text: v.string(), note: v.string(), branch: v.string() })), v.minLength(1))), v.minLength(1)),
  sentence: v.string(),
});
