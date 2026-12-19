/**
 * The graph of skills and what it says about a plan (FR-003, FR-018). A skill requires other skills
 * (`requires`); the graph has no cycle, and a plan is checked against it: a module whose skill needs
 * another skill that is taught nowhere before it in the plan, and that the student has fewer than two
 * stars in, gets a hint. The hint only says so; Merlin never changes a plan (FR-018).
 */
import type { Plan } from "~/content/curriculum";
import { moduleIdsOf } from "~/content/curriculum";
import { progressOf, type SkillProgress } from "./progress";

export interface SkillNode {
  readonly id: string;
  readonly requires: readonly string[];
}

/** The skills and the modules that teach them: all a check of a plan needs of the library. */
export interface Library {
  readonly skills: readonly SkillNode[];
  readonly units: readonly { readonly id: string; readonly skillId: string; /** The module this one replaces (FR-005). */ readonly replaces?: string }[];
}

/** From this many stars on a prerequisite counts as known (FR-027). */
export const KNOWN_STARS = 2;

/** The ids of the skills in a cycle of `requires`, or `null` when there is none. A requirement on an id that is not there is not a cycle. */
export function findCycle(skills: readonly SkillNode[]): string[] | null {
  const requires = new Map(skills.map((skill) => [skill.id, skill.requires]));
  const state = new Map<string, "open" | "done">();
  const path: string[] = [];

  const visit = (id: string): string[] | null => {
    if (state.get(id) === "done") return null;
    if (state.get(id) === "open") return path.slice(path.indexOf(id));
    state.set(id, "open");
    path.push(id);
    for (const required of requires.get(id) ?? []) {
      if (!requires.has(required)) continue;
      const found = visit(required);
      if (found) return found;
    }
    path.pop();
    state.set(id, "done");
    return null;
  };

  for (const skill of skills) {
    const found = visit(skill.id);
    if (found) return found;
  }
  return null;
}

export interface PrerequisiteHint {
  /** The module in the plan whose skill needs something. */
  readonly moduleId: string;
  readonly skillId: string;
  /** The skill that is neither taught before in the plan nor known. */
  readonly missingSkillId: string;
  /** A module of the library that teaches it, to insert before; `undefined` when none does. */
  readonly teachingModuleId: string | undefined;
}

/** The hints for a plan, in the order of the plan. A module the library does not know gets none. */
export function missingPrerequisites(plan: Plan, library: Library, progress: ReadonlyMap<string, SkillProgress>): PrerequisiteHint[] {
  const skillOf = new Map(library.units.map((unit) => [unit.id, unit.skillId]));
  const requires = new Map(library.skills.map((skill) => [skill.id, skill.requires]));
  const teacher = (skill: string): string | undefined => library.units.find((unit) => unit.skillId === skill)?.id;

  const taught = new Set<string>();
  const hints: PrerequisiteHint[] = [];
  for (const moduleId of moduleIdsOf(plan)) {
    const skillId = skillOf.get(moduleId);
    if (skillId === undefined) continue;
    for (const missing of requires.get(skillId) ?? []) {
      if (!taught.has(missing) && progressOf(progress, missing).stars < KNOWN_STARS) {
        hints.push({ moduleId, skillId, missingSkillId: missing, teachingModuleId: teacher(missing) });
      }
    }
    taught.add(skillId);
  }
  return hints;
}
