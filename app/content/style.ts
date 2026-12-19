/**
 * The one part of the tone of the texts a machine can check (DESIGN.md section 11): how long a
 * sentence is, and how long the lead and the hook of a unit are. Whether a text sounds like a person is for a
 * person to judge; there is no list of words, because a word is wrong only where it misses the thing
 * it names.
 *
 * A formula between dollar signs counts as one word, so a sentence with a formula is not penalised
 * for the signs the formula is written with.
 */
import type { Unit } from "~/content/schema";
import { splitMath } from "~/lib/formula/segments";

/** A sentence has at most this many words. */
export const MAX_SENTENCE_WORDS = 25;
/** The hook of a unit has at most this many sentences and words. */
export const MAX_HOOK_SENTENCES = 2;
export const MAX_HOOK_WORDS = 40;
/** The lead of a unit, what it is about, has at most this many sentences and words. */
export const MAX_LEAD_SENTENCES = 3;
export const MAX_LEAD_WORDS = 60;

/** The text with every formula replaced by a single placeholder word. */
const flatten = (text: string): string =>
  splitMath(text)
    .map((segment) => (segment.kind === "math" ? "F" : segment.value))
    .join("");

/** The sentences of a text. A full stop inside a number ("3.05") is not an end, because no space follows it. */
export function sentencesOf(text: string): string[] {
  return flatten(text)
    .split(/(?<=[.!?])\s+/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== "");
}

export const wordCount = (sentence: string): number => sentence.split(/\s+/u).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

export interface StyleProblem {
  readonly where: string;
  readonly message: string;
}

/** Every piece of text a student reads in a unit, with where it is. */
export function textsOfUnit(unit: Unit): { where: string; text: string }[] {
  const [activation, theory, example] = unit.phases;
  return [
    { where: "intro.lead", text: unit.intro.lead },
    { where: "intro.hook", text: unit.intro.hook },
    ...unit.intro.goals.map((text, index) => ({ where: `intro.goals.${index}`, text })),
    { where: "intro.prior", text: unit.intro.prior ?? "" },
    { where: "application.question", text: unit.application.question },
    { where: "application.answer", text: unit.application.answer },
    { where: "activation.prompt", text: activation.prompt },
    { where: "activation.reveal", text: activation.reveal ?? "" },
    ...(activation.choice?.options ?? []).map((option) => ({ where: `activation.choice.${option.id}`, text: option.why ?? "" })),
    ...theory.steps.flatMap((step) => [
      { where: `theory.${step.id}`, text: step.text },
      { where: `theory.${step.id}.formula`, text: step.formula ?? "" },
      { where: `theory.${step.id}.challenge`, text: step.exploration?.challenge ?? "" },
    ]),
    ...example.lines.flatMap((line, index) => [
      { where: `example.${index}.text`, text: line.text },
      { where: `example.${index}.reason`, text: line.reason },
    ]),
    ...unit.contexts.map((context) => ({ where: `context.${context.id}`, text: context.scenario })),
  ].filter((item) => item.text !== "");
}

/** The sentences of the unit that are too long, and a hook that is too long. */
export function styleProblemsOfUnit(unit: Unit): StyleProblem[] {
  const problems: StyleProblem[] = [];
  for (const { where, text } of textsOfUnit(unit)) {
    for (const sentence of sentencesOf(text)) {
      const words = wordCount(sentence);
      if (words > MAX_SENTENCE_WORDS) problems.push({ where, message: `a sentence of ${words} words (at most ${MAX_SENTENCE_WORDS}): "${sentence}"` });
    }
  }
  const short = (where: string, text: string, maxSentences: number, maxWords: number): void => {
    const sentences = sentencesOf(text);
    const words = sentences.reduce((sum, sentence) => sum + wordCount(sentence), 0);
    if (sentences.length > maxSentences) problems.push({ where, message: `${sentences.length} sentences (at most ${maxSentences})` });
    if (words > maxWords) problems.push({ where, message: `${words} words (at most ${maxWords})` });
  };
  short("intro.hook", unit.intro.hook, MAX_HOOK_SENTENCES, MAX_HOOK_WORDS);
  short("intro.lead", unit.intro.lead, MAX_LEAD_SENTENCES, MAX_LEAD_WORDS);
  return problems;
}
