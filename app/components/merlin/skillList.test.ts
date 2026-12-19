import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";

/** Structure tests of `SkillList` (DESIGN.md section 4); the general rules are in components.test.ts. */
const here = dirname(fileURLToPath(import.meta.url));
const text = readFileSync(join(here, "SkillList.vue"), "utf8");
const template = parse(text).descriptor.template?.content ?? "";

describe("SkillList", () => {
  it("lists the skills by topic, each with its stars in the compact StarRating", () => {
    expect(template).toContain("<StarRating");
    expect(template).toMatch(/variant="compact"/);
    expect(text).toContain("topic");
    expect(template).toContain("<ShadcnItem");
  });

  it("says 'Auffrischen' as a neutral badge and never as a lack, a warning or a number of missing stars", () => {
    expect(template).toMatch(/<ShadcnBadge[^>]*variant="(outline|secondary)"/);
    expect(text).toContain("skills.refresh");
    expect(template).not.toMatch(/destructive|warning|text-red|bg-red/);
    expect(template).not.toMatch(/fehl|missing|von \d|\/ ?5|score|punkte|points/i);
  });
});
