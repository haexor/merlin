import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import de from "~/i18n/locales/de.json";
import en from "~/i18n/locales/en.json";

/**
 * The app runs only inside the vault, where nobody can type an address. So the development pages
 * must be reachable by clicking: the overview links to each of them (in development only) and each
 * of them links back. Structure tests; how it feels is checked by hand in the vault.
 */
const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string): string => readFileSync(join(here, file), "utf8");

const DEV_PAGES = ["scenes", "units", "wasm"] as const;

describe("the way into the development pages", () => {
  const overview = read("../index.vue");

  it("links the overview to every development page", () => {
    for (const page of DEV_PAGES) expect(overview, page).toContain(`/dev/${page}`);
  });

  it("shows those links in development only", () => {
    expect(overview).toContain("import.meta.dev");
    const block = overview.slice(overview.indexOf("data-testid=\"dev-links\""));
    expect(block.length).toBeGreaterThan(0);
    expect(overview.slice(Math.max(0, overview.indexOf("data-testid=\"dev-links\"") - 120), overview.indexOf("data-testid=\"dev-links\""))).toMatch(/v-if="dev"/);
  });

  it("has the texts of the links in both languages", () => {
    for (const locale of [de, en]) {
      const dev = (locale as { index: { dev?: Record<string, string> } }).index.dev;
      for (const key of ["title", "scenes", "units", "wasm"]) expect(dev?.[key], key).toBeTruthy();
    }
  });
});

describe("the way out of the development pages", () => {
  it("links every development page back to the overview", () => {
    for (const page of DEV_PAGES) {
      const source = read(`${page}.vue`);
      expect(source, page).toMatch(/<NuxtLink to="\/">/);
      expect(source, page).toContain("dev.back");
    }
  });

  it("has the text of the way back in both languages", () => {
    expect((de as { dev: { back?: string } }).dev.back).toBeTruthy();
    expect((en as { dev: { back?: string } }).dev.back).toBeTruthy();
  });
});
