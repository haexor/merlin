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
import { content } from "~/content";

definePageMeta({ layout: false });
const { t } = useI18n();
const dev = import.meta.dev;

/** The thoughts of a unit that show a scene, each with the situation it is set in. */
const sceneSteps = (unit: (typeof content.allUnits)[number]) =>
  unit.phases[1].steps
    .map((step) => ({ step, scene: sceneOfStep(unit, step), scenario: unit.contexts.find((context) => context.id === step.contextId)?.scenario }))
    .filter((item) => item.scene !== undefined);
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
        <TheoryStep v-for="item in sceneSteps(unit)" :key="item.step.id" :step="item.step" :scenario="item.scenario" :scene="item.scene" />
        <ApplicationQuestion :application="unit.application" />
      </section>
    </main>
  </div>
</template>
