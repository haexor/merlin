<!--
  The units in the gallery (task T130, DESIGN.md section 10): for development only; outside it the
  page is empty. Shows what a student meets of each unit that needs no task and no vault: the intro with
  its scene, the thoughts of the theory that show a scene (with the situation above them, as in
  `UnitRunner`) and the application question at the end. This is where the scene of a unit is looked at
  with the real text around it, also for units that are not released.
-->
<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { sceneOfStep } from "~/content/sceneRefs";
import type { Unit } from "~/content/schema";

definePageMeta({ layout: false });
const { t } = useI18n();
const dev = import.meta.dev;
const content = useContent();

/**
 * The thoughts of a unit that show a scene, in the order of the unit. The situation stands at the first thought
 * of a context only, and a scene is drawn once, at the first thought that names it, as in `UnitRunner`.
 */
const sceneSteps = (unit: Unit) => {
  const steps = unit.phases[1].steps;
  const shown = new Set<string>();
  return steps
    .map((step, index) => {
      const scene = sceneOfStep(unit, step);
      const context = unit.contexts.find((candidate) => candidate.id === step.contextId);
      const first = context !== undefined && steps[index - 1]?.contextId !== step.contextId;
      const key = scene ? JSON.stringify(scene) : "";
      const isNew = scene !== undefined && !shown.has(key);
      if (scene) shown.add(key);
      return { step, scene, isNew, scenario: first ? context?.scenario : undefined, assumptions: first ? context?.assumptions : undefined };
    })
    .filter((item) => item.scene !== undefined);
};
</script>

<template>
  <div v-if="dev" class="h-screen w-screen overflow-auto bg-background text-foreground" data-testid="unit-gallery">
    <main class="mx-auto flex max-w-3xl flex-col gap-12 p-6">
      <header class="flex flex-col gap-2">
        <ShadcnButton as-child variant="ghost" size="sm" class="self-start"><NuxtLink to="/"><ArrowLeft class="size-4" aria-hidden="true" />{{ t("dev.back") }}</NuxtLink></ShadcnButton>
        <h1 class="text-2xl font-semibold">{{ t("dev.units.title") }}</h1>
        <p class="text-sm text-muted-foreground">{{ t("dev.units.hint") }}</p>
      </header>

      <section v-for="unit in content.allUnits" :key="unit.id" class="flex flex-col gap-8" :data-testid="`unit-${unit.id}`">
        <UnitIntro :unit="unit" />
        <h2 class="text-xl font-semibold">{{ t("dev.units.steps") }}</h2>
        <template v-for="item in sceneSteps(unit)" :key="item.step.id">
          <SceneBlock v-if="item.scene && item.isNew" :scene="item.scene" />
          <p v-if="item.assumptions" class="text-xs text-muted-foreground" data-testid="unit-assumptions">{{ item.assumptions }}</p>
          <TheoryStep :step="item.step" :scenario="item.scenario" />
        </template>
        <ApplicationQuestion :application="unit.application" />
      </section>
    </main>
  </div>
</template>
