import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, type SFCTemplateBlock } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";
import de from "~/i18n/locales/de.json";
import en from "~/i18n/locales/en.json";

/**
 * Structure tests of the building blocks of the scenes (DESIGN.md section 4). Like the tests of the
 * lesson components there is no browser here: they read the single-file components and check what
 * they are made of and that every text they ask for exists in both languages. How the scenes look
 * and feel is judged in the gallery (`/dev/scenes`) and in the vault.
 */
const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, "..", "..");
const design = readFileSync(join(app, "..", "DESIGN.md"), "utf8");

const FILES = {
  ScenePlayer: join(here, "ScenePlayer.vue"),
  SceneStage: join(here, "SceneStage.vue"),
  ThrowScene: join(here, "ThrowScene.vue"),
  SceneBlock: join(here, "SceneBlock.vue"),
  HollowFigure: join(here, "HollowFigure.vue"),
  ArcExamples: join(here, "ArcExamples.vue"),
  MerlinPuppet: join(app, "components", "merlin", "MerlinPuppet.vue"),
} as const;
type Name = keyof typeof FILES;
const NAMES = Object.keys(FILES) as Name[];

const source = (name: Name): string => readFileSync(FILES[name], "utf8");

interface Node {
  type: number;
  tag?: string;
  props?: { name: string; value?: { content: string } }[];
  children?: Node[];
}

function nodes(name: Name): Node[] {
  const { descriptor, errors } = parse(source(name));
  expect(errors, `${name} parses`).toEqual([]);
  const root = descriptor.template?.ast as SFCTemplateBlock["ast"] | null | undefined;
  const found: Node[] = [];
  const visit = (node: Node): void => {
    if (node.type === 1) found.push(node);
    for (const child of node.children ?? []) visit(child);
  };
  for (const child of (root?.children ?? []) as unknown as Node[]) visit(child);
  return found;
}
const tags = (name: Name): string[] => nodes(name).flatMap((node) => (node.tag ? [node.tag] : []));
const attribute = (node: Node, attr: string): string | undefined => node.props?.find((prop) => prop.name === attr)?.value?.content;

/** The keys a component asks the translation for: literal ones, and the fixed start of built ones. */
function keysOf(name: Name): { literal: string[]; built: string[] } {
  const text = source(name);
  const literal = [...text.matchAll(/\bt\(\s*["']([\w.]+)["']/g)].map((match) => match[1] ?? "");
  const built = [...text.matchAll(/\bt\(\s*`([\w.]+)\.\$\{/g)].map((match) => match[1] ?? "");
  return { literal, built };
}
const lookup = (locale: unknown, key: string): unknown => key.split(".").reduce<unknown>((node, part) => (node !== null && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), locale);

describe("every building block of the scenes", () => {
  for (const name of NAMES) {
    describe(name, () => {
      it("exists, is a script-setup component in TypeScript, and is described in DESIGN.md", () => {
        expect(existsSync(FILES[name])).toBe(true);
        expect(source(name)).toMatch(/<script setup lang="ts">/);
        expect(design).toContain(`\`${name}\``);
      });

      it("uses no raw form element: the components of haex-ui exist for them", () => {
        expect(tags(name).filter((tag) => ["button", "input", "select", "textarea"].includes(tag))).toEqual([]);
      });

      it("stays short and has no any", () => {
        const text = source(name);
        expect(text.split("\n").length).toBeLessThanOrEqual(300);
        expect(text).not.toMatch(/:\s*any\b|\bas any\b|<any>/);
      });

      it("asks only for texts that exist in German and in English", () => {
        const { literal, built } = keysOf(name);
        for (const key of literal) {
          expect(typeof lookup(de, key), `${name}: ${key} in de`).toBe("string");
          expect(typeof lookup(en, key), `${name}: ${key} in en`).toBe("string");
        }
        for (const prefix of built) {
          const inDe = lookup(de, prefix);
          const inEn = lookup(en, prefix);
          expect(inDe !== null && typeof inDe === "object", `${name}: ${prefix}.* in de`).toBe(true);
          expect(Object.keys((inDe ?? {}) as object).sort(), `${name}: ${prefix}.* same keys`).toEqual(Object.keys((inEn ?? {}) as object).sort());
        }
      });
    });
  }
});

