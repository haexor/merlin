/**
 * The scenes of the content (contracts/content-format.md section 2 and 4): every `scene` of a unit
 * names a scene that exists, a view it has and values inside its ranges, and a context that shows a
 * scene with real sizes says where they come from. `loadContent` runs this, so content that fails it
 * is not loaded; `content:verify` loads the content first, so the gate runs it too.
 */
import { paramProblems } from "~/lib/scene/contract";
import type { SceneEntry } from "~/lib/scene/contract";
import { sceneById } from "~/lib/scene/registry";
import type { Figure, SceneRef, Unit } from "./schema";

/** Finds a scene by its id; the registry of the app by default, a fixture in tests. */
export type SceneLookup = (id: string) => SceneEntry | undefined;

function problemsOf(where: string, ref: SceneRef, find: SceneLookup): string[] {
  const entry = find(ref.id);
  if (!entry) return [`${where}: there is no scene ${ref.id}`];
  const issues = [...paramProblems(entry.contract, ref.params, ref.view)];
  if (issues.length === 0) issues.push(...entry.validate(ref.params, ref.view));
  return issues.map((issue) => `${where}: ${issue}`);
}

/** What is wrong with the scenes a unit refers to: one sentence each, empty when all is well. */
export function problemsOfScenes(units: readonly Unit[], find: SceneLookup = sceneById): string[] {
  const problems: string[] = [];
  for (const unit of units) {
    if (unit.intro.scene) problems.push(...problemsOf(`unit ${unit.id}, intro`, unit.intro.scene, find));
    if (unit.application.scene) problems.push(...problemsOf(`unit ${unit.id}, application`, unit.application.scene, find));
    for (const context of unit.contexts) {
      if (!context.scene) continue;
      problems.push(...problemsOf(`unit ${unit.id}, context ${context.id}`, context.scene, find));
      if (Object.keys(context.values).length > 0 && !context.source) {
        problems.push(`unit ${unit.id}, context ${context.id}: shows a scene with sizes but names no source`);
      }
    }
    for (const step of unit.phases[1].steps) {
      if (step.scene) problems.push(...problemsOf(`unit ${unit.id}, step ${step.id}`, step.scene, find));
    }
  }
  return problems;
}

/** The scene to show with a theory step: its own, else the one of its context. */
export function sceneOfStep(unit: Pick<Unit, "contexts">, step: { scene?: SceneRef; contextId?: string }): SceneRef | undefined {
  return step.scene ?? unit.contexts.find((context) => context.id === step.contextId)?.scene;
}

/** The picture to show with a theory step: its own, else the one of its context; none when a scene is shown. */
export function figureOfStep(unit: Pick<Unit, "contexts">, step: { scene?: SceneRef; figure?: Figure; contextId?: string }): Figure | undefined {
  if (sceneOfStep(unit, step)) return undefined;
  if (step.figure) return step.figure;
  return unit.contexts.find((context) => context.id === step.contextId)?.figure;
}
