import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "motion.css"), "utf8");
const tokens = ["--motion-duration-short", "--motion-duration-medium", "--motion-duration-long", "--motion-ease-standard", "--motion-ease-emphasized"];

describe("motion tokens (DESIGN.md section 6, FR-036)", () => {
  it.each(tokens)("defines %s", (token) => {
    expect(css).toMatch(new RegExp(`${token}:\\s*[^;]+;`));
  });

  it("puts every duration to zero when the system asks for reduced motion", () => {
    const block = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    for (const name of ["short", "medium", "long"]) expect(block).toMatch(new RegExp(`--motion-duration-${name}:\\s*0s;`));
  });

  it("puts every duration to zero when the animations are switched off in the settings", () => {
    const block = /\.motion-off\s*\{([\s\S]*?)\}/.exec(css)?.[1] ?? "";
    for (const name of ["short", "medium", "long"]) expect(block).toMatch(new RegExp(`--motion-duration-${name}:\\s*0s;`));
  });

  it("has no colour: motion needs no exception in the design check", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(|hsl\(/i);
  });
});
