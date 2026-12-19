/**
 * The scene contract (docs/research/03-visualisierung.md section 11): the data every scene carries,
 * whatever its subject. A scene is this record plus a model, a pure function `state(params, t)`. The
 * schema is valibot, like the content format (app/content/schema.ts), and says for every problem
 * where it is (`path: message`).
 *
 * The contract knows no subject and no Merlin content. It can move into a package of its own.
 */
import * as v from "valibot";

export const SCENE_KINDS = ["simulation", "process", "narrative", "illustration"] as const;
export const TIME_UNITS = ["s", "year", "step"] as const;

/** The roles of colour an actor may take: names of tokens, never a value (DESIGN.md section 2). */
export const COLOUR_ROLES = [
  "foreground", "muted-foreground", "muted", "border", "primary", "success", "tertiary", "warning", "star",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
] as const;

// ---------------------------------------------------------------- building blocks

const text = v.pipe(v.string(), v.check((value) => value.trim() !== "", "must not be blank"));
const finite = v.pipe(v.number(), v.finite());
const positive = v.pipe(finite, v.minValue(Number.MIN_VALUE, "must be greater than 0"));
/** A key of a text in the locale files, such as `scene.throw.title`. */
const textKey = v.pipe(v.string(), v.regex(/^[A-Za-z][\w-]*(\.[\w-]+)+$/, "must be a dotted text key"));

const paramSchema = v.pipe(
  v.object({
    name: text,
    /** The unit to show beside the value; empty for a plain number. */
    unit: v.string(),
    min: finite,
    max: finite,
    step: positive,
    default: finite,
    labelKey: textKey,
    /** Whether the student may move it. */
    steerable: v.boolean(),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const { min, max, default: standard } = dataset.value;
    if (min > max) addIssue({ message: `min ${min} is higher than max ${max}` });
    else if (standard < min || standard > max) addIssue({ message: `default ${standard} is outside ${min} to ${max}` });
  }),
);

const rangeSchema = v.pipe(v.object({ min: finite, max: finite }), v.check(({ min, max }) => min <= max, "min must not be higher than max"));

const stageSchema = v.pipe(
  v.object({
    /** The picture, in its own units. */
    width: positive,
    height: positive,
    /** The part of the world shown, in the units of the scene (x to the right, y upwards). */
    world: v.object({ xMin: finite, xMax: finite, yMin: finite, yMax: finite }),
    axes: v.boolean(),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const { width, height, world } = dataset.value;
    const [dx, dy] = [world.xMax - world.xMin, world.yMax - world.yMin];
    if (!(dx > 0 && dy > 0)) return addIssue({ message: "stage: the world must have a width and a height" });
    if (Math.abs(width / dx - height / dy) > 1e-6 * (width / dx)) {
      addIssue({ message: "stage: the picture and the world must have the same proportions, so a circle stays a circle" });
    }
  }),
);

/** A view: the same scene with other values, for another world (the same mathematics, another context). */
const viewSchema = v.object({
  id: text,
  labelKey: textKey,
  /** The values of the parameters in this view. */
  values: v.record(v.string(), finite),
  /** The parameters the student may move in this view; each one must be steerable. */
  steer: v.array(text),
  /** Narrower ranges for this view, by parameter. */
  ranges: v.optional(v.record(v.string(), rangeSchema)),
  /** Another part of the world for this view, when the default does not fit it. */
  stage: v.optional(stageSchema),
});

const timeSchema = v.pipe(
  v.object({
    start: finite,
    end: finite,
    unit: v.picklist(TIME_UNITS),
    /** How long the normal playback takes, in seconds. */
    defaultDuration: positive,
    speeds: v.pipe(v.array(positive), v.minLength(1)),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const { start, end, speeds } = dataset.value;
    if (!(end > start)) addIssue({ message: `time must end (${end}) after it starts (${start})` });
    if (!speeds.includes(1)) addIssue({ message: "speeds must include the normal speed 1" });
  }),
);

const stepSchema = v.object({ id: text, at: finite, textKey });

const actorSchema = v.object({ id: text, /** The symbol in the manifest of the pictures (T127). */ symbol: text, role: v.picklist(COLOUR_ROLES) });

const dateSchema = v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date as YYYY-MM-DD"));

const provenanceSchema = v.object({
  /** Where the numbers and facts come from, with the day they were looked up. */
  sources: v.array(v.object({ id: text, title: text, url: v.optional(text), retrieved: dateSchema, note: v.optional(text) })),
  /** The symbols the scene draws; each must be named here, with its source in the manifest. */
  symbols: v.array(text),
});

const testSchema = v.object({
  view: v.optional(text),
  params: v.record(v.string(), finite),
  t: finite,
  /** The expected values, by name, derived from the formula by hand. */
  expected: v.record(v.string(), finite),
  tolerance: positive,
});

