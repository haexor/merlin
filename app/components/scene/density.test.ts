import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, type SFCTemplateBlock } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";

/**
 * How much the scene "throw" shows at first sight (DESIGN.md section 12, FR-046, task T160): the
 * picture, the player and one sentence with the result. The sliders, the numbers and the sources
 * are not there until they are asked for. There is no browser here: this reads the single-file
 * component, like the other tests of the scene components.
 */
const file = join(dirname(fileURLToPath(import.meta.url)), "ThrowScene.vue");
const source = readFileSync(file, "utf8");

interface Node {
  type: number;
  tag?: string;
  props?: { name: string; arg?: { content: string }; exp?: { content: string }; value?: { content: string } }[];
  children?: Node[];
}

const { descriptor, errors } = parse(source);
const root = descriptor.template?.ast as SFCTemplateBlock["ast"] | null | undefined;
const elements = (node: Node): Node[] => (node.children ?? []).filter((child) => child.type === 1);
const section = elements({ type: 0, children: (root?.children ?? []) as unknown as Node[] }).find((node) => node.tag === "section") as Node;
const directive = (node: Node, name: string): string | undefined => node.props?.find((prop) => prop.name === name)?.exp?.content;
const attribute = (node: Node, name: string): string | undefined => node.props?.find((prop) => prop.name === name)?.value?.content;
const all = (node: Node): Node[] => [node, ...elements(node).flatMap(all)];
const byTestId = (id: string): Node[] => all(section).filter((node) => attribute(node, "data-testid") === id);
const conditional = (node: Node): boolean => ["if", "else-if", "else"].some((name) => directive(node, name) !== undefined || node.props?.some((prop) => prop.name === name));

describe("the scene Wurf at first sight", () => {
  it("parses", () => {
    expect(errors).toEqual([]);
    expect(section).toBeDefined();
  });

  it("always shows the picture and the player, and nothing else", () => {
    const always = elements(section).filter((node) => !conditional(node)).map((node) => node.tag);
    expect(always).toEqual(["SceneStage", "ScenePlayer"]);
  });

  it("shows one sentence with the result, once, and only when there is one", () => {
    const result = byTestId("throw-result");
    expect(result).toHaveLength(1);
    expect(conditional(result[0] as Node)).toBe(true);
  });

  it("draws no text of its own into the picture: the labels of the axes are the only ones", () => {
    expect(all(section).filter((node) => node.tag === "text")).toEqual([]);
  });

  it("shows the sliders only when the unit asks for them, and they are off by default", () => {
    const withSliders = elements(section).find((node) => directive(node, "if")?.includes("steerable"));
    expect(withSliders).toBeDefined();
    expect(source).toMatch(/steerable: false/);
  });

  it("keeps the numbers behind 'More numbers', which opens only on request", () => {
    const content = all(section).find((node) => node.tag === "ShadcnCollapsibleContent") as Node;
    expect(content).toBeDefined();
    const inside = all(content).map((node) => attribute(node, "data-testid"));
    expect(inside).toContain("throw-readout");
    expect(inside).toContain("throw-zeros");
    expect(byTestId("throw-readout")).toHaveLength(1);
    expect(source).toMatch(/const more = ref\(false\)/);
  });

  it("shows the sources only on the pages for the people who check, never to the student", () => {
    const sources = byTestId("throw-sources");
    expect(sources).toHaveLength(1);
    expect(directive(sources[0] as Node, "if")).toBe("sources");
    expect(source).toMatch(/sources: false/);
  });
});
