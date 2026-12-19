/**
 * The route: a plan put against the library and the record (FR-010 to FR-016, data-model.md
 * section 3). A pure function; the stars and the due skills come in as parameters, so the same plan
 * shows the same route for the same record, and nothing of it is stored.
 *
 * The main line of a stage is its modules in the order of the plan, the group the student chose in a
 * choice, a due repetition before the first module that is not done, and the stage check at the end.
 * "Du bist hier" is the first station of the main line that is not done; it may be locked, because
 * the student is free to open any station (FR-016). Detours and the groups not chosen are listed
 * beside the main line and never count for the stage (FR-011). A stage with two or more open modules
 * starts with the placement test, which is an offer and not a step.
 */
import { moduleIdsOf, type Plan, type Stage } from "~/content/curriculum";
import type { Library } from "./graph";
import { progressOf, type SkillProgress } from "./progress";

/** Two stars finish a station (FR-027); three work a skill out (FR-025). */
export const DONE_STARS = 2;
export const WORKED_STARS = 3;

export type StationKind = "module" | "detour" | "repetition" | "check" | "placement" | "choice";
/** A module the library has lost without a successor shows as `missing`; with one, the successor takes its place. */
export type StationState = "open" | "current" | "done" | "locked" | "missing";

export interface Station {
  /** Stable in a plan, for lists and tests. */
  readonly id: string;
  readonly kind: StationKind;
  readonly state: StationState;
  readonly moduleId?: string;
  readonly skillId?: string;
  /** For a repetition, a check and a placement test: the skills they are about. */
  readonly skillIds?: readonly string[];
  /** For `locked`: the skill that is missing, and a module that teaches it. */
  readonly reason?: { readonly missingSkillId: string; readonly teachingModuleId: string | undefined };
}

export interface RouteGroup {
  readonly index: number;
  readonly title: string;
  readonly chosen: boolean;
  readonly stations: readonly Station[];
}

export interface RouteStage {
  readonly index: number;
  readonly title: string;
  readonly hours?: number;
  readonly stations: readonly Station[];
  readonly detours: readonly Station[];
  /** The groups of a choice; empty for a stage without one. */
  readonly groups: readonly RouteGroup[];
  /** Nothing in the stage yet: the route says "kommt noch" and goes on. */
  readonly comingSoon: boolean;
  /** The skills of the main line, and how many of them are worked out. */
  readonly skills: number;
  readonly worked: number;
  /** Every station of the main line is done. */
  readonly done: boolean;
}

export interface Route {
  readonly stages: readonly RouteStage[];
  /** The station "Du bist hier" marks; `null` when nothing is left. */
  readonly here: Station | null;
  /** The station the main action starts: a due repetition, else the station the student is at. */
  readonly next: Station | null;
  readonly finished: boolean;
}

/** The module a plan names, as the library has it now: the module itself, or the one that replaces it. */
function resolve(library: Library, id: string): { moduleId: string; skillId: string } | undefined {
  const successor = library.units.find((unit) => unit.replaces === id);
  const unit = successor ?? library.units.find((candidate) => candidate.id === id);
  return unit ? { moduleId: unit.id, skillId: unit.skillId } : undefined;
}

