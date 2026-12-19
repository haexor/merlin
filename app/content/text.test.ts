import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { SOURCE_LANGUAGE, defineTexts, fill, keysOf, localized, placesOf, setContentLanguage, withLanguage, type MessageTree } from "./text";

const HERE = dirname(fileURLToPath(import.meta.url));
const MATH = join(HERE, "mathematik");

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("defineTexts", () => {
  const de: MessageTree = { a: { b: "Der Punkt $S(-d | e)$ liegt bei {{x}} und {{y}}." }, plain: "Ohne Platz" };
  const en: MessageTree = { plain: "No place" };
  const t = defineTexts({ de, en });

  it("looks up a dotted key and fills the places", () => {
    expect(t("a.b", { x: 3, y: "vier" })).toBe("Der Punkt $S(-d | e)$ liegt bei 3 und vier.");
  });

  it("leaves the characters of mathematics alone", () => {
    expect(t("plain")).toBe("Ohne Platz");
    expect(fill("k", "L = {1; 2} und $|x|$ und a@b", undefined)).toBe("L = {1; 2} und $|x|$ und a@b");
  });

  it("fails on a key that does not exist and on a missing parameter", () => {
    expect(() => t("a.c")).toThrow("there is no such message");
    expect(() => t("a.b", { x: 1 })).toThrow("the parameter y is missing");
  });

  it("takes a text from German where the language asked for has none", () => {
    setContentLanguage("en");
    try {
      expect(t("plain")).toBe("No place");
      expect(t("a.b", { x: 1, y: 2 })).toBe("Der Punkt $S(-d | e)$ liegt bei 1 und 2.");
    } finally {
      setContentLanguage(SOURCE_LANGUAGE);
    }
  });

  it("names the keys and the places of a tree", () => {
    expect(keysOf(de)).toEqual(["a.b", "plain"]);
    expect(placesOf("{{x}} und {{ y }}")).toEqual(["x", "y"]);
  });
});

describe("message files of the content", () => {
  const catalogs = filesUnder(MATH).filter((file) => /\/(de|en)\.json$/.test(file));

  it("exist for every piece of content that has words, in German first", () => {
    const dirs = new Set(catalogs.map((file) => dirname(file)));
    expect(dirs.size).toBeGreaterThan(0);
    for (const dir of dirs) expect(existsSync(join(dir, "de.json")), relative(HERE, dir)).toBe(true);
  });

  it("have in every other language only keys German has, with the same places", () => {
    for (const file of catalogs.filter((name) => name.endsWith("/en.json"))) {
      const dir = dirname(file);
      const de = JSON.parse(readFileSync(join(dir, "de.json"), "utf8")) as MessageTree;
      const other = JSON.parse(readFileSync(file, "utf8")) as MessageTree;
      const read = (tree: MessageTree, key: string): string => key.split(".").reduce<MessageTree | string>((node, part) => (node as MessageTree)[part] as MessageTree | string, tree) as string;
      for (const key of keysOf(other)) {
        expect(keysOf(de), `${relative(HERE, file)}: ${key}`).toContain(key);
        expect(placesOf(read(other, key)).sort(), `${relative(HERE, file)}: ${key}`).toEqual(placesOf(read(de, key)).sort());
      }
    }
  });

  it("hold no empty message", () => {
    for (const file of catalogs) {
      const tree = JSON.parse(readFileSync(file, "utf8")) as MessageTree;
      const read = (key: string): string => key.split(".").reduce<MessageTree | string>((node, part) => (node as MessageTree)[part] as MessageTree | string, tree) as string;
      expect(keysOf(tree).filter((key) => read(key).trim() === ""), relative(HERE, file)).toEqual([]);
    }
  });
});

// ---------------------------------------------------------------- no words in the code

/** Words that only German text has. A string literal of several words with one of them is a text that belongs in a message file; a one-word literal is an id. */
const GERMAN =
  /\b(der|die|das|den|dem|des|und|oder|ist|sind|nicht|kein|keine|ein|eine|einer|einen|du|dein|deine|dir|dich|mit|von|zu|zum|zur|wenn|dann|bei|auf|für|wie|wird|hat|haben|wir|ihr|ihre|ihren|links|rechts|oben|unten|Parabel|Gleichung|Scheitelpunkt|Lösung|Lösungen|Aufgabe)\b|[äöüßÄÖÜ]/;

/** The string literals of a source file, with the line of each. Comments are not literals. */
function literalsOf(file: string): { text: string; line: number }[] {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const found: { text: string; line: number }[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      if (!ts.isImportDeclaration(node.parent) && !ts.isExportDeclaration(node.parent) && !ts.isLiteralTypeNode(node.parent)) {
        found.push({ text: node.text, line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1 });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("the content files", () => {
  const code = filesUnder(MATH).filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"));

  it("hold no German words in string literals: the words are in the message files", () => {
    const found = code.flatMap((file) =>
      literalsOf(file)
        .filter(({ text }) => /\s/.test(text.trim()) && GERMAN.test(text))
        .map(({ text, line }) => `${relative(HERE, file)}:${line}: ${text.slice(0, 60)}`),
    );
    expect(found).toEqual([]);
  });
});

describe("localized", () => {
  const de: MessageTree = { word: "Wort", list: { a: "eins", b: "zwei" } };
  const en: MessageTree = { word: "word", list: { a: "one", b: "two" } };
  const t = defineTexts({ de, en });
  const thing = localized(() => ({ id: "x", word: t("word"), items: [t("list.a"), t("list.b")] }));
  const list = localized(() => [t("list.a"), t("list.b")]);

  it("stands in for the object built for the language in effect", () => {
    expect(thing.word).toBe("Wort");
    expect(thing.items).toEqual(["eins", "zwei"]);
    expect(withLanguage("en", () => ({ ...thing }))).toEqual({ id: "x", word: "word", items: ["one", "two"] });
    expect(thing.word).toBe("Wort");
  });

  it("stands in for a list: it is one, it spreads and it maps", () => {
    expect(Array.isArray(list)).toBe(true);
    expect([...list]).toEqual(["eins", "zwei"]);
    expect(withLanguage("en", () => list.map((word) => word.toUpperCase()))).toEqual(["ONE", "TWO"]);
    expect(withLanguage("en", () => JSON.stringify(thing))).toBe('{"id":"x","word":"word","items":["one","two"]}');
  });
});
