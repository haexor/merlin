import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Rules for the source text of the scenes (DESIGN.md section 9): motion only through the tokens of
 * `motion.css` and the clock of the player, colours only as roles (the one exception is
 * `app/assets/css/puppet.css`), and files of a size one can read. They read the sources of
 * `app/components/scene/`, `app/lib/scene/` and the figure of Merlin; tests are not scanned, they
 * name the patterns they forbid.
 */
const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, "..", "..");
const root = join(app, "..");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const sources = [
  ...walk(join(app, "components", "scene")),
  ...walk(join(app, "lib", "scene")),
  join(app, "components", "merlin", "MerlinPuppet.vue"),
].filter((path) => /\.(vue|ts|css)$/.test(path) && !/\.test\.ts$/.test(path));

const name = (path: string): string => relative(root, path);
const read = (path: string): string => readFileSync(path, "utf8");
/** Without comments: the rules are about code, and a header may name what is forbidden. */
const code = (path: string): string => read(path).replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("the sources of the scenes", () => {
  it("are found", () => {
    expect(sources.length).toBeGreaterThan(8);
    expect(sources.map(name)).toEqual(expect.arrayContaining(["app/components/scene/ScenePlayer.vue", "app/lib/scene/contract.ts", "app/components/merlin/MerlinPuppet.vue"]));
  });

  it("move only through the tokens of motion.css and the clock of the player", () => {
    const forbidden = /\banimate-|\btransition(?:-|\b)|@keyframes|\banimation\b|<Transition|<TransitionGroup|\bduration-|\bdelay-|\bease-|\bsetTimeout\b|\bsetInterval\b/;
    for (const path of sources) expect(code(path), name(path)).not.toMatch(forbidden);
  });

  it("have a timer in one place only: the player", () => {
    const withFrame = sources.filter((path) => /requestAnimationFrame/.test(code(path))).map(name);
    expect(withFrame).toEqual(["app/components/scene/ScenePlayer.vue"]);
  });

  it("hold no colour literal and no palette class", () => {
    const literal = /(?<![\w&])#[0-9a-f]{3,8}\b|\boklch\(|\brgba?\(|\bhsla?\(/i;
    const palette = /\b(?:bg|text|border|stroke|fill|ring|from|to|via)-(?:red|green|blue|yellow|amber|orange|gray|slate|zinc|neutral|stone|emerald|sky|pink|purple|indigo|teal|cyan|lime|rose|violet|fuchsia|black|white)(?:-\d+)?\b/;
    for (const path of sources) {
      expect(code(path), `${name(path)}: literal`).not.toMatch(literal);
      expect(code(path), `${name(path)}: palette`).not.toMatch(palette);
    }
  });

  it("stay short: 300 lines for a component, 500 for a module", () => {
    for (const path of sources) {
      const lines = read(path).split("\n").length;
      expect(lines, name(path)).toBeLessThanOrEqual(path.endsWith(".vue") ? 300 : 500);
    }
  });
});

describe("the colours of Merlin", () => {
  it("are defined in one place, puppet.css, and that place is a declared exception", () => {
    const definers = walk(app).filter((path) => /\.(css|vue|ts)$/.test(path) && /--merlin-[a-z-]+\s*:/.test(read(path))).map(name);
    expect(definers).toEqual(["app/assets/css/puppet.css"]);
    const config = JSON.parse(read(join(root, "design-check.config.json"))) as { exceptions?: { path?: string; reason?: string }[] };
    const entry = config.exceptions?.find((exception) => exception.path === "app/assets/css/puppet.css");
    expect(entry?.reason ?? "").not.toBe("");
  });

  it("are used by the figure only through their roles", () => {
    const text = read(join(app, "components", "merlin", "MerlinPuppet.vue"));
    expect(text).toMatch(/\b(?:fill|stroke)-merlin-[a-z-]+/);
    expect(text).not.toMatch(/\bstyle="[^"]*color/);
  });
});
