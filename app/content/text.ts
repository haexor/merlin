/**
 * The words of the content (units, topics, task types) live in message files next to the content, one
 * file per language (`de.json`, `en.json`), never in the TypeScript files. A content file asks for a
 * text by its key: `const t = defineTexts({ de, en })` and then `t("intro.lead")` or
 * `t("task.prompt", { h: 3 })`.
 *
 * Why not vue-i18n itself: lesson text is full of mathematics, and in vue-i18n's message syntax the
 * characters `|`, `@` and braces mean something. `S(-d | e)` would be read as two plural forms.
 * Here the only special form is `{{name}}`, which is replaced by the parameter of that name. The
 * message files have the same shape as the ones of the app (a tree of strings), so they are
 * translated the same way.
 *
 * A key that does not exist, and a `{{name}}` without its parameter, fail loudly. A text that is not
 * there in the language asked for is taken from German, the language the content is written in.
 */

/** The values that fill the `{{name}}` places of a message. */
export type TextParams = Readonly<Record<string, string | number>>;

/** Looks a message up by its dotted key. */
export type Translate = (key: string, params?: TextParams) => string;

/** A tree of messages, as in a locale file. */
export interface MessageTree {
  readonly [key: string]: string | MessageTree;
}

/** The language of the content; German is the language it is written in. */
export const SOURCE_LANGUAGE = "de";

let language = SOURCE_LANGUAGE;

/** Sets the language the content is read in. Texts a content file reads when it loads follow it only when it loads. */
export function setContentLanguage(code: string): void {
  language = code;
}

export function contentLanguage(): string {
  return language;
}

/** The message at a dotted key, or `undefined`. */
function find(tree: MessageTree, key: string): string | undefined {
  let node: string | MessageTree | undefined = tree;
  for (const part of key.split(".")) {
    if (node === undefined || typeof node === "string") return undefined;
    node = node[part];
  }
  return typeof node === "string" ? node : undefined;
}

const PLACE = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g;

/** Fills the places of a message. A place without its parameter is a mistake of the content. */
export function fill(key: string, message: string, params: TextParams | undefined): string {
  return message.replace(PLACE, (_whole, name: string) => {
    const value = params?.[name];
    if (value === undefined) throw new Error(`text ${key}: the parameter ${name} is missing`);
    return String(value);
  });
}

/** The leaf keys of a message tree as dotted paths. */
export function keysOf(tree: MessageTree, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]) => (typeof value === "string" ? [prefix + key] : keysOf(value, `${prefix}${key}.`)));
}

/** The names of the `{{places}}` of a message. */
export function placesOf(message: string): string[] {
  return [...message.matchAll(PLACE)].map((match) => match[1] ?? "");
}

/**
 * The `t` of one piece of content: its message files by language. The language in effect is read
 * at each call, so a text a function builds (a task from a seed) follows the language.
 */
export function defineTexts(catalogs: { readonly de: MessageTree; readonly [code: string]: MessageTree }): Translate {
  return (key, params) => {
    const message = find(catalogs[language] ?? {}, key) ?? find(catalogs.de, key);
    if (message === undefined) throw new Error(`text ${key}: there is no such message`);
    return fill(key, message, params);
  };
}

/** Runs `work` with the content read in `code`, then puts the language back. */
export function withLanguage<T>(code: string, work: () => T): T {
  const before = language;
  language = code;
  try {
    return work();
  } finally {
    language = before;
  }
}

/**
 * Content that holds words and is built once for each language: `export const unit: Unit = localized(() => ({ ... t("intro.lead") ... }))`.
 * What comes back stands in for the object (or the list) built for the language in effect, so a
 * module that is loaded once still gives the words of the language asked for. Every top-level piece
 * of content that holds a message belongs in one; a piece that does not is left as it is.
 */
export function localized<T extends object>(build: () => T): T {
  const built = new Map<string, T>();
  const current = (): T => {
    let value = built.get(language);
    if (value === undefined) {
      value = build();
      built.set(language, value);
    }
    return value;
  };
  // The first build fixes what the stand-in is, an object or a list; the traps then answer from the one built for the language in effect.
  return new Proxy(current(), {
    get: (_target, key) => Reflect.get(current(), key),
    has: (_target, key) => Reflect.has(current(), key),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_target, key) => Reflect.getOwnPropertyDescriptor(current(), key),
  });
}
