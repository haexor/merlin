/**
 * The format of the content (contracts/content-format.md) and the check that a content file keeps
 * it. Content is typed data in the repository. `parseUnit`, `parseTopic` and `parseTaskType` check
 * a value at load time and in tests, and say for every problem where it is (`path: message`).
 *
 * The library is valibot: it needs no network, has no side effects at import and adds a few
 * kilobytes to the build (research.md R3).
 */
import * as v from "valibot";
import type { CheckContext } from "~/lib/checker/context";
import type { ErrorMatch, TypicalError } from "~/lib/checker/errors";
import type { PathLineInput, PartId } from "~/lib/checker/path";
import { ARC_ITEMS } from "~/lib/scene/photos";

// ---------------------------------------------------------------- types a task type works with

/** One concrete task, made from a type and a seed. It is never stored, only `(typeId, seed)`. */
export interface Task {
  readonly typeId: string;
  readonly seed: number;
  /** The numbers this variant was made of, for `solve` and for the content gate. */
  readonly values: Readonly<Record<string, number>>;
  /** The text the student reads. */
  readonly statement: string;
  /** For a choice: the options to pick from. */
  readonly options?: readonly { readonly id: string; readonly text: string }[];
  /** For the form `numbers`: the named boxes, in the order they are shown. */
  readonly fields?: readonly { readonly id: string; readonly label: string }[];
}

/**
 * For the form `path`: the task for the checker and the model solution. The equation to solve and the
 * solution set the path has to reach are written in the students' notation; the relations a task gives
 * (`p`, `q`, `D`) are in `Solution.context.relations`.
 */
export interface PathSpec {
  /** The equation the task gives. The first line of a path is compared with it. */
  readonly start: string;
  /** The solutions as a set, such as `L = {2; -2}` or `L = {}`. */
  readonly goal: string;
  /** The parts the task asks for (FR-030). */
  readonly parts: readonly PartId[];
  /** The model path with the notes beside its lines; every line is valid and the path is complete. */
  readonly model: readonly PathLineInput[];
  /** In the guided practice these lines of the model path are left empty, to be filled in by the student (indices from 0). */
  readonly gaps?: readonly number[];
}

/** What `solve` gives back: the correct answer and what the checker needs to judge it. */
export interface Solution {
  /** In the students' notation; for a choice, the id of the right option. */
  readonly correct: string;
  readonly context: CheckContext;
  readonly choiceErrors?: Readonly<Record<string, ErrorMatch>>;
  /** For the form `numbers`: the correct number of every box, by box id (the ids of `Task.fields`). `correct` is then the answer as a sentence for the model solution. */
  readonly fields?: Readonly<Record<string, string>>;
  /** The model solution of this task in a few lines, in the students' notation; the help ladder shows it as the last step (FR-010). */
  readonly modelSteps?: readonly string[];
  /** For the form `path`. `correct` is then the answer sentence of the model solution. */
  readonly path?: PathSpec;
}

/** A property every variant must keep, for example "no zero for a" (FR-031). */
export interface TaskProperty {
  readonly id: string;
  readonly description: string;
  holds(task: Task): boolean;
}

// ---------------------------------------------------------------- building blocks

const blank = (value: string): boolean => value.trim() === "";
const text = v.pipe(v.string(), v.check((value) => !blank(value), "must not be blank"));
const id = text;
const wholeNumber = v.pipe(v.number(), v.integer());
const positiveWhole = v.pipe(wholeNumber, v.minValue(1));
const SPDX = /^[A-Za-z0-9][A-Za-z0-9.+-]*( (AND|OR|WITH) [A-Za-z0-9][A-Za-z0-9.+-]*)*$/;

function fn<F extends (...args: never[]) => unknown>() {
  return v.custom<F>((value) => typeof value === "function", "must be a function");
}

// ---------------------------------------------------------------- unit

/**
 * A scene shown with a piece of content: which scene, with which values, in which view. The names
 * and ranges of the values are those of the scene's contract; the content gate checks them (sceneRefs.ts).
 */
const sceneRefSchema = v.object({
  id,
  params: v.optional(v.record(v.string(), v.number()), {}),
  /** A view of the scene (for example a sport); without it the first view. */
  view: v.optional(id),
});

/**
 * A picture of a hollow, so a story about a half pipe or a valley can be seen (FR-049): one hollow for
 * each shift of the normal parabola, at most three, within the part of the plane the picture can hold.
 */
