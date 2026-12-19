/**
 * Loads and checks all content (contracts/content-format.md). The app reads topics, units and task
 * types only from here and knows no content itself (FR-022).
 *
 * Content files are found by their name: `topic.ts` exports `topic`, `unit.ts` exports `unit` and
 * `tasks.ts` exports `taskTypes`; the curricula of Merlin are the files `lehrplaene/*.ts`, each
 * exporting `plan`. Everything is checked with the schema at load time, and a file that
 * does not keep the format stops the load with the name of the file. The app offers only task types
 * whose hash is in `verified.json`, in development as well: a task type without a valid hash is never
 * offered (SC-002). Only released units are offered; in development the units that are not released are
 * offered in addition, so that they can be tried before a person releases them.
 */
import { findCycle } from "~/lib/plan/graph";
import { PlanError, parsePlan, type Plan } from "./curriculum";
import { ContentError, parseTaskType, parseTopic, parseUnit, type TaskType, type Topic, type Unit } from "./schema";
import { isVerified, taskTypeIdsOf, type Verified } from "./gate";
import { problemsOfScenes } from "./sceneRefs";
import { SOURCE_LANGUAGE, withLanguage } from "./text";
import verifiedJson from "./verified.json";

/** The files found, by path. Shaped like the result of `import.meta.glob` with `eager`. */
export interface ContentModules {
  readonly topics: Readonly<Record<string, { readonly topic: unknown }>>;
  readonly units: Readonly<Record<string, { readonly unit: unknown }>>;
  readonly taskTypes: Readonly<Record<string, { readonly taskTypes: readonly unknown[] }>>;
  /** The curricula of Merlin; none when left out. */
  readonly plans?: Readonly<Record<string, { readonly plan: unknown }>>;
}

export interface LoadOptions {
  readonly verified: Verified;
  /** In development, the units that are not released are offered too. Task types without a valid hash never are. */
  readonly devMode: boolean;
  /** The language the texts are read in; German, the language the content is written in, when left out. */
  readonly language?: string;
}

export interface Content {
  readonly topics: readonly Topic[];
  /** What the app offers. */
  readonly units: readonly Unit[];
  readonly taskTypes: readonly TaskType[];
  /** The curricula of Merlin. A module in a plan that the library does not offer is not a mistake: the route shows it as missing. */
  readonly plans: readonly Plan[];
  /** Everything that was loaded, offered or not; the release gate's test looks at these. */
  readonly allUnits: readonly Unit[];
  readonly allTaskTypes: readonly TaskType[];
  /** What kept content from being offered, one sentence each. */
  readonly problems: readonly string[];
}

/** A file's own check, with the file named. */
function parseFile<T>(file: string, parse: (value: unknown) => T, value: unknown): T {
  try {
    return parse(value);
  } catch (error) {
    if (error instanceof ContentError) throw new ContentError(file, error.issues);
    throw error;
  }
}

/** A plan file's own check; a `PlanError` becomes the `ContentError` that `parseFile` names the file in. */
function parsePlanOrThrow(value: unknown): Plan {
  try {
    return parsePlan(value);
  } catch (error) {
    if (error instanceof PlanError) throw new ContentError("plan", error.issues);
    throw error;
  }
}

function assertDifferent(what: string, ids: readonly string[]): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) throw new ContentError(what, [`ids must be different, ${id} is there twice`]);
    seen.add(id);
  }
}

/** Reads and checks all files in one language. */
function parseAll(modules: ContentModules, language: string) {
  return withLanguage(language, () => ({
    topics: Object.entries(modules.topics).map(([file, module]) => parseFile(file, parseTopic, module.topic)),
    allUnits: Object.entries(modules.units).map(([file, module]) => parseFile(file, parseUnit, module.unit)),
    allTaskTypes: Object.entries(modules.taskTypes).flatMap(([file, module]) => module.taskTypes.map((type) => parseFile(file, parseTaskType, type))),
    plans: Object.entries(modules.plans ?? {}).map(([file, module]) => parseFile(file, parsePlanOrThrow, module.plan)),
  }));
}