describe("ScenePlayer", () => {
  it("is built from the buttons and the slider of haex-ui, with icon buttons only and no speed to set", () => {
    for (const tag of ["ShadcnButton", "ShadcnSlider"]) expect(tags("ScenePlayer")).toContain(tag);
    expect(tags("ScenePlayer")).not.toContain("ShadcnToggleGroup");
    expect(source("ScenePlayer")).not.toMatch(/size="sm"/);
  });

  it("answers the keys space, left, right, Home and End", () => {
    const text = source("ScenePlayer");
    for (const key of ['" "', '"ArrowRight"', '"ArrowLeft"', '"Home"', '"End"']) expect(text).toContain(`event.key === ${key}`);
  });

  it("says the step and the state in a polite live region and keeps the controls labelled", () => {
    const live = nodes("ScenePlayer").find((node) => attribute(node, "data-testid") === "player-live");
    expect(live && attribute(live, "role")).toBe("status");
    expect(live && attribute(live, "aria-live")).toBe("polite");
    const buttons = nodes("ScenePlayer").filter((node) => node.tag === "ShadcnButton" && node.props?.some((prop) => prop.name === "size" && prop.value?.content === "icon-sm"));
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    for (const button of buttons) {
      expect(button.props?.some((prop) => prop.name === "aria-label" || (prop.name === "bind" && String((prop as { rawName?: string }).rawName).includes("aria-label"))), "icon button has a label").toBe(true);
    }
  });

  it("has the only timer of the scenes and stops it when it goes", () => {
    const text = source("ScenePlayer");
    expect(text).toContain("requestAnimationFrame");
    expect(text).toContain("cancelAnimationFrame");
    expect(text).not.toMatch(/setTimeout|setInterval/);
  });

  it("shows the end state at once and says so when motion is off", () => {
    expect(source("ScenePlayer")).toContain('data-testid="player-still"');
    expect(source("ScenePlayer")).toMatch(/:disabled="!motion"/);
  });
});

describe("SceneStage", () => {
  it("is an svg with a fixed viewBox, a role of image, a title and a description", () => {
    const svg = nodes("SceneStage").find((node) => node.tag === "svg");
    expect(svg).toBeDefined();
    expect(source("SceneStage")).toContain('role="img"');
    expect(source("SceneStage")).toMatch(/:viewBox="viewBox"/);
    expect(tags("SceneStage")).toEqual(expect.arrayContaining(["title", "desc"]));
    expect(source("SceneStage")).toContain("aria-labelledby");
  });

  it("offers a layer behind the axes and one in front of them", () => {
    expect(source("SceneStage")).toContain('name="back"');
    expect(source("SceneStage")).toContain("<slot");
  });
});

describe("ThrowScene", () => {
  it("draws the stage with the figure of Merlin and puts the player below it", () => {
    const list = tags("ThrowScene");
    expect(list).toEqual(expect.arrayContaining(["SceneStage", "MerlinPuppet", "ScenePlayer", "ShadcnSlider"]));
    expect(list.indexOf("SceneStage")).toBeLessThan(list.indexOf("ScenePlayer"));
  });

  it("shows the parabola, the peak, the angle and the speed once there is something to show", () => {
    const text = source("ThrowScene");
    for (const id of ["throw-trail", "throw-parabola", "throw-vertex", "throw-readout", "throw-zeros", "throw-result"]) expect(text).toContain(`data-testid="${id}"`);
    expect(text).toContain("scene.throw.angle");
    expect(text).toContain("scene.throw.speed");
  });

  it("names the values in the language of mathematics", () => {
    for (const key of ["h0", "peak", "distance", "targetHeight"]) {
      expect(typeof lookup(de, `scene.throw.param.${key}`)).toBe("string");
      expect(typeof lookup(en, `scene.throw.param.${key}`)).toBe("string");
    }
    expect(lookup(de, "scene.throw.param.h0")).toBe("Abwurfhöhe");
    expect(lookup(de, "scene.throw.param.peak")).toBe("Höchster Punkt");
    expect(lookup(de, "scene.throw.param.distance")).toBe("Entfernung");
    expect(lookup(de, "scene.throw.param.targetHeight")).toBe("Zielhöhe");
  });
});