export function route(plan: Plan, library: Library, progress: ReadonlyMap<string, SkillProgress>, due: readonly string[], choices: Readonly<Record<number, number>>): Route {
  const requires = new Map(library.skills.map((skill) => [skill.id, skill.requires]));
  const teacher = (skill: string): string | undefined => library.units.find((unit) => unit.skillId === skill)?.id;
  const planned = new Set(moduleIdsOf(plan).flatMap((id) => resolve(library, id)?.skillId ?? []));
  const dueHere = due.filter((skill) => planned.has(skill));

  const station = (stageIndex: number, kind: "module" | "detour", id: string): Station => {
    const found = resolve(library, id);
    if (!found) return { id: `${stageIndex}:${kind}:${id}`, kind, state: "missing", moduleId: id };
    const base = { id: `${stageIndex}:${kind}:${found.moduleId}`, kind, moduleId: found.moduleId, skillId: found.skillId };
    if (progressOf(progress, found.skillId).stars >= DONE_STARS) return { ...base, state: "done" };
    for (const required of requires.get(found.skillId) ?? []) {
      const own = progressOf(progress, required);
      if (own.stars === 0 && !own.started) return { ...base, state: "locked", reason: { missingSkillId: required, teachingModuleId: teacher(required) } };
    }
    return { ...base, state: "open" };
  };

  const stages = plan.stages.map((source, index) => stageOf(source, index));

  function stageOf(source: Stage, index: number): RouteStage {
    const groups = source.choices ?? [];
    const chosenIndex = choices[index];
    const chosen = chosenIndex !== undefined && groups[chosenIndex] ? chosenIndex : undefined;
    const offered = groups.some((group) => group.modules.length > 0);

    const modules = source.modules.map((id) => station(index, "module", id));
    const groupStations = groups.map((group) => group.modules.map((id) => station(index, "module", id)));
    const main: Station[] = [...modules, ...(chosen === undefined ? [] : groupStations[chosen]!)];
    const stations: Station[] = chosen === undefined && offered ? [{ id: `${index}:choice`, kind: "choice", state: "open" }, ...main] : main;

    const detours = (source.optional ?? []).map((id) => station(index, "detour", id));
    const skills = [...new Set(main.flatMap((entry) => entry.skillId ?? []))];
    const worked = skills.filter((skill) => progressOf(progress, skill).stars >= WORKED_STARS).length;
    const checked = skills.length > 0 && skills.every((skill) => progressOf(progress, skill).checked);
    const withCheck: Station[] = skills.length > 0 ? [...stations, { id: `${index}:check`, kind: "check", state: checked ? "done" : "open", skillIds: skills }] : stations;

    return {
      index,
      title: source.title,
      ...(source.hours === undefined ? {} : { hours: source.hours }),
      stations: withCheck,
      detours,
      groups: groups.map((group, groupIndex) => ({ index: groupIndex, title: group.title, chosen: groupIndex === chosen, stations: groupStations[groupIndex]! })),
      comingSoon: withCheck.length === 0 && detours.length === 0 && groupStations.every((list) => list.length === 0),
      skills: skills.length,
      worked,
      done: withCheck.length > 0 && withCheck.every((entry) => entry.state === "done"),
    };
  }

  /** A stage with two or more open modules offers the placement test first (FR-014); it is never "Du bist hier" and never in the way of `finished`. */
  function withPlacement(stage: RouteStage): RouteStage {
    const open = stage.stations.filter((entry) => entry.kind === "module" && entry.state !== "done" && entry.state !== "missing" && entry.skillId !== undefined);
    if (open.length < 2) return stage;
    const placement: Station = { id: `${stage.index}:placement`, kind: "placement", state: "open", skillIds: open.map((entry) => entry.skillId!) };
    return { ...stage, stations: [placement, ...stage.stations] };
  }

  // "Du bist hier": the first station of the main line, over all stages, that is not done. A missing module is skipped.
  let here: Station | null = null;
  let hereStage = -1;
  for (const stage of stages) {
    const found = stage.stations.find((entry) => entry.state !== "done" && entry.state !== "missing");
    if (found) {
      here = found;
      hereStage = stage.index;
      break;
    }
  }

  const marked = stages.map((stage): RouteStage => {
    if (stage.index !== hereStage || here === null) return withPlacement(stage);
    const at = stage.stations.indexOf(here);
    const current: Station = here.state === "open" ? { ...here, state: "current" } : here;
    const list = stage.stations.map((entry, position) => (position === at ? current : entry));
    // A due repetition goes before the station the student is at (FR-012).
    return withPlacement({ ...stage, stations: dueHere.length > 0 ? [...list.slice(0, at), { id: `${stage.index}:repetition`, kind: "repetition", state: "open", skillIds: dueHere }, ...list.slice(at)] : list });
  });

  const hereNow = here === null ? null : (marked[hereStage]!.stations.find((entry) => entry.id === here!.id) ?? null);
  const repetition = hereNow === null ? undefined : marked[hereStage]!.stations.find((entry) => entry.kind === "repetition");
  const everything = marked.flatMap((stage) => stage.stations.filter((entry) => entry.kind !== "placement"));
  return {
    stages: marked,
    here: hereNow,
    next: repetition ?? hereNow,
    finished: everything.length > 0 && hereNow === null,
  };
}