const hollowFigureSchema = v.object({
  kind: v.literal("hollow"),
  setting: v.picklist(["halfpipe", "valley"]),
  shifts: v.pipe(
    v.array(v.object({ d: v.pipe(v.number(), v.minValue(-6), v.maxValue(6)), e: v.pipe(v.number(), v.minValue(-6), v.maxValue(6)) })),
    v.minLength(1),
    v.maxLength(3),
  ),
});

/** The examples a unit starts from, side by side, each in a small picture of its own (FR-049): two or three of a ball, a jet of water, a half pipe. */
const arcsFigureSchema = v.object({ kind: v.literal("arcs"), items: v.pipe(v.array(v.picklist(ARC_ITEMS)), v.minLength(2), v.maxLength(3)) });

/** A picture an author can name next to a text: the examples, or a hollow in the coordinate system. */
const figureSchema = v.variant("kind", [hollowFigureSchema, arcsFigureSchema]);

/** Where a real size comes from: the rule or the table it was read from, and when it was read. */
const sourceSchema = v.object({
  title: text,
  url: v.optional(text),
  retrieved: v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date like 2026-12-17")),
});

const contextSchema = v.object({
  id,
  scenario: text,
  /** What the model leaves out or assumes (a point instead of a ball, no air). For the review pages; the student does not see it. */
  assumptions: v.optional(text),
  values: v.optional(v.record(v.string(), v.number()), {}),
  /** A scene that shows the situation. With a scene, real sizes in `values` need a `source`. */
  scene: v.optional(sceneRefSchema),
  /** Or a picture of the hollow the story is about (FR-049); a scene wins when both are given. */
  figure: v.optional(figureSchema),
  source: v.optional(sourceSchema),
});

const explorationSchema = v.object({
  /** Which changeable representation, for example "parabola". */
  kind: text,
  variant: text,
  initial: v.optional(v.record(v.string(), v.number()), {}),
  challenge: text,
});

const theoryStepSchema = v.object({
  id,
  text,
  /** The equation or the term the thought is about, shown large on a line of its own above the text, between dollar signs. */
  formula: v.optional(text),
  contextId: v.optional(id),
  /** A scene of this thought; without one, the scene of its context is shown, if it has one. */
  scene: v.optional(sceneRefSchema),
  /** A picture of this thought, for example the hollows it talks about; without one, the picture of its context is shown, if it has one. */
  figure: v.optional(figureSchema),
  exploration: v.optional(explorationSchema),
  abstract: v.optional(v.boolean()),
  /**
   * What the step is for in the understanding of the unit (FR-047): "origin" shows where the rule comes
   * from, so the student sees why it holds; "limit" says where it stops and what to do then; "rule" is
   * the Merksatz of the module ("Ordnen"): exactly one step of a unit has it (FR-030).
   */
  role: v.optional(v.picklist(["origin", "limit", "rule"])),
});

const theoryPhaseSchema = v.pipe(
  v.object({ kind: v.literal("theory"), steps: v.pipe(v.array(theoryStepSchema), v.minLength(1)) }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const steps = dataset.value.steps;
    const variants = steps.flatMap((step) => (step.exploration ? [`${step.exploration.kind}/${step.exploration.variant}`] : []));
    if (variants.length === 0) addIssue({ message: "needs a step with a changeable representation" });
    if (new Set(variants).size !== variants.length) addIssue({ message: "needs each changeable representation once: two steps have the same kind and variant" });
    if (!steps.some((step) => step.abstract === true)) addIssue({ message: "needs a step with the abstract statement" });
    if (steps.filter((step) => step.role === "rule").length !== 1) addIssue({ message: "needs exactly one step with the role rule (the Merksatz)" });
    const ids = steps.map((step) => step.id);
    if (new Set(ids).size !== ids.length) addIssue({ message: "step ids must be different" });
  }),
);

const taskTypeIds = v.pipe(v.array(id), v.minLength(1));

const finalRecallPhaseSchema = v.pipe(
  v.object({ kind: v.literal("finalRecall"), taskTypeIds, requiredCorrect: positiveWhole }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (dataset.typed && dataset.value.requiredCorrect > dataset.value.taskTypeIds.length) {
      addIssue({ message: "requiredCorrect is higher than the number of task types" });
    }
  }),
);

/**
 * The question of the warm-up, answered by choice: the student picks one option and checks it. Each
 * wrong option says in `why` what is wrong with it, so a wrong pick teaches something. It is not
 * graded; it opens the unit.
 */
