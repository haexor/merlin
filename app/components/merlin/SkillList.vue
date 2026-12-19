<!--
  The skills by topic with their stars (DESIGN.md section 4, `SkillList`): one row for each skill with
  the title and its stars in the compact `StarRating`. A skill whose last repetition failed shows
  "Auffrischen" as a quiet badge; stars are never taken away and an open star is never shown as a lack.
  The stars are the same in every plan, because they hang on the skill (FR-024).
-->
<script setup lang="ts">
import type { StarDisplay } from "~/lib/progress/stars";

export interface SkillGroup {
  readonly id: string;
  readonly title: string;
  readonly skills: readonly { readonly id: string; readonly title: string; readonly display: StarDisplay; readonly refresh: boolean }[];
}

defineProps<{ topics: readonly SkillGroup[] }>();
const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col gap-6" data-testid="skill-list">
    <section v-for="topic in topics" :key="topic.id" class="flex flex-col gap-2" :data-testid="`topic-${topic.id}`">
      <h2 class="text-base font-semibold">{{ topic.title }}</h2>
      <ShadcnItem v-for="skill in topic.skills" :key="skill.id" variant="outline" :data-testid="`skill-${skill.id}`">
        <ShadcnItemContent>
          <ShadcnItemTitle>{{ skill.title }}</ShadcnItemTitle>
        </ShadcnItemContent>
        <ShadcnItemActions class="flex items-center gap-2">
          <ShadcnBadge v-if="skill.refresh" variant="outline" data-testid="skill-refresh">{{ t("skills.refresh") }}</ShadcnBadge>
          <StarRating :display="skill.display" variant="compact" />
        </ShadcnItemActions>
      </ShadcnItem>
    </section>
  </div>
</template>
