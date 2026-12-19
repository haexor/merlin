<!--
  The page of a unit (T056). It finds the unit by the id in the address and hands it to `UnitRunner`,
  which brings the layout `lesson` with its regions, so this page turns the layout off in its meta
  (DESIGN.md section 5). A unit that is not offered (not released, or a task type without a valid hash)
  is not found.
-->
<script setup lang="ts">
import { computed } from "vue";
import { skillOfUnit, recallsOf } from "~/lib/stars/recalls";

definePageMeta({ layout: false });
const route = useRoute();
const { t } = useI18n();
const content = useContent();

const unit = computed(() => content.value.units.find((candidate) => candidate.id === route.params.id));
const skill = computed(() => (unit.value ? skillOfUnit(content.value.topics, unit.value) : undefined));
const topic = computed(() => content.value.topics.find((candidate) => candidate.skills.some((entry) => entry.id === skill.value?.id)));
const recalls = computed(() => (skill.value ? recallsOf(content.value.allUnits, skill.value) : []));
</script>

<template>
  <UnitRunner v-if="unit && skill" :key="unit.id" :unit="unit" :skill="skill" :topic="topic?.title" :recalls="recalls" />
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
