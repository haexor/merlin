/**
 * A formula in the simple notation of the content (`y = (x + 3)^2 - 2`) as German words, for a
 * screen reader (DESIGN.md section 4, `MathText`). It reads what is written, one sign at a time;
 * it does not simplify and it does not explain.
 */
const RULES: readonly (readonly [RegExp, string])[] = [
  [/\^2(?![\d])|²/g, " zum Quadrat "],
  [/\^\(([^)]*)\)/g, " hoch $1 "],
  [/\^(-?[\p{L}\p{N}]+)/gu, " hoch $1 "],
  [/√|sqrt/gi, " Wurzel aus "],
  [/(\d),(\d)/g, "$1 Komma $2"],
  [/=/g, " gleich "],
  [/\+/g, " plus "],
  [/[-−–]/g, " minus "],
  [/\//g, " durch "],
  [/[·*×]/g, " mal "],
  [/\|/g, " senkrechter Strich "],
  [/\(/g, " Klammer auf "],
  [/\)/g, " Klammer zu "],
];

export function speak(formula: string): string {
  let words = formula;
  for (const [pattern, replacement] of RULES) words = words.replace(pattern, replacement);
  return words.replace(/\s+/g, " ").trim();
}
