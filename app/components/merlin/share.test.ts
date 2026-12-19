import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";

/** Structure tests of the two building blocks that pass a plan on (DESIGN.md section 4); the general rules are in components.test.ts. */
const here = dirname(fileURLToPath(import.meta.url));
const source = (name: string): string => readFileSync(join(here, `${name}.vue`), "utf8");
const template = (name: string): string => parse(source(name)).descriptor.template?.content ?? "";

describe("PlanPreview", () => {
  it("shows where the plan comes from, its title, version and license, the stages with their modules, and the modules that are missing", () => {
    const text = source("PlanPreview");
    expect(template("PlanPreview")).toContain("<OriginBadge");
    for (const key of ["preview.version", "preview.license", "preview.missing"]) expect(text, key).toContain(key);
    expect(text).toContain("stages");
    expect(text).toContain("moduleLicenses");
  });

  it("is a UiDrawerModal with 'Übernehmen' and 'Nicht übernehmen', and asks before an older version replaces a newer one", () => {
    const text = source("PlanPreview");
    expect(template("PlanPreview")).toContain("<UiDrawerModal");
    for (const key of ["preview.take", "preview.decline", "preview.older", "preview.confirm"]) expect(text, key).toContain(key);
    expect(text).toContain("ShadcnAlert");
  });

  it("gives only the reason and 'Schließen' when the plan did not pass the check", () => {
    const text = source("PlanPreview");
    expect(text).toContain("preview.close");
    expect(text).toMatch(/preview\.invalid\./);
    expect(text).toMatch(/v-if="[^"]*invalid/);
  });

  it("has no way back to the sender", () => {
    expect(source("PlanPreview")).not.toMatch(/peers|sendAsync|reply/i);
  });
});

describe("ContactPicker", () => {
  it("searches and chooses several contacts with ShadcnCommand, showing name and organization", () => {
    expect(template("ContactPicker")).toContain("<ShadcnCommand");
    const text = source("ContactPicker");
    expect(text).toContain("multiple");
    expect(text).toContain("organization");
    expect(text).toContain("displayName");
  });

  it("says that Merlin may not read the contacts when the permission is denied, and keeps nothing of them", () => {
    const text = source("ContactPicker");
    expect(text).toContain("share.contactsDenied");
    expect(text).toMatch(/v-if="denied"/);
    expect(text).not.toMatch(/localStorage|sessionStorage|indexedDB/);
  });
});
