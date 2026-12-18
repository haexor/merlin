/**
 * What a machine can check of the goal "understand, do not memorise" (FR-047, DESIGN.md section 11):
 * that the parts are there. A unit shows where its rule comes from and where it stops (two steps of
 * the theory with the role `origin` and `limit`), and it has a task of the kind `deepening` in its
 * practice, one that asks for reasoning and not only for the calculation. Whether the explanation
 * carries is for a person to judge.
 */
import { taskTypeIdsOf } from "./gate";
import type { TaskType, Unit } from "./schema";

export function understandingProblemsOfUnit(unit: Unit, types: readonly TaskType[]): string[] {
  const problems: string[] = [];
  const steps = unit.phases[1].steps;
  if (!steps.some((step) => step.role === "origin")) problems.push(`${unit.id}: the theory has no step with the role origin (where the rule comes from)`);
  if (!steps.some((step) => step.role === "limit")) problems.push(`${unit.id}: the theory has no step with the role limit (where the rule stops)`);
  const used = new Set(taskTypeIdsOf(unit));
  if (!types.some((type) => used.has(type.id) && type.kind === "deepening")) {
    problems.push(`${unit.id}: the practice has no task of the kind deepening (a question that needs reasoning)`);
  }
  return problems;
}
