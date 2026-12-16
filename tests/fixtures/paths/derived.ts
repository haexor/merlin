/** Paths that are made from a correct path by changing how it is written, without changing what it says. */
import type { PathLineInput } from "~/lib/checker/path";
import type { Random } from "~/lib/tasks/random";
import type { Alternative, PathCase } from "./types";

const indexed = /x\s*[_₀-₉\d]/;

/** Both sides swapped on the lines where that cannot change how the line is read: no set and no indexed unknown. */
function swapped(lines: readonly PathLineInput[]): PathLineInput[] {
  return lines.map((entry) => {
    const sides = entry.text.split(" = ");
    if (sides.length !== 2 || /^\s*L\b/.test(entry.text) || indexed.test(entry.text)) return entry;
    return { ...entry, text: `${sides[1]} = ${sides[0]}` };
  });
}

/** Lines left out, as a student does who puts steps together; the first line always stays. */
function skipped(lines: readonly PathLineInput[], random: Random): PathLineInput[] {
  const kept = lines.filter((_, index) => index === 0 || random.float() < 0.5);
  return kept.length > 1 ? kept : [lines[0]!, lines[lines.length - 1]!];
}

/** Written closer together, with the powers as superscripts. */
function compact(lines: readonly PathLineInput[]): PathLineInput[] {
  return lines.map((entry) => ({ ...entry, text: entry.text.replace(/\^2/g, "²").replace(/ /g, "") }));
}

/** The alternatives that every case gets besides its own. */
export function derivedAlternatives(pathCase: PathCase, random: Random): Alternative[] {
  const lines = pathCase.correct.map((step) => step.line);
  return [
    { name: "swapped sides", lines: swapped(lines) },
    { name: "steps skipped (1)", lines: skipped(lines, random) },
    { name: "steps skipped (2)", lines: skipped(lines, random) },
    { name: "compact", lines: compact(lines) },
    { name: "start and last line only", lines: [lines[0]!, lines[lines.length - 1]!] },
  ];
}
