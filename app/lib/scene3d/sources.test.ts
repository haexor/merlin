import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const app = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const read = (path: string): string => readFileSync(path, "utf8");
const own = readdirSync(join(app, "lib", "scene3d")).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts")).map((name) => join(app, "lib", "scene3d", name));

describe("the sources of the 3D figure", () => {
  it("has no colour of its own: the colours are the roles of the stylesheet", () => {
    for (const path of own) {
      expect(read(path), relative(app, path)).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(read(path), relative(app, path)).not.toMatch(/\brgba?\(|\bhsla?\(/);
    }
  });

  it("calls no address and loads nothing from outside (offline, FR-019)", () => {
    for (const path of own) expect(read(path), relative(app, path)).not.toMatch(/https?:\/\/|fetch\(|XMLHttpRequest/);
  });

  it("keeps three.js inside this folder and loads it on demand everywhere else", () => {
    const sources = walk(app).filter((path) => /\.(ts|vue)$/.test(path) && !path.endsWith(".test.ts") && !path.includes(`${join("lib", "scene3d")}`));
    for (const path of sources) {
      const text = read(path);
      expect(text, relative(app, path)).not.toMatch(/from ["']three["']/);
      for (const match of text.matchAll(/(?:^|\n)\s*import[^(\n]*from ["']([^"']*scene3d[^"']*)["']/g)) {
        // A figure may be imported for its types only; the code is imported with `import()` so the bundle splits.
        expect(match[0], relative(app, path)).toMatch(/import type|import \{\s*type/);
      }
    }
  });

  it("keeps every source below 500 lines", () => {
    for (const path of own) expect(read(path).split("\n").length, relative(app, path)).toBeLessThanOrEqual(500);
  });
});