export function loadContent(modules: ContentModules, options: LoadOptions): Content {
  const language = options.language ?? SOURCE_LANGUAGE;
  // What is offered is decided on the content in the language it was written in and verified in: the hashes of verified.json are those of its words.
  const source = parseAll(modules, SOURCE_LANGUAGE);
  const { topics, allUnits, allTaskTypes, plans } = language === SOURCE_LANGUAGE ? source : parseAll(modules, language);
  const gate = (type: TaskType): boolean => isVerified(source.allTaskTypes.find((candidate) => candidate.id === type.id) ?? type, options.verified);

  assertDifferent("topics", topics.map((topic) => topic.id));
  assertDifferent("units", allUnits.map((unit) => unit.id));
  assertDifferent("task types", allTaskTypes.map((type) => type.id));

  assertDifferent("skills", topics.flatMap((topic) => topic.skills.map((skill) => skill.id)));
  assertDifferent("plans", plans.map((plan) => plan.id));

  const skills = topics.flatMap((topic) => topic.skills);
  const skillIds = new Set(skills.map((skill) => skill.id));
  const typeIds = new Set(allTaskTypes.map((type) => type.id));
  const references: string[] = [];
  for (const skill of skills) {
    for (const required of skill.requires) {
      if (!skillIds.has(required)) references.push(`skill ${skill.id} requires ${required}, which no topic has`);
    }
  }
  const cycle = findCycle(skills);
  if (cycle) {
    const files = Object.entries(modules.topics).filter(([, module]) => cycle.some((id) => (module.topic as Topic).skills?.some((skill) => skill.id === id))).map(([file]) => file);
    throw new ContentError("content", [`skills in a cycle: ${cycle.join(", ")} require each other (see ${files.join(", ")})`]);
  }
  for (const unit of allUnits) {
    if (!skillIds.has(unit.skillId)) references.push(`unit ${unit.id} has the skill ${unit.skillId}, which no topic has`);
    for (const typeId of taskTypeIdsOf(unit)) {
      if (!typeIds.has(typeId)) references.push(`unit ${unit.id} uses the task type ${typeId}, which does not exist`);
    }
  }
  for (const type of allTaskTypes) {
    if (!skillIds.has(type.skillId)) references.push(`task type ${type.id} has the skill ${type.skillId}, which no topic has`);
  }
  references.push(...problemsOfScenes(allUnits));
  if (references.length > 0) throw new ContentError("content", references);

  const problems: string[] = [];
  const taskTypes = allTaskTypes.filter((type) => {
    if (gate(type)) return true;
    problems.push(`task type ${type.id} is not offered: it has no valid entry in verified.json`);
    return false;
  });
  const offered = new Set(taskTypes.map((type) => type.id));
  const units = allUnits.filter((unit) => {
    if (!unit.released && !options.devMode) return false;
    if (taskTypeIdsOf(unit).every((typeId) => offered.has(typeId))) return true;
    problems.push(`unit ${unit.id} is not offered: a task type it uses is not offered`);
    return false;
  });
  return { topics, units, taskTypes, plans, allUnits, allTaskTypes, problems };
}

const repoModules: ContentModules = {
  topics: import.meta.glob("./**/topic.ts", { eager: true }),
  units: import.meta.glob("./**/unit.ts", { eager: true }),
  taskTypes: import.meta.glob("./**/tasks.ts", { eager: true }),
  plans: import.meta.glob(["./lehrplaene/*.ts", "!./lehrplaene/*.test.ts"], { eager: true }),
};
const byLanguage = new Map<string, Content>();

/** The content of this repository with its texts in `language`, loaded once for each language. */
export function contentIn(language: string): Content {
  let loaded = byLanguage.get(language);
  if (loaded === undefined) {
    loaded = loadContent(repoModules, { verified: verifiedJson as Verified, devMode: import.meta.dev === true, language });
    byLanguage.set(language, loaded);
  }
  return loaded;
}

/** The content in German, the language it is written in; what the tests and the scripts read. The app reads `useContent()`. */
export const content: Content = contentIn(SOURCE_LANGUAGE);
