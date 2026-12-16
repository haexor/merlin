import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Source rule of DESIGN.md section 9: motion only through the tokens of app/assets/css/motion.css
 * and only in the building blocks that may move. A Tailwind class for animation or transition, a
 * CSS property for them, or a keyframes rule anywhere else is a finding.
 */

/** The one file that defines motion, and the components that are allowed to use it. */
const MOTION_FILE = "app/assets/css/motion.css";
const MOTION_COMPONENTS = ["MerlinCompanion.vue", "Celebration.vue", "StarRating.vue", "LessonPhaseBar.vue"];

/** What counts as motion. A prefix such as `tw-` in `tw-animate-css` does not (no word or hyphen before). */
const MOTION_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: "animate-*", pattern: /(?<![\w-])animate-[\w[\]-]+/g },
  { name: "transition-*", pattern: /(?<![\w-])transition-[\w[\]-]+/g },
  { name: "transition", pattern: /(?<![\w-])transition\s*:|class=["'][^"']*(?<![\w-:])transition(?![\w-])/g },
  { name: "@keyframes", pattern: /@keyframes\b/g },
  { name: "animation", pattern: /(?<![\w-])animation(?:-name)?\s*:/g },
  { name: "<Transition>", pattern: /<Transition(?:Group)?\b/g },
];

interface SourceFile {
  /** Path relative to the repository root, with forward slashes. */
  path: string;
  text: string;
}

const mayMove = (path: string) =>
  path === MOTION_FILE || (path.startsWith("app/components/") && MOTION_COMPONENTS.includes(path.split("/").at(-1) ?? ""));

/** Where the rule is broken: `path: rule`. */
function motionFindings(files: SourceFile[]): string[] {
  return files
    .filter((file) => !mayMove(file.path))
    .flatMap((file) =>
      MOTION_PATTERNS.filter(({ pattern }) => new RegExp(pattern.source, pattern.flags).test(file.text)).map(
        ({ name }) => `${file.path}: ${name}`,
      ),
    );
}

describe("motion rule on sample sources", () => {
  const probe = (path: string, text: string): SourceFile => ({ path, text });

  it("reports animation, transition and keyframes outside the allowed places", () => {
    const findings = motionFindings([
      probe("app/components/merlin/Probe.vue", `<div class="animate-spin transition-colors">x</div>`),
      probe("app/components/merlin/Bare.vue", `<div class="p-2 transition">x</div>`),
      probe("app/pages/index.vue", `<style>.a { animation: spin 1s; } @keyframes spin {}</style>`),
      probe("app/assets/css/merlin.css", `.b { transition: opacity 1s; }`),
      probe("app/components/merlin/Other.vue", `<Transition name="fade"><p /></Transition>`),
    ]);
    expect(findings).toEqual([
      "app/components/merlin/Probe.vue: animate-*",
      "app/components/merlin/Probe.vue: transition-*",
      "app/components/merlin/Bare.vue: transition",
      "app/pages/index.vue: @keyframes",
      "app/pages/index.vue: animation",
      "app/assets/css/merlin.css: transition",
      "app/components/merlin/Other.vue: <Transition>",
    ]);
  });

  it("lets motion.css and the listed components move", () => {
    const text = `@keyframes pop {} .x { animation: pop 1s; transition: opacity 1s; } <div class="animate-in transition-all" />`;
    const files = [MOTION_FILE, ...MOTION_COMPONENTS.map((name) => `app/components/merlin/${name}`)].map((path) => ({ path, text }));
    expect(motionFindings(files)).toEqual([]);
  });

  it("does not take a library name or a plain word for motion", () => {
    const text = `@import "tw-animate-css"; the transition to the next phase is a sentence, not a class`;
    expect(motionFindings([probe("app/assets/css/tailwind.css", text)])).toEqual([]);
  });
});

// ---------------------------------------------------------------- the real sources

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCANNED = /\.(?:vue|ts|css|html|svg|js|mjs)$/;

/** Every source file below app/ except tests, which quote the patterns on purpose. */
function appSources(): SourceFile[] {
  const base = join(repositoryRoot, "app");
  return readdirSync(base, { recursive: true, encoding: "utf8" })
    .filter((name) => SCANNED.test(name) && !name.endsWith(".test.ts"))
    .map((name) => join(base, name))
    .filter((path) => statSync(path).isFile())
    .map((path) => ({ path: relative(repositoryRoot, path).split(sep).join("/"), text: readFileSync(path, "utf8") }));
}

describe("motion rule on app/", () => {
  it("finds no motion outside motion.css and the listed components", () => {
    expect(motionFindings(appSources())).toEqual([]);
  });

  it("reads the real sources, so an empty result is not an empty scan", () => {
    expect(appSources().map((file) => file.path)).toContain("app/assets/css/tailwind.css");
  });
});