const sceneSchema = v.pipe(
  v.object({
    id: text,
    version: v.pipe(v.number(), v.integer(), v.minValue(1)),
    kind: v.picklist(SCENE_KINDS),
    subject: text,
    curriculumRef: v.optional(text),
    /** What the motion is for, in one sentence. No purpose, no motion (FR-004). */
    purpose: text,
    params: v.array(paramSchema),
    views: v.optional(v.array(viewSchema), []),
    time: timeSchema,
    steps: v.optional(v.array(stepSchema)),
    /** The time shown as a still picture when motion is off; it must carry the point of the scene. */
    endState: finite,
    stage: stageSchema,
    actors: v.optional(v.array(actorSchema), []),
    a11y: v.object({
      titleKey: textKey,
      /** The short description, the text alternative of the picture. */
      summaryKey: textKey,
      /** One text for every step, in the order of the steps. */
      stepKeys: v.array(textKey),
    }),
    tests: v.pipe(v.array(testSchema), v.minLength(1)),
    provenance: provenanceSchema,
    /** Every text key the scene uses; each must exist in German and in English. */
    i18n: v.array(textKey),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    const scene = dataset.value;
    const names = scene.params.map((param) => param.name);
    if (new Set(names).size !== names.length) addIssue({ message: "parameter names must be different" });
    if (scene.endState < scene.time.start || scene.endState > scene.time.end) {
      addIssue({ message: `endState ${scene.endState} is outside the time domain ${scene.time.start} to ${scene.time.end}` });
    }
    const steps = scene.steps ?? [];
    steps.forEach((step, index) => {
      if (step.at < scene.time.start || step.at > scene.time.end) addIssue({ message: `steps.${index}: the step ${step.id} is outside the time domain` });
      if (index > 0 && step.at <= (steps[index - 1]?.at ?? Number.NEGATIVE_INFINITY)) addIssue({ message: `steps.${index}: the steps must follow each other in time` });
    });
    if (scene.a11y.stepKeys.length !== steps.length) addIssue({ message: `a11y needs one text for each of the ${steps.length} steps, has ${scene.a11y.stepKeys.length}` });
    for (const view of scene.views) {
      for (const [name, value] of Object.entries(view.values)) {
        const param = scene.params.find((candidate) => candidate.name === name);
        const range = view.ranges?.[name] ?? param;
        if (!param) addIssue({ message: `view ${view.id} sets ${name}, which the scene does not have` });
        else if (range && (value < range.min || value > range.max)) addIssue({ message: `view ${view.id}: ${name} = ${value} is outside ${range.min} to ${range.max}` });
      }
      for (const name of view.steer) {
        if (!scene.params.find((param) => param.name === name)?.steerable) addIssue({ message: `view ${view.id} lets the student move ${name}, which is not steerable` });
      }
    }
    const listed = new Set(scene.i18n);
    const used = [
      ...scene.params.map((param) => param.labelKey),
      ...scene.views.map((view) => view.labelKey),
      ...steps.map((step) => step.textKey),
      scene.a11y.titleKey,
      scene.a11y.summaryKey,
      ...scene.a11y.stepKeys,
    ];
    for (const key of new Set(used)) if (!listed.has(key)) addIssue({ message: `i18n does not list the text ${key}, which the scene uses` });
    const named = new Set(scene.provenance.symbols);
    for (const actor of scene.actors) if (!named.has(actor.symbol)) addIssue({ message: `provenance does not name the symbol ${actor.symbol} of the actor ${actor.id}` });
  }),
);

export type SceneContract = v.InferOutput<typeof sceneSchema>;
export type SceneParam = SceneContract["params"][number];
export type SceneView = SceneContract["views"][number];

/** A scene that does not keep the contract. `issues` lists every problem as `path: message`. */
export class SceneContractError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`scene does not keep the contract:\n${issues.join("\n")}`);
    this.name = "SceneContractError";
    this.issues = issues;
  }
}

export function parseScene(value: unknown): SceneContract {
  const result = v.safeParse(sceneSchema, value);
  if (result.success) return result.output;
  throw new SceneContractError(result.issues.map((issue) => `${v.getDotPath(issue) ?? "(root)"}: ${issue.message}`));
}

/** What is wrong with values for a scene: names it does not have, values out of range, an unknown view. Empty when all is well. */
export function paramProblems(scene: SceneContract, values: Readonly<Record<string, number>>, viewId?: string): string[] {
  const view = viewId === undefined ? undefined : scene.views.find((candidate) => candidate.id === viewId);
  const problems: string[] = viewId !== undefined && !view ? [`the scene ${scene.id} has no view ${viewId}`] : [];
  for (const [name, value] of Object.entries(values)) {
    const param = scene.params.find((candidate) => candidate.name === name);
    if (!param) problems.push(`the scene ${scene.id} has no parameter ${name}`);
    else if (typeof value !== "number" || !Number.isFinite(value)) problems.push(`${name} is not a number`);
    else {
      const range = view?.ranges?.[name] ?? param;
      if (value < range.min || value > range.max) problems.push(`${name} = ${value} is outside ${range.min} to ${range.max}`);
    }
  }
  return problems;
}

/**
 * A scene as the app knows it: its contract, and its model seen from outside. `probe` gives the
 * numbers of the state at a time by name, which the test points of the contract are held against;
 * `validate` says what a set of values does not allow that the ranges alone do not catch.
 */
export interface SceneEntry {
  readonly contract: SceneContract;
  probe(params: Readonly<Record<string, number>>, t: number, viewId?: string): Record<string, number>;
  validate(params: Readonly<Record<string, number>>, viewId?: string): string[];
}
