<!--
  The overview in its smallest form: the units that are offered, each with the stars of its area and a
  way in. It exists so that a student can reach the unit of user story 1; the real overview with the
  areas, the daily goal and the repetition is user story 3. It uses the layout `default`.
-->
<script setup lang="ts">
import { computed } from "vue";
import { areaOfUnit } from "~/lib/stars/recalls";
import { useLearningRecord } from "~/composables/useLearningRecord";

const { t } = useI18n();
const dev = import.meta.dev;
useLearningRecord();
const content = useContent();

/** While the unit under review is looked at in development, only it is in front; the others wait below. */
const IN_FOCUS = ["normalparabel-verschieben"];

const all = computed(() => content.value.units.map((unit) => ({ unit, area: areaOfUnit(content.value.topics, unit) })));
const entries = computed(() => (dev ? all.value.filter(({ unit }) => IN_FOCUS.includes(unit.id)) : all.value));
const waiting = computed(() => (dev ? all.value.filter(({ unit }) => !IN_FOCUS.includes(unit.id)) : []));
</script>

<template>
  <div class="flex flex-col gap-3">
    <h1 class="text-xl font-semibold">{{ t("index.title") }}</h1>
    <p v-if="entries.length === 0" class="text-sm text-muted-foreground">{{ t("index.none") }}</p>
    <UnitCard v-for="{ unit, area } in entries" :key="unit.id" :unit="unit" :area="area" />
    <details v-if="waiting.length > 0" data-testid="waiting-units" class="mt-4 flex flex-col gap-3">
      <summary class="cursor-pointer text-sm text-muted-foreground">{{ t("index.waiting") }}</summary>
      <div class="mt-3 flex flex-col gap-3">
        <UnitCard v-for="{ unit, area } in waiting" :key="unit.id" :unit="unit" :area="area" />
      </div>
    </details>
    <details v-if="dev" data-testid="dev-links" class="mt-6 flex flex-col gap-2 border-t border-border pt-4">
      <summary class="cursor-pointer text-sm font-medium text-muted-foreground">{{ t("index.dev.title") }}</summary>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/scenes">{{ t("index.dev.scenes") }}</NuxtLink></ShadcnButton>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/units">{{ t("index.dev.units") }}</NuxtLink></ShadcnButton>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/wasm">{{ t("index.dev.wasm") }}</NuxtLink></ShadcnButton>
    </details>
  </div>
</template>