const activationChoiceSchema = v.pipe(
  v.object({
    options: v.pipe(v.array(v.object({ id, text, why: v.optional(text) })), v.minLength(2), v.maxLength(4)),
    correctId: id,
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const { options, correctId } = dataset.value;
    const ids = options.map((option) => option.id);
    if (new Set(ids).size !== ids.length) addIssue({ message: "option ids must be different" });
    if (!ids.includes(correctId)) addIssue({ message: `correctId "${correctId}" is none of the options` });
    for (const option of options) {
      if (option.id !== correctId && option.why === undefined) addIssue({ message: `the wrong option "${option.id}" needs a why` });
    }
  }),
);

const activationPhaseSchema = v.object({
  kind: v.literal("activation"),
  prompt: text,
  /** A question with options to pick from; without it the student only thinks and looks. */
  choice: v.optional(activationChoiceSchema),
  /** What the student checks their thought against after thinking or answering. */
  reveal: v.optional(text),
});

/** Exactly six phases, in this order (FR-002). A tuple holds both: the length and the order. */
const phasesSchema = v.strictTuple([
  activationPhaseSchema,
  theoryPhaseSchema,
  v.object({ kind: v.literal("workedExample"), lines: v.pipe(v.array(v.object({ text, reason: text })), v.minLength(1)) }),
  v.object({ kind: v.literal("guidedPractice"), taskTypeIds }),
  v.object({ kind: v.literal("freePractice"), taskTypeIds }),
  finalRecallPhaseSchema,
]);

/**
 * How a unit starts, before the first question: why the topic is worth the time, what the student
 * can do afterwards, and what they should know already. It is the advance organizer of the unit.
 */
const introSchema = v.object({
  /** What this is about, from the start, in plain words: what the thing is, where the student meets it, what it is good for (FR-049). Two or three sentences, no formulas needed. */
  lead: text,
  /** The question of the unit, in one or two sentences, in a situation the student knows. It comes after the lead, so it does not start in the middle of a story. */
  hook: text,
  /** What the student can do after the unit, each as a "Du kannst …" sentence. */
  goals: v.pipe(v.array(text), v.minLength(1)),
  /** What the student should know before, if anything. */
  prior: v.optional(text),
  /** A scene that sets the topic in a situation the student knows. */
  scene: v.optional(sceneRefSchema),
  /** Or a picture of what the lead talks about: the examples side by side (FR-049). */
  figure: v.optional(figureSchema),
  /** A picture of what the question talks about, under the question: for example the two half pipes in the coordinate system. */
  questionFigure: v.optional(figureSchema),
});

/**
 * What the student can do with it, at the end of the unit (FR-039): an open question about their
 * surroundings with a short example answer to compare with. It is not checked and gives no star.
 */
const applicationSchema = v.object({
  question: text,
  /** An example answer, shown when the student asks for it. */
  answer: text,
  /** A scene, with other values than the unit used, when it carries the point of the question. */
  scene: v.optional(sceneRefSchema),
});

const unitSchema = v.pipe(
  v.object({
    id,
    /** The one skill this module teaches (FR-001). A skill is what used to be an area (research.md R1). */
    skillId: id,
    /** "concept": understanding an idea; "procedure": a way of solving that is shown, guided and then practised (FR-031). */
    kind: v.picklist(["concept", "procedure"]),
    /** Rises when the module is revised in substance. */
    version: positiveWhole,
    /** The module this one replaces (FR-005). */
    replaces: v.optional(id),
    /** Only Merlin in feature 002 (FR-045). */
    publisher: v.literal("merlin"),
    /** An SPDX identifier or expression, such as `CC-BY-SA-4.0` (FR-049). */
    license: v.pipe(v.string(), v.regex(SPDX, "must be an SPDX license identifier such as CC-BY-SA-4.0")),
    title: text,
    /** A guideline of five to twenty minutes, not a limit a module is held to (FR-001). */
    estimatedMinutes: v.pipe(wholeNumber, v.minValue(5), v.maxValue(20)),
    /** A person sets this after reading the explanations; without it the unit is for development only. */
    released: v.optional(v.boolean(), false),
    intro: introSchema,
    application: applicationSchema,
    /** At least two contexts, so the idea does not stick to one (FR-004). */
    contexts: v.pipe(v.array(contextSchema), v.minLength(2)),
    phases: phasesSchema,
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const { contexts, phases } = dataset.value;
    const known = new Set(contexts.map((context) => context.id));
    if (known.size !== contexts.length) addIssue({ message: "context ids must be different" });
    for (const step of phases[1].steps) {
      if (step.contextId !== undefined && !known.has(step.contextId)) {
        addIssue({ message: `step ${step.id} points to the context ${step.contextId}, which does not exist` });
      }
    }
  }),
);

