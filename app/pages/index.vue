<!--
  The overview in its smallest form: the units that are offered, each with the stars of its area and a
  way in. It exists so that a student can reach the unit of user story 1; the real overview with the
  areas, the daily goal and the repetition is user story 3. It uses the layout `default`.
-->
<script setup lang="ts">
import { computed } from "vue";
import { content } from "~/content";
import { areaOfUnit } from "~/lib/stars/recalls";
import { useLearningRecord } from "~/composables/useLearningRecord";
import { useProgressStore } from "~/stores/progress";

const { t } = useI18n();
const dev = import.meta.dev;
const progress = useProgressStore();
useLearningRecord();

const entries = computed(() =>
  content.units.map((unit) => ({ unit, area: areaOfUnit(content.topics, unit) })),
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <h1 class="text-xl font-semibold">{{ t("index.title") }}</h1>
    <p v-if="entries.length === 0" class="text-sm text-muted-foreground">{{ t("index.none") }}</p>
    <ShadcnCard v-for="{ unit, area } in entries" :key="unit.id">
      <ShadcnCardHeader>
        <ShadcnCardTitle>{{ unit.title }}</ShadcnCardTitle>
        <ShadcnCardDescription>{{ t("index.minutes", { minutes: unit.estimatedMinutes }) }}</ShadcnCardDescription>
        <ShadcnCardAction v-if="!unit.released"><ShadcnBadge variant="secondary">{{ t("index.preview") }}</ShadcnBadge></ShadcnCardAction>
      </ShadcnCardHeader>
      <ShadcnCardContent v-if="area"><StarRating :display="progress.display(area.id)" /></ShadcnCardContent>
      <ShadcnCardFooter>
        <ShadcnButton as-child><NuxtLink :to="`/unit/${unit.id}`">{{ t("index.open") }}</NuxtLink></ShadcnButton>
      </ShadcnCardFooter>
    </ShadcnCard>
    <section v-if="dev" data-testid="dev-links" class="mt-6 flex flex-col gap-2 border-t border-border pt-4">
      <h2 class="text-sm font-medium text-muted-foreground">{{ t("index.dev.title") }}</h2>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/scenes">{{ t("index.dev.scenes") }}</NuxtLink></ShadcnButton>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/units">{{ t("index.dev.units") }}</NuxtLink></ShadcnButton>
      <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/wasm">{{ t("index.dev.wasm") }}</NuxtLink></ShadcnButton>
    </section>
  </div>
</template>
