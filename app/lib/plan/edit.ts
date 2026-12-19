/**
 * The ways a student changes a plan they build (FR-017): add, remove and move modules, and manage
 * stages. Each returns a new plan; nothing changes the one it is given, and nothing here adds a module
 * on its own: Merlin only hints (FR-018), the student decides.
 */
import { moduleIdsOf, PLAN_FORMAT, type Plan, type Stage } from "~/content/curriculum";

/** The most stages a plan has (the format's limit). */
export const MAX_STAGES = 12;

export function newPlan(input: { id: string; title: string; stageTitle: string; license?: string }): Plan {
  return { format: PLAN_FORMAT, id: input.id, version: 1, title: input.title, license: input.license ?? "CC0-1.0", stages: [{ title: input.stageTitle, modules: [] }] };
}

const withStage = (plan: Plan, index: number, change: (stage: Stage) => Stage): Plan => ({ ...plan, stages: plan.stages.map((stage, position) => (position === index ? change(stage) : stage)) });

export function addModule(plan: Plan, stage: number, moduleId: string): Plan {
  if (moduleIdsOf(plan).includes(moduleId) || !plan.stages[stage]) return plan;
  return withStage(plan, stage, (own) => ({ ...own, modules: [...own.modules, moduleId] }));
}

export function removeModule(plan: Plan, stage: number, moduleId: string): Plan {
  return withStage(plan, stage, (own) => ({ ...own, modules: own.modules.filter((id) => id !== moduleId) }));
}

/** One place up (`-1`) or down (`1`) inside the stage; at the edge the plan stays as it is. */
export function moveModule(plan: Plan, stage: number, moduleId: string, by: -1 | 1): Plan {
  return withStage(plan, stage, (own) => {
    const from = own.modules.indexOf(moduleId);
    const to = from + by;
    if (from < 0 || to < 0 || to >= own.modules.length) return own;
    const modules = [...own.modules];
    [modules[from], modules[to]] = [modules[to]!, modules[from]!];
    return { ...own, modules };
  });
}

export function addStage(plan: Plan, title: string): Plan {
  return plan.stages.length >= MAX_STAGES ? plan : { ...plan, stages: [...plan.stages, { title, modules: [] }] };
}

export const renameStage = (plan: Plan, stage: number, title: string): Plan => withStage(plan, stage, (own) => ({ ...own, title }));

/** A plan keeps at least one stage. */
export function removeStage(plan: Plan, stage: number): Plan {
  return plan.stages.length <= 1 ? plan : { ...plan, stages: plan.stages.filter((_own, position) => position !== stage) };
}

/** Put `moduleId` in front of `before`, in the stage of `before` ("davor einfügen"). */
export function insertBefore(plan: Plan, before: string, moduleId: string): Plan {
  if (moduleIdsOf(plan).includes(moduleId)) return plan;
  const stage = plan.stages.findIndex((own) => own.modules.includes(before));
  if (stage < 0) return plan;
  return withStage(plan, stage, (own) => {
    const at = own.modules.indexOf(before);
    return { ...own, modules: [...own.modules.slice(0, at), moduleId, ...own.modules.slice(at)] };
  });
}