export type Unit = v.InferOutput<typeof unitSchema>;
export type TheoryStep = Unit["phases"][1]["steps"][number];
export type Phase = Unit["phases"][number];
export type SceneRef = v.InferOutput<typeof sceneRefSchema>;
export type Figure = v.InferOutput<typeof figureSchema>;
export type Context = Unit["contexts"][number];

// ---------------------------------------------------------------- topic

const starCriteriaSchema = v.object({
  recallUnits: positiveWhole,
  freeTasks: positiveWhole,
  repetitionAfterDays: positiveWhole,
  deepeningTasks: v.object({ star4: positiveWhole, star5: positiveWhole }),
});

const skillSchema = v.object({
  id,
  title: text,
  /** The skills that come before this one. An id here must exist in the library; the loader checks it and that there is no cycle (FR-003). */
  requires: v.optional(v.array(id), []),
  starCriteria: starCriteriaSchema,
});

const topicSchema = v.pipe(
  v.object({
    id,
    title: text,
    subject: id,
    skills: v.pipe(v.array(skillSchema), v.minLength(1)),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const ids = dataset.value.skills.map((skill) => skill.id);
    if (new Set(ids).size !== ids.length) addIssue({ message: "skill ids must be different" });
    for (const skill of dataset.value.skills) {
      if (skill.requires.includes(skill.id)) addIssue({ message: `skill ${skill.id} requires itself` });
    }
  }),
);

export type Topic = v.InferOutput<typeof topicSchema>;
export type Skill = Topic["skills"][number];

// ---------------------------------------------------------------- task type

const parameterSchema = v.pipe(
  v.object({ min: v.number(), max: v.number(), step: v.optional(v.pipe(v.number(), v.minValue(Number.MIN_VALUE))) }),
  v.check((range) => range.min <= range.max, "min must not be higher than max"),
);

const typicalErrorSchema = v.object({
  id,
  label: text,
  hint: text,
  produce: fn<TypicalError["produce"]>(),
});

const propertySchema = v.object({ id, description: text, holds: fn<TaskProperty["holds"]>() });

/** Exactly three steps of help: a hint, a partial step and the model solution (FR-010). */
const hintsSchema = v.strictTuple([text, text, text]);

const taskTypeSchema = v.pipe(
  v.object({
    id,
    skillId: id,
    kind: v.picklist(["recall", "procedure", "deepening"]),
    /** "none": solvable without a calculator (the check of a topic, FR-013). */
    aids: v.picklist(["none", "calculator"]),
    answerForm: v.picklist(["number", "numbers", "choice", "term", "solutionSet", "path"]),
    parameters: v.record(v.string(), parameterSchema),
    hints: hintsSchema,
    typicalErrors: v.array(typicalErrorSchema),
    properties: v.array(propertySchema),
    generate: fn<(seed: number) => Task>(),
    solve: fn<(task: Task) => Solution>(),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const errorIds = dataset.value.typicalErrors.map((error) => error.id);
    if (new Set(errorIds).size !== errorIds.length) addIssue({ message: "typical error ids must be different" });
    const propertyIds = dataset.value.properties.map((property) => property.id);
    if (new Set(propertyIds).size !== propertyIds.length) addIssue({ message: "property ids must be different" });
  }),
);

export type TaskType = v.InferOutput<typeof taskTypeSchema>;

// ---------------------------------------------------------------- the check

/** Content that does not keep the format. `issues` lists every problem as `path: message`. */
export class ContentError extends Error {
  readonly issues: readonly string[];

  constructor(what: string, issues: readonly string[]) {
    super(`${what} does not keep the content format:\n${issues.join("\n")}`);
    this.name = "ContentError";
    this.issues = issues;
  }
}

function check<S extends v.GenericSchema>(schema: S, what: string, value: unknown): v.InferOutput<S> {
  const result = v.safeParse(schema, value);
  if (result.success) return result.output;
  throw new ContentError(
    what,
    result.issues.map((issue) => `${v.getDotPath(issue) ?? "(root)"}: ${issue.message}`),
  );
}

export const parseUnit = (value: unknown): Unit => check(unitSchema, "unit", value);
export const parseTopic = (value: unknown): Topic => check(topicSchema, "topic", value);
export const parseTaskType = (value: unknown): TaskType => check(taskTypeSchema, "task type", value);
