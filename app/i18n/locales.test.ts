import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, type SFCTemplateBlock } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";
import de from "./locales/de.json";
import en from "./locales/en.json";

type Tree = { [key: string]: string | Tree };

/** All leaf keys of a message tree as dotted paths. */
function keys(tree: Tree, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [prefix + key] : keys(value, `${prefix}${key}.`),
  );
}

/** The message at a dotted path. */
function message(tree: Tree, path: string): string | Tree | undefined {
  let node: string | Tree | undefined = tree;
  for (const part of path.split(".")) {
    if (node === undefined || typeof node === "string") return undefined;
    node = node[part];
  }
  return node;
}

describe("locale files", () => {
  it("have the same keys in German and English", () => {
    expect(keys(en as Tree).sort()).toEqual(keys(de as Tree).sort());
  });

  it("hold no empty message", () => {
    const empty = [de, en].flatMap((tree) => keys(tree as Tree).filter((key) => message(tree as Tree, key) === ""));
    expect(empty).toEqual([]);
  });
});

// ---------------------------------------------------------------- text that is built in

/** Node kinds of the Vue template syntax tree that this check looks at. */
const ELEMENT = 1;
const TEXT = 2;
const INTERPOLATION = 5;
const ATTRIBUTE = 6;
const DIRECTIVE = 7;

/** Attributes whose value a person reads or hears. */
const VISIBLE_ATTRIBUTES = new Set([
  "title",
  "label",
  "placeholder",
  "alt",
  "description",
  "caption",
  "tooltip",
  "hint",
  "text",
  "aria-label",
  "aria-description",
  "aria-placeholder",
]);

type TemplateNode = NonNullable<SFCTemplateBlock["ast"]>["children"][number];

/** Loose view of a syntax tree node: only the fields this check reads. */
interface LooseNode {
  type: number;
  content?: string | { content?: string };
  props?: { type: number; name: string; value?: { content: string }; arg?: { content?: string }; exp?: { content?: string } }[];
  children?: LooseNode[];
}

const hasLetters = (text: string) => /\p{L}/u.test(text);
const isStringLiteral = (code: string) => /^\s*(['"`])[^]*\1\s*$/.test(code) && !code.includes("${");

/** The visible text of a template that is typed in, not looked up in a locale file. Each entry says what and where. */
function builtInText(source: string): string[] {
  const root = parse(source).descriptor.template?.ast;
  if (!root) return [];
  const found: string[] = [];
  const visit = (node: LooseNode) => {
    if (node.type === TEXT && typeof node.content === "string" && hasLetters(node.content)) {
      found.push(`text "${node.content.trim()}"`);
    }
    if (node.type === INTERPOLATION && typeof node.content === "object") {
      const code = node.content.content ?? "";
      if (isStringLiteral(code)) found.push(`text ${code.trim()}`);
    }
    if (node.type === ELEMENT) {
      for (const prop of node.props ?? []) {
        if (prop.type === ATTRIBUTE && VISIBLE_ATTRIBUTES.has(prop.name) && hasLetters(prop.value?.content ?? "")) {
          found.push(`attribute ${prop.name}="${prop.value?.content}"`);
        }
        const arg = prop.arg?.content ?? "";
        if (prop.type === DIRECTIVE && VISIBLE_ATTRIBUTES.has(arg) && isStringLiteral(prop.exp?.content ?? "")) {
          found.push(`attribute :${arg}=${prop.exp?.content}`);
        }
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  for (const child of root.children as TemplateNode[]) visit(child as unknown as LooseNode);
  return found;
}

describe("built-in text detection", () => {
  it("finds typed text, typed attributes and string literals in interpolations", () => {
    const source = `<template><div title="Hilfe"><p>Hallo Welt</p><span>{{ 'Weiter' }}</span><Foo :label="'Zurück'" /></div></template>`;
    expect(builtInText(source)).toEqual([
      'attribute title="Hilfe"',
      'text "Hallo Welt"',
      `text 'Weiter'`,
      `attribute :label='Zurück'`,
    ]);
  });

  it("accepts looked-up text, symbols, numbers and script strings", () => {
    const source = `<template><div :title="t('help')"><p>{{ t("hello") }}</p><span>1 / 2 · →</span></div></template>
<script setup lang="ts">const word = "Hallo";</script>`;
    expect(builtInText(source)).toEqual([]);
  });
});

// ---------------------------------------------------------------- the real sources

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Every .vue file below a folder of app/, or none if the folder does not exist yet. */
function vueFiles(folder: string): string[] {
  const path = join(root, folder);
  if (!existsSync(path)) return [];
  return readdirSync(path, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".vue") && statSync(join(path, name)).isFile())
    .map((name) => join(folder, name));
}

describe("app sources", () => {
  it("have no built-in visible text in components and pages", () => {
    const found = [...vueFiles("components"), ...vueFiles("pages")].flatMap((file) =>
      builtInText(readFileSync(join(root, file), "utf8")).map((entry) => `${file}: ${entry}`),
    );
    expect(found).toEqual([]);
  });
});
