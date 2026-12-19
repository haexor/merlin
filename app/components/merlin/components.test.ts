import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, type SFCTemplateBlock } from "vue/compiler-sfc";
import { describe, expect, it } from "vitest";
import de from "~/i18n/locales/de.json";
import en from "~/i18n/locales/en.json";
import { PHASE_KINDS } from "~/lib/lesson/flow";

/**
 * Structure tests of the building blocks of the lesson (DESIGN.md section 4). There is no browser
 * in the test setup, so these read the single-file components and check what they are built from,
 * what they must not contain, and that every text they ask for exists in both languages. How they
 * look and feel is checked by hand in the vault.
 */
const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, "..", "..");
const design = readFileSync(join(app, "..", "DESIGN.md"), "utf8");

const COMPONENTS = [
  "MathText", "NumberAnswer", "ChoiceAnswer", "TermAnswer", "StarRating", "LessonSteps", "TheoryStep",
  "ParabolaExplorer", "HintLadder", "FeedbackNote", "MerlinCompanion", "MerlinFigure", "Celebration", "TaskPractice", "UnitRunner",
  "TaskHeader", "TaskSolutionTabs", "SolutionLine", "SolutionPath", "SolutionPages", "UnitIntro", "ApplicationQuestion", "WarmUp",
] as const;

const source = (name: string): string => readFileSync(join(here, `${name}.vue`), "utf8");

interface Node {
  type: number;
  tag?: string;
  children?: Node[];
}

/** Every element tag in the template of a component. */
function tags(name: string): string[] {
  const { descriptor, errors } = parse(source(name));
  expect(errors, `${name} parses`).toEqual([]);
  const root = descriptor.template?.ast as SFCTemplateBlock["ast"] | null | undefined;
  const found: string[] = [];
  const visit = (node: Node): void => {
    if (node.type === 1 && node.tag) found.push(node.tag);
    for (const child of node.children ?? []) visit(child);
  };
  for (const child of (root?.children ?? []) as unknown as Node[]) visit(child);
  return found;
}

const uses = (name: string, tag: string): boolean => tags(name).includes(tag);