describe("MerlinPuppet", () => {
  it("names its groups in the header and draws them in that order", () => {
    const text = source("MerlinPuppet");
    const order = [...text.matchAll(/data-part="([\w-]+)"/g)].map((match) => match[1]);
    expect(order).toEqual(["staff", "arm-back", "leg-back", "robe", "leg-front", "beard", "face", "hat", "arm-front"]);
    const header = text.slice(0, text.indexOf("<script"));
    for (const part of order) expect(header, `header names ${part}`).toContain(part ?? "");
  });

  it("leaves the staff out where the hands hold a ball, and offers a view of head and chest", () => {
    expect(source("MerlinPuppet")).toMatch(/staff\?: boolean/);
    expect(source("MerlinPuppet")).toMatch(/view\?: "full" \| "bust"/);
    expect(source("ThrowScene")).toContain(':staff="false"');
    expect(source("MerlinPuppet")).toContain("holdsStaff(pose)");
    expect(readFileSync(join(app, "components", "merlin", "MerlinCompanion.vue"), "utf8")).toContain('view="bust"');
  });

  it("takes its colours from the roles, not from literals", () => {
    const text = source("MerlinPuppet");
    expect(text).toMatch(/fill-merlin-/);
    expect(text).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});

describe("HollowFigure (FR-049)", () => {
  it("draws on the stage of the scenes with the roles of the tokens, and stands still", () => {
    const text = source("HollowFigure");
    expect(text).toContain("<SceneStage");
    expect(text).toMatch(/stroke-chart-1/);
    expect(text).toMatch(/fill-muted/);
    expect(text).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(text).not.toContain("useMotion");
  });

  it("carries a text alternative that names the lowest points", () => {
    const text = source("HollowFigure");
    expect(text).toContain("verticesText");
    expect(text).toContain('scene.hollow.description');
  });
});

describe("ArcExamples (FR-049)", () => {
  it("draws one small picture for each example with the roles of the tokens, and stands still", () => {
    const text = source("ArcExamples");
    expect(text).toMatch(/v-for="item in items"/);
    expect(text).toMatch(/stroke-chart-1/);
    expect(text).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(text).not.toContain("useMotion");
  });

  it("gives every picture a text alternative and a caption", () => {
    const text = source("ArcExamples");
    expect(text).toContain("scene.arcs.alt.");
    expect(text).toContain("scene.arcs.caption.");
  });
});

describe("scenes in the content", () => {
  const merlin = (name: string): string => readFileSync(join(app, "components", "merlin", `${name}.vue`), "utf8");

  it("SceneBlock finds the scene by its id and hands over the view and the values", () => {
    const text = source("SceneBlock");
    expect(text).toContain("scene?.id === 'throw'");
    expect(text).toContain(':view="scene.view"');
    expect(text).toContain(':params="scene.params"');
  });

  it("SceneBlock shows the picture of a hollow when the content gives a figure and no scene", () => {
    expect(source("SceneBlock")).toMatch(/<HollowFigure v-else-if="figure\?\.kind === 'hollow'"/);
    expect(source("SceneBlock")).toMatch(/<ArcExamples v-else-if="figure\?\.kind === 'arcs'"/);
  });

  it("UnitIntro and TheoryStep show a scene only when the content sets one", () => {
    expect(merlin("UnitIntro")).toMatch(/<SceneBlock :scene="unit\.intro\.scene" :figure="unit\.intro\.figure"/);
    expect(merlin("UnitIntro")).toMatch(/<SceneBlock :figure="unit\.intro\.questionFigure"/);
    expect(merlin("TheoryStep")).toMatch(/<SceneBlock v-if="scene"/);
  });

  it("ApplicationQuestion shows a scene only when the content sets one", () => {
    expect(merlin("ApplicationQuestion")).toMatch(/<SceneBlock v-if="application\.scene"/);
  });

  it("the page of the units in the gallery shows the intro, the steps with a scene and the application question, without the vault, and only in development", () => {
    const page = readFileSync(join(app, "pages", "dev", "units.vue"), "utf8");
    for (const tag of ["<UnitIntro", "<TheoryStep", "<ApplicationQuestion"]) expect(page, tag).toContain(tag);
    expect(page).toContain("sceneOfStep(");
    expect(page).toContain("content.allUnits");
    expect(page).toMatch(/<div v-if="dev"/);
    expect(page).not.toMatch(/useUnitRun|useProgressStore|useVault/);
    for (const key of ["dev.units.title", "dev.units.hint", "dev.units.steps"]) {
      const lookup = (messages: unknown): unknown => key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
      expect(lookup(de), `de ${key}`).toEqual(expect.any(String));
      expect(lookup(en), `en ${key}`).toEqual(expect.any(String));
    }
  });

  it("UnitRunner hands a step its scene, or the scene of its context", () => {
    expect(merlin("UnitRunner")).toContain("sceneOfStep(props.unit, theoryStep.value)");
    expect(merlin("UnitRunner")).toContain(':scene="scene"');
  });
});
