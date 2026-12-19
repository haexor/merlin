<!--
  The page of a unit (T056). It finds the unit by the id in the address and hands it to `UnitRunner`,
  which brings the layout `lesson` with its regions, so this page turns the layout off in its meta
  (DESIGN.md section 5). A unit that is not offered (not released, or a task type without a valid hash)
  is not found.
-->
<script setup lang="ts">
import { computed } from "vue";
import { areaOfUnit, recallsOf } from "~/lib/stars/recalls";

definePageMeta({ layout: false });
const route = useRoute();
const { t } = useI18n();
const content = useContent();

const unit = computed(() => content.value.units.find((candidate) => candidate.id === route.params.id));
const area = computed(() => (unit.value ? areaOfUnit(content.value.topics, unit.value) : undefined));
const recalls = computed(() => (area.value ? recallsOf(content.value.allUnits, area.value) : []));
</script>

<template>
  <UnitRunner v-if="unit && area" :key="unit.id" :unit="unit" :area="area" :recalls="recalls" />
  <NuxtLayout v-else name="default">
    <ShadcnCard>
      <ShadcnCardHeader><ShadcnCardTitle>{{ t("lesson.notFound.title") }}</ShadcnCardTitle></ShadcnCardHeader>
      <ShadcnCardContent>
        <p class="mb-3 text-sm text-muted-foreground">{{ t("lesson.notFound.text") }}</p>
        <ShadcnButton as-child><NuxtLink to="/">{{ t("lesson.overview") }}</NuxtLink></ShadcnButton>
      </ShadcnCardContent>
    </ShadcnCard>
  </NuxtLayout>
</template>