describe("every building block of the lesson", () => {
  for (const name of COMPONENTS) {
    describe(name, () => {
      it("exists, is a script-setup component in TypeScript, and is described in DESIGN.md", () => {
        expect(existsSync(join(here, `${name}.vue`))).toBe(true);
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

      it("holds no colour of its own and no fixed pixel size", () => {
        const { descriptor } = parse(source(name));
        const template = descriptor.template?.content ?? "";
        expect(template).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(|hsl\(/i);
        expect(template).not.toMatch(/(?:bg|text|border|stroke|fill)-(?:red|green|blue|yellow|amber|orange|gray|slate|zinc|neutral|stone|emerald|sky|pink|purple|indigo|teal|cyan|lime|rose|violet|fuchsia)-\d/);
      });
    });
  }
});

describe("what each building block is made of", () => {
  it("MathText sets formulas from the notation of the content and gives a spoken text", () => {
    const text = source("MathText");
    expect(text).toContain("splitMath");
    expect(text).toContain("speak");
    expect(text).toContain("toLatex");
    expect(text).toContain("renderLatexAsync");
  });

  it("NumberAnswer is made of UiInput, one per box, and reports an unreadable value at the field", () => {
    expect(uses("NumberAnswer", "UiInput")).toBe(true);
    expect(source("NumberAnswer")).toContain("problemOf");
    expect(source("NumberAnswer")).toContain(":error");
  });

  it("WarmUp asks by choice with ChoiceAnswer and shows what is wrong with a wrong pick", () => {
    expect(uses("WarmUp", "ChoiceAnswer")).toBe(true);
    expect(uses("WarmUp", "MathText")).toBe(true);
    expect(source("WarmUp")).toContain("warmup-feedback");
    expect(source("WarmUp")).toContain(":right-id=");
    expect(source("TaskPractice")).not.toContain("right-id");
  });

  it("TaskPractice says why the final recall has no help, instead of showing nothing", () => {
    expect(source("TaskPractice")).toContain('data-testid="no-help"');
  });

  it("the closing screen of a unit leads on: to the overview, or through the unit once more", () => {
    expect(source("UnitRunner")).toContain('data-testid="to-overview"');
    expect(source("UnitRunner")).toContain('data-testid="again"');
  });

  it("ChoiceAnswer is made of ShadcnRadioGroup and UiRadioGroupTile", () => {
    expect(uses("ChoiceAnswer", "ShadcnRadioGroup")).toBe(true);
    expect(uses("ChoiceAnswer", "UiRadioGroupTile")).toBe(true);
    expect(uses("ChoiceAnswer", "MathText")).toBe(true);
  });

  it("TermAnswer reads through the checker's parser, has helper keys that apply symbols, and previews in MathText", () => {
    const text = source("TermAnswer");
    expect(uses("TermAnswer", "UiInput")).toBe(true);
    expect(uses("TermAnswer", "ShadcnButton")).toBe(true);
    expect(uses("TermAnswer", "MathText")).toBe(true);
    expect(text).toContain("problemOf");
    expect(text).toContain("applySymbol");
  });

  it("StarRating shows the slots of starSlots, fills reached stars with the star role, and moves only when allowed", () => {
    const text = source("StarRating");
    expect(text).toContain("starSlots");
    expect(text).toContain("useMotion");
    expect(text).toMatch(/text-star|fill-star/);
    expect(text).toMatch(/text-muted-foreground|text-muted/);
  });

  it("LessonSteps is a row of buttons, one for each phase, that marks the phase the student is in and lets any be chosen", () => {
    expect(uses("LessonSteps", "ShadcnButton")).toBe(true);
    const text = source("LessonSteps");
    expect(text).toContain("phaseStates");
    expect(text).toContain("PHASE_KINDS");
    expect(text).toContain("aria-current");
    expect(text).toContain("emit('select'");
  });

  it("TheoryStep shows a thought (the unit runner puts the exploration beside it), and uncovers the lines of the worked example one by one", () => {
    expect(uses("TheoryStep", "MathText")).toBe(true);
    expect(uses("UnitRunner", "ParabolaExplorer")).toBe(true);
  });

  it("ParabolaExplorer has two sliders of haex-ui that act at once, no prediction before, and draws with the chart roles", () => {
    const text = source("ParabolaExplorer");
    expect(uses("ParabolaExplorer", "ShadcnSlider")).toBe(true);
    expect(uses("ParabolaExplorer", "ShadcnNumberField")).toBe(false);
    expect(text).toContain("setShift");
    expect(text).toContain("matchesTarget");
    expect(text).not.toContain("commitPrediction");
    expect((text.match(/<ShadcnSlider/g) ?? []).length).toBe(2); // d on the x-axis, e on the y-axis
    expect(text).toMatch(/orientation="vertical"/);
    expect(text).toContain("explore-equation");
    expect(text).toMatch(/stroke-chart-1/);
    expect(text).toMatch(/chart-[2-5]/);
  });

  it("HintLadder is made of ShadcnCollapsible with three rungs", () => {
    expect(uses("HintLadder", "ShadcnCollapsible")).toBe(true);
    expect(uses("HintLadder", "ShadcnCollapsibleTrigger")).toBe(true);
    expect(uses("HintLadder", "ShadcnCollapsibleContent")).toBe(true);
  });

  it("FeedbackNote is made of ShadcnAlert and cannot be closed", () => {
    expect(uses("FeedbackNote", "ShadcnAlert")).toBe(true);
    expect(source("FeedbackNote")).not.toMatch(/dismiss|closable|onClose|\bclose\b/i);
  });

  it("MerlinCompanion and Celebration draw Merlin in 3D, and move only when allowed", () => {
    for (const name of ["MerlinCompanion", "Celebration"] as const) {
      expect(source(name)).toContain("useMotion");
      expect(uses(name, "MerlinFigure"), name).toBe(true);
      expect(source(name), `${name} has no picture of its own`).not.toContain("assets/merlin");
    }
  });

  it("MerlinFigure falls back to the flat figure, loads 3D on demand and is lively only when motion is allowed", () => {
    expect(uses("MerlinFigure", "MerlinPuppet")).toBe(true);
    const text = source("MerlinFigure");
    expect(text).toMatch(/await import\(["']~\/lib\/scene3d\/renderer["']\)/);
    expect(text).toContain("useMotion");
    expect(text).toContain("setLively(allowed.value)");
    expect(text).not.toMatch(/from ["']three["']/);
  });

  it("UnitRunner shows the theory, the task and the celebration in the layout lesson, and puts the way back and the phases in the window header", () => {
    expect(uses("UnitRunner", "NuxtLayout")).toBe(true);
    for (const tag of ["LessonSteps", "MerlinCompanion", "TheoryStep", "TaskPractice", "Celebration", "StarRating"]) expect(uses("UnitRunner", tag), tag).toBe(true);
    const text = source("UnitRunner");
    expect(text).toContain("useUnitRun");
    expect(text).toContain("useWindowHeader");
    expect(text).toContain("lessonHeader");
    expect(text).not.toContain('#header');
  });

  it("UnitIntro greets the student with the reason, the goals, what to know before and the course", () => {
    for (const field of ["unit.title", "unit.intro.lead", "unit.intro.hook", "unit.intro.goals", "unit.intro.prior", "unit.estimatedMinutes"]) expect(source("UnitIntro"), field).toContain(field);
    expect(uses("UnitIntro", "MathText")).toBe(true);
    for (const key of ["lesson.intro.about", "lesson.intro.question", "lesson.intro.goals", "lesson.intro.prior", "lesson.intro.course", "lesson.intro.start", ...PHASE_KINDS.map((kind) => `lesson.intro.steps.${kind}`)]) {
      const lookup = (messages: unknown): unknown => key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
      expect(lookup(de), `de ${key}`).toEqual(expect.any(String));
      expect(lookup(en), `en ${key}`).toEqual(expect.any(String));
    }
  });

  it("ApplicationQuestion shows the open question, a scene when the content names one, and an example answer that opens on request (FR-039)", () => {
    const text = source("ApplicationQuestion");
    for (const field of ["application.question", "application.answer", "application.scene"]) expect(text, field).toContain(field);
    expect(uses("ApplicationQuestion", "MathText")).toBe(true);
    expect(uses("ApplicationQuestion", "SceneBlock")).toBe(true);
    expect(text).toMatch(/<SceneBlock v-if="application\.scene"/);
    expect(text).toMatch(/<div v-if="shown"/);
    expect(text).toContain(":aria-expanded=\"shown\"");
    for (const key of ["lesson.application.title", "lesson.application.hint", "lesson.application.show", "lesson.application.hide", "lesson.application.answerLabel"]) {
      const lookup = (messages: unknown): unknown => key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
      expect(lookup(de), `de ${key}`).toEqual(expect.any(String));
      expect(lookup(en), `en ${key}`).toEqual(expect.any(String));
    }
  });

  it("ApplicationQuestion is not marked, gives no star and keeps no time: no input, no store, no motion", () => {
    const text = source("ApplicationQuestion");
    expect(text).not.toMatch(/useProgressStore|useUnitRun|useMotion|StarRating|Celebration/);
    expect(tags("ApplicationQuestion").filter((tag) => ["ShadcnInput", "ShadcnTextarea", "NumberAnswer", "TermAnswer", "ChoiceAnswer"].includes(tag))).toEqual([]);
    expect(source("ApplicationQuestion")).not.toMatch(/timer|countdown|setTimeout|setInterval/i);
  });

  it("UnitRunner shows the application question on the closing picture, after the result and not in the way of it", () => {
    const text = source("UnitRunner");
    expect(uses("UnitRunner", "ApplicationQuestion")).toBe(true);
    expect(text).toContain(':application="unit.application"');
    expect(text.indexOf("lesson.done.title")).toBeLessThan(text.indexOf("<ApplicationQuestion"));
    expect(text.indexOf("<ApplicationQuestion")).toBeLessThan(text.indexOf("#footer"));
  });

  it("UnitRunner starts a unit with the intro, and puts the way out in the toolbar, not in the footer", () => {
    expect(uses("UnitRunner", "UnitIntro")).toBe(true);
    const text = source("UnitRunner");
    expect(text).toContain("#toolbar");
    expect(text.indexOf("lesson.overview")).toBeLessThan(text.indexOf("#footer"));
  });

  it("UnitRunner offers a way back in the footer, hidden where there is no step before", () => {
    expect(source("UnitRunner")).toContain("run.canGoBack");
    expect(source("UnitRunner")).toContain("run.back()");
  });

  it("TaskPractice joins the statement, the answer form, the help ladder and the feedback of one task", () => {
    for (const tag of ["MathText", "NumberAnswer", "ChoiceAnswer", "TermAnswer", "HintLadder", "FeedbackNote"]) expect(uses("TaskPractice", tag), tag).toBe(true);
  });

  it("TaskPractice shows a task with a solution path as two tabs with the pages of the path, and keeps the draft outside", () => {
    for (const tag of ["TaskSolutionTabs", "TaskHeader", "SolutionPages"]) expect(uses("TaskPractice", tag), tag).toBe(true);
    expect(source("TaskPractice")).toContain("update:path");
  });

  it("TaskSolutionTabs is made of ShadcnTabs and keeps both panels mounted, so switching loses no input (FR-038)", () => {
    for (const tag of ["ShadcnTabs", "ShadcnTabsList", "ShadcnTabsTrigger", "ShadcnTabsContent"]) expect(uses("TaskSolutionTabs", tag), tag).toBe(true);
    const { descriptor } = parse(source("TaskSolutionTabs"));
    expect(descriptor.template?.content.match(/force-mount/g)).toHaveLength(2);
  });

  it("TaskHeader shows the statement as a formula text in a card", () => {
    expect(uses("TaskHeader", "MathText")).toBe(true);
    expect(uses("TaskHeader", "ShadcnCard")).toBe(true);
  });

  it("SolutionLine types through TermAnswer in the form line, has a note field, and marks with symbol and role, never with colour alone and never in red", () => {
    const text = source("SolutionLine");
    expect(uses("SolutionLine", "TermAnswer")).toBe(true);
    expect(uses("SolutionLine", "UiInput")).toBe(true);
    expect(text).toContain('form="line"');
    expect(text).toMatch(/bg-tertiary/);
    expect(text).toMatch(/bg-success/);
    expect(text).toMatch(/Signpost/);
    expect(text).not.toMatch(/destructive|error/);
  });

  it("SolutionPath shows the lines through SolutionLine, the two solutions as branches, and names the parts of the evaluation apart", () => {
    const text = source("SolutionPath");
    expect(uses("SolutionPath", "SolutionLine")).toBe(true);
    expect(text).toContain("segments");
    expect(text).toContain("evaluation.parts");
    expect(text).not.toMatch(/destructive/);
  });

  it("SolutionPages has the page list from md and paging with the page number below md, and takes nothing from haex-notes", () => {
    const text = source("SolutionPages");
    for (const tag of ["TaskHeader", "SolutionPath", "ShadcnToggleGroup"]) expect(uses("SolutionPages", tag), tag).toBe(true);
    expect(text).toMatch(/hidden[^"]*md:flex/);
    expect(text).toMatch(/md:hidden/);
    expect(text).toContain("path.pages.of");
    expect(text).not.toMatch(/PageBackground|PagesSidebar|useNotebookStore/);
  });

  it("the paper of the pages is CSS only: gradients in the colour of the border, no picture", () => {
    const css = readFileSync(join(app, "assets", "css", "merlin.css"), "utf8");
    expect(css).toMatch(/\.paper-grid[^{]*\{[^}]*linear-gradient/s);
    expect(css).toMatch(/\.paper-ruled\s*\{[^}]*linear-gradient/s);
    expect(css).not.toMatch(/url\(/);
    expect(source("SolutionPages")).toMatch(/paper-grid/);
    expect(source("SolutionPages")).toMatch(/paper-ruled/);
  });
});

// ---------------------------------------------------------------- texts

type Tree = { [key: string]: string | Tree };

function keysOf(tree: Tree, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]) => (typeof value === "string" ? [prefix + key] : keysOf(value, `${prefix}${key}.`)));
}

const known = new Set(keysOf(de as Tree));

/** The files of components and pages the lesson is made of. */
function vueFiles(folder: string): string[] {
  const path = join(app, folder);
  if (!existsSync(path)) return [];
  return readdirSync(path, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".vue")).map((name) => join(path, name));
}

describe("texts of the lesson", () => {
  it("are all in the locale files: every key a component or page asks for exists in German and in English", () => {
    const missing: string[] = [];
    for (const file of [...vueFiles("components/merlin"), ...vueFiles("pages")]) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/\$?\bt\(\s*(["'`])([\w.${}\s-]+?)\1/g)) {
        const key = match[2] ?? "";
        const dynamic = key.indexOf("${");
        const exists = dynamic >= 0 ? [...known].some((candidate) => candidate.startsWith(key.slice(0, dynamic))) : known.has(key);
        if (!exists) missing.push(`${file.replace(app, "app")}: ${key}`);
      }
    }
    expect(missing).toEqual([]);
    expect(keysOf(en as Tree).sort()).toEqual(keysOf(de as Tree).sort());
  });
});
