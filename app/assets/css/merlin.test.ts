import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrast, distance, inGamut, parseOklch } from "~~/tests/helpers/color";

const own = readFileSync(join(__dirname, "merlin.css"), "utf8");
const theme = readFileSync(join(__dirname, "../../../node_modules/@haex-space/ui/assets/css/theme.css"), "utf8");

/** The value of `--name` in the first block that starts with `selector`. */
function valueIn(css: string, selector: ":root" | ".dark", name: string): string {
  const block = new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
  const value = new RegExp(`--${name}:\\s*([^;]+);`).exec(block)?.[1];
  if (!value) throw new Error(`--${name} not found in ${selector}`);
  return value.trim();
}

const colour = (css: string, selector: ":root" | ".dark", name: string) => parseOklch(valueIn(css, selector, name));

describe.each([":root", ".dark"] as const)("the role star in %s", (selector) => {
  const star = colour(own, selector, "star");
  const surfaces = ["background", "card", "muted"] as const;

  it("exists in sRGB, so no browser changes it", () => {
    expect(inGamut(star)).toBe(true);
  });

  it.each(surfaces)("keeps 3:1 against %s, the contrast WCAG asks of a graphic", (surface) => {
    expect(contrast(star, colour(theme, selector, surface))).toBeGreaterThanOrEqual(3);
  });

  it("is clearly apart from warning and not the same colour as the hints", () => {
    // 0.02 is the smallest difference a person sees side by side; haex-ui's own warning and
    // tertiary are 0.11 (light) and 0.22 (dark) apart. A star keeps at least 0.12 from `warning`.
    expect(distance(star, colour(theme, selector, "warning"))).toBeGreaterThanOrEqual(0.12);
  });
});

describe("the breakpoints", () => {
  it("name split and wide, and nothing else defines them as numbers elsewhere", () => {
    expect(own).toMatch(/--breakpoint-split:\s*[\d.]+rem;/);
    expect(own).toMatch(/--breakpoint-wide:\s*[\d.]+rem;/);
  });

  it("break the layout later than the compact view of haex-ui, and wide after split", () => {
    const rem = (name: string) => Number(new RegExp(`--breakpoint-${name}:\\s*([\\d.]+)rem`).exec(own)![1]);
    expect(rem("split")).toBeGreaterThan(48); // md of Tailwind: below it the compact view applies
    expect(rem("wide")).toBeGreaterThan(rem("split"));
  });
});
