import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";

const template = (name: string): string => {
  const { descriptor, errors } = parse(readFileSync(join(__dirname, `${name}.vue`), "utf8"));
  expect(errors).toEqual([]);
  return descriptor.template?.content ?? "";
};

describe("layout default (DESIGN.md section 5)", () => {
  const html = template("default");

  it("is one column with a maximum width that scrolls in the window", () => {
    expect(html).toMatch(/overflow-y-auto/);
    expect(html).toMatch(/max-w-\w+/);
    expect(html).toContain("<slot");
  });

  it("follows the input device for the size of controls", () => {
    expect(html).toMatch(/pointer-coarse:/);
  });
});

describe("layout lesson (DESIGN.md section 5)", () => {
  const html = template("lesson");

  it("has the regions header, main, visual and footer", () => {
    for (const name of ["header", "visual", "footer"]) expect(html).toContain(`<slot name="${name}"`);
    expect(html).toMatch(/<slot\s*\/>/);
    for (const element of ["<header", "<main", "<aside", "<footer"]) expect(html).toContain(element);
  });

  it("has a toolbar above the phase bar, for the way out of the unit", () => {
    expect(html).toContain('<slot name="toolbar"');
    expect(html.indexOf('<slot name="toolbar"')).toBeLessThan(html.indexOf('<slot name="header"'));
    expect(html).toMatch(/v-if="\$slots\.toolbar"/);
  });

  it("keeps the text in a column of its own width, with room above it, when there is no visual", () => {
    expect(html).toMatch(/mx-auto[^"']*max-w-4xl|max-w-4xl[^"']*mx-auto/);
    expect(html).toMatch(/\bpy-\d+/);
  });

  it("puts main and visual side by side from split, and the visual first below it", () => {
    expect(html).toMatch(/split:grid-cols-2/);
    expect(html).toMatch(/\border-1\b/);
    expect(html).toMatch(/split:order-2/);
    expect(html).toMatch(/split:order-1/);
  });

  it("gives the main area more room from wide", () => {
    expect(html).toMatch(/wide:/);
  });

  it("leaves out the visual region when no page fills it", () => {
    expect(html).toMatch(/v-if="\$slots\.visual"/);
  });

  it("follows the input device for the size of controls", () => {
    expect(html).toMatch(/pointer-coarse:/);
  });

  it("holds no number of its own for a width, a height or a colour", () => {
    expect(html).not.toMatch(/\[\d+(\.\d+)?(px|rem|em|vh|vw)\]/);
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(/i);
  });
});
