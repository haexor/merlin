import { describe, expect, it } from "vitest";
import { contentIn } from "./index";
import { HASH_SEEDS } from "./hash";
import { SOURCE_LANGUAGE, withLanguage } from "./text";

/** Words that only German has; none of them is in a text in another language. A value of one word is an id, not a text. */
const GERMAN =
  /\b(der|die|das|den|dem|des|und|oder|ist|sind|nicht|kein|keine|ein|eine|einer|einen|du|dein|deine|dir|dich|mit|von|zu|zum|zur|wenn|dann|bei|auf|für|wie|wird|haben|wir|ihr|ihre|ihren|links|rechts|oben|unten|Parabel|Gleichung|Scheitelpunkt|Lösung|Lösungen|Aufgabe)\b|[äöüßÄÖÜ]/;

/** Every string in a value, with where it is. */
function strings(value: unknown, where: string): { where: string; text: string }[] {
  if (typeof value === "string") return [{ where, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, index) => strings(item, `${where}[${index}]`));
  if (value !== null && typeof value === "object") return Object.entries(value).flatMap(([key, item]) => strings(item, `${where}.${key}`));
  return [];
}

/** Everything a student can read in a language: the topics, the units, and for some seeds the tasks, their solutions and their errors. */
function textsIn(language: string): { where: string; text: string }[] {
  const content = contentIn(language);
  return withLanguage(language, () => [
    ...strings(content.topics, "topics"),
    ...strings(content.plans, "plans"),
    ...strings(content.allUnits, "units"),
    ...content.allTaskTypes.flatMap((type) => [
      ...strings({ hints: type.hints, errors: type.typicalErrors.map(({ id, label, hint }) => ({ id, label, hint })) }, type.id),
      ...HASH_SEEDS.flatMap((seed) => {
        const task = type.generate(seed);
        return strings({ task, solution: type.solve(task) }, `${type.id}#${seed}`);
      }),
    ]),
  ]);
}

describe("the content in English", () => {
  const english = textsIn("en");
  const german = textsIn(SOURCE_LANGUAGE);

  it("has the same structure as the German content", () => {
    expect(english.map(({ where }) => where)).toEqual(german.map(({ where }) => where));
  });

  it("has English words, not German ones, wherever a student reads", () => {
    const found = english.filter(({ text }) => /\s/.test(text.trim()) && GERMAN.test(text)).map(({ where, text }) => `${where}: ${text.slice(0, 70)}`);
    expect(found).toEqual([]);
  });

  it("differs from the German text where there are words (the title of a source stays as it is)", () => {
    const same = english.filter(({ where, text }, index) => !where.includes(".source.") && /\s/.test(text.trim()) && /\p{L}{4,}/u.test(text.replace(/\$[^$]*\$/g, "")) && text === german[index]?.text);
    expect(same.map(({ where, text }) => `${where}: ${text.slice(0, 70)}`)).toEqual([]);
  });

  it("offers the same units and task types as in German", () => {
    const [en, de] = [contentIn("en"), contentIn(SOURCE_LANGUAGE)];
    expect(en.units.map((unit) => unit.id)).toEqual(de.units.map((unit) => unit.id));
    expect(en.taskTypes.map((type) => type.id)).toEqual(de.taskTypes.map((type) => type.id));
  });
});
