<!--
  What the student can (T078): the skills by topic with their stars and, where a repetition failed,
  "Auffrischen". The stars are the same in every plan. No points, no rank, no comparison (FR-029).
-->
<script setup lang="ts">
import { computed } from "vue";
import { NO_PROGRESS } from "~/lib/plan/progress";
import { starDisplay } from "~/lib/progress/stars";
import { useProgressStore } from "~/stores/progress";

const { t } = useI18n();
const record = useLearningRecord();
const content = useContent();
const progress = useProgressStore();
const { skills } = usePlanRoute();

const topics = computed(() =>
  content.value.topics.map((topic) => ({
    id: topic.id,
    title: topic.title,
    skills: topic.skills.map((skill) => ({ id: skill.id, title: skill.title, display: starDisplay(progress.awards, skill.id), refresh: (skills.value.get(skill.id) ?? NO_PROGRESS).refresh })),
  })),
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">{{ t("skills.title") }}</h1>
      <ShadcnButton as-child variant="ghost" size="sm" data-testid="to-route"><NuxtLink to="/">{{ t("skills.toRoute") }}</NuxtLink></ShadcnButton>
    </div>
    <p class="text-sm text-muted-foreground">{{ t("skills.intro") }}</p>
    <div v-if="!record.ready.value" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <SkillList v-else :topics="topics" />
  </div>
</template>
